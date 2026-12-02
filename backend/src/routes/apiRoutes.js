import { Router } from 'express';
import healthRoutes from './healthRoutes.js';
import authRoutes from './authRoutes.js';
import staffRoutes from './staffRoutes.js';
import patientRoutes from './patientRoutes.js';
import testRoutes from './testRoutes.js';
import assignmentRoutes from './assignmentRoutes.js';
import integrationRoutes from './integrationRoutes.js';
import appointmentRoutes from './appointmentRoutes.js';
import whatsappRoutes from './whatsappRoutes.js';
import mapsRoutes from '../modules/maps/routes/mapsRoutes.js';
import kieiRoutes from '../modules/kiei/routes/kieiRoutes.js';
import { getMyAssignedTests } from '../controllers/assignmentController.js';
import { listAuditLogs } from '../controllers/auditController.js';
import { authenticateUser, requireMainAdmin, requirePatient } from '../middleware/authMiddleware.js';
import { assessmentRateLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// Mount Health Check endpoint at /api/health
router.use('/health', healthRoutes);

// Mount Authentication & RBAC endpoints at /api/auth
router.use('/auth', authRoutes);

// Mount Staff Management endpoints at /api/staff (MAIN_ADMIN only)
router.use('/staff', staffRoutes);

// Mount Patient Intake & Management endpoints at /api/patients (Staff & Main Admin)
router.use('/patients', patientRoutes);

// Mount Psychological Test Management endpoints at /api/tests (Staff & Main Admin)
router.use('/tests', testRoutes);

// Mount Patient Test Assignment endpoints at /api/assignments (Staff & Main Admin)
router.use('/assignments', assignmentRoutes);

// Mount External Psychological Assessment Integration endpoints at /api/integrations
router.use('/integrations', integrationRoutes);

// Mount Appointment & Video Consultation Scheduling endpoints at /api/appointments
router.use('/appointments', appointmentRoutes);

// Mount Direct In-Website WhatsApp Chat & Clinic Relay endpoints at /api/whatsapp
router.use('/whatsapp', whatsappRoutes);

// Mount Internal Clinical Assessment Modules (Phase 8 Unified Migration)
router.use('/modules/maps', assessmentRateLimiter, mapsRoutes);
router.use('/modules/kiei', assessmentRateLimiter, kieiRoutes);

// Dedicated Patient Portal endpoint for assigned assessments
router.get('/patient/my-assigned-tests', authenticateUser, requirePatient, getMyAssignedTests);

// Mount Security Audit Logs endpoint at /api/audit-logs (MAIN_ADMIN only)
router.get('/audit-logs', authenticateUser, requireMainAdmin, listAuditLogs);

export default router;
