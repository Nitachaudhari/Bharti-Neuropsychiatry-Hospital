import { Router } from 'express';
import {
  createTest,
  listTests,
  getTestById,
  updateTest,
  toggleTestStatus,
  archiveTest
} from '../controllers/testController.js';
import {
  authenticateUser,
  requireStaff,
  requireMainAdmin
} from '../middleware/authMiddleware.js';

const router = Router();

// All test management endpoints strictly require authentication
router.use(authenticateUser);

// Create, Read, Update, Status Toggle: MAIN_ADMIN and authorized STAFF
router.post('/', requireStaff, createTest);
router.get('/', requireStaff, listTests);
router.get('/:id', requireStaff, getTestById);
router.put('/:id', requireStaff, updateTest);
router.patch('/:id/status', requireStaff, toggleTestStatus);

// Archive: strictly restricted to MAIN_ADMIN
router.patch('/:id/archive', requireMainAdmin, archiveTest);

export default router;
