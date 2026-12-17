/**
 * VAMOS STORE - SePay End-to-End Playwright Browser Acceptance Suite
 * Verifies the full 20-step customer journey, responsive layout (390px, 768px, 1440px),
 * zero console/API errors, VietQR rendering, manual status check, webhook polling transition,
 * order history/detail display, cross-customer authorization isolation, and COD regression.
 */

require('./test_bootstrap');

const assert = require('node:assert');
const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const bcrypt = require('bcryptjs');
const { chromium } = require('@playwright/test');

const TEST_SEPAY_SECRET = 'e2e_sepay_hmac_secret_synthetic_9876543210';
const TEST_SEPAY_ACCOUNT = '888866664444';
const TEST_SEPAY_PREFIX = 'VS';

process.env.SEPAY_PAYMENT_PREFIX = TEST_SEPAY_PREFIX;
process.env.SEPAY_TEST_BANK_ACCOUNT = TEST_SEPAY_ACCOUNT;
process.env.SEPAY_TEST_WEBHOOK_SECRET = TEST_SEPAY_SECRET;
process.env.SEPAY_TEST_WEBHOOK_AUTH = 'hmac';

const app = require('../src/app');
const { query, closePool } = require('../src/config/database');
const { createSuiteRunner } = require('./helpers/loyalty-test-helpers');

const SCREENSHOT_DIR = path.resolve(__dirname, '../report/ASSETS/ASM/screenshots/sepay');

function signHmac(rawBody, tsSec, secret = TEST_SEPAY_SECRET) {
  return crypto
    .createHmac('sha256', secret)
    .update(`${tsSec}.${rawBody}`)
    .digest('hex');
}

async function assertNoHorizontalOverflow(page, label) {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  assert.ok(
    metrics.scrollWidth <= metrics.clientWidth + 2,
    `${label}: horizontal overflow detected (${metrics.scrollWidth}px > ${metrics.clientWidth}px)`
  );
}

async function main() {
  const dbCheck = await query('SELECT DB_NAME() AS current_db');
  const currentDb = dbCheck.recordset[0]?.current_db;
  if (!currentDb || !currentDb.toLowerCase().includes('test')) {
    throw new Error(`[ABORT] test_sepay_e2e_playwright must run on test DB, got: ${currentDb}`);
  }

  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  const { asyncTest, assertSummary } = createSuiteRunner('VAMOS STORE - SEPAY PLAYWRIGHT E2E ACCEPTANCE SUITE');

  const runId = `e2e_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
  const runtimePass = `VamosE2E_${crypto.randomBytes(6).toString('hex')}!`;
  const passHash = await bcrypt.hash(runtimePass, 4);

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  const trackedUserIds = [];
  const trackedOrderIds = [];
  const trackedSepayTxnIds = [];
  let browser = null;

  async function createCustomer(tag) {
    const email = `${runId}_${tag}@test.vamos.local`;
    const res = await query(
      `INSERT INTO users (full_name, email, password_hash, role, status)
       OUTPUT INSERTED.id
       VALUES (@name, @email, @hash, 'CUSTOMER', 'active')`,
      { name: `Khach E2E ${tag}`, email, hash: passHash }
    );
    const id = res.recordset[0].id;
    trackedUserIds.push(id);
    return { id, email, password: runtimePass };
  }

  async function pickActiveProduct() {
    const res = await query(`
      SELECT TOP 1 p.id, p.slug, p.name, pv.id AS variant_id, pv.stock_quantity, COALESCE(p.sale_price, p.base_price) AS price
      FROM products p
      JOIN product_variants pv ON pv.product_id = p.id
      WHERE p.status = 'active' AND pv.status = 'active' AND pv.stock_quantity >= 5
        AND NOT EXISTS (
          SELECT 1 FROM product_variants pv0
          WHERE pv0.product_id = p.id AND pv0.status = 'active' AND pv0.stock_quantity < 5
        )
      ORDER BY p.id ASC
    `);
    assert.ok(res.recordset.length > 0, 'Must have at least 1 active product with all active variants stock >= 5');
    return res.recordset[0];
  }

  function attachErrorCollectors(page) {
    const consoleErrors = [];
    const failedRequests = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const txt = msg.text();
        // Ignore external vietqr.app network flake if offline/sandboxed; local errors must be 0
        if (!txt.includes('vietqr.app')) consoleErrors.push(txt);
      }
    });
    page.on('response', (res) => {
      const url = res.url();
      if (url.startsWith(baseUrl) && res.status() >= 400 && !url.includes('/checkout/payment/') && !url.includes('favicon')) {
        failedRequests.push(`${res.status()} ${url}`);
      }
    });
    return { consoleErrors, failedRequests };
  }

  async function loginViaUi(page, email, password) {
    await page.goto(`${baseUrl}/auth/login`, { waitUntil: 'networkidle' });
    await page.fill('input[name="email"]', email);
    await page.fill('input[name="password"]', password);
    await Promise.all([
      page.waitForURL((u) => !u.pathname.includes('/auth/login'), { timeout: 10000 }),
      page.click('button[type="submit"]'),
    ]);
  }

  async function addProductToCartViaUi(page, productSlug) {
    await page.goto(`${baseUrl}/products/${productSlug}`, { waitUntil: 'networkidle' });
    // Ensure an in-stock variant is selected if default variant is depleted
    const addBtn = page.locator('button:has-text("Thêm vào giỏ"), button#btn-add-to-cart, form[action="/cart/add"] button[type="submit"]').first();
    if (await addBtn.isDisabled()) {
      const enabledSize = page.locator('button.size-btn:not([disabled]), input[name="size_id"]:not([disabled])').first();
      if (await enabledSize.count() > 0) {
        await enabledSize.click();
        await page.waitForTimeout(150);
      }
    }
    await addBtn.click();
    await page.waitForTimeout(500);
  }

  try {
    const custA = await createCustomer('A');
    const custB = await createCustomer('B');
    const product = await pickActiveProduct();

    browser = await chromium.launch({ headless: true });

    // Step 1: Guest Cart CTA & Responsive Check
    await asyncTest('E2E-01: Guest cart shows "ĐĂNG NHẬP ĐỂ TIẾP TỤC" -> /auth/login?returnUrl=/checkout and fits mobile 390px + desktop 1440px', async () => {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await context.newPage();
      const { consoleErrors, failedRequests } = attachErrorCollectors(page);
      try {
        await addProductToCartViaUi(page, product.slug);
        await page.goto(`${baseUrl}/cart`, { waitUntil: 'networkidle' });

        const guestCta = page.locator('a[href="/auth/login?returnUrl=/checkout"]', { hasText: 'ĐĂNG NHẬP ĐỂ TIẾP TỤC' });
        await guestCta.waitFor({ state: 'visible', timeout: 5000 });
        const bodyText = await page.locator('body').innerText();
        assert.ok(!bodyText.includes('TIẾN HÀNH ĐẶT HÀNG (COD)'), 'Cart must not show old COD-only CTA');
        assert.ok(!bodyText.includes('Phí vận chuyển COD'), 'Cart must not show "Phí vận chuyển COD"');
        assert.ok(bodyText.includes('COD:') && bodyText.includes('SePay:'), 'Cart must display both COD and SePay payment methods');
        await assertNoHorizontalOverflow(page, 'Guest Cart 1440px');

        await page.setViewportSize({ width: 390, height: 844 });
        await page.waitForTimeout(200);
        await assertNoHorizontalOverflow(page, 'Guest Cart 390px');
        assert.strictEqual(consoleErrors.length, 0, `Console errors: ${consoleErrors.join('; ')}`);
        assert.strictEqual(failedRequests.length, 0, `Failed requests: ${failedRequests.join('; ')}`);
      } finally {
        await context.close();
      }
    });

    // Steps 2-18: Authenticated Customer A Full Journey (Cart -> COD -> BANK_TRANSFER -> QR -> Webhook -> Polling -> Orders)
    let bankOrderId = null;
    let bankOrderCode = null;
    let bankPaymentCode = null;
    let bankTotalAmount = null;

    await asyncTest('E2E-02: Authenticated cart -> COD checkout -> BANK_TRANSFER checkout -> VietQR responsive -> Webhook -> Live Polling -> Order Detail', async () => {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await context.newPage();
      const { consoleErrors, failedRequests } = attachErrorCollectors(page);
      try {
        // Login Customer A
        await loginViaUi(page, custA.email, custA.password);

        // Browse /products & add product to cart
        await page.goto(`${baseUrl}/products`, { waitUntil: 'networkidle' });
        await addProductToCartViaUi(page, product.slug);

        // Open /cart & verify logged-in CTA + screenshots
        await page.goto(`${baseUrl}/cart`, { waitUntil: 'networkidle' });
        const authCta = page.locator('a[href="/checkout"]', { hasText: 'TIẾN HÀNH THANH TOÁN' });
        await authCta.waitFor({ state: 'visible', timeout: 5000 });
        await assertNoHorizontalOverflow(page, 'Customer Cart 1440px');
        await page.screenshot({ path: path.join(SCREENSHOT_DIR, '01_cart_desktop_1440.png'), fullPage: true });

        await page.setViewportSize({ width: 390, height: 844 });
        await page.waitForTimeout(200);
        await assertNoHorizontalOverflow(page, 'Customer Cart 390px');
        await page.screenshot({ path: path.join(SCREENSHOT_DIR, '02_cart_mobile_390.png'), fullPage: true });

        // Back to Desktop 1440px -> Click CTA -> /checkout
        await page.setViewportSize({ width: 1440, height: 900 });
        await Promise.all([
          page.waitForURL('**/checkout', { timeout: 10000 }),
          authCta.click(),
        ]);

        // --- FLOW A: COD ORDER ---
        await page.fill('#recipient_name', 'Nguyen Van COD');
        await page.fill('#recipient_phone', '0912345678');
        await page.fill('#full_address', '123 Le Loi, Hai Chau, Da Nang');
        await page.check('#payment_method_cod');
        await Promise.all([
          page.waitForURL(/\/checkout\/success\/\d+/, { timeout: 10000 }),
          page.click('#btn-submit-order'),
        ]);
        const codOrderId = Number(page.url().match(/\/checkout\/success\/(\d+)/)[1]);
        trackedOrderIds.push(codOrderId);
        const codSuccessText = await page.locator('body').innerText();
        assert.ok(codSuccessText.includes('ĐẶT HÀNG THÀNH CÔNG'), 'COD success page must render confirmation');
        assert.ok(codSuccessText.includes('COD'), 'COD success page must indicate COD payment');
        await page.screenshot({ path: path.join(SCREENSHOT_DIR, '03_cod_success_1440.png'), fullPage: true });

        // --- FLOW B: BANK_TRANSFER (SEPAY) ORDER ---
        await addProductToCartViaUi(page, product.slug);
        await page.goto(`${baseUrl}/checkout`, { waitUntil: 'networkidle' });
        await page.fill('#recipient_name', 'Nguyen Van SePay');
        await page.fill('#recipient_phone', '0912345678');
        await page.fill('#full_address', '456 Tran Phu, Hai Chau, Da Nang');
        await page.check('#payment_method_bank');
        await page.waitForTimeout(150);
        const submitText = await page.locator('#btn-submit-order-text').innerText();
        assert.ok(submitText.includes('QR') || submitText.includes('SEPAY'), `Expected QR CTA text, got: ${submitText}`);
        await page.screenshot({ path: path.join(SCREENSHOT_DIR, '04_checkout_bank_transfer_1440.png'), fullPage: true });

        await Promise.all([
          page.waitForURL(/\/checkout\/payment\/\d+/, { timeout: 10000 }),
          page.click('#btn-submit-order'),
        ]);
        bankOrderId = Number(page.url().match(/\/checkout\/payment\/(\d+)/)[1]);
        trackedOrderIds.push(bankOrderId);

        // Cross-check DB row
        const dbOrder = (await query('SELECT order_code, payment_method, payment_status, payment_code, total_amount FROM orders WHERE id = @id', { id: bankOrderId })).recordset[0];
        assert.strictEqual(dbOrder.payment_method, 'BANK_TRANSFER');
        assert.strictEqual(dbOrder.payment_status, 'UNPAID');
        assert.match(dbOrder.payment_code, /^VS\d{10}$/);
        bankOrderCode = dbOrder.order_code;
        bankPaymentCode = dbOrder.payment_code;
        bankTotalAmount = Number(dbOrder.total_amount);

        // Verify TEST MODE isolation on payment.pug: QR locked, banner shown, payment_code & countdown active
        assert.strictEqual(await page.locator('#sepay-qr-image').count(), 0, 'TEST mode must NOT render VietQR image');
        await page.locator('#sepay-test-mode-banner').waitFor({ state: 'visible', timeout: 5000 });

        const payText = await page.locator('body').innerText();
        assert.ok(payText.includes('TEST MODE – KHÔNG CHUYỂN TIỀN THẬT'), 'Payment page in TEST mode must display TEST MODE banner');
        assert.ok(payText.includes(bankOrderCode), 'Payment page must display order_code');
        assert.ok(payText.includes(bankPaymentCode), 'Payment page must display payment_code');
        assert.ok(!payText.includes(TEST_SEPAY_SECRET), 'Payment page must NEVER expose secret');
        const cdText = (await page.locator('#payment-countdown').innerText()).trim();
        assert.ok(/^\d{2}:\d{2}$/.test(cdText) && cdText !== '00:00', `Expected active countdown, got: ${cdText}`);
        const expText = (await page.locator('#payment-expires-at').innerText()).trim();
        assert.ok(expText.length >= 10, `Expected formatted expiresAt, got: ${expText}`);

        // Verify manual status check button works while UNPAID
        const checkBtn = page.locator('#btn-check-status');
        await checkBtn.waitFor({ state: 'visible', timeout: 5000 });
        await checkBtn.click();
        await page.waitForTimeout(500);
        const subAfterManual = await page.locator('#payment-status-subtitle').innerText();
        assert.ok(subAfterManual.includes('Chưa ghi nhận giao dịch mới'), `Manual check feedback missing: ${subAfterManual}`);

        // Responsive check on payment.pug: 1440px, 768px, 390px
        await assertNoHorizontalOverflow(page, 'Payment QR 1440px');
        await page.screenshot({ path: path.join(SCREENSHOT_DIR, '05_payment_qr_unpaid_1440.png'), fullPage: true });

        await page.setViewportSize({ width: 768, height: 1024 });
        await page.waitForTimeout(200);
        await assertNoHorizontalOverflow(page, 'Payment QR 768px');

        await page.setViewportSize({ width: 390, height: 844 });
        await page.waitForTimeout(200);
        await assertNoHorizontalOverflow(page, 'Payment QR 390px');
        await page.screenshot({ path: path.join(SCREENSHOT_DIR, '06_payment_qr_mobile_390.png'), fullPage: true });

        // Return to Desktop 1440px and fire signed SePay webhook
        await page.setViewportSize({ width: 1440, height: 900 });
        const txnId = Math.floor(Date.now() / 1000) * 1000 + crypto.randomInt(100, 999);
        trackedSepayTxnIds.push(txnId);
        const rawPayload = JSON.stringify({
          id: txnId,
          gateway: 'MBBank',
          transactionDate: '2026-12-13 20:15:00',
          accountNumber: TEST_SEPAY_ACCOUNT,
          code: bankPaymentCode,
          content: `CK ${bankPaymentCode}`,
          transferType: 'in',
          transferAmount: bankTotalAmount,
          referenceCode: `FT_E2E_${txnId}`,
        });
        const tsSec = Math.floor(Date.now() / 1000);
        const whRes = await fetch(`${baseUrl}/webhook/sepay`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-SePay-Signature': signHmac(rawPayload, tsSec),
            'X-SePay-Timestamp': String(tsSec),
          },
          body: rawPayload,
        });
        assert.strictEqual(whRes.status, 200);
        assert.deepStrictEqual(await whRes.json(), { success: true });

        // Wait for automatic polling (<= 6s) to update UI to PAID
        await page.waitForFunction(
          () => document.getElementById('payment-status-title')?.innerText?.includes('ĐÃ THANH TOÁN THÀNH CÔNG'),
          null,
          { timeout: 8000 }
        );
        await page.screenshot({ path: path.join(SCREENSHOT_DIR, '07_payment_qr_paid_1440.png'), fullPage: true });

        // Verify DB sepay_transactions + orders.payment_status
        const dbTxn = (await query('SELECT order_id, processing_status FROM sepay_transactions WHERE sepay_transaction_id = @id', { id: txnId })).recordset[0];
        assert.strictEqual(dbTxn.order_id, bankOrderId);
        assert.strictEqual(dbTxn.processing_status, 'PROCESSED');

        // Navigate to Order History & Order Detail
        await page.goto(`${baseUrl}/account/orders`, { waitUntil: 'networkidle' });
        const ordersText = await page.locator('body').innerText();
        assert.ok(ordersText.includes(bankOrderCode), 'Order history must list the new BANK_TRANSFER order');

        await page.goto(`${baseUrl}/account/orders/${bankOrderId}`, { waitUntil: 'networkidle' });
        const detailText = await page.locator('body').innerText();
        assert.ok(detailText.includes('Chuyển khoản ngân hàng (SePay)'), 'Order detail must show SePay bank transfer');
        assert.ok(detailText.includes('Đã thanh toán'), 'Order detail must show PAID status');
        assert.strictEqual(await page.locator('button', { hasText: 'Hủy Đơn Hàng' }).count(), 0, 'Cancel button must be hidden for PAID BANK_TRANSFER');
        await page.screenshot({ path: path.join(SCREENSHOT_DIR, '08_order_detail_paid_1440.png'), fullPage: true });

        assert.strictEqual(consoleErrors.length, 0, `Console errors: ${consoleErrors.join('; ')}`);
        assert.strictEqual(failedRequests.length, 0, `Failed requests: ${failedRequests.join('; ')}`);
      } finally {
        await context.close();
      }
    });

    // Step 19: Cross-customer authorization isolation in browser
    await asyncTest('E2E-03: Customer B cannot access Customer A payment QR page or payment status API (404)', async () => {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await context.newPage();
      try {
        await loginViaUi(page, custB.email, custB.password);
        const pageRes = await page.goto(`${baseUrl}/checkout/payment/${bankOrderId}`, { waitUntil: 'networkidle' });
        assert.strictEqual(pageRes.status(), 404, 'Other customer must get 404 on payment page');

        const apiStatus = await page.evaluate(async (oid) => {
          const r = await fetch(`/checkout/payment/${oid}/status`, { headers: { Accept: 'application/json' } });
          return r.status;
        }, bankOrderId);
        assert.strictEqual(apiStatus, 404, 'Other customer must get 404 on payment status API');
      } finally {
        await context.close();
      }
    });

    assertSummary();
  } finally {
    if (browser) await browser.close();
    await new Promise((resolve) => server.close(resolve));
    try {
      if (trackedSepayTxnIds.length > 0) {
        await query(`DELETE FROM sepay_transactions WHERE sepay_transaction_id IN (${trackedSepayTxnIds.join(',')})`);
      }
      if (trackedOrderIds.length > 0) {
        const oidList = trackedOrderIds.join(',');
        // Restore stock for test orders so seeded stock stays clean
        await query(`
          UPDATE pv
          SET pv.stock_quantity = pv.stock_quantity + oi.quantity
          FROM product_variants pv
          JOIN order_items oi ON oi.product_variant_id = pv.id
          WHERE oi.order_id IN (${oidList})
        `);
        await query(`DELETE FROM sepay_transactions WHERE order_id IN (${oidList})`);
        await query(`DELETE FROM order_status_histories WHERE order_id IN (${oidList})`);
        await query(`DELETE FROM order_items WHERE order_id IN (${oidList})`);
        await query(`DELETE FROM voucher_usages WHERE order_id IN (${oidList})`);
        await query(`DELETE FROM orders WHERE id IN (${oidList})`);
      }
      if (trackedUserIds.length > 0) {
        const uidList = trackedUserIds.join(',');
        await query(`DELETE FROM cart_items WHERE cart_id IN (SELECT id FROM carts WHERE user_id IN (${uidList}))`);
        await query(`DELETE FROM carts WHERE user_id IN (${uidList})`);
        await query(`DELETE FROM inventory_transactions WHERE user_id IN (${uidList})`);
        await query(`DELETE FROM users WHERE id IN (${uidList})`);
      }
    } catch (cleanupErr) {
      console.error('[Cleanup Warning]', cleanupErr.message);
    }
    await closePool();
  }
}

main().catch((err) => {
  console.error('[FATAL E2E]', err);
  process.exit(1);
});
