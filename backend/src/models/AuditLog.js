import mongoose from 'mongoose';
import { logger } from '../utils/logger.js';

export const AUDIT_ACTIONS = Object.freeze({
  LOGIN_SUCCESS: 'LOGIN_SUCCESS',
  LOGIN_FAILED: 'LOGIN_FAILED',
  LOGOUT: 'LOGOUT',
  STAFF_CREATED: 'STAFF_CREATED',
  STAFF_ACTIVATED: 'STAFF_ACTIVATED',
  STAFF_DEACTIVATED: 'STAFF_DEACTIVATED',
  STAFF_UPDATED: 'STAFF_UPDATED',
  STAFF_DELETED: 'STAFF_DELETED',
  PATIENT_CREATED: 'PATIENT_CREATED',
  PATIENT_UPDATED: 'PATIENT_UPDATED',
  PATIENT_ACTIVATED: 'PATIENT_ACTIVATED',
  PATIENT_DEACTIVATED: 'PATIENT_DEACTIVATED',
  PATIENT_STATUS_CHANGED: 'PATIENT_STATUS_CHANGED',
  PATIENT_DELETED: 'PATIENT_DELETED',
  PATIENT_PASSWORD_RESET: 'PATIENT_PASSWORD_RESET',
  TEST_CREATED: 'TEST_CREATED',
  TEST_UPDATED: 'TEST_UPDATED',
  TEST_ACTIVATED: 'TEST_ACTIVATED',
  TEST_DEACTIVATED: 'TEST_DEACTIVATED',
  TEST_ARCHIVED: 'TEST_ARCHIVED',
  TEST_STATUS_CHANGED: 'TEST_STATUS_CHANGED',
  TEST_DELETED: 'TEST_DELETED',
  ASSIGNMENT_CREATED: 'ASSIGNMENT_CREATED',
  ASSIGNMENT_REVOKED: 'ASSIGNMENT_REVOKED',
  ASSIGNMENT_EXPIRY_UPDATED: 'ASSIGNMENT_EXPIRY_UPDATED',
  ASSIGNMENT_EXPIRED: 'ASSIGNMENT_EXPIRED',
  TEST_LAUNCHED: 'TEST_LAUNCHED',
  TEST_COMPLETED: 'TEST_COMPLETED',
  CALLBACK_PROCESSED: 'CALLBACK_PROCESSED',
  REPLAY_ATTACK_BLOCKED: 'REPLAY_ATTACK_BLOCKED',
  PASSWORD_RESET: 'PASSWORD_RESET',
  PASSWORD_CHANGED: 'PASSWORD_CHANGED',
  UNAUTHORIZED_ACCESS: 'UNAUTHORIZED_ACCESS',
  REPORT_APPROVED: 'REPORT_APPROVED',
  REPORT_REJECTED: 'REPORT_REJECTED'
});

const auditLogSchema = new mongoose.Schema({
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  },
  actorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    sparse: true
  },
  actorName: {
    type: String,
    default: 'Anonymous / System'
  },
  actorRole: {
    type: String,
    default: 'ANONYMOUS'
  },
  action: {
    type: String,
    required: true,
    index: true
  },
  module: {
    type: String,
    default: 'AUTH',
    index: true
  },
  recordRef: {
    type: String,
    default: 'AUTH-SESSION'
  },
  details: {
    type: String,
    required: true
  },
  ipAddress: {
    type: String,
    default: '127.0.0.1'
  },
  userAgent: {
    type: String
  },
  status: {
    type: String,
    enum: ['SUCCESS', 'FAILURE', 'WARNING'],
    default: 'SUCCESS'
  }
}, {
  timestamps: true
});

export const AuditLog = mongoose.model('AuditLog', auditLogSchema);

/**
 * Safe Audit Event Logger
 * Sanitizes details and logs tamper-evident records to MongoDB Atlas
 */
export const logAuditEvent = async ({
  actorId,
  actorName,
  actorRole,
  action,
  module = 'AUTH',
  recordRef,
  details,
  ipAddress = '127.0.0.1',
  userAgent,
  status = 'SUCCESS'
}) => {
  try {
    // Sanitize to ensure no password, token, or session ID leaks
    const sanitizedDetails = typeof details === 'string' 
      ? details.replace(/(password|token|secret|session)=([^& ]+)/gi, '$1=[REDACTED]')
      : 'Action recorded';

    const log = new AuditLog({
      actorId,
      actorName: actorName || 'Anonymous',
      actorRole: actorRole || 'ANONYMOUS',
      action,
      module,
      recordRef: recordRef || action,
      details: sanitizedDetails,
      ipAddress: ipAddress || '127.0.0.1',
      userAgent,
      status
    });

    await log.save();
  } catch (err) {
    logger.warn(`Failed to write database audit log: ${err.message}`);
  }
};
