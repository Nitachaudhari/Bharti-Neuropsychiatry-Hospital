import { Router } from 'express';
import {
  sendVisitorMessage,
  getSessionMessages,
  listChatSessions,
  replyToSession
} from '../controllers/whatsappController.js';
import { authenticateUser, requireStaff } from '../middleware/authMiddleware.js';

const router = Router();

// Public website direct-chat endpoints (no external WhatsApp redirect)
router.post('/messages', sendVisitorMessage);
router.get('/messages/:sessionId', getSessionMessages);

// Staff & Doctor inbox endpoints
router.get('/sessions', authenticateUser, requireStaff, listChatSessions);
router.post('/sessions/:sessionId/reply', authenticateUser, requireStaff, replyToSession);

export default router;
