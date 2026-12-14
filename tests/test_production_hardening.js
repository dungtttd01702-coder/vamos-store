/**
 * VAMOS STORE - Phase 5A Production Hardening Test Suite (Zero-DB, Isolated)
 * Verifies:
 *  1. Trust proxy configuration validation (forbids `true`, fail-closed in prod, dev/test unaffected)
 *  2. Trust proxy & HTTPS (`X-Forwarded-Proto: https` -> req.secure + Secure/HttpOnly/SameSite session cookie)
 *  3. Untrusted / spoofed `X-Forwarded-Proto: https` rejected when proxy is not trusted
 *  4. /health/live (200, unauthenticated, no session cookie, no secrets)
 *  5. /health/ready when DB is up (200, unauthenticated, no secrets)
 *  6. /health/ready when DB fails or times out (503, no connection string / stack leak)
 *  7. HSTS emitted ONLY in production over HTTPS (no preload, no includeSubDomains)
 *  8. Production fail-closed when MemoryStore is used (explicit persistent Store required)
 *  9. Development and Test modes remain unaffected
 */

const assert = require('node:assert');
const http = require('node:http');
const session = require('express-session');
const config = require('../src/config/app.config');
const { createApp } = require('../src/app');
const { createSuiteRunner } = require('./helpers/loyalty-test-helpers');

/** Minimal synthetic non-MemoryStore express-session Store for unit testing production boot. */
class SyntheticPersistentStore extends session.Store {
  constructor() {
    super();
    this.map = new Map();
  }
  get(sid, cb) { cb(null, this.map.get(sid) || null); }
  set(sid, sess, cb) { this.map.set(sid, sess); cb(null); }
  destroy(sid, cb) { this.map.delete(sid); cb(null); }
}

async function withServer(app, fn) {
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    return await fn(baseUrl);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

async function main() {
  const { test, asyncTest, assertSummary } = createSuiteRunner('VAMOS STORE - PHASE 5A PRODUCTION HARDENING SUITE');

  // 1. Trust proxy validation rules
  test('HARDEN-01: resolveTrustProxy forbids "true", fails closed in production when unset/invalid, and accepts explicit topologies', () => {
    assert.throws(() => config.resolveTrustProxy('true', true), /forbidden/i);
    assert.throws(() => config.resolveTrustProxy('true', false), /forbidden/i);
    assert.throws(() => config.resolveTrustProxy('', true), /explicitly configured/i);
    assert.throws(() => config.resolveTrustProxy(undefined, true), /explicitly configured/i);
    assert.throws(() => config.resolveTrustProxy('invalid-proxy-token', true), /Invalid TRUST_PROXY/i);

    assert.strictEqual(config.resolveTrustProxy('', false), false);
    assert.strictEqual(config.resolveTrustProxy('false', true), false);
    assert.strictEqual(config.resolveTrustProxy('0', true), false);
    assert.strictEqual(config.resolveTrustProxy('1', true), 1);
    assert.strictEqual(config.resolveTrustProxy('2', true), 2);
    assert.strictEqual(config.resolveTrustProxy('loopback', true), 'loopback');
    assert.deepStrictEqual(config.resolveTrustProxy('127.0.0.1, ::1', true), ['127.0.0.1', '::1']);
    assert.strictEqual(config.resolveTrustProxy('10.0.0.0/8', true), '10.0.0.0/8');
  });

  // 2. Production MemoryStore fail-closed guard
  test('HARDEN-02: Production fails closed if MemoryStore is used (default or explicit)', () => {
    assert.throws(
      () => createApp({ isProduction: true, trustProxy: '1' }),
      /MemoryStore is forbidden in production/i
    );
    assert.throws(
      () => createApp({ isProduction: true, trustProxy: '1', sessionStore: new session.MemoryStore() }),
      /MemoryStore is forbidden in production/i
    );
    // With a persistent non-MemoryStore Store, production boots cleanly
    const prodApp = createApp({ isProduction: true, trustProxy: '1', sessionStore: new SyntheticPersistentStore() });
    assert.strictEqual(prodApp.get('trust proxy'), 1);
  });

  // 3. Trust proxy + HTTPS + Secure session cookie + HSTS (ONLY in production over HTTPS)
  await asyncTest('HARDEN-03: Production with trusted proxy honors X-Forwarded-Proto: https, emits Secure cookie & HSTS (no preload/includeSubDomains)', async () => {
    const prodApp = createApp({
      isProduction: true,
      trustProxy: 'loopback',
      sessionStore: new SyntheticPersistentStore(),
      healthDbProbe: async () => ({ recordset: [{ ok: 1 }] }),
    });

    await withServer(prodApp, async (baseUrl) => {
      // Request arriving from trusted loopback proxy with X-Forwarded-Proto: https on real /auth/login route (sets CSRF in session)
      const resHttps = await fetch(`${baseUrl}/auth/login`, {
        headers: { 'X-Forwarded-Proto': 'https' },
      });
      assert.strictEqual(resHttps.status, 200);

      const setCookie = resHttps.headers.get('set-cookie') || '';
      assert.ok(setCookie.includes('vamos_sid='), `Expected vamos_sid cookie, got: ${setCookie}`);
      assert.ok(/;\s*Secure/i.test(setCookie), `Expected Secure attribute on prod HTTPS cookie: ${setCookie}`);
      assert.ok(/;\s*HttpOnly/i.test(setCookie), `Expected HttpOnly attribute: ${setCookie}`);
      assert.ok(/;\s*SameSite=Lax/i.test(setCookie), `Expected SameSite=Lax attribute: ${setCookie}`);

      const hsts = resHttps.headers.get('strict-transport-security') || '';
      assert.strictEqual(hsts, 'max-age=15552000');
      assert.ok(!hsts.includes('preload'), 'HSTS must NOT include preload');
      assert.ok(!hsts.includes('includeSubDomains'), 'HSTS must NOT include includeSubDomains');
      assert.strictEqual(resHttps.headers.get('x-content-type-options'), 'nosniff');
      assert.strictEqual(resHttps.headers.get('x-frame-options'), 'SAMEORIGIN');

      // Plain HTTP request (without X-Forwarded-Proto: https) must NOT emit HSTS or Secure cookie
      const resHttp = await fetch(`${baseUrl}/auth/login`);
      assert.strictEqual(resHttp.status, 200);
      assert.strictEqual(resHttp.headers.get('strict-transport-security'), null);
      assert.strictEqual(resHttp.headers.get('set-cookie'), null);
    });
  });

  // 4. Untrusted / spoofed forwarded header rejected when TRUST_PROXY=false
  await asyncTest('HARDEN-04: Spoofed X-Forwarded-Proto: https is ignored when TRUST_PROXY=false', async () => {
    const prodNoProxy = createApp({
      isProduction: true,
      trustProxy: 'false',
      sessionStore: new SyntheticPersistentStore(),
    });

    await withServer(prodNoProxy, async (baseUrl) => {
      const res = await fetch(`${baseUrl}/auth/login`, {
        headers: { 'X-Forwarded-Proto': 'https', 'X-Forwarded-For': '203.0.113.10' },
      });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.headers.get('strict-transport-security'), null, 'Must NOT emit HSTS on spoofed HTTP');
      assert.strictEqual(res.headers.get('set-cookie'), null, 'Must NOT emit Secure cookie on spoofed HTTP');
    });
  });

  // 5. /health/live & /health/ready when DB is up
  await asyncTest('HARDEN-05: /health/live and /health/ready return 200 without auth, session cookie, or secret leakage', async () => {
    const appHealthy = createApp({
      isProduction: false,
      trustProxy: 'false',
      healthDbProbe: async () => ({ recordset: [{ ok: 1 }] }),
    });

    await withServer(appHealthy, async (baseUrl) => {
      const rLive = await fetch(`${baseUrl}/health/live`);
      assert.strictEqual(rLive.status, 200);
      assert.strictEqual(rLive.headers.get('set-cookie'), null, '/health/live must never allocate a session');
      assert.strictEqual(rLive.headers.get('strict-transport-security'), null, 'Non-production must NOT emit HSTS');
      const liveJson = await rLive.json();
      assert.strictEqual(liveJson.status, 'ok');
      assert.strictEqual(liveJson.service, 'vamos-store');
      assert.strictEqual(typeof liveJson.uptimeSec, 'number');

      const rReady = await fetch(`${baseUrl}/health/ready`);
      assert.strictEqual(rReady.status, 200);
      assert.strictEqual(rReady.headers.get('set-cookie'), null, '/health/ready must never allocate a session');
      const readyText = await rReady.text();
      const readyJson = JSON.parse(readyText);
      assert.strictEqual(readyJson.status, 'ready');
      assert.strictEqual(readyJson.db, 'up');
      assert.strictEqual(typeof readyJson.latencyMs, 'number');
      assert.ok(!readyText.includes('sa') && !readyText.includes('1433') && !readyText.includes('password'), 'Health response must never leak DB info');
    });
  });

  // 6. /health/ready returns 503 on DB failure and on timeout without leaking error details
  await asyncTest('HARDEN-06: /health/ready returns 503 on DB error or timeout without leaking connection details', async () => {
    const appDbDown = createApp({
      isProduction: false,
      trustProxy: 'false',
      healthDbProbe: async () => { throw new Error('Connection failed to 127.0.0.1:1433 password=SECRET_LEAK'); },
    });

    await withServer(appDbDown, async (baseUrl) => {
      const r = await fetch(`${baseUrl}/health/ready`);
      assert.strictEqual(r.status, 503);
      const text = await r.text();
      const json = JSON.parse(text);
      assert.strictEqual(json.status, 'not_ready');
      assert.strictEqual(json.db, 'down');
      assert.ok(!text.includes('SECRET_LEAK') && !text.includes('1433'), '503 response must NEVER leak raw DB error or connection string');
    });

    const appDbSlow = createApp({
      isProduction: false,
      trustProxy: 'false',
      healthTimeoutMs: 120,
      healthDbProbe: () => new Promise((resolve) => setTimeout(resolve, 1500)),
    });

    await withServer(appDbSlow, async (baseUrl) => {
      const t0 = Date.now();
      const r = await fetch(`${baseUrl}/health/ready`);
      const elapsed = Date.now() - t0;
      assert.strictEqual(r.status, 503);
      assert.ok(elapsed < 1000, `Expected fast timeout (<1000ms), got ${elapsed}ms`);
      const json = await r.json();
      assert.strictEqual(json.status, 'not_ready');
      assert.strictEqual(json.db, 'down');
    });
  });

  // 7. Development & Test environments remain completely unaffected (no HSTS, default MemoryStore allowed)
  await asyncTest('HARDEN-07: Development and Test modes remain unaffected (no forced TRUST_PROXY, no HSTS, MemoryStore allowed)', async () => {
    const devApp = createApp({ isProduction: false });
    assert.strictEqual(devApp.get('trust proxy'), false);
    await withServer(devApp, async (baseUrl) => {
      const r = await fetch(`${baseUrl}/health/live`, { headers: { 'X-Forwarded-Proto': 'https' } });
      assert.strictEqual(r.status, 200);
      assert.strictEqual(r.headers.get('strict-transport-security'), null);
    });
  });

  assertSummary();
}

main().catch((err) => {
  console.error('[FATAL HARDENING TEST]', err);
  process.exit(1);
});
