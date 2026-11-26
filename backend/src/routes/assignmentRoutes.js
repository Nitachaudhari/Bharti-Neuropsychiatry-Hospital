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
  launchAssignment
} from '../controllers/assignmentController.js';
import {
  authenticateUser,
  requireStaff,
  requirePatient
} from '../middleware/authMiddleware.js';

const router = Router();

// All assignment routes require authentication
router.use(authenticateUser);

// Patient-facing endpoint: Patient views their own assigned tests
router.get('/my-assigned-tests', requirePatient, getMyAssignedTests);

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
