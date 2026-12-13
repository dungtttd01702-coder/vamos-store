const path = require('path');
const express = require('express');
const session = require('express-session');
const morgan = require('morgan');
const cors = require('cors');

const config = require('./config/app.config');
const { sessionContextMiddleware } = require('./middlewares/auth.middleware');
const { i18nMiddleware } = require('./middlewares/i18n.middleware');
const csrfMiddleware = require('./middlewares/csrf.middleware');
const { notFoundHandler, errorHandler } = require('./middlewares/error.middleware');
const routes = require('./routes');
const webhookRoutes = require('./routes/webhook.routes');
const { createHealthRouter } = require('./routes/health.routes');

/**
 * Create and configure Express application.
 * Exported as a factory for isolated production-hardening tests while preserving default singleton export.
 */
function createApp(options = {}) {
  const isProd = options.isProduction !== undefined ? Boolean(options.isProduction) : config.app.isProduction;
  const trustProxy = options.trustProxy !== undefined
    ? config.resolveTrustProxy(options.trustProxy, isProd)
    : config.resolveTrustProxy(process.env.TRUST_PROXY, isProd);

  // Fail-closed in production: forbid in-memory MemoryStore (leaks memory, drops sessions on restart, breaks multi-process).
  const configuredStore = options.sessionStore || null;
  if (isProd && (!configuredStore || configuredStore instanceof session.MemoryStore)) {
    throw new Error(
      '[SECURITY CRITICAL]: In-memory express-session MemoryStore is forbidden in production. ' +
      'Provide a persistent session store (e.g. Redis via connect-redis) before starting in NODE_ENV=production.'
    );
  }

  const app = express();

  // Disable x-powered-by banner
  app.disable('x-powered-by');

  // Explicit Reverse Proxy trust configuration (never `true`; validated fail-closed in production)
  app.set('trust proxy', trustProxy);

  // Security Headers (OWASP Recommended Defaults)
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    // HSTS strictly in production over verified HTTPS only (no preload / includeSubDomains until domain verified)
    if (isProd && req.secure) {
      res.setHeader('Strict-Transport-Security', 'max-age=15552000');
    }
    next();
  });

  // Set View Engine (Pug)
  app.set('views', path.join(__dirname, 'views'));
  app.set('view engine', 'pug');

  // Request Logging
  if (config.app.env === 'development') {
    app.use(morgan('dev'));
  }

  // Unauthenticated health endpoints (before session/CSRF so probes never allocate sessions)
  app.use('/health', createHealthRouter({
    dbProbe: options.healthDbProbe,
    redisProbe: options.healthRedisProbe,
    requireRedis: options.requireRedis !== undefined ? Boolean(options.requireRedis) : isProd,
    timeoutMs: options.healthTimeoutMs,
  }));

  // Payment gateway webhooks: server-to-server, MUST be mounted before body parsers, session and CSRF
  // so the raw request bytes stay intact for signature verification.
  app.use('/webhook', webhookRoutes);

  // Security & Restricted Cross-origin (SSR application)
  if (isProd) {
    app.use(cors({ origin: config.app.url, credentials: true }));
  } else {
    app.use(cors({ origin: true, credentials: true }));
  }

  // Body Parsers
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Static Assets
  app.use(express.static(path.join(__dirname, 'public')));

  // Session Middleware
  const sessionOptions = {
    ...config.session,
    proxy: trustProxy !== false ? true : undefined,
    cookie: {
      ...config.session.cookie,
      secure: isProd,
    },
  };
  if (configuredStore) {
    sessionOptions.store = configuredStore;
  }
  app.use(session(sessionOptions));

  // Context & User State Middleware for Pug Views
  app.use(sessionContextMiddleware);

  // Internationalization (i18n) Engine for SSR
  app.use(i18nMiddleware);

  // CSRF Protection Middleware
  app.use(csrfMiddleware);

  // Mount Modular Application Routes
  app.use('/', routes);

  // 404 Handler
  app.use(notFoundHandler);

  // Centralized Error Handler
  app.use(errorHandler);

  return app;
}

// In development/test, export the default Express singleton directly (preserving all existing imports).
// In production, server.js initializes Redis first and calls createApp({ sessionStore, healthRedisProbe }).
const app = config.app.isProduction ? null : createApp();
module.exports = app;
module.exports.createApp = createApp;

