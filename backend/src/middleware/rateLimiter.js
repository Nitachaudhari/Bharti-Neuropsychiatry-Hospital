import rateLimit from 'express-rate-limit';
import { env } from '../config/environment.js';

/**
 * Global API rate limiter to protect portal from abuse, DoS, and brute-force scans.
 * Skips assessment modules so 147-question and 70-question test batteries are never blocked.
 */
export const globalRateLimiter = rateLimit({
  windowMs: (env.RATE_LIMIT_WINDOW_MINUTES || 15) * 60 * 1000,
  max: env.isDevelopment ? 50000 : (env.RATE_LIMIT_MAX_REQUESTS || 10000),
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // In development or local testing mode, never rate limit
    if (env.isDevelopment) return true;
    // In production, never block authenticated clinical assessment runners or submission endpoints
    const url = req.originalUrl || req.url || '';
    return url.includes('/modules/maps') || url.includes('/modules/kiei') || url.includes('/assessments');
  },
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: `Too many requests from this IP address. Please try again after ${env.RATE_LIMIT_WINDOW_MINUTES || 15} minutes.`
    },
    timestamp: new Date().toISOString()
  }
});

/**
 * Generous rate limiter for Clinical Assessment Modules (autosaves + submissions).
 * Allows up to 10,000 requests per 15-minute window so active test takers are never interrupted.
 */
export const assessmentRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.isDevelopment ? 50000 : 10000,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => env.isDevelopment,
  message: {
    success: false,
    error: {
      code: 'ASSESSMENT_RATE_LIMIT_EXCEEDED',
      message: 'Too many assessment autosave requests. Please pause for a moment and retry submission.'
    },
    timestamp: new Date().toISOString()
  }
});

/**
 * Strict authentication rate limiter (prevents brute-force credential stuffing).
 * Allows max 10 login attempts per 15-minute window per IP.
 */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'AUTH_RATE_LIMIT_EXCEEDED',
      message: 'Too many authentication attempts from this IP address. Please wait 15 minutes before trying again.'
    },
    timestamp: new Date().toISOString()
  }
});
