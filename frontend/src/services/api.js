import { APP_CONFIG } from '../config/constants.js';

const SESSION_BEARER_KEY = 'bnh_session_bearer';

const normalizeBaseUrl = (url) => {
  const cleaned = String(url || 'http://localhost:5000/api').trim().replace(/\/+$/, '');
  return cleaned.endsWith('/api') ? cleaned : `${cleaned}/api`;
};

const readSessionBearer = () => {
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      return window.sessionStorage.getItem(SESSION_BEARER_KEY) || null;
    }
  } catch {
    // ignore storage restrictions
  }
  return null;
};

const writeSessionBearer = (token) => {
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      if (token) {
        window.sessionStorage.setItem(SESSION_BEARER_KEY, token);
      } else {
        window.sessionStorage.removeItem(SESSION_BEARER_KEY);
      }
    }
  } catch {
    // ignore storage restrictions
  }
};

/**
 * Robust fetch-based API client wrapper with:
 * - Automatic /api base URL normalization (prevents 404 when VITE_API_BASE_URL omits /api)
 * - HttpOnly cookie credentials + session-scoped Bearer fallback for cross-site browsers
 *   (Safari ITP / Incognito / strict third-party cookie blocking between Netlify & Render)
 * - 55-second timeout to gracefully accommodate Render free-tier cold-start wake-up
 * - Anti-CSRF custom header and standardized error parsing
 */
class ApiClient {
  constructor(baseURL) {
    this.baseURL = normalizeBaseUrl(baseURL);
    this.memoryToken = readSessionBearer();
  }

  setSessionToken(token) {
    this.memoryToken = token || null;
    writeSessionBearer(this.memoryToken);
  }

  clearSessionToken() {
    this.memoryToken = null;
    writeSessionBearer(null);
  }

  async request(endpoint, options = {}) {
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    const url = `${this.baseURL}${cleanEndpoint}`;

    const activeToken = this.memoryToken || readSessionBearer();

    const headers = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      // Anti-CSRF protection header: required on state-changing requests with cookie auth
      'X-Requested-With': 'XMLHttpRequest',
      ...(activeToken ? { Authorization: `Bearer ${activeToken}` } : {}),
      ...(options.headers || {})
    };

    const controller = new AbortController();
    // 55s default timeout handles Render cold-start wake-up gracefully
    const timeoutId = setTimeout(() => controller.abort(), options.timeout || 55000);

    try {
      const response = await fetch(url, {
        ...options,
        headers,
        // HttpOnly session cookie transmission across origins
        credentials: 'include',
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      const contentType = response.headers.get('content-type');
      let data = null;
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        data = await response.text();
      }

      if (!response.ok) {
        if (response.status === 401 && !cleanEndpoint.startsWith('/auth/')) {
          this.clearSessionToken();
        }
        const errorMsg =
          data?.error?.message ||
          data?.message ||
          `HTTP Error ${response.status}: ${response.statusText}`;
        const error = new Error(errorMsg);
        error.status = response.status;
        error.data = data;
        throw error;
      }

      // Sync session token on login/password-change/logout responses for cross-site browser compatibility
      if (
        (cleanEndpoint === '/auth/login' ||
          cleanEndpoint === '/auth/patient-login' ||
          cleanEndpoint === '/auth/staff-login' ||
          cleanEndpoint === '/auth/change-password') &&
        data?.success &&
        data?.data?.token
      ) {
        this.setSessionToken(data.data.token);
      } else if (cleanEndpoint === '/auth/logout') {
        this.clearSessionToken();
      }

      return data;
    } catch (err) {
      clearTimeout(timeoutId);
      if (err.name === 'AbortError') {
        throw new Error(
          'Server took too long to respond (waking up from idle). Please try clicking Sign In once more.'
        );
      }
      throw err;
    }
  }

  get(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'GET' });
  }

  post(endpoint, body, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: 'POST',
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
  }

  patch(endpoint, body, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: 'PATCH',
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
  }

  put(endpoint, body, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: 'PUT',
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
  }

  delete(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'DELETE' });
  }
}

export const api = new ApiClient(APP_CONFIG.API_BASE_URL);
