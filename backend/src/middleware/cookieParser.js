import { env } from '../config/environment.js';

export const SESSION_COOKIE_NAME = 'bnh_session';

/**
 * Standard cookie parser middleware (zero external dependencies).
 * Extracts raw Cookie headers into `req.cookies`.
 */
export const cookieParser = (req, res, next) => {
  const cookies = {};
  const cookieHeader = req.headers.cookie;

  if (cookieHeader) {
    cookieHeader.split(';').forEach((cookie) => {
      const [rawName, ...rawVal] = cookie.trim().split('=');
      if (rawName) {
        try {
          cookies[rawName] = decodeURIComponent(rawVal.join('='));
        } catch {
          cookies[rawName] = rawVal.join('=');
        }
      }
    });
  }

  req.cookies = cookies;
  next();
};

/**
 * Generates secure, environment-aware cookie options for session management.
 * - In Production (HTTPS Netlify -> HTTPS Render): Secure=true, SameSite=None, HttpOnly=true.
 * - In Development (HTTP localhost): Secure=false, SameSite=Lax, HttpOnly=true.
 */
export const getSessionCookieOptions = (customMaxAge) => {
  const maxAge = customMaxAge || 7 * 24 * 60 * 60 * 1000; // default 7 days

  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? 'none' : 'lax',
    maxAge,
    path: '/'
  };
};

/**
 * Cookie options specifically for clearing/invalidating cookies (no maxAge)
 */
export const getClearCookieOptions = () => {
  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? 'none' : 'lax',
    path: '/'
  };
};
