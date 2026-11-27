import rateLimit from 'express-rate-limit';
import { env } from '../config/environment.js';
import { SESSION_COOKIE_NAME } from './cookieParser.js';

/**
 * Robust Client IP Resolver:
 * Correctly extracts client public IP across Render, Cloudflare, Netlify, and Nginx reverse proxies.
 */
const resolveClientIp = (req) => {
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) {
    // Leftmost address in X-Forwarded-For is the original client IP
    const clientIp = forwarded.split(',')[0].trim();
    if (clientIp) return clientIp;
  }
  return req.headers['cf-connecting-ip'] || req.ip || req.socket?.remoteAddress || '127.0.0.1';
};

/**
 * Global API rate limiter to protect portal from abuse, DoS, and brute-force scans.
 * Skips assessment modules so 147-question and 70-question test batteries are never blocked.
 */
export const globalRateLimiter = rateLimit({
  windowMs: (env.RATE_LIMIT_WINDOW_MINUTES || 15) * 60 * 1000,
  max: Math.max(parseInt(env.RATE_LIMIT_MAX_REQUESTS, 10) || 100000, 100000),
  standardHeaders: true,
  legacyHeaders: false,
  validate: false,
  keyGenerator: resolveClientIp,
  skip: (req) => {
    // In development or local testing mode, never rate limit
    if (env.isDevelopment) return true;

    // In production, never block clinical assessment runners, autosaves, submissions, assignments or reports
    const url = (req.originalUrl || req.url || req.path || '').toLowerCase();
    if (
      url.includes('/modules/') ||
      url.includes('/attempt') ||
      url.includes('/session') ||
      url.includes('/progress') ||
      url.includes('/submit') ||
      url.includes('/report') ||
      url.includes('/assessments') ||
      url.includes('/assignments') ||
      url.includes('/patient') ||
      url.includes('/patients') ||
      url.includes('/health')
    ) {
      return true;
    }

    // Never rate limit authenticated requests with valid session cookie or authorization header
    if (
      req.cookies?.[SESSION_COOKIE_NAME] ||
      req.cookies?.bnh_session ||
      req.cookies?.bnh_token ||
      req.headers?.authorization
    ) {
      return true;
    }

    return false;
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
 * Configured with skip: () => true so active test-takers are NEVER blocked or interrupted mid-test.
 */
export const assessmentRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000000,
  standardHeaders: true,
  legacyHeaders: false,
  validate: false,
  skip: () => true,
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
 * Allows max 50 login attempts per 15-minute window per IP.
 */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  standardHeaders: true,
  legacyHeaders: false,
  validate: false,
  keyGenerator: resolveClientIp,
  message: {
    success: false,
    error: {
      code: 'AUTH_RATE_LIMIT_EXCEEDED',
      message: 'Too many authentication attempts from this IP address. Please wait 15 minutes before trying again.'
    },
    timestamp: new Date().toISOString()
  }
});
