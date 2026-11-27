import jwt from 'jsonwebtoken';
import { env } from '../config/environment.js';
import { User, USER_ROLES, ACCOUNT_STATUSES } from '../models/User.js';
import { logAuditEvent, AUDIT_ACTIONS } from '../models/AuditLog.js';
import { sendError } from '../utils/apiResponse.js';
import { SESSION_COOKIE_NAME } from './cookieParser.js';

/**
 * Core Authentication Middleware
 * 
 * Extracts and verifies session token from HttpOnly cookie `bnh_session`
 * (with fallback to `Authorization: Bearer <token>` for API clients).
 * Verifies live account status against MongoDB Atlas.
 */
export const authenticateUser = async (req, res, next) => {
  let token = null;

  // 1. Check HttpOnly cookie
  if (req.cookies && req.cookies[SESSION_COOKIE_NAME]) {
    token = req.cookies[SESSION_COOKIE_NAME];
  } 
  // 2. Check Authorization header (Bearer <token>)
  else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return sendError(
      res,
      'Authentication session required. Please sign in to continue.',
      401,
      'AUTH_REQUIRED'
    );
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);

    // Verify user exists and is active in database
    const user = await User.findById(decoded.id);

    if (!user) {
      return sendError(res, 'Session is invalid or user no longer exists.', 401, 'USER_NOT_FOUND');
    }

    if (user.status === ACCOUNT_STATUSES.INACTIVE) {
      return sendError(
        res,
        'Account deactivated. Please contact hospital administration.',
        403,
        'ACCOUNT_INACTIVE'
      );
    }

    if (user.status === ACCOUNT_STATUSES.LOCKED) {
      return sendError(
        res,
        'Account locked due to security policy. Please contact administrator.',
        403,
        'ACCOUNT_LOCKED'
      );
    }

    // Attach verified database user to request
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return sendError(res, 'Session expired. Please log in again.', 401, 'SESSION_EXPIRED');
    }
    return sendError(res, 'Invalid or corrupted authentication token.', 401, 'INVALID_SESSION');
  }
};

/**
 * Optional Authentication Middleware
 * Checks if a session or bearer token exists. If valid, populates req.user.
 * If absent or invalid, simply allows request to proceed as anonymous/public.
 */
export const optionalAuthenticateUser = async (req, res, next) => {
  let token = null;

  if (req.cookies && req.cookies[SESSION_COOKIE_NAME]) {
    token = req.cookies[SESSION_COOKIE_NAME];
  } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return next();
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (user && user.status === ACCOUNT_STATUSES.ACTIVE) {
      req.user = user;
    }
  } catch (err) {
    // Intentionally non-fatal
  }
  return next();
};

/**
 * Backward compatibility alias for authenticateUser
 */
export const authenticateJWT = authenticateUser;

/**
 * Role-Based Access Control Guard
 * Enforces that `req.user.role` matches one of the authorized roles.
 */
export const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 'Authentication required before checking permissions.', 401, 'AUTH_REQUIRED');
    }

    if (!allowedRoles.includes(req.user.role)) {
      // Log unauthorized attempt
      logAuditEvent({
        actorId: req.user._id,
        actorName: req.user.fullName,
        actorRole: req.user.role,
        action: AUDIT_ACTIONS.UNAUTHORIZED_ACCESS,
        details: `Access denied to ${req.originalUrl}. Required: [${allowedRoles.join(', ')}], current: [${req.user.role}]`,
        ipAddress: req.ip || req.connection.remoteAddress,
        userAgent: req.headers['user-agent'],
        status: 'WARNING'
      });

      return sendError(
        res,
        `Access denied: Your account role [${req.user.role}] does not have authorization for this clinical resource.`,
        403,
        'INSUFFICIENT_PERMISSIONS',
        { requiredRoles: allowedRoles, currentRole: req.user.role }
      );
    }

    next();
  };
};

/**
 * Role-specific guards
 */
export const requireMainAdmin = requireRole(USER_ROLES.MAIN_ADMIN);
export const requireStaff = requireRole(USER_ROLES.STAFF, USER_ROLES.MAIN_ADMIN);
export const requirePatient = requireRole(USER_ROLES.PATIENT);

/**
 * Doctor / Clinical Report Approval Permission Guard
 * Enforces that caller is either MAIN_ADMIN or a STAFF user with ASSESSMENT_REPORT_APPROVE permission / doctor designation.
 * Ordinary STAFF and PATIENT accounts are strictly rejected.
 */
export const requireDoctorOrApprovalPermission = (req, res, next) => {
  if (!req.user) {
    return sendError(res, 'Authentication required before checking permissions.', 401, 'AUTH_REQUIRED');
  }

  // MAIN_ADMIN has complete clinical oversight authority
  if (req.user.role === USER_ROLES.MAIN_ADMIN) {
    return next();
  }

  // STAFF with explicit approval permission or doctor designation
  if (req.user.role === USER_ROLES.STAFF) {
    const hasPermission = req.user.permissions && Array.isArray(req.user.permissions) && req.user.permissions.includes('ASSESSMENT_REPORT_APPROVE');
    const designation = (req.user.designation || '').toLowerCase();
    const isDoctor = designation.includes('doctor') || designation.includes('psychiatrist') || designation.includes('dr.') || designation.includes('physician');

    if (hasPermission || isDoctor) {
      return next();
    }
  }

  // Log unauthorized approval attempt
  logAuditEvent({
    actorId: req.user._id,
    actorName: req.user.fullName,
    actorRole: req.user.role,
    action: AUDIT_ACTIONS.UNAUTHORIZED_ACCESS,
    details: `Doctor approval permission denied for ${req.originalUrl}. User: ${req.user.fullName} (${req.user.role})`,
    ipAddress: req.ip || req.connection?.remoteAddress,
    userAgent: req.headers['user-agent'],
    status: 'WARNING'
  });

  return sendError(
    res,
    'Access denied: Only an authorized Doctor or clinician with ASSESSMENT_REPORT_APPROVE permission can review and approve assessment results.',
    403,
    'DOCTOR_APPROVAL_PERMISSION_REQUIRED'
  );
};

/**
 * Backward compatibility alias for authorizeRoles
 */
export const authorizeRoles = (...roles) => {
  // Map legacy role strings if needed
  const mapped = roles.map(r => {
    if (r === 'super_admin' || r === 'hospital_admin') return USER_ROLES.MAIN_ADMIN;
    if (r === 'psychologist' || r === 'receptionist') return USER_ROLES.STAFF;
    if (r === 'patient') return USER_ROLES.PATIENT;
    return r;
  });
  return requireRole(...mapped);
};
