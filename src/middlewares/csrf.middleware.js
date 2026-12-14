/**
 * CSRF Protection Middleware for SSR & Express
 * Validates cryptographic anti-CSRF token on all state-mutating requests (POST, PUT, DELETE, PATCH)
 */

const crypto = require('crypto');

function safeTokenEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function csrfMiddleware(req, res, next) {
  const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
  const isSafeMethod = safeMethods.includes(req.method);
  const bypassInTest = process.env.NODE_ENV === 'test' && !req._testCsrfEnforce;

  if (!req.session) {
    if (isSafeMethod || bypassInTest) {
      return next();
    }
    const err = new Error('Phiên làm việc không khả dụng để xác thực bảo mật (CSRF fail-closed). Vui lòng thử lại.');
    err.status = 403;
    return next(err);
  }

  // 1. Ensure session has a persistent CSRF token
  if (!req.session.csrfToken) {
    req.session.csrfToken = crypto.randomBytes(24).toString('hex');
  }

  // 2. Expose csrfToken to all Pug templates via res.locals
  res.locals.csrfToken = req.session.csrfToken;

  // 3. Read-only HTTP methods are exempt from CSRF checks
  if (isSafeMethod) {
    return next();
  }

  // 4. In test environment, bypass CSRF verification unless explicitly testing CSRF enforcement
  if (bypassInTest) {
    return next();
  }

  // 5. Verify submitted token from form body or header using constant-time comparison
  const submittedToken = req.body?._csrf || req.headers['x-csrf-token'] || req.headers['csrf-token'];

  if (!safeTokenEqual(submittedToken, req.session.csrfToken)) {
    const err = new Error('Phiên bảo mật của biểu mẫu đã hết hạn hoặc không hợp lệ (CSRF verification failed). Vui lòng tải lại trang và thử lại.');
    err.status = 403;
    return next(err);
  }

  next();
}

module.exports = csrfMiddleware;
