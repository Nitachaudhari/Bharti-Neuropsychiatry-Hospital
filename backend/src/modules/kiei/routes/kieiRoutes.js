import { Router } from 'express';
import { authenticateUser } from '../../../middleware/authMiddleware.js';
import {
  getOrCreateSession,
  saveProgress,
  submitSession,
  getReport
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

// 4. Clinical Report view
router.get('/report/:assignmentId', getReport);

export default router;
