import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { LaunchTicket } from '../models/LaunchTicket.js';
import { TestAssignment, ASSIGNMENT_STATUSES } from '../models/TestAssignment.js';
import { ProcessedCallback } from '../models/ProcessedCallback.js';
import { logAuditEvent, AUDIT_ACTIONS } from '../models/AuditLog.js';
import { env } from '../config/environment.js';

const sendError = (res, message, statusCode = 400, code = 'BAD_REQUEST', details = null) => {
  return res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
      ...(details ? { details } : {})
    },
    timestamp: new Date().toISOString()
  });
};

/**
 * Server-to-Server Endpoint: Exchange ephemeral Launch Ticket for Patient Session Data & Token
 * POST /api/integrations/exchange-ticket
 */
export const exchangeLaunchTicket = async (req, res) => {
  try {
    const { ticket, sourceApp } = req.body;
    const integrationSecret = req.body.integrationSecret || req.headers['x-integration-secret'];

    if (!ticket || typeof ticket !== 'string') {
      return sendError(res, 'Launch ticket is required.', 400, 'MISSING_TICKET');
    }

    if (!sourceApp || !['MAPS', 'KIEI'].includes(sourceApp)) {
      return sendError(res, 'Valid sourceApp (MAPS or KIEI) is required.', 400, 'INVALID_SOURCE_APP');
    }

    // Authenticate the calling assessment backend using shared secret
    const expectedSecret = sourceApp === 'MAPS'
      ? env.MAPS_INTEGRATION_SECRET
      : env.KIEI_INTEGRATION_SECRET;

    if (!integrationSecret || integrationSecret !== expectedSecret) {
      await logAuditEvent({
        actorName: `External App (${sourceApp})`,
        actorRole: 'INTEGRATION',
        action: AUDIT_ACTIONS.UNAUTHORIZED_ACCESS,
        module: 'INTEGRATION_GATEWAY',
        details: `Invalid integration secret provided during ticket exchange for ${sourceApp}`,
        ipAddress: req.ip || req.connection?.remoteAddress,
        userAgent: req.headers['user-agent']
      });
      return sendError(res, 'Invalid integration credentials.', 401, 'UNAUTHORIZED_INTEGRATION');
    }

    // Compute SHA-256 hash of provided ticket
    const ticketHash = crypto.createHash('sha256').update(ticket.trim()).digest('hex');

    // Attempt atomic consumption of the ticket to prevent race conditions & replay attacks
    const now = new Date();
    const consumedTicket = await LaunchTicket.findOneAndUpdate(
      {
        ticketHash,
        used: false,
        expiresAt: { $gt: now }
      },
      {
        $set: {
          used: true,
          usedAt: now,
          usedBySource: sourceApp
        }
      },
      { new: false } // return original state to inspect
    );

    // If atomic consumption failed, determine exact reason for diagnostic audit
    if (!consumedTicket) {
      const existingTicket = await LaunchTicket.findOne({ ticketHash });

      if (existingTicket) {
        if (existingTicket.used) {
          // REPLAY ATTACK DETECTED: Ticket was already consumed
          await logAuditEvent({
            actorName: `External App (${sourceApp})`,
            actorRole: 'INTEGRATION',
            action: AUDIT_ACTIONS.REPLAY_ATTACK_BLOCKED,
            module: 'INTEGRATION_GATEWAY',
            recordRef: existingTicket.assignmentId?.toString(),
            details: `Replay attack blocked: Ticket with JTI ${existingTicket.jti} was already consumed at ${existingTicket.usedAt?.toISOString()}`,
            ipAddress: req.ip || req.connection?.remoteAddress,
            userAgent: req.headers['user-agent']
          });
          return sendError(res, 'Launch authorization has already been consumed (Replay prevented).', 401, 'TICKET_ALREADY_USED');
        }

        if (existingTicket.expiresAt <= now) {
          return sendError(res, 'Launch ticket has expired. Please initiate launch again from your patient dashboard.', 401, 'TICKET_EXPIRED');
        }
      }

      return sendError(res, 'Invalid or unrecognized launch ticket.', 404, 'TICKET_NOT_FOUND');
    }

    return res.status(200).json({
      success: true,
      data: {
        token: consumedTicket.signedToken,
        jti: consumedTicket.jti,
        assignmentId: consumedTicket.assignmentId,
        testCode: consumedTicket.testCode,
        patient: consumedTicket.patientData
      },
      message: 'Ticket exchanged successfully.'
    });
  } catch (err) {
    return sendError(res, err.message || 'Failed to exchange launch ticket.', 500, 'SERVER_ERROR');
  }
};

/**
 * Server-to-Server Endpoint: Verify Launch Token (Introspection)
 * POST /api/integrations/verify-token
 */
export const verifyLaunchTokenIntrospection = async (req, res) => {
  try {
    const { token, sourceApp } = req.body;
    const integrationSecret = req.body.integrationSecret || req.headers['x-integration-secret'];

    const expectedSecret = sourceApp === 'MAPS'
      ? env.MAPS_INTEGRATION_SECRET
      : env.KIEI_INTEGRATION_SECRET;

    if (!integrationSecret || integrationSecret !== expectedSecret) {
      return sendError(res, 'Invalid integration credentials.', 401, 'UNAUTHORIZED_INTEGRATION');
    }

    if (!token) {
      return sendError(res, 'Launch token is required.', 400, 'MISSING_TOKEN');
    }

    try {
      const decoded = jwt.verify(token, env.LAUNCH_TOKEN_SECRET, {
        issuer: 'bharti-neuropsychiatry-hospital'
      });

      return res.status(200).json({
        success: true,
        valid: true,
        data: decoded
      });
    } catch (jwtErr) {
      return sendError(res, jwtErr.message || 'Invalid or expired launch token.', 401, 'INVALID_TOKEN');
    }
  } catch (err) {
    return sendError(res, err.message || 'Token verification failed.', 500, 'SERVER_ERROR');
  }
};

/**
 * Server-to-Server Webhook: Receive Authenticated Completion Callback from External Assessments
 * POST /api/integrations/callback
 */
export const handleCompletionCallback = async (req, res) => {
  try {
    const signatureHeader = req.headers['x-hospital-signature'] || '';
    const timestampHeader = req.headers['x-hospital-timestamp'] || '';
    const sourceApp = req.headers['x-hospital-source'] || req.body.sourceApp || '';

    if (!signatureHeader || !timestampHeader) {
      return sendError(res, 'Missing cryptographic signature or timestamp headers.', 401, 'MISSING_SIGNATURE_HEADERS');
    }

    if (!sourceApp || !['MAPS', 'KIEI'].includes(sourceApp)) {
      return sendError(res, 'Valid X-Hospital-Source header (MAPS or KIEI) is required.', 400, 'INVALID_SOURCE_APP');
    }

    // 1. Verify Timestamp Window (Prevent replay of old webhooks, ±300 seconds)
    const callbackTime = parseInt(timestampHeader, 10);
    const nowTime = Date.now();
    if (isNaN(callbackTime) || Math.abs(nowTime - callbackTime) > 300000) {
      return sendError(res, 'Webhook timestamp is outside acceptable skew window (±300s).', 400, 'TIMESTAMP_OUT_OF_BOUNDS');
    }

    // 2. Select Secret and Verify HMAC-SHA256 Signature
    const webhookSecret = sourceApp === 'MAPS'
      ? env.MAPS_WEBHOOK_SECRET
      : env.KIEI_WEBHOOK_SECRET;

    const payloadString = JSON.stringify(req.body);
    const dataToSign = `${timestampHeader}.${payloadString}`;
    const expectedHex = crypto.createHmac('sha256', webhookSecret).update(dataToSign).digest('hex');
    const expectedSignature = `sha256=${expectedHex}`;

    // Timing-safe comparison to prevent side-channel timing attacks
    const providedBuffer = Buffer.from(signatureHeader);
    const expectedBuffer = Buffer.from(expectedSignature);

    if (providedBuffer.length !== expectedBuffer.length || !crypto.timingSafeEqual(providedBuffer, expectedBuffer)) {
      await logAuditEvent({
        actorName: `External App (${sourceApp})`,
        actorRole: 'INTEGRATION',
        action: AUDIT_ACTIONS.UNAUTHORIZED_ACCESS,
        module: 'INTEGRATION_GATEWAY',
        details: `Invalid HMAC-SHA256 signature on completion callback from ${sourceApp}`,
        ipAddress: req.ip || req.connection?.remoteAddress,
        userAgent: req.headers['user-agent']
      });
      return sendError(res, 'Invalid cryptographic webhook signature.', 401, 'INVALID_SIGNATURE');
    }

    // 3. Strict Payload Validation
    const {
      assignmentId,
      patientId,
      testCode,
      externalSessionId,
      idempotencyKey,
      status,
      completedAt,
      scoringSummary,
      reportReference
    } = req.body;

    if (!assignmentId || !mongoose.Types.ObjectId.isValid(assignmentId)) {
      return sendError(res, 'Valid assignmentId is required.', 400, 'INVALID_ASSIGNMENT_ID');
    }

    if (!idempotencyKey || typeof idempotencyKey !== 'string') {
      return sendError(res, 'idempotencyKey is required for safe webhook delivery.', 400, 'MISSING_IDEMPOTENCY_KEY');
    }

    if (status !== 'COMPLETED') {
      return sendError(res, 'Callback status must be COMPLETED.', 400, 'INVALID_STATUS');
    }

    // 4. Idempotency Check: Prevent duplicate processing of the same completion event
    const existingCallback = await ProcessedCallback.findOne({ idempotencyKey });
    if (existingCallback) {
      return res.status(200).json({
        success: true,
        message: 'Callback already processed successfully (Idempotent replay).',
        data: {
          assignmentId: existingCallback.assignmentId,
          status: 'COMPLETED',
          alreadyProcessed: true
        }
      });
    }

    // 5. Match Assignment and Patient
    const assignment = await TestAssignment.findById(assignmentId)
      .populate('patientId')
      .populate('testId');

    if (!assignment) {
      return sendError(res, 'Referenced assignment not found.', 404, 'ASSIGNMENT_NOT_FOUND');
    }

    // Verify patient identity match
    if (patientId) {
      const pIdStr = assignment.patientId._id.toString();
      const hPatIdStr = assignment.patientId.patientId;
      if (patientId !== pIdStr && patientId !== hPatIdStr) {
        return sendError(res, 'Patient identifier mismatch with assignment record.', 400, 'PATIENT_MISMATCH');
      }
    }

    // 6. Transition Assignment to COMPLETED and Persist Results
    assignment.status = ASSIGNMENT_STATUSES.COMPLETED;
    assignment.completedAt = completedAt ? new Date(completedAt) : new Date();
    if (externalSessionId) assignment.externalSessionId = String(externalSessionId);
    if (scoringSummary) assignment.scoringSummary = scoringSummary;
    if (reportReference) assignment.reportReference = String(reportReference);

    await assignment.save();

    // 7. Record Idempotency Entry
    await ProcessedCallback.create({
      idempotencyKey,
      assignmentId: assignment._id,
      patientId: assignment.patientId._id,
      testCode: testCode || assignment.testId?.code || 'UNKNOWN',
      sourceApp,
      externalSessionId: externalSessionId || undefined
    });

    // 8. Log Clinical Audit Event
    await logAuditEvent({
      actorId: assignment.patientId._id,
      actorName: assignment.patientId.fullName,
      actorRole: 'PATIENT',
      action: AUDIT_ACTIONS.TEST_COMPLETED,
      module: 'INTEGRATION_GATEWAY',
      recordRef: assignment._id.toString(),
      details: `Completed "${assignment.testId?.name}" (${assignment.testId?.code}) via ${sourceApp}. Submission verified and recorded.`,
      ipAddress: req.ip || req.connection?.remoteAddress,
      userAgent: req.headers['user-agent']
    });

    return res.status(200).json({
      success: true,
      message: 'Assessment submission successfully recorded and assignment marked COMPLETED.',
      data: {
        assignmentId: assignment._id,
        status: ASSIGNMENT_STATUSES.COMPLETED,
        completedAt: assignment.completedAt
      }
    });
  } catch (err) {
    return sendError(res, err.message || 'Webhook callback processing failed.', 500, 'SERVER_ERROR');
  }
};
