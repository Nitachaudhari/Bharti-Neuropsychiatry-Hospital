import crypto from 'crypto';
import { User, USER_ROLES, ACCOUNT_STATUSES } from '../models/User.js';
import { logAuditEvent, AUDIT_ACTIONS } from '../models/AuditLog.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

/**
 * Generate high-entropy temporary password conforming to complexity rules
 */
const generateTempPassword = () => {
  const randomChars = crypto.randomBytes(4).toString('hex');
  return `Staff@${randomChars}9!`;
};

/**
 * List all staff and administrators (Requires MAIN_ADMIN)
 * GET /api/staff
 */
export const listStaff = async (req, res, next) => {
  try {
    const staffMembers = await User.find({
      role: { $in: [USER_ROLES.STAFF, USER_ROLES.MAIN_ADMIN] }
    })
      .select('-passwordHash')
      .sort({ role: 1, createdAt: -1 });

    return sendSuccess(res, 'Staff roster retrieved', staffMembers, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Create a new Staff account (Requires MAIN_ADMIN)
 * POST /api/staff
 */
export const createStaff = async (req, res, next) => {
  try {
    const { fullName, email, username, department, designation, phoneNumber } = req.body;

    if (!fullName || !email) {
      return sendError(res, 'Full name and official email are required.', 400, 'VALIDATION_FAILED');
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanUsername = (username || cleanEmail.split('@')[0]).trim().toLowerCase();

    // Check duplicate email
    const existingEmail = await User.findOne({ email: cleanEmail });
    if (existingEmail) {
      return sendError(res, 'A staff member with this email address already exists.', 409, 'DUPLICATE_EMAIL');
    }

    // Check duplicate username
    const existingUser = await User.findOne({ username: cleanUsername });
    if (existingUser) {
      return sendError(res, 'A staff member with this username already exists.', 409, 'DUPLICATE_USERNAME');
    }

    // Auto-generate staff badge ID
    const totalStaffCount = await User.countDocuments({ role: { $in: [USER_ROLES.STAFF, USER_ROLES.MAIN_ADMIN] } });
    const staffId = `BNH-STF-${String(totalStaffCount + 1).padStart(3, '0')}`;

    // Generate secure one-time temporary password
    const temporaryPassword = generateTempPassword();

    const newStaff = new User({
      fullName: fullName.trim(),
      email: cleanEmail,
      username: cleanUsername,
      staffId,
      passwordHash: temporaryPassword, // Hashed by User pre-save hook with bcrypt salt 12
      role: USER_ROLES.STAFF, // Only STAFF can be created
      status: ACCOUNT_STATUSES.ACTIVE,
      passwordChangeRequired: true,
      department: department?.trim() || 'Psychological Assessment & Clinic',
      designation: designation?.trim() || 'Clinical Staff Member',
      phoneNumber: phoneNumber?.trim() || undefined
    });

    await newStaff.save();

    await logAuditEvent({
      actorId: req.user._id,
      actorName: req.user.fullName,
      actorRole: req.user.role,
      action: AUDIT_ACTIONS.STAFF_CREATED,
      module: 'STAFF_MANAGEMENT',
      recordRef: newStaff.staffId,
      details: `Staff member created: ${newStaff.fullName} (${newStaff.staffId}) by ${req.user.fullName}`,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.headers['user-agent'],
      status: 'SUCCESS'
    });

    return sendSuccess(res, 'Staff account created successfully', {
      staff: newStaff.toJSON(),
      temporaryPassword // Returned once to Main Admin for secure transmission
    }, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Toggle Staff Status (ACTIVE <-> INACTIVE) (Requires MAIN_ADMIN)
 * PATCH /api/staff/:id/status
 */
export const toggleStaffStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const targetStaff = await User.findById(id);

    if (!targetStaff) {
      return sendError(res, 'Staff member record not found.', 404, 'NOT_FOUND');
    }

    // Safeguard: Medical Director cannot be deactivated
    if (targetStaff.role === USER_ROLES.MAIN_ADMIN) {
      return sendError(res, 'Security rule: The Main Administrator account cannot be deactivated.', 403, 'MAIN_ADMIN_IMMUTABLE');
    }

    const newStatus = targetStaff.status === ACCOUNT_STATUSES.ACTIVE 
      ? ACCOUNT_STATUSES.INACTIVE 
      : ACCOUNT_STATUSES.ACTIVE;

    targetStaff.status = newStatus;
    await targetStaff.save();

    const auditAction = newStatus === ACCOUNT_STATUSES.ACTIVE 
      ? AUDIT_ACTIONS.STAFF_ACTIVATED 
      : AUDIT_ACTIONS.STAFF_DEACTIVATED;

    await logAuditEvent({
      actorId: req.user._id,
      actorName: req.user.fullName,
      actorRole: req.user.role,
      action: auditAction,
      module: 'STAFF_MANAGEMENT',
      recordRef: targetStaff.staffId || targetStaff._id.toString(),
      details: `Staff member ${targetStaff.fullName} status changed to ${newStatus}`,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.headers['user-agent'],
      status: 'SUCCESS'
    });

    return sendSuccess(res, `Staff member status updated to ${newStatus}`, {
      id: targetStaff._id,
      status: targetStaff.status
    }, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Reset Staff Password (Requires MAIN_ADMIN)
 * POST /api/staff/:id/reset-password
 */
export const resetStaffPassword = async (req, res, next) => {
  try {
    const { id } = req.params;
    const targetStaff = await User.findById(id);

    if (!targetStaff) {
      return sendError(res, 'Staff member record not found.', 404, 'NOT_FOUND');
    }

    // Main admin password can only be changed by main admin themselves via change-password
    if (targetStaff.role === USER_ROLES.MAIN_ADMIN && targetStaff._id.toString() !== req.user._id.toString()) {
      return sendError(res, 'Cannot reset password for another Main Administrator.', 403, 'UNAUTHORIZED');
    }

    const temporaryPassword = generateTempPassword();

    targetStaff.passwordHash = temporaryPassword; // Hashed by pre-save hook
    targetStaff.passwordChangeRequired = true;
    targetStaff.failedLoginAttempts = 0;
    if (targetStaff.status === ACCOUNT_STATUSES.LOCKED) {
      targetStaff.status = ACCOUNT_STATUSES.ACTIVE;
    }
    await targetStaff.save();

    await logAuditEvent({
      actorId: req.user._id,
      actorName: req.user.fullName,
      actorRole: req.user.role,
      action: AUDIT_ACTIONS.PASSWORD_RESET,
      module: 'STAFF_MANAGEMENT',
      recordRef: targetStaff.staffId || targetStaff._id.toString(),
      details: `Password reset issued for ${targetStaff.fullName} (${targetStaff.staffId})`,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.headers['user-agent'],
      status: 'SUCCESS'
    });

    return sendSuccess(res, 'Staff temporary password generated successfully', {
      staffId: targetStaff.staffId,
      temporaryPassword // Returned once to Main Admin
    }, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a Staff account (Requires MAIN_ADMIN)
 * DELETE /api/staff/:id
 */
export const deleteStaff = async (req, res, next) => {
  try {
    const { id } = req.params;
    const targetStaff = await User.findById(id);

    if (!targetStaff) {
      return sendError(res, 'Staff member record not found.', 404, 'NOT_FOUND');
    }

    // Safeguard: Medical Director / Main Admin cannot be deleted
    if (targetStaff.role === USER_ROLES.MAIN_ADMIN) {
      return sendError(res, 'Security rule: The Main Administrator / Medical Director account cannot be deleted.', 403, 'MAIN_ADMIN_IMMUTABLE');
    }

    await User.findByIdAndDelete(id);

    await logAuditEvent({
      actorId: req.user._id,
      actorName: req.user.fullName,
      actorRole: req.user.role,
      action: AUDIT_ACTIONS.STAFF_DELETED,
      module: 'STAFF_MANAGEMENT',
      recordRef: targetStaff.staffId || targetStaff._id.toString(),
      details: `Staff member deleted: ${targetStaff.fullName} (${targetStaff.staffId || targetStaff.username}) by ${req.user.fullName}`,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.headers['user-agent'],
      status: 'SUCCESS'
    });

    return sendSuccess(res, `Staff member "${targetStaff.fullName}" was deleted successfully.`, {
      id: targetStaff._id,
      fullName: targetStaff.fullName
    }, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Update Staff Details (Requires MAIN_ADMIN)
 * PUT /api/staff/:id or PATCH /api/staff/:id
 */
export const updateStaff = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { fullName, email, phoneNumber, department, designation, status } = req.body;

    const targetStaff = await User.findById(id);
    if (!targetStaff) {
      return sendError(res, 'Staff member record not found.', 404, 'NOT_FOUND');
    }

    if (fullName && fullName.trim()) {
      targetStaff.fullName = fullName.trim();
    }

    if (email && email.trim()) {
      const cleanEmail = email.trim().toLowerCase();
      if (cleanEmail !== targetStaff.email) {
        const existing = await User.findOne({ email: cleanEmail, _id: { $ne: id } });
        if (existing) {
          return sendError(res, 'Another account with this email address already exists.', 409, 'DUPLICATE_EMAIL');
        }
        targetStaff.email = cleanEmail;
      }
    }

    if (phoneNumber !== undefined) {
      targetStaff.phoneNumber = phoneNumber ? phoneNumber.trim() : undefined;
    }

    if (department !== undefined) {
      targetStaff.department = department ? department.trim() : undefined;
    }

    if (designation !== undefined) {
      targetStaff.designation = designation ? designation.trim() : undefined;
    }

    // Status can only be changed if not main admin
    if (status && targetStaff.role !== USER_ROLES.MAIN_ADMIN) {
      targetStaff.status = status;
    }

    await targetStaff.save();

    await logAuditEvent({
      actorId: req.user._id,
      actorName: req.user.fullName,
      actorRole: req.user.role,
      action: AUDIT_ACTIONS.STAFF_UPDATED,
      module: 'STAFF_MANAGEMENT',
      recordRef: targetStaff.staffId || targetStaff._id.toString(),
      details: `Staff member details updated: ${targetStaff.fullName} (${targetStaff.staffId || targetStaff.username}) by ${req.user.fullName}`,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.headers['user-agent'],
      status: 'SUCCESS'
    });

    return sendSuccess(res, `Staff details for "${targetStaff.fullName}" updated successfully.`, {
      staff: targetStaff.toJSON()
    }, 200);
  } catch (error) {
    next(error);
  }
};
