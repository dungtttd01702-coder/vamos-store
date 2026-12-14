/**
 * In-Memory Sliding-Window Rate Limiter for Sensitive Operations
 * Defends against brute-force, voucher enumeration, and rapid-fire automated attacks
 * Zero external dependencies.
 */

class MemoryRateLimiter {
  constructor({ windowMs = 60 * 1000, maxAttempts = 5, message = 'Quá nhiều yêu cầu. Vui lòng thử lại sau.' }) {
    this.windowMs = windowMs;
    this.maxAttempts = maxAttempts;
    this.message = message;
    this.attempts = new Map(); // key -> [timestamps]

    // Periodic cleanup of stale keys to avoid unbounded memory growth
    const timer = setInterval(() => {
      const now = Date.now();
      for (const [key, timestamps] of this.attempts.entries()) {
        const valid = timestamps.filter(t => now - t < this.windowMs);
        if (valid.length === 0) {
          this.attempts.delete(key);
        } else {
          this.attempts.set(key, valid);
        }
      }
    }, Math.max(windowMs, 60000));
    if (timer.unref) timer.unref();
  }

  isLimited(key) {
    const now = Date.now();
    const timestamps = this.attempts.get(key) || [];
    const valid = timestamps.filter(t => now - t < this.windowMs);
    this.attempts.set(key, valid);
    return valid.length >= this.maxAttempts;
  }

  recordAttempt(key) {
    const now = Date.now();
    const timestamps = this.attempts.get(key) || [];
    const valid = timestamps.filter(t => now - t < this.windowMs);
    valid.push(now);
    this.attempts.set(key, valid);
  }

  reset(key) {
    this.attempts.delete(key);
  }
}

// Limit failed voucher attempts to max 5 within 60s per client (anti-brute-force enumeration)
const voucherLimiter = new MemoryRateLimiter({
  windowMs: 60 * 1000,
  maxAttempts: 5,
  message: 'Bạn đã thử áp dụng mã giảm giá không hợp lệ quá nhiều lần. Vui lòng đợi 1 phút trước khi thử lại.'
});

// Limit voucher redemptions to max 10 within 60s per client
const redeemLimiter = new MemoryRateLimiter({
  windowMs: 60 * 1000,
  maxAttempts: 10,
  message: 'Bạn đang thực hiện thao tác đổi thưởng quá nhanh. Vui lòng chờ 1 phút trước khi tiếp tục.'
});

// Authentication rate limiters (HIGH-08: anti-brute-force on /auth/login and /auth/register)
const loginIpLimiter = new MemoryRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxAttempts: 20,
  message: 'Quá nhiều yêu cầu đăng nhập từ địa chỉ này. Vui lòng thử lại sau 15 phút.'
});

const loginAccountLimiter = new MemoryRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxAttempts: 10,
  message: 'Bạn đã nhập sai thông tin đăng nhập quá nhiều lần. Vui lòng thử lại sau 15 phút.'
});

const registerIpLimiter = new MemoryRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxAttempts: 10,
  message: 'Quá nhiều yêu cầu đăng ký từ địa chỉ này. Vui lòng thử lại sau 15 phút.'
});

function createRateLimitMiddleware(limiter, { keyGenerator = (req) => req.ip || '127.0.0.1' } = {}) {
  return (req, res, next) => {
    const enforce = process.env.NODE_ENV !== 'test'
      || Boolean(req._testRateLimitEnforce)
      || process.env.TEST_ENFORCE_AUTH_RATE_LIMIT === '1';
    if (!enforce) return next();

    const key = keyGenerator(req);
    if (limiter.isLimited(key)) {
      if (req.xhr || req.headers.accept?.includes('application/json')) {
        return res.status(429).json({ success: false, message: limiter.message });
      }
      if (req.flash) req.flash('error', limiter.message);
      return res.status(429).send(limiter.message);
    }
    limiter.recordAttempt(key);
    return next();
  };
}

const loginRateLimit = createRateLimitMiddleware(loginIpLimiter);
const registerRateLimit = createRateLimitMiddleware(registerIpLimiter);

module.exports = {
  MemoryRateLimiter,
  voucherLimiter,
  redeemLimiter,
  loginIpLimiter,
  loginAccountLimiter,
  registerIpLimiter,
  createRateLimitMiddleware,
  loginRateLimit,
  registerRateLimit,
};
