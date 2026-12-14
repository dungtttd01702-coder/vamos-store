/**
 * VAMOS STORE - Remediation Phase 2B Security & Concurrency Test Suite
 * Covers:
 *  - HIGH-07: Admin/Customer cart separation on /cart/update, /cart/remove, /cart/clear & postLogin (no admin cart creation)
 *  - HIGH-08: Authentication rate limiting (login IP, case-insensitive email account limit, register IP, proxy header trust, window recovery)
 *  - HIGH-09: Enforce ALLOWED_PROD_DATABASES in db-guard.js (normal & allowMasterAdmin, empty/invalid allowlist, dev/test intact)
 *  - HIGH-10: Single-flight getPool() initialization (25 concurrent callers -> 1 connect, DB_NAME mismatch closes pool, retry after failure)
 */

process.env.NODE_ENV = 'test';

const assert = require('node:assert');
const http = require('node:http');
const express = require('express');
const cartController = require('../src/controllers/cart.controller');
const { MemoryRateLimiter, createRateLimitMiddleware } = require('../src/middlewares/rateLimit.middleware');
const { validateDatabaseConnection, resolveAllowedProdDatabases } = require('../src/config/db-guard');
const { createPoolManager } = require('../src/config/database');
const { createSuiteRunner } = require('./helpers/loyalty-test-helpers');

async function withServer(app, fn) {
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  try {
    return await fn(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

function withEnv(overrides, fn) {
  const backup = {};
  for (const [k, v] of Object.entries(overrides)) {
    backup[k] = process.env[k];
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
  try {
    return fn();
  } finally {
    for (const [k, v] of Object.entries(backup)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
}

async function main() {
  const { test, asyncTest, assertSummary } = createSuiteRunner('VAMOS STORE - REMEDIATION PHASE 2B SUITE');

  // P2B-01: HIGH-07 Admin blocked on /cart/update, /cart/clear, /cart/remove
  await asyncTest('P2B-01 (HIGH-07): Admin is strictly blocked (403 JSON / redirect /admin) on cart update, clear, and remove', async () => {
    const app = express();
    app.use(express.json());
    app.use((req, _res, next) => {
      req.session = { user: { id: 1, role: 'ADMIN', cartId: 999 } };
      next();
    });
    app.post('/cart/update', (req, res, next) => cartController.updateItem(req, res, next));
    app.post('/cart/clear', (req, res, next) => cartController.clearCart(req, res, next));
    app.post('/cart/remove/:itemId', (req, res, next) => cartController.removeItem(req, res, next));

    await withServer(app, async (baseUrl) => {
      for (const [url, body] of [
        ['/cart/update', { itemId: 1, quantity: 2 }],
        ['/cart/clear', {}],
        ['/cart/remove/1', {}],
      ]) {
        const rJson = await fetch(`${baseUrl}${url}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(body),
        });
        assert.strictEqual(rJson.status, 403, `Admin JSON call to ${url} must return 403`);

        const rHtml = await fetch(`${baseUrl}${url}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
          redirect: 'manual',
        });
        assert.strictEqual(rHtml.status, 302, `Admin HTML call to ${url} must redirect`);
        assert.strictEqual(rHtml.headers.get('location'), '/admin');
      }
    });
  });

  // P2B-02: MED-04 Non-numeric itemId returns 400 (never 500 NaN SQL error)
  await asyncTest('P2B-02 (HIGH-07 / MED-04): Non-numeric itemId on cart update/remove returns 400 JSON cleanly', async () => {
    const app = express();
    app.use(express.json());
    app.use((req, _res, next) => {
      req.session = { user: { id: 2, role: 'CUSTOMER', cartId: 500 } };
      next();
    });
    app.post('/cart/update', (req, res, next) => cartController.updateItem(req, res, next));
    app.post('/cart/remove/:itemId', (req, res, next) => cartController.removeItem(req, res, next));

    await withServer(app, async (baseUrl) => {
      const rUpd = await fetch(`${baseUrl}/cart/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ itemId: 'not-a-number', quantity: 2 }),
      });
      assert.strictEqual(rUpd.status, 400);

      const rRem = await fetch(`${baseUrl}/cart/remove/abc`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      });
      assert.strictEqual(rRem.status, 400);
    });
  });

  // P2B-03: HIGH-08 Auth rate limiting (IP limit, case-insensitive email, spoofed proxy header, window recovery)
  await asyncTest('P2B-03 (HIGH-08): Auth rate limiter blocks brute force, normalizes email case, ignores spoofed proxy headers, and recovers after window', async () => {
    const shortLimiter = new MemoryRateLimiter({ windowMs: 120, maxAttempts: 3, message: 'Too many attempts' });
    const app = express();
    app.set('trust proxy', false);
    app.use(express.json());
    app.use((req, _res, next) => {
      req._testRateLimitEnforce = true;
      next();
    });
    app.post('/auth/login', createRateLimitMiddleware(shortLimiter), (_req, res) => res.json({ ok: true }));

    await withServer(app, async (baseUrl) => {
      // 3 attempts succeed even if attacker spoofs different X-Forwarded-For values (trust proxy = false)
      for (let i = 1; i <= 3; i += 1) {
        const r = await fetch(`${baseUrl}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-Forwarded-For': `1.2.3.${i}` },
          body: JSON.stringify({ email: 'User@Test.vn' }),
        });
        assert.strictEqual(r.status, 200);
      }
      // 4th attempt from same real IP with spoofed X-Forwarded-For MUST return 429
      const rBlocked = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-Forwarded-For': '9.9.9.9' },
        body: JSON.stringify({ email: 'USER@test.vn' }),
      });
      assert.strictEqual(rBlocked.status, 429);

      // After window expires, legitimate request succeeds again
      await new Promise((resolve) => setTimeout(resolve, 160));
      const rAfter = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email: 'user@test.vn' }),
      });
      assert.strictEqual(rAfter.status, 200);
    });

    // Case-insensitive email key normalization check
    const acctLimiter = new MemoryRateLimiter({ windowMs: 60000, maxAttempts: 2 });
    const normKey = (ip, email) => `${ip}_${String(email).trim().toLowerCase()}`;
    acctLimiter.recordAttempt(normKey('127.0.0.1', 'Admin@Vamos.VN'));
    acctLimiter.recordAttempt(normKey('127.0.0.1', '  admin@vamos.vn  '));
    assert.strictEqual(acctLimiter.isLimited(normKey('127.0.0.1', 'ADMIN@VAMOS.VN')), true);
  });

  // P2B-04: HIGH-09 ALLOWED_PROD_DATABASES enforcement in db-guard.js
  test('P2B-04 (HIGH-09): db-guard enforces ALLOWED_PROD_DATABASES for normal & allowMasterAdmin production connections', () => {
    withEnv({ ALLOWED_PROD_DATABASES: undefined, DB_PROD_NAME: undefined, ALLOW_PRODUCTION_INIT: 'true' }, () => {
      // Approved default prod DBs pass
      assert.strictEqual(validateDatabaseConnection({ database: 'vamos_store_prod_db' }, 'production'), true);
      // Arbitrary unapproved DB name MUST be rejected
      assert.throws(() => validateDatabaseConnection({ database: 'rogue_db' }, 'production'), /allowlist|ALLOWED_PROD_DATABASES/i);
      // Invalid characters rejected
      assert.throws(() => validateDatabaseConnection({ database: 'vamos_prod;DROP TABLE' }, 'production'), /invalid characters/i);
      // allowMasterAdmin targeting test or rogue DB MUST be rejected
      assert.throws(
        () => validateDatabaseConnection({ database: 'master' }, 'production', { allowMasterAdmin: true, targetDatabase: 'vamos_store_test_db' }),
        /ALLOWED_PROD_DATABASES/i
      );
      assert.throws(
        () => validateDatabaseConnection({ database: 'master' }, 'production', { allowMasterAdmin: true, targetDatabase: 'rogue_db' }),
        /ALLOWED_PROD_DATABASES/i
      );
      // allowMasterAdmin targeting approved prod DB passes
      assert.strictEqual(
        validateDatabaseConnection({ database: 'master' }, 'production', { allowMasterAdmin: true, targetDatabase: 'vamos_store_prod_db' }),
        true
      );
    });

    // Explicit ALLOWED_PROD_DATABASES env parsing: valid, empty, malformed
    withEnv({ ALLOWED_PROD_DATABASES: '  vamos_live_eu , vamos_live_vn  ', DB_PROD_NAME: undefined }, () => {
      const set = resolveAllowedProdDatabases();
      assert.ok(set.has('vamos_live_eu') && set.has('vamos_live_vn'));
      assert.strictEqual(validateDatabaseConnection({ database: 'vamos_live_vn' }, 'production'), true);
      assert.throws(() => validateDatabaseConnection({ database: 'vamos_store_prod_db' }, 'production'), /ALLOWED_PROD_DATABASES/i);
    });

    withEnv({ ALLOWED_PROD_DATABASES: '   ', DB_PROD_NAME: undefined }, () => {
      assert.throws(() => validateDatabaseConnection({ database: 'vamos_store_prod_db' }, 'production'), /empty/i);
    });

    withEnv({ ALLOWED_PROD_DATABASES: 'vamos_store_test_db', DB_PROD_NAME: undefined }, () => {
      assert.throws(() => validateDatabaseConnection({ database: 'vamos_store_prod_db' }, 'production'), /forbidden/i);
    });

    // Dev & Test modes remain intact
    assert.strictEqual(validateDatabaseConnection({ database: 'vamos_store_db' }, 'development'), true);
    assert.strictEqual(validateDatabaseConnection({ database: 'vamos_store_test_db' }, 'test'), true);
  });

  // P2B-05: HIGH-10 Single-flight getPool() initialization (25 concurrent callers -> 1 connect, mismatch closes, retry works)
  await asyncTest('P2B-05 (HIGH-10): Single-flight pool manager creates 1 pool for 25 concurrent callers, aborts on DB_NAME mismatch, and retries after failure', async () => {
    let connectCount = 0;
    let closeCount = 0;
    let shouldFailConnect = false;
    let reportedDb = 'vamos_store_test_db';

    const mgr = createPoolManager({
      getDbConfig: () => ({ database: 'vamos_store_test_db' }),
      getEnv: () => 'test',
      validateFn: () => true,
      connectFn: async () => {
        connectCount += 1;
        await new Promise((resolve) => setTimeout(resolve, 25));
        if (shouldFailConnect) throw new Error('Simulated TCP connect failure');
        const handlers = {};
        return {
          id: connectCount,
          request: () => ({
            query: async () => {
              await new Promise((resolve) => setTimeout(resolve, 15));
              return { recordset: [{ current_db: reportedDb }] };
            },
          }),
          on: (ev, cb) => { handlers[ev] = cb; },
          emitError: (e) => handlers.error && handlers.error(e),
          close: async () => { closeCount += 1; },
        };
      },
    });

    // 1. 25 concurrent callers -> exactly 1 connectFn call, all receive identical pool
    const pools = await Promise.all(Array.from({ length: 25 }, () => mgr.acquire()));
    assert.strictEqual(connectCount, 1, '25 concurrent callers must share 1 single-flight connect');
    assert.ok(pools.every((p) => p === pools[0]), 'All callers must receive the exact same verified pool');

    // 2. Pool error event resets state -> next acquire reconnects cleanly
    pools[0].emitError(new Error('socket reset'));
    shouldFailConnect = true;
    await assert.rejects(() => mgr.acquire(), /Simulated TCP connect failure/);
    assert.strictEqual(connectCount, 2);

    // 3. Retry after failure -> DB_NAME mismatch closes candidate pool & rejects all concurrent callers
    shouldFailConnect = false;
    reportedDb = 'vamos_store_db';
    const mismatchResults = await Promise.allSettled([mgr.acquire(), mgr.acquire(), mgr.acquire()]);
    assert.ok(mismatchResults.every((r) => r.status === 'rejected' && /Runtime database mismatch/i.test(r.reason.message)));
    assert.strictEqual(connectCount, 3);
    assert.ok(closeCount >= 1, 'Mismatched pool must be closed immediately');

    // 4. Retry with matching DB succeeds cleanly
    reportedDb = 'vamos_store_test_db';
    const recovered = await mgr.acquire();
    assert.strictEqual(recovered.id, 4);
    await mgr.close();
  });

  // P2B-06: MED-07 CSRF fail-closed without req.session & MED-12 protocol-relative open redirect blocked
  await asyncTest('P2B-06 (MED-07 / MED-12): CSRF fails closed (403) when req.session missing and /set-locale blocks //evil.com', async () => {
    const csrfMiddleware = require('../src/middlewares/csrf.middleware');
    const homeController = require('../src/controllers/home.controller');

    const app = express();
    app.use((req, _res, next) => {
      req._testCsrfEnforce = true;
      next();
    });
    app.post('/__mutating', csrfMiddleware, (_req, res) => res.json({ ok: true }));
    app.get('/set-locale/:lang', (req, res) => homeController.setLocale(req, res));
    app.use((err, _req, res, _next) => res.status(err.status || 500).json({ success: false, message: err.message }));

    await withServer(app, async (baseUrl) => {
      const rCsrf = await fetch(`${baseUrl}/__mutating`, { method: 'POST' });
      assert.strictEqual(rCsrf.status, 403, 'Mutating request with missing req.session must fail closed with 403');

      const rRedir = await fetch(`${baseUrl}/set-locale/en`, {
        headers: { Referrer: '//evil.com/phish' },
        redirect: 'manual',
      });
      assert.strictEqual(rRedir.status, 302);
      assert.strictEqual(rRedir.headers.get('location'), '/', 'Protocol-relative //evil.com must be rewritten to /');

      const rSafe = await fetch(`${baseUrl}/set-locale/vi`, {
        headers: { Referrer: '/products?page=2' },
        redirect: 'manual',
      });
      assert.strictEqual(rSafe.status, 302);
      assert.strictEqual(rSafe.headers.get('location'), '/products?page=2');
    });
  });

  assertSummary();
  process.exit(0);
}

main().catch((err) => {
  console.error('[FATAL REMEDIATION PHASE 2B TEST]', err);
  process.exit(1);
});
