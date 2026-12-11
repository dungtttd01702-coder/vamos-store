/**
 * VAMOS STORE - Login Test Filler & Main Admin Filler Verification Suite
 * Covers:
 * 1. Read-only verification that admin@vamos.vn exists as active ADMIN in active test DB (zero user mutations)
 * 2. Static security verification (fixed admin@vamos.vn, ADMIN_DEFAULT_PASSWORD source, zero hardcoded secret literals)
 * 3. Customer filler server guards + full Playwright E2E (Desktop 1440x900 & Mobile 375x812 + manual login -> /)
 * 4. Admin filler server guards against admin@vamos.vn:
 *    - Hidden when ENABLE_TEST_ADMIN_LOGIN_FILLER=false
 *    - Hidden when ADMIN_DEFAULT_PASSWORD is unset/empty
 *    - Hidden when ADMIN_DEFAULT_PASSWORD fails bcrypt.compare against admin@vamos.vn
 *    - Hidden when NODE_ENV=production
 *    - Hidden for non-loopback Host / X-Forwarded-For
 *    - Hidden for non-local DB server or non-allowlisted DB name
 * 5. Admin filler UI click behavior in Playwright Chromium (Desktop & Mobile):
 *    - Fills admin@vamos.vn & password (keeps type="password"), fires input/change, shows "Đã điền tài khoản Admin", zero auto-submit
 *    - Runs live /admin/dashboard login E2E when matching ADMIN_DEFAULT_PASSWORD is provided in env; otherwise reports SKIPPED explicitly.
 */

const assert = require('assert');
const fs = require('fs');
const http = require('http');
const path = require('path');
const bcrypt = require('bcryptjs');
const { chromium } = require('@playwright/test');

const { getTestCustomerCredentials } = require('./test_bootstrap');
const config = require('../src/config/app.config');
const { query, closePool } = require('../src/config/database');
const app = require('../src/app');

const ROOT_DIR = path.resolve(__dirname, '..');

function restoreEnvVar(key, originalValue) {
  if (originalValue === undefined) {
    delete process.env[key];
  } else {
    process.env[key] = originalValue;
  }
}

async function run() {
  let passed = 0;
  let failed = 0;
  let skippedLiveAdminLogin = false;

  const originalEnv = {
    NODE_ENV: process.env.NODE_ENV,
    DB_NAME: process.env.DB_NAME,
    ENABLE_TEST_LOGIN_FILLER: process.env.ENABLE_TEST_LOGIN_FILLER,
    TEST_LOGIN_EMAIL: process.env.TEST_LOGIN_EMAIL,
    TEST_LOGIN_PASSWORD: process.env.TEST_LOGIN_PASSWORD,
    ENABLE_TEST_ADMIN_LOGIN_FILLER: process.env.ENABLE_TEST_ADMIN_LOGIN_FILLER,
    ADMIN_DEFAULT_PASSWORD: process.env.ADMIN_DEFAULT_PASSWORD,
  };
  const originalDbServer = config.db.server;

  process.env.NODE_ENV = 'test';
  const customerCreds = getTestCustomerCredentials();

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;
  let browser = null;

  async function testCase(name, fn) {
    try {
      await fn();
      passed += 1;
      console.log(`[PASS] ${name}`);
    } catch (err) {
      failed += 1;
      console.error(`[FAIL] ${name}: ${err.message}`);
    }
  }

  try {
    console.log('--- STARTING LOGIN TEST & ADMIN FILLER VERIFICATION ---');

    // Read-only check of admin@vamos.vn in active test database
    const adminRes = await query(
      "SELECT id, email, password_hash, role, status FROM users WHERE email = 'admin@vamos.vn'"
    );
    assert.strictEqual(adminRes.recordset.length, 1, 'admin@vamos.vn must exist in test DB');
    const adminRecord = adminRes.recordset[0];
    assert.strictEqual(adminRecord.role, 'ADMIN', 'admin@vamos.vn must have role ADMIN');
    assert.strictEqual(adminRecord.status, 'active', 'admin@vamos.vn must be active');

    const envAdminPassword = typeof originalEnv.ADMIN_DEFAULT_PASSWORD === 'string'
      ? originalEnv.ADMIN_DEFAULT_PASSWORD
      : '';
    const hasMatchingEnvAdminPassword = envAdminPassword.length > 0 &&
      typeof adminRecord.password_hash === 'string' &&
      (await bcrypt.compare(envAdminPassword, adminRecord.password_hash));

    await testCase('Static security: fixed admin@vamos.vn, ADMIN_DEFAULT_PASSWORD source, zero hardcoded secrets', async () => {
      const appConfigSrc = fs.readFileSync(path.join(ROOT_DIR, 'src/config/app.config.js'), 'utf8');
      const authCtrlSrc = fs.readFileSync(path.join(ROOT_DIR, 'src/controllers/auth.controller.js'), 'utf8');
      const loginViewSrc = fs.readFileSync(path.join(ROOT_DIR, 'src/views/pages/auth/login.pug'), 'utf8');
      const mainJsSrc = fs.readFileSync(path.join(ROOT_DIR, 'src/public/js/main.js'), 'utf8');
      const envExampleSrc = fs.readFileSync(path.join(ROOT_DIR, '.env.example'), 'utf8');

      assert.ok(appConfigSrc.includes("email: 'admin@vamos.vn'"), 'app.config.js must fix email to admin@vamos.vn');
      assert.ok(appConfigSrc.includes('process.env.ADMIN_DEFAULT_PASSWORD'), 'app.config.js must read ADMIN_DEFAULT_PASSWORD');
      assert.ok(!appConfigSrc.includes('TEST_ADMIN_LOGIN_EMAIL'), 'app.config.js must not require TEST_ADMIN_LOGIN_EMAIL');
      assert.ok(!appConfigSrc.includes('TEST_ADMIN_LOGIN_PASSWORD'), 'app.config.js must not require TEST_ADMIN_LOGIN_PASSWORD');

      assert.ok(authCtrlSrc.includes("const email = 'admin@vamos.vn'"), 'auth.controller.js must use fixed admin@vamos.vn');
      assert.ok(authCtrlSrc.includes('bcrypt.compare'), 'auth.controller.js must verify ADMIN_DEFAULT_PASSWORD via bcrypt.compare');
      assert.ok(mainJsSrc.includes("Đã điền tài khoản Admin"), 'main.js must display "Đã điền tài khoản Admin"');

      assert.ok(envExampleSrc.includes('ENABLE_TEST_ADMIN_LOGIN_FILLER=false'), '.env.example must default Admin filler flag to false');
      assert.ok(!envExampleSrc.includes('TEST_ADMIN_LOGIN_EMAIL='), '.env.example must remove deprecated TEST_ADMIN_LOGIN_EMAIL');

      const combinedRuntimeSources = [appConfigSrc, authCtrlSrc, loginViewSrc, mainJsSrc].join('\n');
      assert.ok(!combinedRuntimeSources.includes('ADMIN_SECRET_PASSWORD'), 'No hardcoded placeholder secret in runtime source');
      assert.ok(!combinedRuntimeSources.includes('VamosAdmin@'), 'No hardcoded password literal in runtime source');
    });

    await testCase('Server guards: Customer & Admin buttons hidden when flags disabled or NODE_ENV=production', async () => {
      process.env.NODE_ENV = 'test';
      process.env.ENABLE_TEST_LOGIN_FILLER = 'false';
      process.env.ENABLE_TEST_ADMIN_LOGIN_FILLER = 'false';
      let res = await fetch(`${baseUrl}/auth/login`);
      let html = await res.text();
      assert.ok(!html.includes('btn-fill-test-account'), 'Customer filler button must be hidden when flag=false');
      assert.ok(!html.includes('btn-fill-test-admin-account'), 'Admin filler button must be hidden when flag=false');

      process.env.NODE_ENV = 'production';
      process.env.ENABLE_TEST_LOGIN_FILLER = 'true';
      process.env.TEST_LOGIN_EMAIL = customerCreds.email;
      process.env.TEST_LOGIN_PASSWORD = customerCreds.password;
      process.env.ENABLE_TEST_ADMIN_LOGIN_FILLER = 'true';
      process.env.ADMIN_DEFAULT_PASSWORD = 'wrong-or-any-password';
      res = await fetch(`${baseUrl}/auth/login`);
      html = await res.text();
      assert.ok(!html.includes('btn-fill-test-account'), 'Customer filler must be hidden in production');
      assert.ok(!html.includes('btn-fill-test-admin-account'), 'Admin filler must be hidden in production');
    });

    await testCase('Admin server guards: hidden when ADMIN_DEFAULT_PASSWORD missing or fails bcrypt match', async () => {
      process.env.NODE_ENV = 'test';
      process.env.ENABLE_TEST_LOGIN_FILLER = 'false';
      process.env.ENABLE_TEST_ADMIN_LOGIN_FILLER = 'true';

      delete process.env.ADMIN_DEFAULT_PASSWORD;
      let res = await fetch(`${baseUrl}/auth/login`);
      let html = await res.text();
      assert.ok(!html.includes('btn-fill-test-admin-account'), 'Admin filler must be hidden when ADMIN_DEFAULT_PASSWORD is unset');

      process.env.ADMIN_DEFAULT_PASSWORD = '';
      res = await fetch(`${baseUrl}/auth/login`);
      html = await res.text();
      assert.ok(!html.includes('btn-fill-test-admin-account'), 'Admin filler must be hidden when ADMIN_DEFAULT_PASSWORD is empty');

      process.env.ADMIN_DEFAULT_PASSWORD = 'definitely-wrong-password-for-admin';
      res = await fetch(`${baseUrl}/auth/login`);
      html = await res.text();
      assert.ok(!html.includes('btn-fill-test-admin-account'), 'Admin filler must be hidden when ADMIN_DEFAULT_PASSWORD mismatches admin@vamos.vn hash');
    });

    await testCase('Admin server guards: non-loopback host & non-local DB protection', async () => {
      const authCtrl = require('../src/controllers/auth.controller');
      process.env.NODE_ENV = 'test';
      process.env.ENABLE_TEST_ADMIN_LOGIN_FILLER = 'true';
      process.env.ADMIN_DEFAULT_PASSWORD = envAdminPassword || 'placeholder';

      const nonLoopbackReq = {
        ip: '203.0.113.45',
        hostname: 'vamos.example.com',
        headers: { host: 'vamos.example.com', 'x-forwarded-for': '203.0.113.45' },
        socket: { remoteAddress: '203.0.113.45' },
      };
      assert.strictEqual(authCtrl.isLocalLoopbackRequest(nonLoopbackReq), false, 'Non-loopback request must be rejected');

      config.db.server = 'remote-prod-db.internal';
      assert.strictEqual(authCtrl.isAllowedLocalDevTestDatabase(), false, 'Remote DB server must be rejected');

      config.db.server = originalDbServer;
      process.env.NODE_ENV = 'development';
      process.env.DB_NAME = 'vamos_prod_db';
      assert.strictEqual(authCtrl.isAllowedLocalDevTestDatabase(), false, 'Non-local/non-test DB name must be rejected');

      restoreEnvVar('DB_NAME', originalEnv.DB_NAME);
      process.env.NODE_ENV = 'test';
      assert.strictEqual(authCtrl.isAllowedLocalDevTestDatabase(), true, 'Local test DB must be allowed');
    });

    // Enable Customer filler for Playwright tests
    process.env.NODE_ENV = 'test';
    process.env.ENABLE_TEST_LOGIN_FILLER = 'true';
    process.env.TEST_LOGIN_EMAIL = customerCreds.email;
    process.env.TEST_LOGIN_PASSWORD = customerCreds.password;

    if (hasMatchingEnvAdminPassword) {
      process.env.ENABLE_TEST_ADMIN_LOGIN_FILLER = 'true';
      process.env.ADMIN_DEFAULT_PASSWORD = envAdminPassword;
    } else {
      process.env.ENABLE_TEST_ADMIN_LOGIN_FILLER = 'false';
      restoreEnvVar('ADMIN_DEFAULT_PASSWORD', originalEnv.ADMIN_DEFAULT_PASSWORD);
    }

    browser = await chromium.launch({ headless: true });

    await testCase('Customer filler E2E (Desktop 1440x900 + Mobile 375x812): fill, status, no auto-submit, manual login', async () => {
      for (const viewport of [
        { width: 1440, height: 900, name: 'desktop' },
        { width: 375, height: 812, name: 'mobile' },
      ]) {
        const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height } });
        const page = await context.newPage();
        let loginPosts = 0;
        page.on('request', (req) => {
          if (req.method() === 'POST' && req.url().includes('/auth/login')) loginPosts += 1;
        });

        await page.goto(`${baseUrl}/auth/login`, { waitUntil: 'networkidle' });
        const btn = page.locator('#btn-fill-test-account');
        await btn.waitFor({ state: 'visible' });
        assert.strictEqual(await btn.getAttribute('type'), 'button', `${viewport.name}: Customer button must be type="button"`);

        await btn.click();
        await page.waitForTimeout(150);

        assert.strictEqual(await page.inputValue('#email'), customerCreds.email, `${viewport.name}: Email filled`);
        assert.strictEqual(await page.inputValue('#password'), customerCreds.password, `${viewport.name}: Password filled`);
        assert.strictEqual(await page.getAttribute('#password', 'type'), 'password', `${viewport.name}: Password stays masked`);
        const statusText = (await page.textContent('#test-login-filler-status')).trim();
        assert.strictEqual(statusText, 'Đã điền tài khoản test', `${viewport.name}: Customer status text`);
        const hintText = (await page.locator('.email-live-helper').first().textContent()).trim();
        assert.ok(hintText.includes('Định dạng email hợp lệ'), `${viewport.name}: Email validation triggered`);
        assert.strictEqual(loginPosts, 0, `${viewport.name}: No auto-submit after clicking Customer filler`);

        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
        assert.strictEqual(overflow, false, `${viewport.name}: Zero horizontal overflow`);

        if (viewport.name === 'desktop') {
          await Promise.all([
            page.waitForURL(`${baseUrl}/`),
            page.click('button[type="submit"]'),
          ]);
          assert.strictEqual(loginPosts, 1, 'Manual submit posts exactly once');
        }
        await context.close();
      }
    });

    await testCase('Admin filler UI & handler verification (Desktop 1440x900 + Mobile 375x812): admin@vamos.vn, status "Đã điền tài khoản Admin", zero auto-submit', async () => {
      for (const viewport of [
        { width: 1440, height: 900, name: 'desktop' },
        { width: 375, height: 812, name: 'mobile' },
      ]) {
        const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height } });
        const page = await context.newPage();
        let loginPosts = 0;
        page.on('request', (req) => {
          if (req.method() === 'POST' && req.url().includes('/auth/login')) loginPosts += 1;
        });

        if (!hasMatchingEnvAdminPassword) {
          // Verify real /js/main.js + /css/style.css client handler in Chromium without touching DB credentials
          await page.route(`${baseUrl}/auth/login`, async (route) => {
            const response = await route.fetch();
            let body = await response.text();
            const snippet = `
              <div class="pt-1">
                <button id="btn-fill-test-admin-account" class="w-full btn-outline-admin-test text-xs" type="button" data-test-admin-email="admin@vamos.vn" data-test-admin-password="client-ui-test-only">Điền tài khoản Admin test</button>
                <p id="test-admin-login-filler-status" class="text-center text-amber-700 font-semibold mt-2 hidden text-[11px] dark:text-amber-400" role="status" aria-live="polite"></p>
              </div>
            `;
            assert.ok(body.includes('ĐĂNG NHẬP NGAY</button>'), 'Login submit button must exist in login HTML');
            body = body.replace('ĐĂNG NHẬP NGAY</button>', `ĐĂNG NHẬP NGAY</button>${snippet}`);
            await route.fulfill({ response, body });
          });
        }

        await page.goto(`${baseUrl}/auth/login`, { waitUntil: 'networkidle' });
        const adminBtn = page.locator('#btn-fill-test-admin-account');
        await adminBtn.waitFor({ state: 'visible' });
        assert.strictEqual(await adminBtn.getAttribute('type'), 'button', `${viewport.name}: Admin button must be type="button"`);

        await adminBtn.click();
        await page.waitForTimeout(150);

        assert.strictEqual(await page.inputValue('#email'), 'admin@vamos.vn', `${viewport.name}: Admin email filled`);
        const expectedPw = hasMatchingEnvAdminPassword ? envAdminPassword : 'client-ui-test-only';
        assert.strictEqual(await page.inputValue('#password'), expectedPw, `${viewport.name}: Admin password filled`);
        assert.strictEqual(await page.getAttribute('#password', 'type'), 'password', `${viewport.name}: Admin password stays masked`);

        const adminStatus = (await page.textContent('#test-admin-login-filler-status')).trim();
        assert.strictEqual(adminStatus, 'Đã điền tài khoản Admin', `${viewport.name}: Exact Admin status text`);
        const hintText = (await page.locator('.email-live-helper').first().textContent()).trim();
        assert.ok(hintText.includes('Định dạng email hợp lệ'), `${viewport.name}: Admin email validation triggered`);
        assert.strictEqual(loginPosts, 0, `${viewport.name}: Zero auto-submit on Admin filler click`);

        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
        assert.strictEqual(overflow, false, `${viewport.name}: Zero horizontal overflow with both buttons`);

        if (hasMatchingEnvAdminPassword && viewport.name === 'desktop') {
          await Promise.all([
            page.waitForURL((url) => url.pathname === '/admin/dashboard'),
            page.click('button[type="submit"]'),
          ]);
          assert.strictEqual(loginPosts, 1, 'Manual submit logs admin@vamos.vn into /admin/dashboard');
        }
        await context.close();
      }
      if (!hasMatchingEnvAdminPassword) {
        skippedLiveAdminLogin = true;
        console.log('[INFO] SKIPPED_LIVE_ADMIN_LOGIN: ADMIN_DEFAULT_PASSWORD is unset or does not match admin@vamos.vn in test DB; client UI handler and all server guards verified.');
      }
    });

    console.log(`\n[LOGIN TEST FILLER SUITE]: ${passed}/${passed + failed} checks passed (${skippedLiveAdminLogin ? 'live admin login skipped due to unset ADMIN_DEFAULT_PASSWORD' : 'live admin login executed'})`);
    assert.strictEqual(failed, 0, `${failed} test(s) failed`);
  } finally {
    restoreEnvVar('NODE_ENV', originalEnv.NODE_ENV);
    restoreEnvVar('DB_NAME', originalEnv.DB_NAME);
    restoreEnvVar('ENABLE_TEST_LOGIN_FILLER', originalEnv.ENABLE_TEST_LOGIN_FILLER);
    restoreEnvVar('TEST_LOGIN_EMAIL', originalEnv.TEST_LOGIN_EMAIL);
    restoreEnvVar('TEST_LOGIN_PASSWORD', originalEnv.TEST_LOGIN_PASSWORD);
    restoreEnvVar('ENABLE_TEST_ADMIN_LOGIN_FILLER', originalEnv.ENABLE_TEST_ADMIN_LOGIN_FILLER);
    restoreEnvVar('ADMIN_DEFAULT_PASSWORD', originalEnv.ADMIN_DEFAULT_PASSWORD);
    config.db.server = originalDbServer;

    if (browser) await browser.close();
    await new Promise((resolve) => server.close(resolve));
    await closePool();
  }
}

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('[FATAL]', err);
    process.exit(1);
  });
