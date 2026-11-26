import * as authService from '../services/authService.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';
import { logAuditEvent, AUDIT_ACTIONS } from '../models/AuditLog.js';
import { SESSION_COOKIE_NAME, getSessionCookieOptions, getClearCookieOptions } from '../middleware/cookieParser.js';

/**
 * Patient Login
 * POST /api/auth/login or POST /api/auth/patient-login
 */
export const login = async (req, res, next) => {
  try {
    const { identifier, username, patientId, phoneNumber, email, password } = req.body;
    const resolvedIdentifier = identifier || patientId || username || phoneNumber || email;

    const ipAddress = req.ip || req.connection.remoteAddress;
    const userAgent = req.headers['user-agent'];

    const result = await authService.loginPatient({
      identifier: resolvedIdentifier,
      password,
      ipAddress,
      userAgent
    });

    // Set HttpOnly session cookie
    res.cookie(SESSION_COOKIE_NAME, result.token, getSessionCookieOptions());

    return sendSuccess(res, 'Patient sign-in successful', result, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Staff / Doctor / Main Admin Login
 * POST /api/auth/staff-login
 */
export const staffLogin = async (req, res, next) => {
  try {
    const { identifier, username, email, password } = req.body;
    const resolvedIdentifier = identifier || username || email;

    const ipAddress = req.ip || req.connection.remoteAddress;
    const userAgent = req.headers['user-agent'];

    const result = await authService.loginStaff({
      identifier: resolvedIdentifier,
      password,
      ipAddress,
      userAgent
    });

    // Set HttpOnly session cookie
    res.cookie(SESSION_COOKIE_NAME, result.token, getSessionCookieOptions());

    return sendSuccess(res, 'Staff authenticated successfully', result, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Logout
 * POST /api/auth/logout
 */
export const logout = async (req, res, next) => {
  try {
    if (req.user) {
      await logAuditEvent({
        actorId: req.user._id,
        actorName: req.user.fullName,
        actorRole: req.user.role,
        action: AUDIT_ACTIONS.LOGOUT,
        details: `User signed out cleanly`,
        ipAddress: req.ip || req.connection.remoteAddress,
        userAgent: req.headers['user-agent'],
        status: 'SUCCESS'
      });
    }

    // Invalidate HttpOnly cookie
    res.clearCookie(SESSION_COOKIE_NAME, getClearCookieOptions());

    return sendSuccess(res, 'Signed out successfully. Session invalidated.', null, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Get current profile (Requires authenticateUser)
 * GET /api/auth/me
 */
export const getMe = async (req, res, next) => {
  try {
    const profile = await authService.getProfileById(req.user._id);
    return sendSuccess(res, 'Authenticated profile retrieved', profile, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Change Password
 * POST /api/auth/change-password (Requires authenticateUser)
 */
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const ipAddress = req.ip || req.connection.remoteAddress;
    const userAgent = req.headers['user-agent'];

    const result = await authService.changePassword({
      userId: req.user._id,
      currentPassword,
      newPassword,
      ipAddress,
      userAgent
    });

    // Rotate session cookie
    res.cookie(SESSION_COOKIE_NAME, result.token, getSessionCookieOptions());

    return sendSuccess(res, 'Password changed successfully.', result, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Explicit block for public registration
 * POST /api/auth/register
 */
export const blockPublicRegistration = (req, res) => {
  return sendError(
    res,
    'Public patient self-registration is disabled. All patient and staff accounts are provisioned in-person at hospital reception or by the Medical Director.',
    403,
    'PUBLIC_REGISTRATION_DISABLED'
  );
};
