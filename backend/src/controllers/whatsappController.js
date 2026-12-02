import crypto from 'crypto';
import { WhatsAppMessage } from '../models/WhatsAppMessage.js';
import { relayMessageToClinicWhatsApp } from '../services/whatsappRelayService.js';

const normalizePhone = (phone = '') => String(phone).replace(/[^\d+]/g, '').trim();

/**
 * POST /api/whatsapp/messages
 * Public endpoint: accepts a direct message from the website chat widget,
 * stores it in MongoDB, and relays it to the clinic's WhatsApp account.
 */
export const sendVisitorMessage = async (req, res, next) => {
  try {
    const { sessionId, senderName, senderPhone, message } = req.body || {};

    const cleanName = String(senderName || '').trim();
    const cleanPhone = normalizePhone(senderPhone || '');
    const cleanMessage = String(message || '').trim();
    const cleanSessionId =
      String(sessionId || '').trim() || `wa_${crypto.randomBytes(12).toString('hex')}`;

    if (cleanName.length < 2) {
      return res.status(400).json({
        success: false,
        error: { message: 'Please enter your name (at least 2 characters).' }
      });
    }

    const digitsOnly = cleanPhone.replace(/\D/g, '');
    if (digitsOnly.length < 10 || digitsOnly.length > 15) {
      return res.status(400).json({
        success: false,
        error: { message: 'Please enter a valid 10-digit mobile / WhatsApp number.' }
      });
    }

    if (!cleanMessage || cleanMessage.length > 2000) {
      return res.status(400).json({
        success: false,
        error: { message: 'Please enter a message (up to 2000 characters).' }
      });
    }

    // Relay to clinic WhatsApp via configured server-side provider
    const relayResult = await relayMessageToClinicWhatsApp({
      senderName: cleanName,
      senderPhone: cleanPhone,
      message: cleanMessage,
      sessionId: cleanSessionId
    });

    const deliveryStatus = relayResult.delivered
      ? 'SENT_TO_WHATSAPP'
      : relayResult.error
      ? 'DELIVERY_FAILED'
      : 'SAVED_INBOX';

    const saved = await WhatsAppMessage.create({
      sessionId: cleanSessionId,
      senderName: cleanName,
      senderPhone: cleanPhone,
      senderRole: 'VISITOR',
      message: cleanMessage,
      deliveryStatus,
      deliveryProvider: relayResult.provider,
      deliveryError: relayResult.error,
      externalMessageId: relayResult.externalMessageId
    });

    return res.status(201).json({
      success: true,
      data: {
        id: saved._id,
        sessionId: saved.sessionId,
        senderName: saved.senderName,
        senderPhone: saved.senderPhone,
        senderRole: saved.senderRole,
        message: saved.message,
        deliveryStatus: saved.deliveryStatus,
        deliveryProvider: saved.deliveryProvider,
        createdAt: saved.createdAt
      }
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/whatsapp/messages/:sessionId
 * Public endpoint: fetches messages for a visitor's active chat session
 * so they see their sent messages and clinic replies right inside the website widget.
 */
export const getSessionMessages = async (req, res, next) => {
  try {
    const sessionId = String(req.params.sessionId || '').trim();
    if (!sessionId || sessionId.length > 120) {
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid chat session ID.' }
      });
    }

    const messages = await WhatsAppMessage.find({ sessionId })
      .sort({ createdAt: 1 })
      .limit(100)
      .select('sessionId senderName senderRole message deliveryStatus repliedByName createdAt')
      .lean();

    return res.json({
      success: true,
      data: messages
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/whatsapp/sessions
 * Authenticated Staff / Main Admin endpoint: lists all visitor WhatsApp chat threads.
 */
export const listChatSessions = async (req, res, next) => {
  try {
    const sessions = await WhatsAppMessage.aggregate([
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: '$sessionId',
          sessionId: { $first: '$sessionId' },
          senderName: { $last: '$senderName' },
          senderPhone: { $last: '$senderPhone' },
          lastMessage: { $first: '$message' },
          lastSenderRole: { $first: '$senderRole' },
          lastDeliveryStatus: { $first: '$deliveryStatus' },
          lastMessageAt: { $first: '$createdAt' },
          messageCount: { $sum: 1 }
        }
      },
      { $sort: { lastMessageAt: -1 } },
      { $limit: 50 }
    ]);

    return res.json({
      success: true,
      data: sessions
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/whatsapp/sessions/:sessionId/reply
 * Authenticated Staff / Main Admin endpoint: sends a reply directly back into the visitor's website chat window.
 */
export const replyToSession = async (req, res, next) => {
  try {
    const sessionId = String(req.params.sessionId || '').trim();
    const replyText = String(req.body?.message || '').trim();

    if (!sessionId || !replyText) {
      return res.status(400).json({
        success: false,
        error: { message: 'Session ID and reply message are required.' }
      });
    }

    const latestVisitorMsg = await WhatsAppMessage.findOne({
      sessionId,
      senderRole: 'VISITOR'
    })
      .sort({ createdAt: -1 })
      .lean();

    if (!latestVisitorMsg) {
      return res.status(404).json({
        success: false,
        error: { message: 'Chat session not found.' }
      });
    }

    const saved = await WhatsAppMessage.create({
      sessionId,
      senderName: req.user?.fullName || 'Bharti Neuropsychiatry Clinic',
      senderPhone: latestVisitorMsg.senderPhone,
      senderRole: 'CLINIC',
      message: replyText,
      deliveryStatus: 'SAVED_INBOX',
      deliveryProvider: 'CLINIC_PORTAL',
      repliedByUserId: req.user?._id || null,
      repliedByName: req.user?.fullName || 'Clinic Desk'
    });

    return res.status(201).json({
      success: true,
      data: saved
    });
  } catch (err) {
    next(err);
  }
};
