import { logger } from '../utils/logger.js';

const DEFAULT_CLINIC_WHATSAPP = '919143430505';

const sanitizeDigits = (num = '') => String(num).replace(/[^\d]/g, '');

const buildFormattedWhatsAppText = ({ senderName, senderPhone, message, sessionId }) => {
  return [
    '📩 *New Website Chat Message — Bharti Neuropsychiatry Clinic*',
    `👤 *Name:* ${senderName}`,
    `📞 *Phone:* ${senderPhone}`,
    `💬 *Message:* ${message}`,
    `🔖 *Chat Ref:* ${sessionId.slice(0, 12)}`
  ].join('\n');
};

/**
 * Relays an incoming website chat message directly to the clinic's WhatsApp account
 * without redirecting the website visitor away from the site.
 *
 * Supported providers (checked in priority order via environment variables):
 *  1. Meta WhatsApp Cloud API: WHATSAPP_CLOUD_API_TOKEN + WHATSAPP_PHONE_NUMBER_ID
 *  2. Twilio WhatsApp API: TWILIO_ACCOUNT_SID + TWILIO_AUTH_TOKEN + TWILIO_WHATSAPP_FROM
 *  3. CallMeBot Personal WhatsApp API: CALLMEBOT_API_KEY
 *  4. Custom Webhook (WATI / Interakt / n8n / Make): WHATSAPP_WEBHOOK_URL
 */
export const relayMessageToClinicWhatsApp = async ({
  senderName,
  senderPhone,
  message,
  sessionId
}) => {
  const clinicNumber = sanitizeDigits(process.env.CLINIC_WHATSAPP_NUMBER || DEFAULT_CLINIC_WHATSAPP);
  const formattedText = buildFormattedWhatsAppText({ senderName, senderPhone, message, sessionId });

  // 1. Official Meta WhatsApp Cloud API
  const metaToken = process.env.WHATSAPP_CLOUD_API_TOKEN;
  const metaPhoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (metaToken && metaPhoneNumberId) {
    try {
      const response = await fetch(
        `https://graph.facebook.com/v21.0/${metaPhoneNumberId}/messages`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${metaToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to: clinicNumber,
            type: 'text',
            text: { body: formattedText }
          })
        }
      );

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data?.error?.message || `Meta API HTTP ${response.status}`);
      }

      return {
        delivered: true,
        provider: 'META_CLOUD_API',
        externalMessageId: data?.messages?.[0]?.id || null,
        error: null
      };
    } catch (err) {
      logger.error('Meta WhatsApp Cloud API relay failed:', err.message);
      return {
        delivered: false,
        provider: 'META_CLOUD_API',
        externalMessageId: null,
        error: err.message
      };
    }
  }

  // 2. Twilio WhatsApp API
  const twilioSid = process.env.TWILIO_ACCOUNT_SID;
  const twilioToken = process.env.TWILIO_AUTH_TOKEN;
  const twilioFrom = process.env.TWILIO_WHATSAPP_FROM || 'whatsapp:+14155238886';
  if (twilioSid && twilioToken) {
    try {
      const authHeader = Buffer.from(`${twilioSid}:${twilioToken}`).toString('base64');
      const formBody = new URLSearchParams({
        From: twilioFrom.startsWith('whatsapp:') ? twilioFrom : `whatsapp:${twilioFrom}`,
        To: `whatsapp:+${clinicNumber}`,
        Body: formattedText
      });

      const response = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`,
        {
          method: 'POST',
          headers: {
            Authorization: `Basic ${authHeader}`,
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body: formBody.toString()
        }
      );

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data?.message || `Twilio HTTP ${response.status}`);
      }

      return {
        delivered: true,
        provider: 'TWILIO_WHATSAPP',
        externalMessageId: data?.sid || null,
        error: null
      };
    } catch (err) {
      logger.error('Twilio WhatsApp relay failed:', err.message);
      return {
        delivered: false,
        provider: 'TWILIO_WHATSAPP',
        externalMessageId: null,
        error: err.message
      };
    }
  }

  // 3. CallMeBot Free Personal WhatsApp Relay
  const callMeBotKey = process.env.CALLMEBOT_API_KEY;
  if (callMeBotKey) {
    try {
      const url = `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(
        clinicNumber
      )}&text=${encodeURIComponent(formattedText)}&apikey=${encodeURIComponent(callMeBotKey)}`;

      const response = await fetch(url, { method: 'GET' });
      const text = await response.text();
      if (!response.ok || text.toLowerCase().includes('error')) {
        throw new Error(text.slice(0, 200) || `CallMeBot HTTP ${response.status}`);
      }

      return {
        delivered: true,
        provider: 'CALLMEBOT',
        externalMessageId: null,
        error: null
      };
    } catch (err) {
      logger.error('CallMeBot WhatsApp relay failed:', err.message);
      return {
        delivered: false,
        provider: 'CALLMEBOT',
        externalMessageId: null,
        error: err.message
      };
    }
  }

  // 4. Custom Webhook Relay (WATI / Interakt / n8n / Make / Zapier)
  const webhookUrl = process.env.WHATSAPP_WEBHOOK_URL;
  if (webhookUrl) {
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (process.env.WHATSAPP_WEBHOOK_SECRET) {
        headers['X-Webhook-Secret'] = process.env.WHATSAPP_WEBHOOK_SECRET;
      }

      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          clinicName: 'Bharti Neuropsychiatry Clinic',
          clinicWhatsAppNumber: clinicNumber,
          sessionId,
          senderName,
          senderPhone,
          message,
          formattedText,
          timestamp: new Date().toISOString()
        })
      });

      if (!response.ok) {
        throw new Error(`Webhook HTTP ${response.status}`);
      }

      return {
        delivered: true,
        provider: 'CUSTOM_WEBHOOK',
        externalMessageId: null,
        error: null
      };
    } catch (err) {
      logger.error('Custom WhatsApp webhook relay failed:', err.message);
      return {
        delivered: false,
        provider: 'CUSTOM_WEBHOOK',
        externalMessageId: null,
        error: err.message
      };
    }
  }

  // No external relay env vars configured yet — cleanly saved in Clinic Inbox
  return {
    delivered: false,
    provider: 'INBOX_ONLY',
    externalMessageId: null,
    error: null
  };
};
