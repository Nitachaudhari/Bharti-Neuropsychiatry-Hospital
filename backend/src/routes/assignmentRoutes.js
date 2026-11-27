import { Router } from 'express';
import {
  createAssignment,
  listAssignments,
  getAssignmentById,
  getAssignmentsByPatient,
  getAssignmentsByTest,
  revokeAssignment,
  updateAssignmentExpiry,
  getMyAssignedTests,
  launchAssignment,
  listPendingApprovals,
  approveAssignmentReport,
  rejectAssignmentReport
} from '../controllers/assignmentController.js';
import {
  authenticateUser,
  requireStaff,
  requirePatient,
  requireDoctorOrApprovalPermission
} from '../middleware/authMiddleware.js';

const router = Router();

// All assignment routes require authentication
router.use(authenticateUser);

// Patient-facing endpoint: Patient views their own assigned tests
router.get('/my-assigned-tests', requirePatient, getMyAssignedTests);

// Doctor & Staff: List assessments awaiting doctor review / approval
router.get('/pending-approvals', requireStaff, listPendingApprovals);

// Doctor Approval & Rejection endpoints (Enforces Doctor / ASSESSMENT_REPORT_APPROVE permission)
router.post('/:id/approve-report', requireDoctorOrApprovalPermission, approveAssignmentReport);
router.post('/:id/reject-report', requireDoctorOrApprovalPermission, rejectAssignmentReport);

// Patient launch endpoint: Patient or Staff launches authorized assessment
router.post('/:id/launch', launchAssignment);

// Admin & Staff management endpoints
router.post('/', requireStaff, createAssignment);
router.get('/', requireStaff, listAssignments);
router.get('/:id', requireStaff, getAssignmentById);
router.get('/patient/:patientId', requireStaff, getAssignmentsByPatient);
router.get('/test/:testId', requireStaff, getAssignmentsByTest);
router.patch('/:id/revoke', requireStaff, revokeAssignment);
router.patch('/:id/expiry', requireStaff, updateAssignmentExpiry);

export default router;
