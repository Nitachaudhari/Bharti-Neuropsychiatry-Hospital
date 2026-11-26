import { Router } from 'express';
import {
  login,
  staffLogin,
  logout,
  getMe,
  changePassword,
  blockPublicRegistration
} from '../controllers/authController.js';
import { authenticateUser, requireMainAdmin, requireStaff, requirePatient } from '../middleware/authMiddleware.js';
import { authRateLimiter } from '../middleware/rateLimiter.js';
import { sendSuccess } from '../utils/apiResponse.js';

const router = Router();

// Public / Login Endpoints with Rate Limiting
router.post('/login', authRateLimiter, login);
router.post('/patient-login', authRateLimiter, login);
router.post('/staff-login', authRateLimiter, staffLogin);

// Block public registration
router.post('/register', blockPublicRegistration);

// Session Endpoints (Authenticated)
router.get('/me', authenticateUser, getMe);
router.post('/logout', authenticateUser, logout);
router.post('/change-password', authenticateUser, changePassword);

// RBAC Diagnostic Test Endpoints
router.get('/test/patient-only', authenticateUser, requirePatient, (req, res) => {
  return sendSuccess(res, 'Access granted: Patient Portal', { user: req.user.toJSON() });
});

router.get('/test/staff-only', authenticateUser, requireStaff, (req, res) => {
  return sendSuccess(res, 'Access granted: Staff Console', { user: req.user.toJSON() });
});

router.get('/test/admin-only', authenticateUser, requireMainAdmin, (req, res) => {
  return sendSuccess(res, 'Access granted: Main Admin Console', { user: req.user.toJSON() });
});

export default router;
