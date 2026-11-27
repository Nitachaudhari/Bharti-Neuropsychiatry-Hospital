import { Router } from 'express';
import { authenticateUser, requireDoctorOrApprovalPermission } from '../../../middleware/authMiddleware.js';
import {
  getOrCreateSession,
  saveProgress,
  submitSession,
  getReport,
  approveReport,
  rejectReport
} from '../controllers/kieiController.js';

const router = Router();

// All KIEI assessment operations require a verified Hospital session
router.use(authenticateUser);

// 1. Get or initialize assessment session
router.get('/session/:assignmentId', getOrCreateSession);

// 2. Incremental autosave of question responses
router.put('/session/:assignmentId/progress', saveProgress);

// 3. Final submission and authoritative scoring evaluation
router.post('/session/:assignmentId/submit', submitSession);

// 4. Clinical Report view (enforces doctor approval for patients)
router.get('/report/:assignmentId', getReport);

// 5. Doctor Report Approval and Rejection (Authorized Doctor / MAIN_ADMIN only)
router.post('/report/:assignmentId/approve', requireDoctorOrApprovalPermission, approveReport);
router.post('/report/:assignmentId/reject', requireDoctorOrApprovalPermission, rejectReport);

export default router;
