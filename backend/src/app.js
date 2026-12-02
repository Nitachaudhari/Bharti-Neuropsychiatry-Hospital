import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import { env } from './config/environment.js';
import { cookieParser } from './middleware/cookieParser.js';
import { csrfProtection } from './middleware/csrfProtection.js';
import { globalRateLimiter } from './middleware/rateLimiter.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';
import apiRoutes from './routes/apiRoutes.js';

const app = express();

// Enable trust proxy for reverse proxies (Render, Cloudflare, Netlify, Nginx)
// Ensures correct client IP detection for rate limiting and security logging
app.set('trust proxy', true);

// 1. Security Headers via Helmet
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// 1.1 Gzip / Deflate Response Compression for high throughput & fast response times
app.use(compression({
  threshold: 1024,
  level: 6
}));

// 2. Cookie Parser
app.use(cookieParser);

// 3. CORS Configuration (supports comma-separated origins + production Netlify domain)
const parsedOrigins = (env.CORS_ORIGIN || '')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const allowedOrigins = new Set([
  ...parsedOrigins,
  'https://bhartineuropsychiatryhospital.netlify.app',
  'http://localhost:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174'
]);

app.use(cors({
  origin: (origin, callback) => {
    // Allow non-browser requests (e.g. server-to-server, curl, tests)
    if (!origin) return callback(null, true);

    const normalizedOrigin = origin.trim().replace(/\/+$/, '');
    // Check trusted origin or development mode
    if (allowedOrigins.has(normalizedOrigin) || env.isDevelopment) {
      return callback(null, true);
    }
    return callback(new Error(`CORS policy: Origin ${origin} is not authorized to access this API.`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'X-CSRF-Token']
}));

// 4. Request Logging (sanitized format)
if (env.isDevelopment) {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// 5. Rate Limiting
app.use(globalRateLimiter);

// 6. Body Parsers
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// 7. CSRF Protection for state-changing requests
app.use(csrfProtection);

// 8. Base Root Route
app.get('/', (req, res) => {
  res.json({
    clinic: 'Bharti Neuropsychiatry Clinic',
    hospital: 'Bharti Neuropsychiatry Clinic',
    portal: 'Online Psychological Assessment Portal API',
    status: 'online',
    version: '1.0.0-phase4',
    healthCheck: `${env.API_PREFIX}/health`
  });
});

// 9. Mount Versioned / Modular API Routes
// Primary mount at /api plus root fallback so clients missing the /api suffix still resolve cleanly
app.use(env.API_PREFIX, apiRoutes);
if (env.API_PREFIX !== '/') {
  app.use('/', apiRoutes);
}

// 10. 404 Fallback
app.use(notFoundHandler);

// 11. Centralized Error Handler
app.use(errorHandler);

export default app;
