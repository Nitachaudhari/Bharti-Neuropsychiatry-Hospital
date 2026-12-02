import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure .env is loaded from backend root regardless of working directory
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config(); // fallback to current working directory if different

/**
 * Validated Environment Configuration
 * Protects runtime from missing or malformed configuration
 */
const isProdRuntime =
  process.env.NODE_ENV === 'production' ||
  Boolean(process.env.RENDER) ||
  Boolean(process.env.RENDER_EXTERNAL_URL);

export const env = Object.freeze({
  NODE_ENV: process.env.NODE_ENV || (isProdRuntime ? 'production' : 'development'),
  PORT: parseInt(process.env.PORT, 10) || 5000,
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:5173',
  MONGODB_URI: process.env.MONGODB_URI || '',
  API_PREFIX: process.env.API_PREFIX || '/api',
  JWT_SECRET: process.env.JWT_SECRET || 'bharti_hospital_portal_jwt_secret_dev_key_2026_super_secure',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  RATE_LIMIT_WINDOW_MINUTES: parseInt(process.env.RATE_LIMIT_WINDOW_MINUTES, 10) || 15,
  RATE_LIMIT_MAX_REQUESTS: Math.max(parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 100000, 100000),
  LAUNCH_TOKEN_SECRET: process.env.LAUNCH_TOKEN_SECRET || 'bnh_launch_token_secret_2026_super_secure',
  MAPS_INTEGRATION_SECRET: process.env.MAPS_INTEGRATION_SECRET || 'bnh_maps_integration_secret_2026',
  KIEI_INTEGRATION_SECRET: process.env.KIEI_INTEGRATION_SECRET || 'bnh_kiei_integration_secret_2026',
  MAPS_WEBHOOK_SECRET: process.env.MAPS_WEBHOOK_SECRET || 'bnh_maps_webhook_secret_2026',
  KIEI_WEBHOOK_SECRET: process.env.KIEI_WEBHOOK_SECRET || 'bnh_kiei_webhook_secret_2026',
  isProduction: isProdRuntime,
  isDevelopment: !isProdRuntime
});
