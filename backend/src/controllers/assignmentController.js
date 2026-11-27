import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { TestAssignment, ASSIGNMENT_STATUSES } from '../models/TestAssignment.js';
import { User, USER_ROLES, ACCOUNT_STATUSES } from '../models/User.js';
import { Test, TEST_STATUSES } from '../models/Test.js';
import { LaunchTicket } from '../models/LaunchTicket.js';
import { MapsReport } from '../modules/maps/models/MapsReport.js';
import { KieiAssessmentReport } from '../modules/kiei/models/KieiAssessmentReport.js';
import { logAuditEvent, AUDIT_ACTIONS } from '../models/AuditLog.js';
import { env } from '../config/environment.js';

/**
 * Standard API error response helper
 */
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
 * Helper to update expired assignments in bulk based on server-side UTC time
 */
const updateExpiredAssignments = async () => {
  const now = new Date();
  const expiredDocs = await TestAssignment.find({
    status: { $in: [ASSIGNMENT_STATUSES.ASSIGNED, ASSIGNMENT_STATUSES.IN_PROGRESS] },
    expiresAt: { $ne: null, $lt: now }
  });

  if (expiredDocs.length > 0) {
    await TestAssignment.updateMany(
      {
        status: { $in: [ASSIGNMENT_STATUSES.ASSIGNED, ASSIGNMENT_STATUSES.IN_PROGRESS] },
        expiresAt: { $ne: null, $lt: now }
      },
      {
        $set: { status: ASSIGNMENT_STATUSES.EXPIRED }
      }
    );

    // Audit log each auto-expired assignment
    for (const doc of expiredDocs) {
      await logAuditEvent({
        action: AUDIT_ACTIONS.ASSIGNMENT_EXPIRED,
        module: 'TEST_ASSIGNMENT',
        recordRef: doc._id.toString(),
        details: `Assignment auto-expired by server-side UTC clock: ${doc._id}`
      });
    }
  }
};

/**
 * Assign Test(s) to Patient
 * POST /api/assignments
 * Authorized: MAIN_ADMIN, STAFF
 */
export const createAssignment = async (req, res) => {
  try {
    const { patientId, testId, testIds, expiresAt, staffNotes } = req.body;

    // 1. Validate Patient existence & active status
    if (!patientId) {
      return sendError(res, 'Patient identifier is required.', 400, 'MISSING_PATIENT_ID');
    }

    const isPatientObjectId = mongoose.Types.ObjectId.isValid(patientId);
    const patientQuery = isPatientObjectId
      ? { _id: patientId }
      : { patientId: patientId.toUpperCase() };

    const patient = await User.findOne(patientQuery);
    if (!patient) {
      return sendError(res, `Patient record not found.`, 404, 'PATIENT_NOT_FOUND');
    }

    if (patient.role !== USER_ROLES.PATIENT) {
      return sendError(res, 'Tests can only be assigned to accounts with the PATIENT role.', 400, 'INVALID_PATIENT_ROLE');
    }

    if (patient.status !== ACCOUNT_STATUSES.ACTIVE) {
      return sendError(
        res,
        `Cannot assign tests to an inactive patient account (${patient.fullName} is ${patient.status}).`,
        400,
        'INACTIVE_PATIENT'
      );
    }

    // 2. Normalize test list (supports single testId or array of testIds)
    const rawTests = testIds && Array.isArray(testIds) ? testIds : [testId];
    const uniqueTestIds = [...new Set(rawTests.filter(Boolean))];

    if (uniqueTestIds.length === 0) {
      return sendError(res, 'At least one psychological assessment must be selected.', 400, 'MISSING_TEST_SELECTION');
    }

    // 3. Validate Expiry Date if provided
    let parsedExpiry = null;
    if (expiresAt) {
      parsedExpiry = new Date(expiresAt);
      if (isNaN(parsedExpiry.getTime())) {
        return sendError(res, 'Invalid expiry date format.', 400, 'INVALID_EXPIRY_DATE');
      }
      if (parsedExpiry.getTime() <= Date.now()) {
        return sendError(res, 'Assignment expiry date must be in the future (UTC).', 400, 'EXPIRY_MUST_BE_FUTURE');
      }
    }

    // 4. Validate each test and check for duplicate active assignments
    const createdAssignments = [];
    const errors = [];

    for (const tid of uniqueTestIds) {
      const isTestObjectId = mongoose.Types.ObjectId.isValid(tid);
      const testQuery = isTestObjectId ? { _id: tid } : { code: tid.toUpperCase() };

      const test = await Test.findOne(testQuery);
      if (!test) {
        errors.push(`Test identifier "${tid}" not found.`);
        continue;
      }

      if (test.status !== TEST_STATUSES.ACTIVE) {
        errors.push(`Cannot assign "${test.name}" because its status is ${test.status}. Only ACTIVE tests can be prescribed.`);
        continue;
      }

      // Check for active duplicate assignment
      const existingActive = await TestAssignment.findOne({
        patientId: patient._id,
        testId: test._id,
        status: ASSIGNMENT_STATUSES.ASSIGNED
      });

      if (existingActive) {
        errors.push(`Duplicate assignment prevented: "${patient.fullName}" already has an active assignment for "${test.name}".`);
        continue;
      }

      // Create Assignment Document
      const assignment = new TestAssignment({
        patientId: patient._id,
        testId: test._id,
        assignedBy: req.user._id,
        assignedAt: new Date(),
        expiresAt: parsedExpiry,
        status: ASSIGNMENT_STATUSES.ASSIGNED,
        staffNotes: staffNotes?.trim() || undefined
      });

      await assignment.save();
      createdAssignments.push(assignment);

      // Audit Log
      await logAuditEvent({
        actorId: req.user._id,
        actorName: req.user.fullName,
        actorRole: req.user.role,
        action: AUDIT_ACTIONS.ASSIGNMENT_CREATED,
        module: 'TEST_ASSIGNMENT',
        recordRef: assignment._id.toString(),
        details: `Assigned "${test.name}" (${test.code}) to patient "${patient.fullName}" (${patient.patientId}) by ${req.user.fullName}`,
        ipAddress: req.ip || req.connection?.remoteAddress,
        userAgent: req.headers['user-agent']
      });
    }

    if (createdAssignments.length === 0 && errors.length > 0) {
      return sendError(res, errors.join(' | '), 409, 'ASSIGNMENT_VALIDATION_FAILED', { errors });
    }

    // Populate for clean response
    const populated = await TestAssignment.find({
      _id: { $in: createdAssignments.map((a) => a._id) }
    })
      .populate('patientId', 'fullName patientId phoneNumber gender status')
      .populate('testId', 'name code category status instructions estimatedDuration')
      .populate('assignedBy', 'fullName role');

    return res.status(201).json({
      success: true,
      data: populated,
      message: `Successfully assigned ${createdAssignments.length} assessment(s) to patient ${patient.fullName}.`,
      warnings: errors.length > 0 ? errors : undefined
    });
  } catch (err) {
    return sendError(res, err.message || 'Internal error creating test assignment.', 500, 'SERVER_ERROR');
  }
};

/**
 * List All Assignments with Search, Filters & Pagination
 * GET /api/assignments
 * Authorized: MAIN_ADMIN, STAFF
 */
export const listAssignments = async (req, res) => {
  try {
    // 1. Process server-side UTC auto-expiries
    await updateExpiredAssignments();

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    const { search, status, testId, patientId } = req.query;

    const filter = {};

    // Status filter
    if (status && status !== 'ALL') {
      if (Object.values(ASSIGNMENT_STATUSES).includes(status)) {
        filter.status = status;
      }
    }

    // Specific test filter
    if (testId) {
      const isTestOid = mongoose.Types.ObjectId.isValid(testId);
      if (isTestOid) {
        filter.testId = testId;
      } else {
        const foundTest = await Test.findOne({ code: testId.toUpperCase() });
        if (foundTest) filter.testId = foundTest._id;
      }
    }

    // Specific patient filter
    if (patientId) {
      const isPatientOid = mongoose.Types.ObjectId.isValid(patientId);
      if (isPatientOid) {
        filter.patientId = patientId;
      } else {
        const foundPatient = await User.findOne({ patientId: patientId.toUpperCase() });
        if (foundPatient) filter.patientId = foundPatient._id;
      }
    }

    // Search query by patient name, MRN, or test name
    if (search && search.trim()) {
      const q = search.trim();
      const [matchingPatients, matchingTests] = await Promise.all([
        User.find({
          role: USER_ROLES.PATIENT,
          $or: [
            { fullName: { $regex: q, $options: 'i' } },
            { patientId: { $regex: q, $options: 'i' } },
            { phoneNumber: { $regex: q, $options: 'i' } }
          ]
        }).select('_id'),
        Test.find({
          $or: [
            { name: { $regex: q, $options: 'i' } },
            { code: { $regex: q, $options: 'i' } }
          ]
        }).select('_id')
      ]);

      const pIds = matchingPatients.map((p) => p._id);
      const tIds = matchingTests.map((t) => t._id);

      filter.$or = [
        { patientId: { $in: pIds } },
        { testId: { $in: tIds } }
      ];
    }

    const [assignments, total] = await Promise.all([
      TestAssignment.find(filter)
        .sort({ assignedAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('patientId', 'fullName patientId phoneNumber gender status')
        .populate('testId', 'name code category status estimatedDuration version applicationUrl')
        .populate('assignedBy', 'fullName role')
        .populate('revokedBy', 'fullName role'),
      TestAssignment.countDocuments(filter)
    ]);

    const totalPages = Math.ceil(total / limit) || 1;

    return res.status(200).json({
      success: true,
      data: {
        assignments,
        pagination: {
          total,
          page,
          limit,
          totalPages,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1
        }
      }
    });
  } catch (err) {
    return sendError(res, err.message || 'Failed to list test assignments.', 500, 'SERVER_ERROR');
  }
};

/**
 * Retrieve Single Assignment Details
 * GET /api/assignments/:id
 * Authorized: MAIN_ADMIN, STAFF
 */
export const getAssignmentById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendError(res, 'Invalid assignment identifier format.', 400, 'INVALID_ID');
    }

    const assignment = await TestAssignment.findById(id)
      .populate('patientId', 'fullName patientId phoneNumber gender city status')
      .populate('testId', 'name code category status instructions estimatedDuration version applicationUrl')
      .populate('assignedBy', 'fullName role')
      .populate('revokedBy', 'fullName role');

    if (!assignment) {
      return sendError(res, 'Assignment record not found.', 404, 'NOT_FOUND');
    }

    return res.status(200).json({
      success: true,
      data: assignment
    });
  } catch (err) {
    return sendError(res, err.message || 'Error fetching assignment details.', 500, 'SERVER_ERROR');
  }
};

/**
 * Get All Assignments for a Specific Patient
 * GET /api/assignments/patient/:patientId
 * Authorized: MAIN_ADMIN, STAFF
 */
export const getAssignmentsByPatient = async (req, res) => {
  try {
    const { patientId } = req.params;
    const isOid = mongoose.Types.ObjectId.isValid(patientId);
    const query = isOid ? { _id: patientId } : { patientId: patientId.toUpperCase() };

    const patient = await User.findOne(query);
    if (!patient) {
      return sendError(res, 'Patient not found.', 404, 'PATIENT_NOT_FOUND');
    }

    await updateExpiredAssignments();

    const assignments = await TestAssignment.find({ patientId: patient._id })
      .sort({ assignedAt: -1 })
      .populate('testId', 'name code category status estimatedDuration version')
      .populate('assignedBy', 'fullName role')
      .populate('revokedBy', 'fullName role');

    return res.status(200).json({
      success: true,
      data: {
        patient: {
          id: patient._id,
          fullName: patient.fullName,
          patientId: patient.patientId,
          status: patient.status
        },
        assignments
      }
    });
  } catch (err) {
    return sendError(res, err.message || 'Error loading patient assignments.', 500, 'SERVER_ERROR');
  }
};

/**
 * Get All Assignments for a Specific Test
 * GET /api/assignments/test/:testId
 * Authorized: MAIN_ADMIN, STAFF
 */
export const getAssignmentsByTest = async (req, res) => {
  try {
    const { testId } = req.params;
    const isOid = mongoose.Types.ObjectId.isValid(testId);
    const query = isOid ? { _id: testId } : { code: testId.toUpperCase() };

    const test = await Test.findOne(query);
    if (!test) {
      return sendError(res, 'Test not found.', 404, 'TEST_NOT_FOUND');
    }

    await updateExpiredAssignments();

    const assignments = await TestAssignment.find({ testId: test._id })
      .sort({ assignedAt: -1 })
      .populate('patientId', 'fullName patientId phoneNumber gender status')
      .populate('assignedBy', 'fullName role')
      .populate('revokedBy', 'fullName role');

    return res.status(200).json({
      success: true,
      data: {
        test: {
          id: test._id,
          name: test.name,
          code: test.code,
          status: test.status
        },
        assignments
      }
    });
  } catch (err) {
    return sendError(res, err.message || 'Error loading test assignments.', 500, 'SERVER_ERROR');
  }
};

/**
 * Revoke Test Assignment
 * PATCH /api/assignments/:id/revoke
 * Authorized: MAIN_ADMIN, STAFF
 */
export const revokeAssignment = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendError(res, 'Invalid assignment ID format.', 400, 'INVALID_ID');
    }

    const assignment = await TestAssignment.findById(id)
      .populate('patientId', 'fullName patientId')
      .populate('testId', 'name code');

    if (!assignment) {
      return sendError(res, 'Assignment record not found.', 404, 'NOT_FOUND');
    }

    if (assignment.status === ASSIGNMENT_STATUSES.REVOKED) {
      return res.status(200).json({
        success: true,
        data: assignment,
        message: 'Assignment is already revoked.'
      });
    }

    assignment.status = ASSIGNMENT_STATUSES.REVOKED;
    assignment.revokedAt = new Date();
    assignment.revokedBy = req.user._id;
    await assignment.save();

    await logAuditEvent({
      actorId: req.user._id,
      actorName: req.user.fullName,
      actorRole: req.user.role,
      action: AUDIT_ACTIONS.ASSIGNMENT_REVOKED,
      module: 'TEST_ASSIGNMENT',
      recordRef: assignment._id.toString(),
      details: `Revoked assessment "${assignment.testId?.name}" for patient "${assignment.patientId?.fullName}" by ${req.user.fullName}`,
      ipAddress: req.ip || req.connection?.remoteAddress,
      userAgent: req.headers['user-agent']
    });

    return res.status(200).json({
      success: true,
      data: assignment,
      message: `Assignment for "${assignment.testId?.name}" has been revoked immediately.`
    });
  } catch (err) {
    return sendError(res, err.message || 'Failed to revoke assignment.', 500, 'SERVER_ERROR');
  }
};

/**
 * Update / Extend Assignment Expiry Date
 * PATCH /api/assignments/:id/expiry
 * Authorized: MAIN_ADMIN, STAFF
 */
export const updateAssignmentExpiry = async (req, res) => {
  try {
    const { id } = req.params;
    const { expiresAt } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendError(res, 'Invalid assignment ID format.', 400, 'INVALID_ID');
    }

    const assignment = await TestAssignment.findById(id)
      .populate('patientId', 'fullName patientId')
      .populate('testId', 'name code');

    if (!assignment) {
      return sendError(res, 'Assignment not found.', 404, 'NOT_FOUND');
    }

    let parsedExpiry = null;
    if (expiresAt) {
      parsedExpiry = new Date(expiresAt);
      if (isNaN(parsedExpiry.getTime())) {
        return sendError(res, 'Invalid expiry date format.', 400, 'INVALID_EXPIRY_DATE');
      }
      if (parsedExpiry.getTime() <= Date.now()) {
        return sendError(res, 'New expiry date must be in the future (UTC).', 400, 'EXPIRY_MUST_BE_FUTURE');
      }
    }

    assignment.expiresAt = parsedExpiry;

    // If assignment was previously EXPIRED and new date is in the future, reactivate to ASSIGNED
    if (assignment.status === ASSIGNMENT_STATUSES.EXPIRED && parsedExpiry && parsedExpiry.getTime() > Date.now()) {
      assignment.status = ASSIGNMENT_STATUSES.ASSIGNED;
    }

    await assignment.save();

    await logAuditEvent({
      actorId: req.user._id,
      actorName: req.user.fullName,
      actorRole: req.user.role,
      action: AUDIT_ACTIONS.ASSIGNMENT_EXPIRY_UPDATED,
      module: 'TEST_ASSIGNMENT',
      recordRef: assignment._id.toString(),
      details: `Updated expiry for assignment ${assignment._id} to ${parsedExpiry ? parsedExpiry.toISOString() : 'none'} by ${req.user.fullName}`,
      ipAddress: req.ip || req.connection?.remoteAddress,
      userAgent: req.headers['user-agent']
    });

    return res.status(200).json({
      success: true,
      data: assignment,
      message: 'Assignment expiry updated successfully.'
    });
  } catch (err) {
    return sendError(res, err.message || 'Failed to update assignment expiry.', 500, 'SERVER_ERROR');
  }
};

/**
 * Patient Portal Endpoint: Retrieve Patient's Own Assigned Tests
 * GET /api/patient/my-assigned-tests
 * Authorized: PATIENT role only (Strictly scoped to authenticated user session)
 * 
 * CRITICAL SECURITY REQUIREMENTS:
 * 1. Must derive identity from req.user._id (no client-supplied patientId accepted).
 * 2. EXCLUDES applicationUrl from test projection (never expose raw URL in Phase 7).
 * 3. Never returns REVOKED or EXPIRED assignments.
 * 4. Filters out assignments if test is INACTIVE or patient is INACTIVE.
 */
export const getMyAssignedTests = async (req, res) => {
  try {
    // 1. Enforce active patient account status
    if (req.user.status !== ACCOUNT_STATUSES.ACTIVE) {
      return sendError(
        res,
        'Your patient account is inactive. Please contact hospital staff.',
        403,
        'ACCOUNT_INACTIVE'
      );
    }

    // 2. Process auto-expiry
    await updateExpiredAssignments();

    // 3. Find active and completed assignments for the authenticated patient
    const assignments = await TestAssignment.find({
      patientId: req.user._id,
      status: {
        $in: [
          ASSIGNMENT_STATUSES.ASSIGNED,
          ASSIGNMENT_STATUSES.IN_PROGRESS,
          ASSIGNMENT_STATUSES.COMPLETED
        ]
      }
    })
      .sort({ assignedAt: -1 })
      .populate({
        path: 'testId',
        // CRITICAL SECURITY: Strictly exclude applicationUrl from patient response
        select: 'name code shortDescription detailedDescription category instructions estimatedDuration version status thumbnail'
      });

    // 4. Filter only assignments where the test is actively available
    const availableTests = assignments
      .filter((asg) => asg.testId && asg.testId.status === TEST_STATUSES.ACTIVE)
      .map((asg) => {
        return {
          assignmentId: asg._id,
          testId: asg.testId._id,
          name: asg.testId.name,
          code: asg.testId.code,
          shortDescription: asg.testId.shortDescription,
          detailedDescription: asg.testId.detailedDescription,
          category: asg.testId.category,
          instructions: asg.testId.instructions,
          estimatedDuration: asg.testId.estimatedDuration,
          version: asg.testId.version,
          thumbnail: asg.testId.thumbnail,
          assignedAt: asg.assignedAt,
          expiresAt: asg.expiresAt,
          launchedAt: asg.launchedAt,
          completedAt: asg.completedAt,
          status: asg.status,
          approvalStatus: asg.approvalStatus || 'PENDING_DOCTOR_APPROVAL',
          reviewedAt: asg.reviewedAt,
          reviewedByName: asg.reviewedByName,
          reviewNote: asg.reviewNote
          // Notice: applicationUrl, raw scores, and clinical interpretations are strictly excluded!
        };
      });

    return res.status(200).json({
      success: true,
      data: availableTests,
      count: availableTests.length
    });
  } catch (err) {
    return sendError(res, err.message || 'Failed to retrieve your assigned assessments.', 500, 'SERVER_ERROR');
  }
};

/**
 * Patient / Staff Launch Endpoint: Authorize and generate single-use ticket for assigned test
 * POST /api/assignments/:id/launch
 * Authorized: Authenticated user (Patient launching self, or Staff/Admin in test mode)
 */
export const launchAssignment = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendError(res, 'Invalid assignment ID format.', 400, 'INVALID_ID');
    }

    // Auto-expire assignments before validating
    await updateExpiredAssignments();

    const assignment = await TestAssignment.findById(id)
      .populate('patientId')
      .populate('testId');

    if (!assignment) {
      return sendError(res, 'Assignment not found.', 404, 'NOT_FOUND');
    }

    const isPatient = req.user.role === USER_ROLES.PATIENT;

    // Security Check 1: Patient can only launch their OWN assignment
    if (isPatient && !assignment.patientId._id.equals(req.user._id)) {
      await logAuditEvent({
        actorId: req.user._id,
        actorName: req.user.fullName,
        actorRole: req.user.role,
        action: AUDIT_ACTIONS.UNAUTHORIZED_ACCESS,
        module: 'INTEGRATION_GATEWAY',
        recordRef: assignment._id.toString(),
        details: `Patient attempted to launch assignment belonging to another patient (${assignment.patientId?.patientId || 'unknown'})`,
        ipAddress: req.ip || req.connection?.remoteAddress,
        userAgent: req.headers['user-agent']
      });
      return sendError(res, 'You do not have permission to launch this assignment.', 403, 'FORBIDDEN');
    }

    // Security Check 2: Patient account must be active
    if (assignment.patientId.status !== ACCOUNT_STATUSES.ACTIVE) {
      return sendError(res, 'Patient account is inactive. Assessment cannot be launched.', 403, 'PATIENT_INACTIVE');
    }

    // Security Check 3: Assignment lifecycle status validation
    if (assignment.status === ASSIGNMENT_STATUSES.REVOKED) {
      return sendError(res, 'This assessment assignment has been revoked by hospital staff.', 403, 'ASSIGNMENT_REVOKED');
    }
    if (assignment.status === ASSIGNMENT_STATUSES.EXPIRED) {
      return sendError(res, 'This assessment assignment has expired.', 403, 'ASSIGNMENT_EXPIRED');
    }
    if (assignment.status === ASSIGNMENT_STATUSES.COMPLETED) {
      return sendError(res, 'This assessment has already been completed and submitted.', 400, 'ALREADY_COMPLETED');
    }

    // Security Check 4: Assessment must be actively registered
    if (!assignment.testId || assignment.testId.status !== TEST_STATUSES.ACTIVE) {
      return sendError(res, 'This assessment is currently inactive or unavailable.', 400, 'TEST_INACTIVE');
    }

    // Generate Short-Lived Single-Use Cryptographic Ticket and Signed JWT
    const jti = crypto.randomUUID();
    const rawTicket = crypto.randomBytes(32).toString('hex');
    const ticketHash = crypto.createHash('sha256').update(rawTicket).digest('hex');

    const tokenPayload = {
      iss: 'bharti-neuropsychiatry-hospital',
      aud: assignment.testId.code,
      sub: assignment.patientId._id.toString(),
      assignmentId: assignment._id.toString(),
      testCode: assignment.testId.code,
      jti,
      patient: {
        patientId: assignment.patientId.patientId,
        fullName: assignment.patientId.fullName,
        age: assignment.patientId.age || 30,
        gender: assignment.patientId.gender || 'unspecified'
      }
    };

    const signedToken = jwt.sign(tokenPayload, env.LAUNCH_TOKEN_SECRET, {
      expiresIn: '15m'
    });

    const ticketDoc = new LaunchTicket({
      ticketHash,
      jti,
      assignmentId: assignment._id,
      patientId: assignment.patientId._id,
      testId: assignment.testId._id,
      testCode: assignment.testId.code,
      patientData: tokenPayload.patient,
      signedToken,
      expiresAt: new Date(Date.now() + 120 * 1000), // 120 seconds TTL for ticket exchange
      used: false
    });
    await ticketDoc.save();

    // Transition state to IN_PROGRESS and log launch time
    if (assignment.status === ASSIGNMENT_STATUSES.ASSIGNED) {
      assignment.status = ASSIGNMENT_STATUSES.IN_PROGRESS;
    }
    assignment.launchedAt = new Date();
    await assignment.save();

    await logAuditEvent({
      actorId: req.user._id,
      actorName: req.user.fullName,
      actorRole: req.user.role,
      action: AUDIT_ACTIONS.TEST_LAUNCHED,
      module: 'INTEGRATION_GATEWAY',
      recordRef: assignment._id.toString(),
      details: `Generated secure launch authorization for test "${assignment.testId.name}" (${assignment.testId.code}) for patient "${assignment.patientId.fullName}"`,
      ipAddress: req.ip || req.connection?.remoteAddress,
      userAgent: req.headers['user-agent']
    });

    // Clean launch URL with opaque single-use ticket (no JWT or PII in URL parameters)
    const baseAppUrl = assignment.testId.applicationUrl.replace(/\/+$/, '');
    const launchUrl = `${baseAppUrl}/launch?ticket=${rawTicket}`;

    return res.status(200).json({
      success: true,
      data: {
        launchUrl,
        ticket: rawTicket,
        testName: assignment.testId.name,
        testCode: assignment.testId.code,
        assignmentId: assignment._id
      },
      message: 'Assessment launch authorization created successfully.'
    });
  } catch (err) {
    return sendError(res, err.message || 'Failed to generate assessment launch authorization.', 500, 'SERVER_ERROR');
  }
};

/**
 * Staff / Doctor: List Completed Assessments Awaiting Clinical Review / Approval
 * GET /api/assignments/pending-approvals
 */
export const listPendingApprovals = async (req, res) => {
  try {
    const { status = 'ALL' } = req.query;
    const query = { status: ASSIGNMENT_STATUSES.COMPLETED };
    if (status !== 'ALL') {
      query.approvalStatus = status;
    }
    const assignments = await TestAssignment.find(query)
      .populate('patientId', 'fullName patientId phoneNumber email age gender city')
      .populate('testId', 'name code category shortDescription')
      .populate('reviewedBy', 'fullName')
      .sort({ completedAt: -1, updatedAt: -1 });

    return res.status(200).json({
      success: true,
      data: assignments,
      count: assignments.length
    });
  } catch (err) {
    return sendError(res, err.message || 'Error listing pending approvals.', 500, 'SERVER_ERROR');
  }
};

/**
 * Doctor / Authorized Clinician: Approve Assignment Report & Release to Patient
 * POST /api/assignments/:id/approve-report
 */
export const approveAssignmentReport = async (req, res) => {
  try {
    const { id } = req.params;
    const { reviewNote } = req.body;

    const assignment = await TestAssignment.findById(id).populate('patientId').populate('testId');
    if (!assignment) {
      return sendError(res, 'Assignment record not found.', 404, 'NOT_FOUND');
    }

    if (assignment.status !== ASSIGNMENT_STATUSES.COMPLETED) {
      return sendError(res, 'Only completed assessments can be approved for release.', 400, 'NOT_COMPLETED');
    }

    const reviewedAt = new Date();
    const reviewerName = req.user.fullName || 'Authorized Doctor';

    assignment.approvalStatus = 'APPROVED';
    assignment.reviewedBy = req.user._id;
    assignment.reviewedByName = reviewerName;
    assignment.reviewedAt = reviewedAt;
    if (reviewNote !== undefined) assignment.reviewNote = reviewNote;
    await assignment.save();

    // Synchronize linked MapsReport or KieiAssessmentReport
    await MapsReport.updateMany(
      { assignmentId: assignment._id },
      {
        $set: {
          approvalStatus: 'APPROVED',
          reviewedBy: req.user._id,
          reviewedByName: reviewerName,
          reviewedAt,
          ...(reviewNote !== undefined ? { reviewNote } : {})
        }
      }
    );

    await KieiAssessmentReport.updateMany(
      { assignmentId: assignment._id },
      {
        $set: {
          approvalStatus: 'APPROVED',
          reviewedBy: req.user._id,
          reviewedByName: reviewerName,
          reviewedAt,
          ...(reviewNote !== undefined ? { reviewNote } : {})
        }
      }
    );

    await logAuditEvent({
      actorId: req.user._id,
      actorName: req.user.fullName,
      actorRole: req.user.role,
      action: AUDIT_ACTIONS.REPORT_APPROVED,
      module: 'TEST_ASSIGNMENT',
      recordRef: assignment._id.toString(),
      details: `Assessment "${assignment.testId?.name}" for patient "${assignment.patientId?.fullName}" approved by ${reviewerName}. Results released to patient.`,
      ipAddress: req.ip || req.connection?.remoteAddress,
      userAgent: req.headers['user-agent']
    });

    return res.status(200).json({
      success: true,
      message: 'Assessment results approved and released to patient.',
      data: {
        assignmentId: assignment._id,
        approvalStatus: 'APPROVED',
        reviewedByName: reviewerName,
        reviewedAt
      }
    });
  } catch (err) {
    return sendError(res, err.message || 'Error approving assessment report.', 500, 'SERVER_ERROR');
  }
};

/**
 * Doctor / Authorized Clinician: Reject / Hold Assignment Report
 * POST /api/assignments/:id/reject-report
 */
export const rejectAssignmentReport = async (req, res) => {
  try {
    const { id } = req.params;
    const { reviewNote } = req.body;

    const assignment = await TestAssignment.findById(id).populate('patientId').populate('testId');
    if (!assignment) {
      return sendError(res, 'Assignment record not found.', 404, 'NOT_FOUND');
    }

    const reviewedAt = new Date();
    const reviewerName = req.user.fullName || 'Authorized Doctor';

    assignment.approvalStatus = 'REJECTED';
    assignment.reviewedBy = req.user._id;
    assignment.reviewedByName = reviewerName;
    assignment.reviewedAt = reviewedAt;
    if (reviewNote !== undefined) assignment.reviewNote = reviewNote;
    await assignment.save();

    // Synchronize linked MapsReport or KieiAssessmentReport
    await MapsReport.updateMany(
      { assignmentId: assignment._id },
      {
        $set: {
          approvalStatus: 'REJECTED',
          reviewedBy: req.user._id,
          reviewedByName: reviewerName,
          reviewedAt,
          ...(reviewNote !== undefined ? { reviewNote } : {})
        }
      }
    );

    await KieiAssessmentReport.updateMany(
      { assignmentId: assignment._id },
      {
        $set: {
          approvalStatus: 'REJECTED',
          reviewedBy: req.user._id,
          reviewedByName: reviewerName,
          reviewedAt,
          ...(reviewNote !== undefined ? { reviewNote } : {})
        }
      }
    );

    await logAuditEvent({
      actorId: req.user._id,
      actorName: req.user.fullName,
      actorRole: req.user.role,
      action: AUDIT_ACTIONS.REPORT_REJECTED,
      module: 'TEST_ASSIGNMENT',
      recordRef: assignment._id.toString(),
      details: `Assessment "${assignment.testId?.name}" for patient "${assignment.patientId?.fullName}" marked as rejected/held by ${reviewerName}. Note: ${reviewNote || 'None'}`,
      ipAddress: req.ip || req.connection?.remoteAddress,
      userAgent: req.headers['user-agent']
    });

    return res.status(200).json({
      success: true,
      message: 'Assessment results marked as rejected/held. Patient access remains restricted.',
      data: {
        assignmentId: assignment._id,
        approvalStatus: 'REJECTED',
        reviewedByName: reviewerName,
        reviewedAt
      }
    });
  } catch (err) {
    return sendError(res, err.message || 'Error rejecting assessment report.', 500, 'SERVER_ERROR');
  }
};
