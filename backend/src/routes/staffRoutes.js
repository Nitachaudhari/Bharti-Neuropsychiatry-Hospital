import { Router } from 'express';
import { 
  listStaff, 
  createStaff, 
  toggleStaffStatus, 
  resetStaffPassword,
  deleteStaff,
  updateStaff
} from '../controllers/staffController.js';
import { authenticateUser, requireMainAdmin } from '../middleware/authMiddleware.js';

const router = Router();

// All staff management routes strictly require MAIN_ADMIN role
router.use(authenticateUser);
router.use(requireMainAdmin);

router.get('/', listStaff);
router.post('/', createStaff);
router.put('/:id', updateStaff);
router.patch('/:id', updateStaff);
router.patch('/:id/status', toggleStaffStatus);
router.patch('/:id/reset-password', resetStaffPassword);
router.post('/:id/reset-password', resetStaffPassword);
router.delete('/:id', deleteStaff);

export default router;
