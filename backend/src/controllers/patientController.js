import { User, USER_ROLES, ACCOUNT_STATUSES } from '../models/User.js';
import { logAuditEvent, AUDIT_ACTIONS } from '../models/AuditLog.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';
import bcrypt from 'bcryptjs';

/**
 * Helper: Validate 10-digit Indian mobile phone number
 */
const isValidIndianPhone = (phone) => {
  return /^[6-9]\d{9}$/.test(phone);
};

/**
 * Helper: Validate email format
 */
const isValidEmail = (email) => {
  return /^\S+@\S+\.\S+$/.test(email);
};

/**
 * Register / Create a new Patient
 * POST /api/patients
 * Accessible by: MAIN_ADMIN, STAFF
 */
export const registerPatient = async (req, res, next) => {
  try {
    const {
      fullName,
      phoneNumber,
      email,
      dob,
      age,
      gender,
      address,
      city,
      emergencyContactName,
      emergencyContactPhone,
      notes,
      customPatientId
    } = req.body;

    // 1. Validate Required Fields
    if (!fullName || !fullName.trim()) {
      return sendError(res, 'Patient full name is required.', 400, 'VALIDATION_FAILED');
    }

    if (!phoneNumber || !phoneNumber.trim()) {
      return sendError(res, 'Patient mobile phone number is required.', 400, 'VALIDATION_FAILED');
    }

    const cleanPhone = phoneNumber.replace(/\D/g, '');
    if (!isValidIndianPhone(cleanPhone)) {
      return sendError(res, 'Please provide a valid 10-digit Indian mobile phone number starting with 6-9.', 400, 'VALIDATION_FAILED');
    }

    // Require either Date of Birth OR Age
    if (!dob && (age === undefined || age === null || age === '')) {
      return sendError(res, 'Either Date of Birth or Age must be provided.', 400, 'VALIDATION_FAILED');
    }

    // Validate email format if provided
    if (email && email.trim() && !isValidEmail(email.trim())) {
      return sendError(res, 'Please provide a valid email address.', 400, 'VALIDATION_FAILED');
    }

    // Validate emergency contact phone if provided
    if (emergencyContactPhone && emergencyContactPhone.trim()) {
      const cleanEmergPhone = emergencyContactPhone.replace(/\D/g, '');
      if (!isValidIndianPhone(cleanEmergPhone)) {
        return sendError(res, 'Emergency contact number must be a valid 10-digit Indian phone number.', 400, 'VALIDATION_FAILED');
      }
    }

    // 2. Check for Duplicate Mobile Phone or Email
    const duplicatePhone = await User.findOne({ phoneNumber: cleanPhone });
    if (duplicatePhone) {
      return sendError(res, `A patient with mobile number ${cleanPhone} is already registered (${duplicatePhone.patientId || duplicatePhone.fullName}).`, 409, 'DUPLICATE_PHONE');
    }

    if (email && email.trim()) {
      const duplicateEmail = await User.findOne({ email: email.trim().toLowerCase() });
      if (duplicateEmail) {
        return sendError(res, `A user with email ${email.trim()} is already registered.`, 409, 'DUPLICATE_EMAIL');
      }
    }

    // 3. Generate or Validate Unique Patient MRN / ID
    let patientId = customPatientId?.trim().toUpperCase();
    if (patientId) {
      const existingId = await User.findOne({ patientId });
      if (existingId) {
        return sendError(res, `Patient ID ${patientId} is already in use.`, 409, 'DUPLICATE_PATIENT_ID');
      }
    } else {
      const year = new Date().getFullYear();
      const count = await User.countDocuments({ role: USER_ROLES.PATIENT });
      patientId = `BNH-PAT-${year}-${String(count + 1).padStart(3, '0')}`;
      
      // Ensure generated ID is strictly unique
      let idCollision = await User.findOne({ patientId });
      let counter = count + 1;
      while (idCollision) {
        counter++;
        patientId = `BNH-PAT-${year}-${String(counter).padStart(3, '0')}`;
        idCollision = await User.findOne({ patientId });
      }
    }

    // 4. Generate Unique Username
    const firstName = fullName.trim().split(' ')[0].toLowerCase().replace(/[^a-z0-9]/g, '') || 'patient';
    let baseUser = firstName.length >= 3 ? firstName : `${firstName}${cleanPhone.slice(-4)}`;
    let username = `${baseUser}${cleanPhone.slice(-4)}`;
    
    // Check if plain baseUser is available
    const plainTaken = await User.findOne({ username: baseUser });
    if (!plainTaken && baseUser.length >= 3) {
      username = baseUser;
    } else {
      const collision = await User.findOne({ username });
      if (collision) {
        username = `${baseUser}${cleanPhone.slice(-4)}${Math.floor(10 + Math.random() * 90)}`;
      }
    }

    // 5. Generate Secure Temporary Password for Handover
    // Formula: firstName + (DOB 4-digit year OR mobile last 4 digits)
    let suffix = cleanPhone.slice(-4);
    if (dob && typeof dob === 'string' && dob.trim()) {
      const yearMatch = dob.match(/(19\d{2}|20\d{2})/);
      const cleanDob = dob.replace(/\D/g, '');
      if (yearMatch) {
        suffix = yearMatch[1];
      } else if (cleanDob.length >= 4) {
        suffix = cleanDob.slice(-4);
      }
    }
    const rawTemporaryPassword = `${firstName}${suffix}`;

    // Compute age if DOB is provided and age is not
    let resolvedAge = age ? parseInt(age, 10) : undefined;
    if (!resolvedAge && dob) {
      const yearMatch = dob.match(/(19\d{2}|20\d{2})/);
      if (yearMatch) {
        resolvedAge = new Date().getFullYear() - parseInt(yearMatch[1], 10);
      }
    }

    // 6. Create Patient Document
    const newPatient = new User({
      fullName: fullName.trim(),
      patientId,
      username,
      phoneNumber: cleanPhone,
      email: email?.trim().toLowerCase() || undefined,
      passwordHash: rawTemporaryPassword, // Hashed by User pre-save hook with bcrypt salt 12
      portalPassword: rawTemporaryPassword, // Stored for staff & admin record assistance
      role: USER_ROLES.PATIENT,
      status: ACCOUNT_STATUSES.ACTIVE,
      passwordChangeRequired: true, // Requires patient to set permanent password on first login
      dob: dob?.trim() || undefined,
      age: resolvedAge,
      gender: gender || 'Prefer not to say',
      address: address?.trim() || undefined,
      city: city?.trim() || undefined,
      emergencyContactName: emergencyContactName?.trim() || undefined,
      emergencyContactPhone: emergencyContactPhone?.replace(/\D/g, '') || undefined,
      notes: notes?.trim() || undefined
    });

    await newPatient.save();

    // 7. Audit Logging
    await logAuditEvent({
      actorId: req.user._id,
      actorName: req.user.fullName,
      actorRole: req.user.role,
      action: AUDIT_ACTIONS.PATIENT_CREATED,
      module: 'PATIENT_MANAGEMENT',
      recordRef: newPatient.patientId,
      details: `Patient record created: ${newPatient.fullName} (${newPatient.patientId}) by ${req.user.fullName} (${req.user.role})`,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.headers['user-agent'],
      status: 'SUCCESS'
    });

    return sendSuccess(res, 'Patient registered successfully.', {
      patient: newPatient.toJSON(),
      portalCredentials: {
        fullName: newPatient.fullName,
        patientId: newPatient.patientId,
        username: newPatient.username,
        phoneNumber: newPatient.phoneNumber,
        initialPassword: rawTemporaryPassword,
        passwordChangeRequired: true,
        note: 'Provide this initial credential slip to the patient for portal assessment access.'
      }
    }, 201);
  } catch (error) {
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern || {})[0] || 'field';
      return sendError(res, `A patient record with this ${field} already exists.`, 409, 'DUPLICATE_PATIENT');
    }
    next(error);
  }
};

/**
 * List registered patients with search, status filtering, and pagination
 * GET /api/patients
 * Accessible by: MAIN_ADMIN, STAFF
 */
export const listPatients = async (req, res, next) => {
  try {
    const { search, status, page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    const filter = { role: USER_ROLES.PATIENT };

    // Status filter
    if (status && status !== 'ALL') {
      filter.status = status.toUpperCase();
    }

    // Search query across Name, Patient ID, Mobile Phone, and Email
    if (search && search.trim()) {
      const q = search.trim();
      filter.$or = [
        { fullName: { $regex: q, $options: 'i' } },
        { patientId: { $regex: q, $options: 'i' } },
        { phoneNumber: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
        { username: { $regex: q, $options: 'i' } }
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const sortDirection = sortOrder === 'asc' ? 1 : -1;
    const sortOptions = { [sortBy]: sortDirection };

    const [total, patients] = await Promise.all([
      User.countDocuments(filter),
      User.find(filter)
        .select('-passwordHash')
        .sort(sortOptions)
        .skip(skip)
        .limit(limitNum)
    ]);

    const totalPages = Math.ceil(total / limitNum) || 1;

    return sendSuccess(res, 'Patients retrieved successfully.', {
      patients: patients.map(p => p.toJSON()),
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1
      }
    }, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Get single patient profile
 * GET /api/patients/:id
 * Accessible by: MAIN_ADMIN, STAFF, or the PATIENT themselves (only if :id is their own id)
 */
export const getPatientById = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Security Check: If requester is a PATIENT, enforce they can only access their own record
    if (req.user.role === USER_ROLES.PATIENT) {
      const isSelf = req.user._id.toString() === id || req.user.patientId === id.toUpperCase();
      if (!isSelf) {
        await logAuditEvent({
          actorId: req.user._id,
          actorName: req.user.fullName,
          actorRole: req.user.role,
          action: AUDIT_ACTIONS.UNAUTHORIZED_ACCESS,
          module: 'PATIENT_PROFILE',
          recordRef: id,
          details: `Patient attempted to access another patient's profile: ${id}`,
          ipAddress: req.ip || req.connection.remoteAddress,
          userAgent: req.headers['user-agent'],
          status: 'WARNING'
        });

        return sendError(
          res,
          'Access denied: You are only permitted to view your own patient profile.',
          403,
          'INSUFFICIENT_PERMISSIONS'
        );
      }
    }

    // Find by ObjectId or patientId
    const query = { role: USER_ROLES.PATIENT };
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      query.$or = [{ _id: id }, { patientId: id.toUpperCase() }];
    } else {
      query.patientId = id.toUpperCase();
    }

    const patient = await User.findOne(query).select('-passwordHash');

    if (!patient) {
      return sendError(res, 'Patient profile record not found.', 404, 'NOT_FOUND');
    }

    return sendSuccess(res, 'Patient profile retrieved successfully.', patient.toJSON(), 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Update patient details
 * PUT /api/patients/:id
 * Accessible by: MAIN_ADMIN, STAFF (or PATIENT updating limited personal fields)
 */
export const updatePatient = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Security Check: If requester is a PATIENT, enforce they can only update their own record
    if (req.user.role === USER_ROLES.PATIENT) {
      const isSelf = req.user._id.toString() === id || req.user.patientId === id.toUpperCase();
      if (!isSelf) {
        return sendError(
          res,
          'Access denied: You are only permitted to update your own personal information.',
          403,
          'INSUFFICIENT_PERMISSIONS'
        );
      }
    }

    const query = { role: USER_ROLES.PATIENT };
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      query.$or = [{ _id: id }, { patientId: id.toUpperCase() }];
    } else {
      query.patientId = id.toUpperCase();
    }

    const patient = await User.findOne(query);
    if (!patient) {
      return sendError(res, 'Patient record not found.', 404, 'NOT_FOUND');
    }

    const {
      fullName,
      phoneNumber,
      email,
      dob,
      age,
      gender,
      address,
      city,
      emergencyContactName,
      emergencyContactPhone,
      notes
    } = req.body;

    // If PATIENT is updating: only permit personal contact fields
    if (req.user.role === USER_ROLES.PATIENT) {
      if (address !== undefined) patient.address = address.trim();
      if (city !== undefined) patient.city = city.trim();
      if (emergencyContactName !== undefined) patient.emergencyContactName = emergencyContactName.trim();
      if (emergencyContactPhone !== undefined) {
        const cleanPhone = emergencyContactPhone.replace(/\D/g, '');
        if (cleanPhone && !isValidIndianPhone(cleanPhone)) {
          return sendError(res, 'Emergency contact must be a valid 10-digit mobile number.', 400, 'VALIDATION_FAILED');
        }
        patient.emergencyContactPhone = cleanPhone || undefined;
      }
    } else {
      // STAFF or MAIN_ADMIN can update full administrative profile
      if (fullName && fullName.trim()) patient.fullName = fullName.trim();
      
      if (phoneNumber && phoneNumber.trim()) {
        const cleanPhone = phoneNumber.replace(/\D/g, '');
        if (!isValidIndianPhone(cleanPhone)) {
          return sendError(res, 'Mobile number must be a valid 10-digit number.', 400, 'VALIDATION_FAILED');
        }
        // Check for duplicate phone
        if (cleanPhone !== patient.phoneNumber) {
          const duplicate = await User.findOne({ phoneNumber: cleanPhone, _id: { $ne: patient._id } });
          if (duplicate) {
            return sendError(res, `Mobile number ${cleanPhone} is already registered to another patient.`, 409, 'DUPLICATE_PHONE');
          }
          patient.phoneNumber = cleanPhone;
        }
      }

      if (email !== undefined) {
        const cleanEmail = email?.trim().toLowerCase();
        if (cleanEmail && !isValidEmail(cleanEmail)) {
          return sendError(res, 'Please provide a valid email address.', 400, 'VALIDATION_FAILED');
        }
        if (cleanEmail && cleanEmail !== patient.email) {
          const duplicate = await User.findOne({ email: cleanEmail, _id: { $ne: patient._id } });
          if (duplicate) {
            return sendError(res, `Email ${cleanEmail} is already registered to another user.`, 409, 'DUPLICATE_EMAIL');
          }
          patient.email = cleanEmail;
        } else if (!cleanEmail) {
          patient.email = undefined;
        }
      }

      if (dob !== undefined) patient.dob = dob?.trim() || undefined;
      if (age !== undefined) patient.age = age ? parseInt(age, 10) : undefined;
      if (gender && ['Male', 'Female', 'Other', 'Prefer not to say'].includes(gender)) {
        patient.gender = gender;
      }
      if (address !== undefined) patient.address = address?.trim() || undefined;
      if (city !== undefined) patient.city = city?.trim() || undefined;
      if (emergencyContactName !== undefined) patient.emergencyContactName = emergencyContactName?.trim() || undefined;
      if (emergencyContactPhone !== undefined) {
        const cleanP = emergencyContactPhone?.replace(/\D/g, '');
        if (cleanP && !isValidIndianPhone(cleanP)) {
          return sendError(res, 'Emergency contact phone must be 10 digits.', 400, 'VALIDATION_FAILED');
        }
        patient.emergencyContactPhone = cleanP || undefined;
      }
      if (notes !== undefined) patient.notes = notes?.trim() || undefined;
      if (req.body.portalPassword || req.body.password) {
        const newPwd = (req.body.portalPassword || req.body.password).trim();
        if (newPwd.length >= 6) {
          patient.portalPassword = newPwd;
          patient.passwordHash = newPwd;
        }
      }
    }

    await patient.save();

    await logAuditEvent({
      actorId: req.user._id,
      actorName: req.user.fullName,
      actorRole: req.user.role,
      action: AUDIT_ACTIONS.PATIENT_UPDATED,
      module: 'PATIENT_MANAGEMENT',
      recordRef: patient.patientId,
      details: `Patient record updated: ${patient.fullName} (${patient.patientId}) by ${req.user.fullName}`,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.headers['user-agent'],
      status: 'SUCCESS'
    });

    return sendSuccess(res, 'Patient details updated successfully.', patient.toJSON(), 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Toggle or set patient account status (ACTIVE <-> INACTIVE)
 * PATCH /api/patients/:id/status
 * Accessible by: MAIN_ADMIN, STAFF
 */
export const togglePatientStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const query = { role: USER_ROLES.PATIENT };
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      query.$or = [{ _id: id }, { patientId: id.toUpperCase() }];
    } else {
      query.patientId = id.toUpperCase();
    }

    const patient = await User.findOne(query);
    if (!patient) {
      return sendError(res, 'Patient record not found.', 404, 'NOT_FOUND');
    }

    // Determine target status
    let targetStatus;
    if (status) {
      const upper = status.toUpperCase();
      if (![ACCOUNT_STATUSES.ACTIVE, ACCOUNT_STATUSES.INACTIVE].includes(upper)) {
        return sendError(res, `Invalid status. Must be ACTIVE or INACTIVE.`, 400, 'VALIDATION_FAILED');
      }
      targetStatus = upper;
    } else {
      // Toggle
      targetStatus = patient.status === ACCOUNT_STATUSES.ACTIVE ? ACCOUNT_STATUSES.INACTIVE : ACCOUNT_STATUSES.ACTIVE;
    }

    const previousStatus = patient.status;
    patient.status = targetStatus;
    await patient.save();

    const auditAction = targetStatus === ACCOUNT_STATUSES.ACTIVE 
      ? AUDIT_ACTIONS.PATIENT_ACTIVATED 
      : AUDIT_ACTIONS.PATIENT_DEACTIVATED;

    await logAuditEvent({
      actorId: req.user._id,
      actorName: req.user.fullName,
      actorRole: req.user.role,
      action: auditAction,
      module: 'PATIENT_MANAGEMENT',
      recordRef: patient.patientId,
      details: `Patient status changed from [${previousStatus}] to [${targetStatus}] for ${patient.fullName} (${patient.patientId}) by ${req.user.fullName}`,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.headers['user-agent'],
      status: 'SUCCESS'
    });

    return sendSuccess(res, `Patient account is now ${targetStatus.toLowerCase()}.`, {
      patientId: patient.patientId,
      fullName: patient.fullName,
      status: patient.status
    }, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Reset a Patient's Password
 * POST /api/patients/:id/reset-password
 * Accessible by: MAIN_ADMIN, STAFF
 */
export const resetPatientPassword = async (req, res, next) => {
  try {
    const { id } = req.params;

    const query = { role: USER_ROLES.PATIENT };
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      query.$or = [{ _id: id }, { patientId: id.toUpperCase() }];
    } else {
      query.patientId = id.toUpperCase();
    }

    const patient = await User.findOne(query);
    if (!patient) {
      return sendError(res, 'Patient record not found.', 404, 'NOT_FOUND');
    }

    // Generate secure temporary password
    const cleanPhone = (patient.phoneNumber || '').replace(/\D/g, '');
    const phoneSuffix = cleanPhone.slice(-4) || '2026';
    const firstName = patient.fullName.trim().split(' ')[0].toLowerCase().replace(/[^a-z0-9]/g, '') || 'patient';
    
    // Add random 2-digit entropy for reset passwords to ensure novelty
    const randomEntropy = Math.floor(10 + Math.random() * 90);
    const newTemporaryPassword = `${firstName}${phoneSuffix}${randomEntropy}`;

    patient.passwordHash = newTemporaryPassword; // Pre-save hook hashes with bcrypt salt 12
    patient.portalPassword = newTemporaryPassword; // Stored so staff/admin can assist patient if forgotten
    patient.passwordChangeRequired = true; // Force password change on next login
    await patient.save();

    await logAuditEvent({
      actorId: req.user._id,
      actorName: req.user.fullName,
      actorRole: req.user.role,
      action: AUDIT_ACTIONS.PATIENT_PASSWORD_RESET,
      module: 'PATIENT_MANAGEMENT',
      recordRef: patient.patientId,
      details: `Password reset initiated for patient ${patient.fullName} (${patient.patientId}) by staff ${req.user.fullName}`,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.headers['user-agent'],
      status: 'SUCCESS'
    });

    return sendSuccess(res, `Password reset successfully for "${patient.fullName}".`, {
      patientId: patient.patientId,
      username: patient.username,
      temporaryPassword: newTemporaryPassword,
      passwordChangeRequired: true,
      handoverNotice: 'Provide this new temporary password to the patient. They will be required to change it upon first login.'
    }, 200);
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a Patient Record
 * DELETE /api/patients/:id
 * Accessible by: MAIN_ADMIN, STAFF
 */
export const deletePatient = async (req, res, next) => {
  try {
    const { id } = req.params;

    const query = { role: USER_ROLES.PATIENT };
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      query.$or = [{ _id: id }, { patientId: id.toUpperCase() }];
    } else {
      query.patientId = id.toUpperCase();
    }

    const patient = await User.findOne(query);
    if (!patient) {
      return sendError(res, 'Patient record not found.', 404, 'NOT_FOUND');
    }

    await User.findByIdAndDelete(patient._id);

    await logAuditEvent({
      actorId: req.user._id,
      actorName: req.user.fullName,
      actorRole: req.user.role,
      action: AUDIT_ACTIONS.PATIENT_DELETED,
      module: 'PATIENT_MANAGEMENT',
      recordRef: patient.patientId || patient._id.toString(),
      details: `Patient record permanently deleted: ${patient.fullName} (${patient.patientId}) by ${req.user.fullName}`,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.headers['user-agent'],
      status: 'SUCCESS'
    });

    return sendSuccess(res, `Patient record for "${patient.fullName}" was removed.`, { id: patient._id }, 200);
  } catch (error) {
    next(error);
  }
};
