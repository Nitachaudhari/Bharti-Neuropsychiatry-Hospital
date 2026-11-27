import mongoose from 'mongoose';
import { KieiTestSession } from '../models/KieiTestSession.js';
import { KieiAssessmentReport } from '../models/KieiAssessmentReport.js';
import { TestAssignment, ASSIGNMENT_STATUSES } from '../../../models/TestAssignment.js';
import { User, USER_ROLES } from '../../../models/User.js';
import { logAuditEvent, AUDIT_ACTIONS } from '../../../models/AuditLog.js';
import { calculateKIEIScore } from '../services/scoringEngine.js';
import { sendSuccess, sendError } from '../../../utils/apiResponse.js';

/**
 * Get or initialize a KIEI test session for an authorized assignment
 * GET /api/modules/kiei/session/:assignmentId
 */
export const getOrCreateSession = async (req, res) => {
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

    let session = await KieiTestSession.findOne({ assignmentId: assignment._id });

    if (!session) {
      const sessionId = `KIEI_${assignment._id.toString().slice(-6)}_${Date.now()}`;

      session = new KieiTestSession({
        sessionId,
        assignmentId: assignment._id,
        patientId: assignment.patientId._id,
        testName: assignment.testId?.name || 'Kundu Introversion Extraversion Inventory (K.I.E.I.)',
        testLanguage: req.query.lang || 'en',
        status: 'in_progress',
        answers: []
      });

      await session.save();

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
          module: 'KIEI_ASSESSMENT',
          recordRef: assignment._id.toString(),
          details: `Patient initiated KIEI assessment for assignment ${assignment._id}`
        });
      }
    }

    // Build answers map for convenient frontend resumption
    const answersMap = {};
    if (Array.isArray(session.answers)) {
      session.answers.forEach(a => {
        answersMap[a.questionNumber] = a.selectedOption;
      });
    }

    return sendSuccess(res, 'KIEI test session loaded successfully.', {
      session: {
        sessionId: session.sessionId,
        assignmentId: session.assignmentId,
        status: session.status,
        testLanguage: session.testLanguage,
        answers: answersMap,
        patient: {
          fullName: assignment.patientId.fullName,
          patientId: assignment.patientId.patientId,
          age: assignment.patientId.age,
          gender: assignment.patientId.gender
        },
        testName: session.testName
      },
      assignment: {
        _id: assignment._id,
        status: assignment.status,
        expiresAt: assignment.expiresAt
      }
    });
  } catch (err) {
    return sendError(res, err.message || 'Error loading KIEI assessment session.', 500, 'SERVER_ERROR');
  }
};

/**
 * Autosave question answers during assessment
 * PUT /api/modules/kiei/session/:assignmentId/progress
 */
export const saveProgress = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const { answers, language } = req.body;

    if (!answers || typeof answers !== 'object') {
      return sendError(res, 'Answers object is required.', 400, 'INVALID_PAYLOAD');
    }

    const session = await KieiTestSession.findOne({ assignmentId });
    if (!session) {
      return sendError(res, 'Assessment session not found.', 404, 'SESSION_NOT_FOUND');
    }

    if (req.user.role === USER_ROLES.PATIENT) {
      if (session.patientId.toString() !== req.user._id.toString()) {
        return sendError(res, 'Access denied.', 403, 'FORBIDDEN');
      }
    }

    if (session.status === 'completed') {
      return sendError(res, 'Assessment has already been completed.', 400, 'ALREADY_COMPLETED');
    }

    // Merge answers into session.answers array
    const existingMap = new Map();
    (session.answers || []).forEach(a => {
      existingMap.set(Number(a.questionNumber), a);
    });

    Object.entries(answers).forEach(([qNum, optionVal]) => {
      const num = Number(qNum);
      const block = num <= 14 ? 'A' : num <= 28 ? 'B' : num <= 42 ? 'C' : num <= 56 ? 'D' : 'E';
      existingMap.set(num, {
        questionNumber: num,
        block,
        selectedOption: optionVal,
        answeredAt: new Date()
      });
    });

    session.answers = Array.from(existingMap.values());
    if (language) session.testLanguage = language;

    await session.save();

    return sendSuccess(res, 'Assessment progress saved.', {
      savedCount: session.answers.length,
      lastSavedAt: new Date().toISOString()
    });
  } catch (err) {
    return sendError(res, err.message || 'Error saving assessment progress.', 500, 'SERVER_ERROR');
  }
};

/**
 * Submit KIEI assessment, compute authoritative scores, generate report
 * POST /api/modules/kiei/session/:assignmentId/submit
 */
export const submitSession = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const { answers: submissionAnswers, language } = req.body;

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

    let session = await KieiTestSession.findOne({ assignmentId });
    if (!session) {
      return sendError(res, 'Assessment session record not found.', 404, 'SESSION_NOT_FOUND');
    }

    if (session.status === 'completed') {
      return sendError(res, 'Assessment has already been completed.', 400, 'ALREADY_SUBMITTED');
    }

    // Build consolidated map of answers (1-70)
    const answersMap = {};
    (session.answers || []).forEach(a => {
      answersMap[a.questionNumber] = a.selectedOption;
    });

    if (submissionAnswers && typeof submissionAnswers === 'object') {
      Object.entries(submissionAnswers).forEach(([k, v]) => {
        answersMap[k] = v;
      });
    }

    const answeredCount = Object.keys(answersMap).length;
    if (answeredCount < 70) {
      return sendError(
        res,
        `All 70 questions across Blocks A to E must be completed before submission. Completed: ${answeredCount}/70.`,
        400,
        'INCOMPLETE_RESPONSES'
      );
    }

    // Authoritative K.I.E.I. Scoring Evaluation
    const scoreResult = calculateKIEIScore(answersMap);

    if (!scoreResult.isValid) {
      return sendError(res, scoreResult.error || 'Scoring validation failed.', 400, 'SCORING_ERROR');
    }

    const reportId = `KIEI_REP_${assignment._id.toString().slice(-6)}_${Date.now()}`;

    // Create KieiAssessmentReport
    const kieiReport = new KieiAssessmentReport({
      reportId,
      testSession: session._id,
      assignmentId: assignment._id,
      patient: assignment.patientId._id,
      psychologistName: 'Dr. Parag Mahajan',
      language: language || session.testLanguage || 'en',
      rawScore: scoreResult.rawScore,
      cScaleScore: scoreResult.cScaleScore,
      classification: scoreResult.classification,
      interpretationText: scoreResult.interpretationText,
      clinicalGuidance: scoreResult.clinicalGuidance,
      blockScores: scoreResult.blockScores,
      zScore: scoreResult.zScore,
      generatedAt: new Date(),
      approvalStatus: 'PENDING_DOCTOR_APPROVAL'
    });

    await kieiReport.save();

    // Update session
    session.status = 'completed';
    session.completedAt = new Date();
    session.rawScore = scoreResult.rawScore;
    session.cScaleScore = scoreResult.cScaleScore;
    session.classification = scoreResult.classification;
    if (language) session.testLanguage = language;
    await session.save();

    // Update hospital TestAssignment
    assignment.status = ASSIGNMENT_STATUSES.COMPLETED;
    assignment.completedAt = new Date();
    assignment.reportReference = kieiReport._id.toString();
    assignment.approvalStatus = 'PENDING_DOCTOR_APPROVAL';
    assignment.scoringSummary = {
      rawScore: scoreResult.rawScore,
      cScaleScore: scoreResult.cScaleScore,
      classification: scoreResult.classification,
      blockScores: scoreResult.blockScores,
      zScore: scoreResult.zScore,
      totalAnswered: 70,
      completedAt: new Date().toISOString()
    };
    await assignment.save();

    // Audit Log
    await logAuditEvent({
      actorId: req.user._id,
      actorName: req.user.fullName,
      actorRole: req.user.role,
      action: AUDIT_ACTIONS.TEST_COMPLETED,
      module: 'KIEI_ASSESSMENT',
      recordRef: assignment._id.toString(),
      details: `KIEI Assessment completed by patient ${assignment.patientId.fullName}. C-Scale: ${scoreResult.cScaleScore} (${scoreResult.classification})`,
      ipAddress: req.ip || req.connection?.remoteAddress,
      userAgent: req.headers['user-agent']
    });

    return sendSuccess(res, 'KIEI assessment submitted and evaluated successfully.', {
      assignmentId: assignment._id,
      status: 'COMPLETED',
      completedAt: assignment.completedAt,
      reportId: kieiReport._id,
      classification: scoreResult.classification
    });
  } catch (err) {
    return sendError(res, err.message || 'Error submitting KIEI assessment.', 500, 'SERVER_ERROR');
  }
};

/**
 * Retrieve Clinical Report for KIEI Assessment
 * GET /api/modules/kiei/report/:assignmentId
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

    // Strict access control for PATIENT:
    // Patients CANNOT view scores, interpretations, summaries, or reports until Doctor APPROVES!
    if (req.user.role === USER_ROLES.PATIENT) {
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

    const report = await KieiAssessmentReport.findOne({ assignmentId: assignment._id });
    if (!report) {
      return sendError(res, 'Clinical report has not been generated for this assessment.', 404, 'REPORT_NOT_FOUND');
    }

    const isClinician = req.user.role === USER_ROLES.MAIN_ADMIN || req.user.role === USER_ROLES.STAFF;

    return sendSuccess(res, 'KIEI clinical report retrieved successfully.', {
      reportId: report.reportId,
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
        name: assignment.testId?.name || 'Introvert-Extrovert Assessment (KIEI)',
        code: assignment.testId?.code || 'KIEI'
      },
      rawScore: isClinician ? report.rawScore : undefined,
      cScaleScore: report.cScaleScore,
      classification: report.classification,
      interpretationText: report.interpretationText,
      clinicalGuidance: report.clinicalGuidance,
      blockScores: isClinician ? report.blockScores : undefined,
      zScore: isClinician ? report.zScore : undefined,
      psychologistName: report.psychologistName,
      language: report.language,
      completedAt: assignment.completedAt || report.generatedAt,
      isClinician
    });
  } catch (err) {
    return sendError(res, err.message || 'Error fetching KIEI report.', 500, 'SERVER_ERROR');
  }
};

/**
 * Doctor / Authorized Clinician: Explicitly Approve KIEI Results
 * POST /api/modules/kiei/report/:assignmentId/approve
 */
export const approveReport = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const { reviewNote } = req.body;

    const assignment = await TestAssignment.findById(assignmentId).populate('patientId');
    if (!assignment) {
      return sendError(res, 'Assignment not found.', 404, 'NOT_FOUND');
    }

    const report = await KieiAssessmentReport.findOne({ assignmentId: assignment._id });
    if (!report) {
      return sendError(res, 'KIEI report not found.', 404, 'REPORT_NOT_FOUND');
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
      module: 'KIEI_ASSESSMENT',
      recordRef: assignment._id.toString(),
      details: `KIEI assessment results for ${assignment.patientId?.fullName} approved by ${reviewerName}. Results released to patient.`,
      ipAddress: req.ip || req.connection?.remoteAddress,
      userAgent: req.headers['user-agent']
    });

    return sendSuccess(res, 'KIEI assessment report approved and released to patient.', {
      assignmentId: assignment._id,
      reportId: report.reportId,
      approvalStatus: 'APPROVED',
      reviewedByName: reviewerName,
      reviewedAt
    });
  } catch (err) {
    return sendError(res, err.message || 'Error approving KIEI report.', 500, 'SERVER_ERROR');
  }
};

/**
 * Doctor / Authorized Clinician: Reject / Hold KIEI Results
 * POST /api/modules/kiei/report/:assignmentId/reject
 */
export const rejectReport = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const { reviewNote } = req.body;

    const assignment = await TestAssignment.findById(assignmentId).populate('patientId');
    if (!assignment) {
      return sendError(res, 'Assignment not found.', 404, 'NOT_FOUND');
    }

    const report = await KieiAssessmentReport.findOne({ assignmentId: assignment._id });
    if (!report) {
      return sendError(res, 'KIEI report not found.', 404, 'REPORT_NOT_FOUND');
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
      module: 'KIEI_ASSESSMENT',
      recordRef: assignment._id.toString(),
      details: `KIEI assessment results for ${assignment.patientId?.fullName} rejected/held by ${reviewerName}. Note: ${reviewNote || 'None'}`,
      ipAddress: req.ip || req.connection?.remoteAddress,
      userAgent: req.headers['user-agent']
    });

    return sendSuccess(res, 'KIEI assessment report marked as rejected/held. Patient access remains restricted.', {
      assignmentId: assignment._id,
      reportId: report.reportId,
      approvalStatus: 'REJECTED',
      reviewedByName: reviewerName,
      reviewedAt
    });
  } catch (err) {
    return sendError(res, err.message || 'Error rejecting KIEI report.', 500, 'SERVER_ERROR');
  }
};
};
