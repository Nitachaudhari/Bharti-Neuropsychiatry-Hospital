import { Router } from 'express';
import { 
  registerPatient, 
  listPatients, 
  getPatientById,
  updatePatient,
  togglePatientStatus,
  resetPatientPassword,
  deletePatient 
} from '../controllers/patientController.js';
import { authenticateUser, requireStaff } from '../middleware/authMiddleware.js';

const router = Router();

// All patient endpoints require an active authenticated session
router.use(authenticateUser);

// 1. Patient List & Creation (Staff & Main Admin)
router.post('/', requireStaff, registerPatient);
router.get('/', requireStaff, listPatients);

// 2. Patient Profile & Updates (Staff & Main Admin, or Patient for own record)
router.get('/:id', getPatientById);
router.put('/:id', updatePatient);

// 3. Status Management & Password Reset (Staff & Main Admin only)
router.patch('/:id/status', requireStaff, togglePatientStatus);
router.post('/:id/reset-password', requireStaff, resetPatientPassword);
router.patch('/:id/reset-password', requireStaff, resetPatientPassword); // Alias

// 4. Record Deletion (Staff & Main Admin only)
router.delete('/:id', requireStaff, deletePatient);

export default router;
