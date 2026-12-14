require('dotenv').config();

const VALID_TRUST_PROXY_PRESETS = new Set(['loopback', 'linklocal', 'uniquelocal']);
const IP_OR_CIDR_TOKEN = /^(?:\d{1,3}(?:\.\d{1,3}){3}(?:\/\d{1,2})?|[0-9a-fA-F:]+(?:\/\d{1,3})?)$/;

/**
 * Resolve Express `trust proxy` setting safely.
 * - Unconditionally rejects `true` (prevents client-spoofed X-Forwarded-* headers).
 * - In production, requires explicit configuration via TRUST_PROXY (fail-closed, never guesses hop count).
 * - In development/test, defaults to false when unset.
 */
function resolveTrustProxy(rawValue = process.env.TRUST_PROXY, isProd = process.env.NODE_ENV === 'production') {
  const raw = rawValue === undefined || rawValue === null ? '' : String(rawValue).trim();
  if (!raw) {
    if (isProd) {
      throw new Error(
        '[SECURITY CRITICAL]: TRUST_PROXY must be explicitly configured in production ' +
        '(e.g. "1", "loopback", "false", or a trusted proxy IP/CIDR list; "true" is forbidden).'
      );
    }
    return false;
  }

  const lower = raw.toLowerCase();
  if (lower === 'true') {
    throw new Error('[SECURITY CRITICAL]: TRUST_PROXY="true" is forbidden because it trusts arbitrary client-spoofed forwarded headers.');
  }
  if (lower === 'false' || lower === '0') {
    return false;
  }
  if (/^[1-5]$/.test(lower)) {
    return Number.parseInt(lower, 10);
  }

  const tokens = raw.split(',').map((t) => t.trim()).filter(Boolean);
  if (tokens.length > 0 && tokens.every((t) => VALID_TRUST_PROXY_PRESETS.has(t.toLowerCase()) || IP_OR_CIDR_TOKEN.test(t))) {
    return tokens.length === 1 ? tokens[0] : tokens;
  }

  throw new Error(`[SECURITY CRITICAL]: Invalid TRUST_PROXY value "${raw}". Use "false", hop count 1-5, preset (loopback/linklocal/uniquelocal), or IP/CIDR.`);
}

const isProduction = process.env.NODE_ENV === 'production';

if (isProduction && (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.includes('fallback') || process.env.SESSION_SECRET.includes('replace_with'))) {
  throw new Error('[SECURITY CRITICAL]: SESSION_SECRET must be configured with a strong random secret in production mode.');
}

if (isProduction) {
  resolveTrustProxy(process.env.TRUST_PROXY, true);
  if (!process.env.REDIS_URL || !String(process.env.REDIS_URL).trim()) {
    throw new Error('[SECURITY CRITICAL]: REDIS_URL must be configured in production mode for persistent Redis session storage.');
  }
}

const config = {
  app: {
    name: process.env.APP_NAME || 'VAMOS STORE',
    port: Number.parseInt(process.env.PORT, 10) || 3000,
    get env() {
      return process.env.NODE_ENV || 'development';
    },
    url: process.env.APP_URL || 'http://localhost:3000',
    get isProduction() {
      return process.env.NODE_ENV === 'production';
    },
    get isTest() {
      return process.env.NODE_ENV === 'test';
    },
    get trustProxy() {
      return resolveTrustProxy(process.env.TRUST_PROXY, this.isProduction);
    },
    get healthReadyTimeoutMs() {
      const parsed = Number.parseInt(process.env.HEALTH_READY_TIMEOUT_MS, 10);
      return Number.isInteger(parsed) && parsed >= 200 && parsed <= 10000 ? parsed : 2000;
    },
  },
  session: {
    secret: process.env.SESSION_SECRET || 'vamos_default_dev_session_secret_2026',
    name: 'vamos_sid',
    resave: false,
    saveUninitialized: false,
    ttlSeconds: 60 * 60 * 24 * 7, // 7 days (synced with cookie.maxAge)
    cookie: {
      httpOnly: true,
      secure: isProduction,
      maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
      sameSite: 'lax',
    },
  },
  redis: {
    get url() {
      return (process.env.REDIS_URL || '').trim();
    },
    prefix: 'vamos:sess:',
    get connectTimeoutMs() {
      const parsed = Number.parseInt(process.env.REDIS_CONNECT_TIMEOUT_MS, 10);
      return Number.isInteger(parsed) && parsed >= 500 && parsed <= 30000 ? parsed : 5000;
    },
  },
  db: {
    server: process.env.DB_SERVER || process.env.DB_HOST || '127.0.0.1',
    port: Number.parseInt(process.env.DB_PORT, 10) || 1433,
    user: process.env.DB_USER || 'sa',
    password: process.env.DB_PASSWORD || '',
    get database() {
      const isTestEnv = process.env.NODE_ENV === 'test';
      return isTestEnv ? 'vamos_store_test_db' : (process.env.DB_NAME || 'vamos_store_db');
    },
    connectionTimeout: 15000,
    requestTimeout: 15000,
    options: {
      encrypt: process.env.DB_ENCRYPT === 'true',
      trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE !== 'false',
      useUTC: true,
    },
    pool: {
      max: 10,
      min: 0,
      idleTimeoutMillis: 30000,
    },
  },
  // SePay bank-transfer payment gateway (values are read lazily from env, never logged).
  // Strict TEST/LIVE isolation: when NODE_ENV === 'test', NEVER read or fall back to LIVE bank/webhook credentials.
  sepay: {
    get isTestMode() {
      return (process.env.NODE_ENV || '').trim().toLowerCase() === 'test';
    },
    get bankCode() {
      if (this.isTestMode) {
        return (process.env.SEPAY_TEST_BANK_CODE || '').trim();
      }
      return (process.env.SEPAY_BANK_CODE || '').trim();
    },
    get bankAccount() {
      if (this.isTestMode) {
        return (process.env.SEPAY_TEST_BANK_ACCOUNT || '').trim();
      }
      return (process.env.SEPAY_BANK_ACCOUNT || '').trim();
    },
    get accountName() {
      if (this.isTestMode) {
        return (process.env.SEPAY_TEST_ACCOUNT_NAME || '').trim();
      }
      return (process.env.SEPAY_ACCOUNT_NAME || process.env.SEPAY_BANK_ACCOUNT_NAME || '').trim();
    },
    // Payment code = PREFIX + 10 digits. Prefix is restricted to 2-8 uppercase alphanumerics (default VS).
    get paymentPrefix() {
      const raw = (process.env.SEPAY_PAYMENT_PREFIX || '').trim().toUpperCase();
      return /^[A-Z0-9]{2,8}$/.test(raw) ? raw : 'VS';
    },
    get webhookSecret() {
      if (this.isTestMode) {
        return process.env.SEPAY_TEST_WEBHOOK_SECRET || '';
      }
      return process.env.SEPAY_WEBHOOK_SECRET || '';
    },
    get webhookApiKey() {
      if (this.isTestMode) {
        return process.env.SEPAY_TEST_WEBHOOK_API_KEY || '';
      }
      return process.env.SEPAY_WEBHOOK_API_KEY || '';
    },
    // hmac | apikey | either. Explicit auth env wins; otherwise inferred from configured credentials of the ACTIVE mode only.
    // Anything unknown/unconfigured resolves to 'none' => webhook is rejected (fail closed, never skipped or falling back to LIVE).
    get webhookAuth() {
      const explicitRaw = this.isTestMode
        ? (process.env.SEPAY_TEST_WEBHOOK_AUTH || '')
        : (process.env.SEPAY_WEBHOOK_AUTH || '');
      const explicit = explicitRaw.trim().toLowerCase();
      if (explicit) {
        return ['hmac', 'apikey', 'either'].includes(explicit) ? explicit : 'none';
      }
      const hasSecret = Boolean(this.webhookSecret);
      const hasKey = Boolean(this.webhookApiKey);
      if (hasSecret && hasKey) return 'either';
      if (hasSecret) return 'hmac';
      if (hasKey) return 'apikey';
      return 'none';
    },
    webhookToleranceSeconds: 300,
    // Payment expiration window in minutes for unpaid BANK_TRANSFER orders (default: 15 minutes).
    get paymentExpireMinutes() {
      const parsed = Number.parseInt(process.env.SEPAY_PAYMENT_EXPIRE_MINUTES, 10);
      return Number.isInteger(parsed) && parsed >= 1 && parsed <= 1440 ? parsed : 15;
    },
  },
  testLoginFiller: {
    get enabled() {
      const env = (process.env.NODE_ENV || 'development').trim().toLowerCase();
      if (env !== 'development' && env !== 'test') {
        return false;
      }
      return process.env.ENABLE_TEST_LOGIN_FILLER === 'true';
    },
    get email() {
      return typeof process.env.TEST_LOGIN_EMAIL === 'string'
        ? process.env.TEST_LOGIN_EMAIL.trim().toLowerCase()
        : '';
    },
    get password() {
      return typeof process.env.TEST_LOGIN_PASSWORD === 'string'
        ? process.env.TEST_LOGIN_PASSWORD
        : '';
    },
  },
  testAdminLoginFiller: {
    get enabled() {
      const env = (process.env.NODE_ENV || 'development').trim().toLowerCase();
      if (env !== 'development' && env !== 'test') {
        return false;
      }
      return process.env.ENABLE_TEST_ADMIN_LOGIN_FILLER === 'true';
    },
    email: 'admin@vamos.vn',
    get password() {
      return typeof process.env.ADMIN_DEFAULT_PASSWORD === 'string'
        ? process.env.ADMIN_DEFAULT_PASSWORD
        : '';
    },
  },
};

module.exports = config;
module.exports.resolveTrustProxy = resolveTrustProxy;
