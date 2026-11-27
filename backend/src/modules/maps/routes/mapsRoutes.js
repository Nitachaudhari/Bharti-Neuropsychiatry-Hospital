import { Router } from 'express';
import { authenticateUser, requireDoctorOrApprovalPermission } from '../../../middleware/authMiddleware.js';
import {
  getOrCreateAttempt,
  saveProgress,
  submitAttempt,
  getReport,
  approveReport,
  rejectReport
} from '../controllers/mapsController.js';

const router = Router();

// All MAPS assessment operations require a verified Hospital session
router.use(authenticateUser);

// 1. Get or initialize assessment attempt
router.get('/attempt/:assignmentId', getOrCreateAttempt);

// 2. Incremental autosave of question responses
router.put('/attempt/:assignmentId/progress', saveProgress);

// 3. Final submission and authoritative scoring evaluation
router.post('/attempt/:assignmentId/submit', submitAttempt);

// 4. Clinical Report view (enforces doctor approval for patients)
router.get('/report/:assignmentId', getReport);

// 5. Doctor Report Approval and Rejection (Authorized Doctor / MAIN_ADMIN only)
router.post('/report/:assignmentId/approve', requireDoctorOrApprovalPermission, approveReport);
router.post('/report/:assignmentId/reject', requireDoctorOrApprovalPermission, rejectReport);

export default router;
