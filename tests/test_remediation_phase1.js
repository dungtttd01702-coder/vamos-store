/**
 * VAMOS STORE - Remediation Phase 1 Security & Runtime Contract Suite
 * Covers:
 *  - REM-01 (HIGH-01): Stored XSS prevention in products/detail.pug script JSON serialization
 *  - REM-02 (HIGH-02): CSRF enforcement on POST /api/wishlist/toggle (missing, invalid, valid token)
 *  - REM-03 (CRIT-01): Production import of sepayExpirationWorker & loyaltyWorker with REDIS_URL (no DB/job execution)
 */

const assert = require('node:assert');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const vm = require('node:vm');
const { spawnSync } = require('node:child_process');
const pug = require('pug');
const express = require('express');
const session = require('express-session');
const csrfMiddleware = require('../src/middlewares/csrf.middleware');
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

async function main() {
  const { test, asyncTest, assertSummary } = createSuiteRunner('VAMOS STORE - REMEDIATION PHASE 1 SECURITY SUITE');

  // REM-01: HIGH-01 Stored XSS escaping in src/views/pages/products/detail.pug
  test('REM-01 (HIGH-01): detail.pug escapes <, >, &, U+2028, U+2029 in window.PRODUCT_DATA without corrupting JS data', () => {
    const xssName = 'Runner </script><script>alert("xss")</script> & <img src=x>\u2028\u2029';
    const xssCode = 'CODE</script>&<>';
    const xssColor = 'Black</script><svg onload=alert(1)>';

    const detailPath = path.resolve(__dirname, '../src/views/pages/products/detail.pug');
    const html = pug.renderFile(detailPath, {
      basedir: path.resolve(__dirname, '../src/views'),
      title: 'Test Product',
      currentPath: '/products/test',
      currentLocale: 'vi',
      t: (_k, fallback) => fallback || '',
      isAuthenticated: false,
      isAdmin: false,
      isCustomer: false,
      user: null,
      csrfToken: 'test_csrf_token',
      flash: {},
      cartCount: 0,
      categories: [],
      wishlistProductIds: [],
      product: {
        id: 101,
        slug: 'test-runner',
        name: xssName,
        product_code: xssCode,
        description: 'Safe description',
        category_name: 'Running',
        brand_name: 'VAMOS',
        base_price: 1200000,
        sale_price: 990000,
        images: [{ image_url: '/images/test.png', is_primary: true }],
        variants: [
          { id: 1, size_name: '42', color_name: xssColor, hex_code: '#000000', stock_quantity: 5, sku: 'SKU-1' },
        ],
      },
      relatedProducts: [],
      reviews: [],
      reviewStats: { total: 0, average: 0, breakdown: {} },
    });

    const scriptMatch = html.match(/<script>\s*(window\.PRODUCT_DATA\s*=\s*[\s\S]*?)<\/script>/);
    assert.ok(scriptMatch, 'Rendered detail page must contain window.PRODUCT_DATA script block');
    const scriptBody = scriptMatch[1];

    // Must never contain raw HTML/script breakout sequences or raw line separators
    assert.ok(!scriptBody.includes('</script>'), 'Script block must NOT contain unescaped </script>');
    assert.ok(!scriptBody.includes('<script>'), 'Script block must NOT contain unescaped <script>');
    assert.ok(!scriptBody.includes('<img'), 'Script block must NOT contain unescaped HTML tags');
    assert.ok(!scriptBody.includes('\u2028') && !scriptBody.includes('\u2029'), 'Script block must escape U+2028/U+2029');
    assert.ok(scriptBody.includes('\\u003c') && scriptBody.includes('\\u003e') && scriptBody.includes('\\u0026'));

    // Evaluating the script must recover the exact original strings intact
    const sandbox = { window: {} };
    vm.runInNewContext(scriptBody, sandbox);
    assert.strictEqual(sandbox.window.PRODUCT_DATA.id, 101);
    assert.strictEqual(sandbox.window.PRODUCT_DATA.name, xssName);
    assert.strictEqual(sandbox.window.PRODUCT_DATA.product_code, xssCode);
    assert.strictEqual(sandbox.window.PRODUCT_DATA.variants[0].color_name, xssColor);
  });

  // REM-02: HIGH-02 Wishlist CSRF enforcement (missing token -> 403, wrong token -> 403, valid token -> 200)
  await asyncTest('REM-02 (HIGH-02): POST /api/wishlist/toggle enforces CSRF (403 missing/bad, 200 valid) and wishlist.pug sends X-CSRF-Token', async () => {
    const wishlistPug = fs.readFileSync(path.resolve(__dirname, '../src/views/pages/account/wishlist.pug'), 'utf8');
    assert.ok(
      wishlistPug.includes("'X-CSRF-Token': window.CSRF_TOKEN"),
      'wishlist.pug must include X-CSRF-Token header in fetch(/api/wishlist/toggle)'
    );

    const app = express();
    app.use(express.json());
    app.use(session({
      name: 'vamos_sid',
      secret: 'test_csrf_wishlist_secret_32chars_min',
      resave: false,
      saveUninitialized: true,
    }));
    app.use((req, _res, next) => {
      req._testCsrfEnforce = true;
      next();
    });
    app.use(csrfMiddleware);
    app.get('/__token', (_req, res) => res.json({ csrfToken: res.locals.csrfToken }));
    app.post('/api/wishlist/toggle', (req, res) => res.json({ success: true, productId: req.body.productId }));
    app.use((err, _req, res, _next) => res.status(err.status || 500).json({ success: false, message: err.message }));

    await withServer(app, async (baseUrl) => {
      const rTok = await fetch(`${baseUrl}/__token`);
      const cookie = (rTok.headers.get('set-cookie') || '').split(';')[0];
      const { csrfToken } = await rTok.json();
      assert.ok(csrfToken && csrfToken.length >= 32, 'Session must issue CSRF token');

      // 1. Missing token -> 403
      const rMissing = await fetch(`${baseUrl}/api/wishlist/toggle`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookie },
        body: JSON.stringify({ productId: 10 }),
      });
      assert.strictEqual(rMissing.status, 403, 'Missing CSRF token must return 403');

      // 2. Wrong token -> 403
      const rBad = await fetch(`${baseUrl}/api/wishlist/toggle`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': 'invalid_token_value', Cookie: cookie },
        body: JSON.stringify({ productId: 10 }),
      });
      assert.strictEqual(rBad.status, 403, 'Invalid CSRF token must return 403');

      // 3. Valid token -> 200
      const rOk = await fetch(`${baseUrl}/api/wishlist/toggle`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrfToken, Cookie: cookie },
        body: JSON.stringify({ productId: 10 }),
      });
      assert.strictEqual(rOk.status, 200, 'Valid X-CSRF-Token must pass CSRF middleware');
      const okJson = await rOk.json();
      assert.strictEqual(okJson.success, true);
    });
  });

  // REM-03: CRIT-01 Production worker imports succeed with valid synthetic prod config (no DB / job execution)
  test('REM-03 (CRIT-01): Both workers import cleanly in NODE_ENV=production with REDIS_URL and without connecting to DB', () => {
    const checkScript = `
      const sepayW = require('./src/workers/sepayExpirationWorker');
      const loyaltyW = require('./src/workers/loyaltyWorker');
      if (typeof sepayW.createSePayExpirationWorker !== 'function') process.exit(2);
      if (typeof loyaltyW.createDedicatedLoyaltyWorkerRuntime !== 'function') process.exit(3);
      console.log('WORKER_PROD_IMPORT_OK');
    `;
    const res = spawnSync(process.execPath, ['-e', checkScript], {
      cwd: process.cwd(),
      env: {
        ...process.env,
        NODE_ENV: 'production',
        TRUST_PROXY: 'false',
        SESSION_SECRET: 'ci_synthetic_prod_session_secret_value_32chars',
        REDIS_URL: 'redis://:ci_synthetic_pass@redis:6379',
        DB_SERVER: 'sql.ci.internal',
        DB_NAME: 'vamos_store_prod_db',
      },
      encoding: 'utf8',
      timeout: 15000,
    });
    assert.strictEqual(res.status, 0, `Production worker import failed: ${res.stderr}`);
    assert.ok((res.stdout || '').includes('WORKER_PROD_IMPORT_OK'));
  });

  // REM-04: Phase 1.1 sepay-expiration-worker healthcheck never self-matches and distinguishes running vs stopped
  test('REM-04 (Phase 1.1): checkSepayWorkerHealth excludes self/eval/decoy processes and matches only real worker script', () => {
    const os = require('node:os');
    const { isWorkerCmdline, isSepayWorkerRunning } = require('../src/workers/checkSepayWorkerHealth');

    // Unit cmdline classification
    assert.strictEqual(isWorkerCmdline(['node', '/app/src/workers/sepayExpirationWorker.js']), true);
    assert.strictEqual(isWorkerCmdline(['/usr/local/bin/node', 'src/workers/sepayExpirationWorker.js']), true);
    assert.strictEqual(isWorkerCmdline(['node', '-r', '/tmp/keep.js', '/app/src/workers/sepayExpirationWorker.js']), true);
    assert.strictEqual(isWorkerCmdline(['node', '/app/src/workers/checkSepayWorkerHealth.js']), false);
    assert.strictEqual(isWorkerCmdline(['node', '-e', 'includes("sepayExpirationWorker")']), false);
    assert.strictEqual(isWorkerCmdline(['node', '-e', 'setTimeout(()=>{},5000)', '--', 'sepayExpirationWorker.js']), false);
    assert.strictEqual(isWorkerCmdline(['sh', '-c', 'node src/workers/sepayExpirationWorker.js']), false);
    assert.strictEqual(isWorkerCmdline(['npm', 'run', 'sepay:expire:worker']), false);

    // Synthetic /proc fixture test: (1) stopped/decoy-only -> false, (2) running worker -> true, (3) self PID ignored -> false
    const fakeProc = fs.mkdtempSync(path.join(os.tmpdir(), 'vamos-proc-test-'));
    try {
      fs.mkdirSync(path.join(fakeProc, '100'));
      fs.writeFileSync(path.join(fakeProc, '100', 'cmdline'), 'node\0-e\0const x="sepayExpirationWorker.js";\0');
      fs.mkdirSync(path.join(fakeProc, '200'));
      fs.writeFileSync(path.join(fakeProc, '200', 'cmdline'), 'node\0/app/src/workers/sepayExpirationWorker.js\0');

      // When only decoy (100) exists and selfPid=200 (self-exclusion), must return false
      assert.strictEqual(isSepayWorkerRunning({ procDir: fakeProc, selfPid: 200, parentPid: 1 }), false);

      // When worker (200) is a distinct process from healthcheck (selfPid=300), must return true
      assert.strictEqual(isSepayWorkerRunning({ procDir: fakeProc, selfPid: 300, parentPid: 1 }), true);

      // After worker (200) stops/exits, must return false
      fs.rmSync(path.join(fakeProc, '200'), { recursive: true, force: true });
      assert.strictEqual(isSepayWorkerRunning({ procDir: fakeProc, selfPid: 300, parentPid: 1 }), false);
    } finally {
      fs.rmSync(fakeProc, { recursive: true, force: true });
    }
  });

  assertSummary();
  process.exit(0);
}

main().catch((err) => {
  console.error('[FATAL REMEDIATION PHASE 1 TEST]', err);
  process.exit(1);
});
