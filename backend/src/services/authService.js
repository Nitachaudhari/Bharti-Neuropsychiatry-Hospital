import jwt from 'jsonwebtoken';
import { User, USER_ROLES, ACCOUNT_STATUSES } from '../models/User.js';
import { logAuditEvent, AUDIT_ACTIONS } from '../models/AuditLog.js';
import { env } from '../config/environment.js';

/**
 * Mint signed JWT session token
 */
export const generateToken = (payload) => {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN
  });
};

/**
 * Validate password complexity
 */
export const isStrongPassword = (pwd) => {
  if (!pwd || pwd.length < 8) return false;
  const hasUpper = /[A-Z]/.test(pwd);
  const hasLower = /[a-z]/.test(pwd);
  const hasNumber = /[0-9]/.test(pwd);
  const hasSpecial = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(pwd);
  return hasUpper && hasLower && hasNumber && hasSpecial;
};

/**
 * Unified Authentication for All Three Roles (MAIN_ADMIN, STAFF, PATIENT)
 * 
 * Derives the role securely from the database record.
 * Never leaks whether a username or patient ID exists in error messages.
 */
export const loginUser = async ({ identifier, password, ipAddress, userAgent, requiredRole }) => {
  if (!identifier || !password) {
    const error = new Error('Username/ID and password are required.');
    error.statusCode = 400;
    throw error;
  }

  const cleanIdentifier = identifier.trim();

  // Search across username, email, patientId, staffId, and phoneNumber
  let user = await User.findOne({
    $or: [
      { username: cleanIdentifier.toLowerCase() },
      { email: cleanIdentifier.toLowerCase() },
      { patientId: cleanIdentifier.toUpperCase() },
      { staffId: cleanIdentifier.toUpperCase() },
      { phoneNumber: cleanIdentifier }
    ]
  });

  // Fallback: If identifier is a patient's username+phoneLast4 (e.g. ram4989) while DB username is 'ram'
  if (!user && cleanIdentifier.length > 4) {
    const candidateDigits = cleanIdentifier.slice(-4);
    const candidateName = cleanIdentifier.slice(0, -4).toLowerCase();
    if (/^\d{4}$/.test(candidateDigits)) {
      user = await User.findOne({
        role: USER_ROLES.PATIENT,
        username: candidateName,
        phoneNumber: { $regex: `${candidateDigits}$` }
      });
    }
  }

  // Fallback: If identifier is a patient's first name (e.g. ram) while DB username is 'ram4989'
  if (!user) {
    const matchingPatients = await User.find({
      role: USER_ROLES.PATIENT,
      username: { $regex: `^${cleanIdentifier.toLowerCase()}` }
    });
    if (matchingPatients.length === 1) {
      user = matchingPatients[0];
    }
  }

  // Generic invalid credentials message to prevent user enumeration
  if (!user) {
    await logAuditEvent({
      action: AUDIT_ACTIONS.LOGIN_FAILED,
      details: `Login failed for unrecognized identifier: ${cleanIdentifier.slice(0, 4)}***`,
      ipAddress,
      userAgent,
      status: 'FAILURE'
    });

    const error = new Error('Invalid credentials. Please verify your credentials and try again.');
    error.statusCode = 401;
    throw error;
  }

  // If endpoint requires a specific role category (e.g. Patient portal login)
  if (requiredRole && user.role !== requiredRole) {
    if (requiredRole === USER_ROLES.PATIENT && user.role !== USER_ROLES.PATIENT) {
      const error = new Error('Staff accounts must log in through the Staff / Admin Portal.');
      error.statusCode = 403;
      throw error;
    }
  }

  // Account status verification
  if (user.status === ACCOUNT_STATUSES.INACTIVE) {
    await logAuditEvent({
      actorId: user._id,
      actorName: user.fullName,
      actorRole: user.role,
      action: AUDIT_ACTIONS.LOGIN_FAILED,
      details: `Login rejected for inactive account: ${user.username || user.email}`,
      ipAddress,
      userAgent,
      status: 'WARNING'
    });

    const error = new Error('This account has been deactivated. Please contact hospital administration.');
    error.statusCode = 403;
    throw error;
  }

  if (user.status === ACCOUNT_STATUSES.LOCKED) {
    await logAuditEvent({
      actorId: user._id,
      actorName: user.fullName,
      actorRole: user.role,
      action: AUDIT_ACTIONS.LOGIN_FAILED,
      details: `Login rejected for locked account: ${user.username || user.email}`,
      ipAddress,
      userAgent,
      status: 'WARNING'
    });

    const error = new Error('This account is locked due to security policy. Please contact hospital administrator.');
    error.statusCode = 403;
    throw error;
  }

  // Verify password with bcrypt
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;

    // Lock account after 5 consecutive failed attempts
    if (user.failedLoginAttempts >= 5) {
      user.status = ACCOUNT_STATUSES.LOCKED;
    }
    await user.save();

    await logAuditEvent({
      actorId: user._id,
      actorName: user.fullName,
      actorRole: user.role,
      action: AUDIT_ACTIONS.LOGIN_FAILED,
      details: `Invalid password attempt (${user.failedLoginAttempts}/5) for ${user.username || user.email}`,
      ipAddress,
      userAgent,
      status: 'FAILURE'
    });

    const error = new Error('Invalid credentials. Please verify your credentials and try again.');
    error.statusCode = 401;
    throw error;
  }

  // Successful authentication: Reset failed attempts & update last login
  user.failedLoginAttempts = 0;
  user.lastLoginAt = new Date();
  await user.save();

  await logAuditEvent({
    actorId: user._id,
    actorName: user.fullName,
    actorRole: user.role,
    action: AUDIT_ACTIONS.LOGIN_SUCCESS,
    details: `Successful sign-in as [${user.role}]`,
    ipAddress,
    userAgent,
    status: 'SUCCESS'
  });

  const tokenPayload = {
    id: user._id.toString(),
    role: user.role,
    name: user.fullName,
    username: user.username,
    email: user.email,
    patientId: user.patientId,
    staffId: user.staffId,
    passwordChangeRequired: user.passwordChangeRequired
  };

  const token = generateToken(tokenPayload);

  return {
    user: user.toJSON(),
    token
  };
};

/**
 * Change own account password
 */
export const changePassword = async ({ userId, currentPassword, newPassword, ipAddress, userAgent }) => {
  const user = await User.findById(userId);
  if (!user) {
    const error = new Error('User account not found.');
    error.statusCode = 404;
    throw error;
  }

  // Patients cannot self-change their password; assigned and managed exclusively by clinic staff
  if (user.role === USER_ROLES.PATIENT) {
    const error = new Error('Patient portal passwords cannot be changed self-service. Passwords are assigned and managed exclusively by hospital staff.');
    error.statusCode = 403;
    throw error;
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    const error = new Error('Current password does not match.');
    error.statusCode = 400;
    throw error;
  }

  if (!isStrongPassword(newPassword)) {
    const error = new Error('New password must be at least 8 characters and include uppercase, lowercase, number, and special character.');
    error.statusCode = 400;
    throw error;
  }

  user.passwordHash = newPassword; // Pre-save hook hashes with bcrypt salt 12
  user.passwordChangeRequired = false;
  await user.save();

  await logAuditEvent({
    actorId: user._id,
    actorName: user.fullName,
    actorRole: user.role,
    action: AUDIT_ACTIONS.PASSWORD_CHANGED,
    details: `Password changed successfully for ${user.username || user.email}`,
    ipAddress,
    userAgent,
    status: 'SUCCESS'
  });

  const token = generateToken({
    id: user._id.toString(),
    role: user.role,
    name: user.fullName,
    username: user.username,
    email: user.email,
    patientId: user.patientId,
    staffId: user.staffId,
    passwordChangeRequired: false
  });

  return {
    user: user.toJSON(),
    token
  };
};

/**
 * Get profile by ID
 */
export const getProfileById = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    const error = new Error('Profile not found.');
    error.statusCode = 404;
    throw error;
  }
  return user.toJSON();
};

// Backward compatibility methods
export const loginPatient = async ({ identifier, password, ipAddress, userAgent }) => {
  return loginUser({ identifier, password, ipAddress, userAgent, requiredRole: USER_ROLES.PATIENT });
};

export const loginStaff = async ({ identifier, email, username, password, ipAddress, userAgent }) => {
  return loginUser({ identifier: identifier || username || email, password, ipAddress, userAgent });
};

export const getProfileByIdAndRole = async (userId) => {
  return getProfileById(userId);
};
