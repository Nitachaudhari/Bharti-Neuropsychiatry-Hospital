import { Router } from 'express';
import {
  createAppointment,
  listAppointments,
  getMyPatientAppointments,
  getAppointmentById,
  updateAppointment
} from '../controllers/appointmentController.js';
import {
  authenticateUser,
  optionalAuthenticateUser,
  requireStaff,
  requirePatient
} from '../middleware/authMiddleware.js';

const router = Router();

// Public / Authenticated Appointment Booking
router.post('/', optionalAuthenticateUser, createAppointment);

// Patient endpoint: get their own appointments
router.get('/my', authenticateUser, requirePatient, getMyPatientAppointments);

// Staff & Main Admin: list all appointments with filters
router.get('/', authenticateUser, requireStaff, listAppointments);

// Single appointment details (Staff/Admin or appointment owner)
router.get('/:id', authenticateUser, getAppointmentById);

// Staff & Main Admin: update status, meeting link, staff notes
router.patch('/:id', authenticateUser, requireStaff, updateAppointment);

export default router;
