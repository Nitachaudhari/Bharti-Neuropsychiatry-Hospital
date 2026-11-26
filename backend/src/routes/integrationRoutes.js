import { Router } from 'express';
import {
  exchangeLaunchTicket,
  verifyLaunchTokenIntrospection,
  handleCompletionCallback
} from '../controllers/integrationController.js';

const router = Router();

// Server-to-Server Launch Ticket Exchange
router.post('/exchange-ticket', exchangeLaunchTicket);

// Server-to-Server Token Introspection
router.post('/verify-token', verifyLaunchTokenIntrospection);

// Authenticated Completion Webhook Callback from External Assessment Engines
router.post('/callback', handleCompletionCallback);

export default router;
