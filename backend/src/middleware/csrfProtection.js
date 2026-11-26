import { SESSION_COOKIE_NAME } from './cookieParser.js';
import { sendError } from '../utils/apiResponse.js';

const STATE_CHANGING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

/**
 * Modern CSRF Protection Middleware
 * 
 * Protects cookie-authenticated requests against Cross-Site Request Forgery.
 * Standard HTML `<form>` or third-party iframe submissions cannot attach custom
 * headers (`X-Requested-With` or `X-CSRF-Token`) without triggering preflight CORS
 * checks which are strictly rejected by the backend CORS policy.
 */
export const csrfProtection = (req, res, next) => {
  // Safe read-only HTTP methods are exempt
  if (!STATE_CHANGING_METHODS.has(req.method)) {
    return next();
  }

  // Exempt unauthenticated login/public endpoints that do not yet have a session cookie
  const isPublicAuthEndpoint = 
    req.path.endsWith('/login') || 
    req.path.endsWith('/staff-login') || 
    req.path.endsWith('/patient-login');

  const hasSessionCookie = Boolean(req.cookies && req.cookies[SESSION_COOKIE_NAME]);

  // If the request carries an authenticated session cookie on a state-changing route:
  if (hasSessionCookie && !isPublicAuthEndpoint) {
    const customHeader = req.headers['x-requested-with'] || req.headers['x-csrf-token'];
    
    if (!customHeader) {
      return sendError(
        res,
        'CSRF Protection: Request rejected due to missing anti-CSRF request header.',
        403,
        'CSRF_VALIDATION_FAILED'
      );
    }
  }

  next();
};
