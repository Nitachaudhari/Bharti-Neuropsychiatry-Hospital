import crypto from 'crypto';
import mongoose from 'mongoose';
import { MapsTestAttempt } from '../models/MapsTestAttempt.js';
import { MapsReport } from '../models/MapsReport.js';
import { TestAssignment, ASSIGNMENT_STATUSES } from '../../../models/TestAssignment.js';
import { User, USER_ROLES } from '../../../models/User.js';
import { logAuditEvent, AUDIT_ACTIONS } from '../../../models/AuditLog.js';
import { evaluateAssessment } from '../services/scoringEngine.js';
import { generateOverallPersonalityAnalysis } from '../services/personalityAnalysisEngine.js';
import { sendSuccess, sendError } from '../../../utils/apiResponse.js';

/**
 * Get or initialize a MAPS test attempt for an authorized assignment
 * GET /api/modules/maps/attempt/:assignmentId
 */
export const getOrCreateAttempt = async (req, res) => {
  try {
    const { assignmentId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(assignmentId)) {
      return sendError(res, 'Invalid assignment identifier format.', 400, 'INVALID_ASSIGNMENT_ID');
    }

    const assignment = await TestAssignment.findById(assignmentId)
      .populate('patientId', 'fullName patientId age gender status')
      .populate('testId', 'name code category status instructions estimatedDuration');

    if (!assignment) {
      return sendError(res, 'Test assignment record not found.', 404, 'ASSIGNMENT_NOT_FOUND');
    }

    // Role check: PATIENT can only open their own assignment
    if (req.user.role === USER_ROLES.PATIENT) {
      if (assignment.patientId._id.toString() !== req.user._id.toString()) {
        return sendError(res, 'Access denied. You cannot access another patient\'s assessment.', 403, 'FORBIDDEN');
      }
    }

    // Status check
    if (assignment.status === ASSIGNMENT_STATUSES.REVOKED) {
      return sendError(res, 'This test assignment has been revoked by hospital staff.', 400, 'ASSIGNMENT_REVOKED');
    }

    if (assignment.status === ASSIGNMENT_STATUSES.EXPIRED) {
      return sendError(res, 'This test assignment has expired.', 400, 'ASSIGNMENT_EXPIRED');
    }

    // Check for existing attempt
    let attempt = await MapsTestAttempt.findOne({ assignmentId: assignment._id });

    if (!attempt) {
      const patient = assignment.patientId;
      const testAttemptId = `MAPS_${assignment._id.toString().slice(-6)}_${Date.now()}`;

      attempt = new MapsTestAttempt({
        testAttemptId,
        testId: assignment.testId?.code || 'MAPS-ADULT-01',
        assignmentId: assignment._id,
        patientId: patient._id,
        patientCode: patient.patientId || 'BNH-PAT-UNKNOWN',
        patientName: patient.fullName || 'Unknown Patient',
        age: patient.age || 30,
        sex: patient.gender || 'combined',
        testName: assignment.testId?.name || 'MAPS Adult Personality Assessment',
        answers: {},
        status: 'in_progress'
      });

      await attempt.save();

      // Transition assignment to IN_PROGRESS if currently ASSIGNED
      if (assignment.status === ASSIGNMENT_STATUSES.ASSIGNED) {
        assignment.status = ASSIGNMENT_STATUSES.IN_PROGRESS;
        assignment.launchedAt = new Date();
        await assignment.save();

        await logAuditEvent({
          actorId: req.user._id,
          actorName: req.user.fullName,
          actorRole: req.user.role,
          action: AUDIT_ACTIONS.TEST_LAUNCHED,
          module: 'MAPS_ASSESSMENT',
          recordRef: assignment._id.toString(),
          details: `Patient initiated MAPS assessment for assignment ${assignment._id}`
        });
      }
    }

    return sendSuccess(res, 'MAPS test attempt loaded successfully.', {
      attempt: {
        testAttemptId: attempt.testAttemptId,
        assignmentId: attempt.assignmentId,
        status: attempt.status,
        answers: Object.fromEntries(attempt.answers || new Map()),
        patient: {
          fullName: attempt.patientName,
          patientId: attempt.patientCode,
          age: attempt.age,
          gender: attempt.sex
        },
        testName: attempt.testName
      },
      assignment: {
        _id: assignment._id,
        status: assignment.status,
        expiresAt: assignment.expiresAt
      }
    });
  } catch (err) {
    return sendError(res, err.message || 'Error loading MAPS assessment attempt.', 500, 'SERVER_ERROR');
  }
};

/**
 * Autosave question answers during assessment
 * PUT /api/modules/maps/attempt/:assignmentId/progress
 */
export const saveProgress = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const { answers } = req.body;

    if (!answers || typeof answers !== 'object') {
      return sendError(res, 'Answers object is required.', 400, 'INVALID_PAYLOAD');
    }

    const attempt = await MapsTestAttempt.findOne({ assignmentId });
    if (!attempt) {
      return sendError(res, 'Assessment attempt not found.', 404, 'ATTEMPT_NOT_FOUND');
    }

    // Role check: PATIENT can only modify their own attempt
    if (req.user.role === USER_ROLES.PATIENT) {
      if (attempt.patientId.toString() !== req.user._id.toString()) {
        return sendError(res, 'Access denied.', 403, 'FORBIDDEN');
      }
    }

    if (attempt.status === 'completed') {
      return sendError(res, 'Assessment has already been completed and locked.', 400, 'ALREADY_COMPLETED');
    }

    // Merge answers
    const currentAnswers = Object.fromEntries(attempt.answers || new Map());
    const updatedAnswers = { ...currentAnswers, ...answers };
    attempt.answers = updatedAnswers;

    await attempt.save();

    return sendSuccess(res, 'Assessment progress saved.', {
      savedCount: Object.keys(updatedAnswers).length,
      lastSavedAt: new Date().toISOString()
    });
  } catch (err) {
    return sendError(res, err.message || 'Error saving assessment progress.', 500, 'SERVER_ERROR');
  }
};

/**
 * Submit MAPS assessment, compute authoritative scores, generate report
 * POST /api/modules/maps/attempt/:assignmentId/submit
 */
export const submitAttempt = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const { answers: submissionAnswers } = req.body;

    const assignment = await TestAssignment.findById(assignmentId)
      .populate('patientId')
      .populate('testId');

    if (!assignment) {
      return sendError(res, 'Assignment not found.', 404, 'NOT_FOUND');
    }

    if (req.user.role === USER_ROLES.PATIENT) {
      if (assignment.patientId._id.toString() !== req.user._id.toString()) {
        return sendError(res, 'Access denied.', 403, 'FORBIDDEN');
      }
    }

    let attempt = await MapsTestAttempt.findOne({ assignmentId });
    if (!attempt) {
      return sendError(res, 'Assessment attempt record not found.', 404, 'ATTEMPT_NOT_FOUND');
    }

    if (attempt.status === 'completed') {
      return sendError(res, 'Assessment has already been completed.', 400, 'ALREADY_SUBMITTED');
    }

    // Merge any answers submitted in body with existing
    const existingAnswers = Object.fromEntries(attempt.answers || new Map());
    const finalAnswers = { ...existingAnswers, ...(submissionAnswers || {}) };

    const totalAnswered = Object.keys(finalAnswers).length;
    if (totalAnswered < 147) {
      return sendError(
        res,
        `All 147 questions must be completed before submission. Answered: ${totalAnswered}/147.`,
        400,
        'INCOMPLETE_RESPONSES'
      );
    }

    const patientData = {
      name: assignment.patientId.fullName,
      age: assignment.patientId.age || 30,
      sex: assignment.patientId.gender || 'combined'
    };

    // Psychometric Evaluation (Raw Scores & Sten Scores across 20 dimensions)
    const evaluation = evaluateAssessment(patientData, finalAnswers);
    const { rawScores, stenScores, profile, questionAuditTrace, normGroup } = evaluation;

    // Generate 14-section comprehensive overall personality analysis
    const overallAnalysis = generateOverallPersonalityAnalysis(profile);

    // Persist MapsReport
    const mapsReport = new MapsReport({
      patientId: assignment.patientId._id,
      testAttemptId: attempt.testAttemptId,
      assignmentId: assignment._id,
      rawScores,
      stenScores,
      profile,
      analysis: {
        validityStatus: 'VALID',
        answeredCount: 147,
        scoredAnsweredCount: 140,
        unscoredAnsweredCount: 7,
        summaryText: overallAnalysis?.overallProfile?.summary || 'Assessment completed successfully.',
        overallAnalysis
      },
      normGroup: normGroup || 'combined',
      language: req.body.language || 'en',
      approvalStatus: 'PENDING_DOCTOR_APPROVAL'
    });

    await mapsReport.save();

    // Mark attempt completed
    attempt.status = 'completed';
    attempt.answers = finalAnswers;
    attempt.completedAt = new Date();
    attempt.submittedAt = new Date();
    attempt.rawScores = rawScores;
    attempt.stenScores = stenScores;
    attempt.questionScores = questionAuditTrace;
    await attempt.save();

    // Update hospital TestAssignment
    assignment.status = ASSIGNMENT_STATUSES.COMPLETED;
    assignment.completedAt = new Date();
    assignment.reportReference = mapsReport._id.toString();
    assignment.approvalStatus = 'PENDING_DOCTOR_APPROVAL';
    assignment.scoringSummary = {
      rawScores,
      stenScores: Object.fromEntries(
        Object.entries(stenScores).map(([k, v]) => [k, v.sten])
      ),
      totalAnswered: 147,
      completedAt: new Date().toISOString()
    };
    await assignment.save();

    // Audit Log
    await logAuditEvent({
      actorId: req.user._id,
      actorName: req.user.fullName,
      actorRole: req.user.role,
      action: AUDIT_ACTIONS.TEST_COMPLETED,
      module: 'MAPS_ASSESSMENT',
      recordRef: assignment._id.toString(),
      details: `MAPS Assessment completed by patient ${assignment.patientId.fullName}. Report ID: ${mapsReport._id}`,
      ipAddress: req.ip || req.connection?.remoteAddress,
      userAgent: req.headers['user-agent']
    });

    return sendSuccess(res, 'MAPS assessment submitted and evaluated successfully.', {
      assignmentId: assignment._id,
      status: 'COMPLETED',
      completedAt: assignment.completedAt,
      reportId: mapsReport._id
    });
  } catch (err) {
    return sendError(res, err.message || 'Error submitting MAPS assessment.', 500, 'SERVER_ERROR');
  }
};

/**
 * Retrieve Clinical Report for MAPS Assessment
 * GET /api/modules/maps/report/:assignmentId
 */
export const getReport = async (req, res) => {
  try {
    const { assignmentId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(assignmentId)) {
      return sendError(res, 'Invalid assignment identifier format.', 400, 'INVALID_ID');
    }

    const assignment = await TestAssignment.findById(assignmentId)
      .populate('patientId', 'fullName patientId age gender city phoneNumber')
      .populate('testId', 'name code category');

    if (!assignment) {
      return sendError(res, 'Assignment not found.', 404, 'NOT_FOUND');
    }

    const report = await MapsReport.findOne({ assignmentId: assignment._id });
    if (!report) {
      return sendError(res, 'Clinical report has not been generated for this assessment.', 404, 'REPORT_NOT_FOUND');
    }

    const isPatient = req.user.role === USER_ROLES.PATIENT;
    const isClinician = req.user.role === USER_ROLES.MAIN_ADMIN || req.user.role === USER_ROLES.STAFF;

    // Strict access control for PATIENT:
    // Patients CANNOT view scores, interpretations, summaries, or reports until Doctor APPROVES!
    if (isPatient) {
      if (assignment.patientId._id.toString() !== req.user._id.toString()) {
        return sendError(res, 'Access denied. You can only view your own assessment report.', 403, 'FORBIDDEN');
      }
      if (assignment.status !== ASSIGNMENT_STATUSES.COMPLETED) {
        return sendError(res, 'Assessment is not completed yet.', 400, 'NOT_COMPLETED');
      }
      const currentApproval = report.approvalStatus || assignment.approvalStatus || 'PENDING_DOCTOR_APPROVAL';
      if (currentApproval !== 'APPROVED') {
        return sendError(
          res,
          'Your assessment has been submitted and is awaiting doctor review. Your results will become available after approval by the doctor.',
          403,
          'REPORT_PENDING_APPROVAL',
          { approvalStatus: currentApproval }
        );
      }
    }

    return sendSuccess(res, 'MAPS clinical report retrieved successfully.', {
      reportId: report._id,
      assignmentId: assignment._id,
      approvalStatus: report.approvalStatus || assignment.approvalStatus || 'PENDING_DOCTOR_APPROVAL',
      reviewedByName: report.reviewedByName || assignment.reviewedByName,
      reviewedAt: report.reviewedAt || assignment.reviewedAt,
      reviewNote: isClinician ? (report.reviewNote || assignment.reviewNote) : undefined,
      patient: {
        fullName: assignment.patientId.fullName,
        patientId: assignment.patientId.patientId,
        age: assignment.patientId.age,
        gender: assignment.patientId.gender,
        city: assignment.patientId.city
      },
      test: {
        name: assignment.testId?.name || 'MAPS Adult Personality Assessment',
        code: assignment.testId?.code || 'MAPS'
      },
      profile: report.profile,
      stenScores: Object.fromEntries(report.stenScores || new Map()),
      rawScores: isClinician ? Object.fromEntries(report.rawScores || new Map()) : undefined,
      analysis: report.analysis,
      normGroup: report.normGroup,
      completedAt: assignment.completedAt || report.createdAt,
      isClinician
    });
  } catch (err) {
    return sendError(res, err.message || 'Error fetching MAPS report.', 500, 'SERVER_ERROR');
  }
};

/**
 * Doctor / Authorized Clinician: Explicitly Approve MAPS Results
 * POST /api/modules/maps/report/:assignmentId/approve
 */
export const approveReport = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const { reviewNote } = req.body;

    const assignment = await TestAssignment.findById(assignmentId).populate('patientId');
    if (!assignment) {
      return sendError(res, 'Assignment not found.', 404, 'NOT_FOUND');
    }

    const report = await MapsReport.findOne({ assignmentId: assignment._id });
    if (!report) {
      return sendError(res, 'MAPS report not found.', 404, 'REPORT_NOT_FOUND');
    }

    const reviewedAt = new Date();
    const reviewerName = req.user.fullName || 'Authorized Doctor';

    report.approvalStatus = 'APPROVED';
    report.reviewedBy = req.user._id;
    report.reviewedByName = reviewerName;
    report.reviewedAt = reviewedAt;
    if (reviewNote !== undefined) report.reviewNote = reviewNote;
    await report.save();

    assignment.approvalStatus = 'APPROVED';
    assignment.reviewedBy = req.user._id;
    assignment.reviewedByName = reviewerName;
    assignment.reviewedAt = reviewedAt;
    if (reviewNote !== undefined) assignment.reviewNote = reviewNote;
    await assignment.save();

    await logAuditEvent({
      actorId: req.user._id,
      actorName: req.user.fullName,
      actorRole: req.user.role,
      action: AUDIT_ACTIONS.REPORT_APPROVED,
      module: 'MAPS_ASSESSMENT',
      recordRef: assignment._id.toString(),
      details: `MAPS assessment results for ${assignment.patientId?.fullName} approved by ${reviewerName}. Results released to patient.`,
      ipAddress: req.ip || req.connection?.remoteAddress,
      userAgent: req.headers['user-agent']
    });

    return sendSuccess(res, 'MAPS assessment report approved and released to patient.', {
      assignmentId: assignment._id,
      reportId: report._id,
      approvalStatus: 'APPROVED',
      reviewedByName: reviewerName,
      reviewedAt
    });
  } catch (err) {
    return sendError(res, err.message || 'Error approving MAPS report.', 500, 'SERVER_ERROR');
  }
};

/**
 * Doctor / Authorized Clinician: Reject / Hold MAPS Results
 * POST /api/modules/maps/report/:assignmentId/reject
 */
export const rejectReport = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const { reviewNote } = req.body;

    const assignment = await TestAssignment.findById(assignmentId).populate('patientId');
    if (!assignment) {
      return sendError(res, 'Assignment not found.', 404, 'NOT_FOUND');
    }

    const report = await MapsReport.findOne({ assignmentId: assignment._id });
    if (!report) {
      return sendError(res, 'MAPS report not found.', 404, 'REPORT_NOT_FOUND');
    }

    const reviewedAt = new Date();
    const reviewerName = req.user.fullName || 'Authorized Doctor';

    report.approvalStatus = 'REJECTED';
    report.reviewedBy = req.user._id;
    report.reviewedByName = reviewerName;
    report.reviewedAt = reviewedAt;
    if (reviewNote !== undefined) report.reviewNote = reviewNote;
    await report.save();

    assignment.approvalStatus = 'REJECTED';
    assignment.reviewedBy = req.user._id;
    assignment.reviewedByName = reviewerName;
    assignment.reviewedAt = reviewedAt;
    if (reviewNote !== undefined) assignment.reviewNote = reviewNote;
    await assignment.save();

    await logAuditEvent({
      actorId: req.user._id,
      actorName: req.user.fullName,
      actorRole: req.user.role,
      action: AUDIT_ACTIONS.REPORT_REJECTED,
      module: 'MAPS_ASSESSMENT',
      recordRef: assignment._id.toString(),
      details: `MAPS assessment results for ${assignment.patientId?.fullName} rejected/held by ${reviewerName}. Note: ${reviewNote || 'None'}`,
      ipAddress: req.ip || req.connection?.remoteAddress,
      userAgent: req.headers['user-agent']
    });

    return sendSuccess(res, 'MAPS assessment report marked as rejected/held. Patient access remains restricted.', {
      assignmentId: assignment._id,
      reportId: report._id,
      approvalStatus: 'REJECTED',
      reviewedByName: reviewerName,
      reviewedAt
    });
  } catch (err) {
    return sendError(res, err.message || 'Error rejecting MAPS report.', 500, 'SERVER_ERROR');
  }
};
};
