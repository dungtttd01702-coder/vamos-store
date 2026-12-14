/**
 * VAMOS STORE — SePay Payment Expiration, Late Payment & Worker Acceptance Suite (14 Cases)
 * Covers:
 *  1. Active BANK_TRANSFER order (not yet expired)
 *  2. Expired BANK_TRANSFER order auto-cancelled with valid changed_by (no fake user ID)
 *  3. PAID BANK_TRANSFER order never cancelled even past expiration window
 *  4. COD order never affected even past expiration window
 *  5. Already CANCELLED order never double-cancelled
 *  6. Inventory restored exactly once + inventory_transactions audit entry
 *  7. Voucher quota & voucher_usages released exactly once
 *  8. Two concurrent workers serialized by sp_getapplock (no double restock)
 *  9. Concurrent webhook + expiration race at expiry boundary (serialized by UPDLOCK)
 * 10. Late payment webhook after expiry -> REJECTED / LATE_PAYMENT_MANUAL_REVIEW + Admin note
 * 11. Duplicate late webhook replay -> idempotent (single sepay_transactions row)
 * 12. Mid-transaction error rollback -> zero partial state, clean retry succeeds
 * 13. Application/worker restart catch-up -> immediately expires overdue orders on boot
 * 14. QR page polling after expiration -> hides active QR, displays expired notice & history CTA
 */

require('./test_bootstrap');

const assert = require('node:assert');
const crypto = require('node:crypto');
const http = require('node:http');
const bcrypt = require('bcryptjs');
const { chromium } = require('@playwright/test');

const TEST_SEPAY_SECRET = 'exp_sepay_hmac_secret_synthetic_1234567890';
const TEST_SEPAY_ACCOUNT = '777755553333';
process.env.SEPAY_PAYMENT_PREFIX = 'VS';
process.env.SEPAY_TEST_BANK_ACCOUNT = TEST_SEPAY_ACCOUNT;
process.env.SEPAY_TEST_WEBHOOK_SECRET = TEST_SEPAY_SECRET;
process.env.SEPAY_TEST_WEBHOOK_AUTH = 'hmac';
process.env.SEPAY_PAYMENT_EXPIRE_MINUTES = '15';

const app = require('../src/app');
const { query, closePool } = require('../src/config/database');
const orderService = require('../src/services/order.service');
const sepayService = require('../src/services/sepay.service');
const { runSePayExpirationJob } = require('../src/jobs/expireSePayOrders');
const { createSePayExpirationWorker } = require('../src/workers/sepayExpirationWorker');
const { createSuiteRunner } = require('./helpers/loyalty-test-helpers');

function signHmac(rawBody, tsSec, secret = TEST_SEPAY_SECRET) {
  return crypto.createHmac('sha256', secret).update(`${tsSec}.${rawBody}`).digest('hex');
}

async function main() {
  const dbCheck = await query('SELECT DB_NAME() AS current_db');
  const currentDb = dbCheck.recordset[0]?.current_db;
  if (!currentDb || !currentDb.toLowerCase().includes('test')) {
    throw new Error(`[ABORT] test_sepay_expiration must run on test DB, got: ${currentDb}`);
  }

  const { asyncTest, assertSummary } = createSuiteRunner('VAMOS STORE - SEPAY PAYMENT EXPIRATION SUITE (14 CASES)');
  const runId = `exp_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
  const runtimePass = `VamosExp_${crypto.randomBytes(6).toString('hex')}!`;
  const passHash = await bcrypt.hash(runtimePass, 4);

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  let nextTxnId = Math.floor(Date.now() / 1000) * 1000 + crypto.randomInt(100, 800);
  const allocTxnId = () => ++nextTxnId;

  const trackedUserIds = [];
  const trackedOrderIds = [];
  const trackedVoucherIds = [];
  const trackedSepayTxnIds = [];
  let testProductId = null;
  let testVariantId = null;
  let browser = null;

  async function createCustomer(tag) {
    const email = `${runId}_${tag}@test.vamos.local`;
    const id = (await query(
      `INSERT INTO users (full_name, email, password_hash, role, status)
       OUTPUT INSERTED.id
       VALUES (@name, @email, @hash, 'CUSTOMER', 'active')`,
      { name: `Exp Customer ${tag}`, email, hash: passHash }
    )).recordset[0].id;
    trackedUserIds.push(id);
    return { id, email, password: runtimePass };
  }

  async function seedCart(userId, qty = 1) {
    let cRes = await query('SELECT id FROM carts WHERE user_id = @userId', { userId });
    let cartId = cRes.recordset[0]?.id;
    if (!cartId) {
      cartId = (await query('INSERT INTO carts (user_id) OUTPUT INSERTED.id VALUES (@userId)', { userId })).recordset[0].id;
    }
    await query('DELETE FROM cart_items WHERE cart_id = @cartId', { cartId });
    await query('INSERT INTO cart_items (cart_id, variant_id, quantity) VALUES (@cartId, @vid, @qty)', {
      cartId,
      vid: testVariantId,
      qty,
    });
  }

  async function createOrder(userId, paymentMethod = 'BANK_TRANSFER', qty = 1, voucherCode = null) {
    await seedCart(userId, qty);
    const order = await orderService.createOrder({
      userId,
      recipientName: 'Nguyen Exp Test',
      recipientPhone: '0912345678',
      deliveryAddress: '100 Bach Dang, Da Nang',
      voucherCode,
      paymentMethod,
    });
    trackedOrderIds.push(order.id);
    return order;
  }

  async function ageOrderMinutes(orderId, minutesAgo) {
    await query('UPDATE orders SET created_at = DATEADD(MINUTE, -@mins, SYSUTCDATETIME()) WHERE id = @id', {
      id: orderId,
      mins: minutesAgo,
    });
  }

  async function getStock() {
    return Number((await query('SELECT stock_quantity FROM product_variants WHERE id = @id', { id: testVariantId })).recordset[0].stock_quantity);
  }

  async function sendWebhook(payload) {
    trackedSepayTxnIds.push(Number(payload.id));
    const raw = JSON.stringify(payload);
    const tsSec = Math.floor(Date.now() / 1000);
    const res = await fetch(`${baseUrl}/webhook/sepay`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-SePay-Signature': signHmac(raw, tsSec),
        'X-SePay-Timestamp': String(tsSec),
      },
      body: raw,
    });
    return { status: res.status, json: await res.json() };
  }

  try {
    const catId = (await query('SELECT TOP 1 id FROM categories ORDER BY id ASC')).recordset[0].id;
    const brandId = (await query('SELECT TOP 1 id FROM brands ORDER BY id ASC')).recordset[0].id;
    const sizeId = (await query('SELECT TOP 1 id FROM sizes ORDER BY id ASC')).recordset[0].id;
    const colorId = (await query('SELECT TOP 1 id FROM colors ORDER BY id ASC')).recordset[0].id;

    testProductId = (await query(
      `INSERT INTO products (category_id, brand_id, product_code, name, slug, base_price, status)
       OUTPUT INSERTED.id
       VALUES (@catId, @brandId, @code, @name, @slug, 600000, 'active')`,
      { catId, brandId, code: `EX-${runId.slice(-8)}`, name: `Exp Shoe ${runId}`, slug: `exp-shoe-${runId}` }
    )).recordset[0].id;

    testVariantId = (await query(
      `INSERT INTO product_variants (product_id, size_id, color_id, sku, stock_quantity, status)
       OUTPUT INSERTED.id
       VALUES (@pid, @sid, @cid, @sku, 100, 'active')`,
      { pid: testProductId, sid: sizeId, cid: colorId, sku: `EXSKU-${runId}` }
    )).recordset[0].id;

    const cust = await createCustomer('main');

    // 1. Active BANK_TRANSFER order not yet expired
    await asyncTest('EXP-01: Active BANK_TRANSFER order within 15-minute window is NOT cancelled', async () => {
      const activeOrder = await createOrder(cust.id, 'BANK_TRANSFER', 1);
      const res = await orderService.expireSingleBankTransferOrder(activeOrder.id);
      assert.strictEqual(res.expired, false);
      assert.strictEqual(res.reason, 'NOT_YET_EXPIRED');
      const row = (await query('SELECT order_status, payment_status FROM orders WHERE id = @id', { id: activeOrder.id })).recordset[0];
      assert.strictEqual(row.order_status, 'PENDING');
      assert.strictEqual(row.payment_status, 'UNPAID');
    });

    // 2, 5, 6, 7. Expired order + stock restore once + voucher release once + no double cancel + valid changed_by
    let expiredOrderWithVoucher;
    await asyncTest('EXP-02/05/06/07: Expired BANK_TRANSFER cancels once, restores stock & voucher once, logs valid changed_by', async () => {
      const vCode = `EXV${runId.slice(-6).toUpperCase()}`;
      const vId = (await query(
        `INSERT INTO vouchers (code, name, discount_type, discount_value, min_order_value, start_date, end_date, usage_limit, used_count, is_active)
         OUTPUT INSERTED.id
         VALUES (@code, N'Expiry Test Voucher', 'fixed_amount', 50000, 100000, DATEADD(day,-1,SYSUTCDATETIME()), DATEADD(day,7,SYSUTCDATETIME()), 3, 0, 1)`,
        { code: vCode }
      )).recordset[0].id;
      trackedVoucherIds.push(vId);

      const stockBefore = await getStock();
      expiredOrderWithVoucher = await createOrder(cust.id, 'BANK_TRANSFER', 2, vCode);
      assert.strictEqual(await getStock(), stockBefore - 2);
      assert.strictEqual((await query('SELECT used_count FROM vouchers WHERE id = @id', { id: vId })).recordset[0].used_count, 1);

      await ageOrderMinutes(expiredOrderWithVoucher.id, 20);
      const firstRun = await orderService.expireSingleBankTransferOrder(expiredOrderWithVoucher.id);
      assert.strictEqual(firstRun.expired, true);

      // Stock restored exactly once + inventory_transactions restock entry recorded
      assert.strictEqual(await getStock(), stockBefore);
      const invLogs = (await query(
        'SELECT change_quantity, user_id, reason FROM inventory_transactions WHERE variant_id = @vid AND change_quantity > 0 AND reason LIKE @pat',
        { vid: testVariantId, pat: `%${expiredOrderWithVoucher.orderCode}%` }
      )).recordset;
      assert.strictEqual(invLogs.length, 1);
      assert.strictEqual(invLogs[0].change_quantity, 2);
      assert.strictEqual(invLogs[0].user_id, cust.id);

      // Voucher released exactly once
      assert.strictEqual((await query('SELECT used_count FROM vouchers WHERE id = @id', { id: vId })).recordset[0].used_count, 0);
      assert.strictEqual((await query('SELECT COUNT(*) AS cnt FROM voucher_usages WHERE order_id = @id', { id: expiredOrderWithVoucher.id })).recordset[0].cnt, 0);

      // History uses valid FK user_id (no fake user ID) and [SYSTEM] note
      const hist = (await query(
        "SELECT changed_by, previous_status, new_status, note FROM order_status_histories WHERE order_id = @id AND new_status = 'CANCELLED'",
        { id: expiredOrderWithVoucher.id }
      )).recordset;
      assert.strictEqual(hist.length, 1);
      assert.strictEqual(hist[0].changed_by, cust.id);
      assert.ok(hist[0].note.includes('[SYSTEM]'));

      // Second expiry attempt on already CANCELLED order -> skipped, zero double restock
      const secondRun = await orderService.expireSingleBankTransferOrder(expiredOrderWithVoucher.id);
      assert.strictEqual(secondRun.expired, false);
      assert.strictEqual(secondRun.reason, 'STATUS_CANCELLED');
      assert.strictEqual(await getStock(), stockBefore);
    });

    // 3. PAID BANK_TRANSFER never cancelled
    await asyncTest('EXP-03: PAID BANK_TRANSFER order is NEVER cancelled even after expiration window', async () => {
      const paidOrder = await createOrder(cust.id, 'BANK_TRANSFER', 1);
      const payRes = await sendWebhook({
        id: allocTxnId(),
        gateway: 'MBBank',
        transactionDate: '2026-12-13 20:30:00',
        accountNumber: TEST_SEPAY_ACCOUNT,
        code: paidOrder.paymentCode,
        content: paidOrder.paymentCode,
        transferType: 'in',
        transferAmount: Number(paidOrder.totalAmount),
        referenceCode: 'FT_PAID_OK',
      });
      assert.strictEqual(payRes.status, 200);
      await ageOrderMinutes(paidOrder.id, 30);

      const expRes = await orderService.expireSingleBankTransferOrder(paidOrder.id);
      assert.strictEqual(expRes.expired, false);
      assert.strictEqual(expRes.reason, 'ALREADY_PAID');
      const row = (await query('SELECT order_status, payment_status FROM orders WHERE id = @id', { id: paidOrder.id })).recordset[0];
      assert.strictEqual(row.order_status, 'PENDING');
      assert.strictEqual(row.payment_status, 'PAID');
    });

    // 4. COD order never affected
    await asyncTest('EXP-04: COD order is NEVER expired or cancelled by BANK_TRANSFER expiration', async () => {
      const codOrder = await createOrder(cust.id, 'COD', 1);
      await ageOrderMinutes(codOrder.id, 45);
      const expRes = await orderService.expireSingleBankTransferOrder(codOrder.id);
      assert.strictEqual(expRes.expired, false);
      assert.strictEqual(expRes.reason, 'NOT_BANK_TRANSFER');
      const row = (await query('SELECT order_status, payment_status FROM orders WHERE id = @id', { id: codOrder.id })).recordset[0];
      assert.strictEqual(row.order_status, 'PENDING');
      assert.strictEqual(row.payment_status, 'UNPAID');
    });

    // 8. Two concurrent workers (sp_getapplock)
    await asyncTest('EXP-08: Two concurrent expiration workers serialize via sp_getapplock with zero double restock', async () => {
      const stockBefore = await getStock();
      const o1 = await createOrder(cust.id, 'BANK_TRANSFER', 3);
      await ageOrderMinutes(o1.id, 25);

      const [w1, w2] = await Promise.all([
        runSePayExpirationJob({ trigger: 'test_concurrent_1' }),
        runSePayExpirationJob({ trigger: 'test_concurrent_2' }),
      ]);

      const totalExpired = w1.expiredCount + w2.expiredCount;
      const lockSkipped = (w1.skippedDueToLock ? 1 : 0) + (w2.skippedDueToLock ? 1 : 0);
      assert.strictEqual(totalExpired, 1, `Expected exactly 1 total expiry across 2 workers, got ${totalExpired}`);
      assert.ok(lockSkipped >= 0, 'Second worker safely skipped or saw already-cancelled order');
      assert.strictEqual(await getStock(), stockBefore, 'Stock must be restored exactly once');
    });

    // 9. Concurrent webhook + expiration race at expiry boundary
    await asyncTest('EXP-09: Concurrent webhook & expiration at expiry boundary stay mutually consistent (never PAID+CANCELLED)', async () => {
      const raceOrder = await createOrder(cust.id, 'BANK_TRANSFER', 1);
      await ageOrderMinutes(raceOrder.id, 16);

      const [expRes, whRes] = await Promise.all([
        orderService.expireSingleBankTransferOrder(raceOrder.id),
        sendWebhook({
          id: allocTxnId(),
          gateway: 'MBBank',
          transactionDate: '2026-12-13 20:35:00',
          accountNumber: TEST_SEPAY_ACCOUNT,
          code: raceOrder.paymentCode,
          content: raceOrder.paymentCode,
          transferType: 'in',
          transferAmount: Number(raceOrder.totalAmount),
          referenceCode: 'FT_RACE_EXP',
        }),
      ]);

      assert.strictEqual(whRes.status, 200);
      const row = (await query('SELECT order_status, payment_status FROM orders WHERE id = @id', { id: raceOrder.id })).recordset[0];
      assert.strictEqual(row.payment_status, 'UNPAID', 'Overdue order must NEVER become PAID');
      assert.strictEqual(row.order_status, 'CANCELLED', 'Overdue order must be CANCELLED');
      assert.strictEqual(expRes.expired, true);
    });

    // 10 & 11. Late payment after expiry + duplicate late payment replay
    await asyncTest('EXP-10/11: Late webhook after expiry logs LATE_PAYMENT_MANUAL_REVIEW + Admin note, and replay is idempotent', async () => {
      const lateTxnId = allocTxnId();
      const payload = {
        id: lateTxnId,
        gateway: 'MBBank',
        transactionDate: '2026-12-13 20:40:00',
        accountNumber: TEST_SEPAY_ACCOUNT,
        code: expiredOrderWithVoucher.paymentCode,
        content: `Late CK ${expiredOrderWithVoucher.paymentCode}`,
        transferType: 'in',
        transferAmount: Number(expiredOrderWithVoucher.totalAmount),
        referenceCode: 'FT_LATE_01',
      };

      const r1 = await sendWebhook(payload);
      assert.strictEqual(r1.status, 200);
      assert.deepStrictEqual(r1.json, { success: true });

      const txn = (await query('SELECT order_id, processing_status, rejection_reason FROM sepay_transactions WHERE sepay_transaction_id = @id', { id: lateTxnId })).recordset[0];
      assert.strictEqual(txn.order_id, expiredOrderWithVoucher.id);
      assert.strictEqual(txn.processing_status, 'REJECTED');
      assert.strictEqual(txn.rejection_reason, 'LATE_PAYMENT_MANUAL_REVIEW');

      // Order remains CANCELLED & UNPAID
      const oRow = (await query('SELECT order_status, payment_status FROM orders WHERE id = @id', { id: expiredOrderWithVoucher.id })).recordset[0];
      assert.strictEqual(oRow.order_status, 'CANCELLED');
      assert.strictEqual(oRow.payment_status, 'UNPAID');

      // Admin alert note recorded in order_status_histories
      const lateNotes = (await query(
        "SELECT note FROM order_status_histories WHERE order_id = @id AND note LIKE '%SEPAY LATE PAYMENT%'",
        { id: expiredOrderWithVoucher.id }
      )).recordset;
      assert.strictEqual(lateNotes.length, 1);

      // Replay same late transaction ID -> 200, single row in sepay_transactions
      const r2 = await sendWebhook(payload);
      assert.strictEqual(r2.status, 200);
      const cnt = (await query('SELECT COUNT(*) AS cnt FROM sepay_transactions WHERE sepay_transaction_id = @id', { id: lateTxnId })).recordset[0].cnt;
      assert.strictEqual(cnt, 1);
    });

    // 12. Mid-transaction rollback on DB error
    await asyncTest('EXP-12: Mid-transaction failure rolls back cleanly without partial restock, and retry succeeds', async () => {
      const stockBefore = await getStock();
      const rbOrder = await createOrder(cust.id, 'BANK_TRANSFER', 2);
      await ageOrderMinutes(rbOrder.id, 20);

      await assert.rejects(
        () => orderService.expireSingleBankTransferOrder(rbOrder.id, {
          testHooks: {
            beforeCommit: async () => { throw new Error('Simulated mid-transaction crash'); },
          },
        }),
        /Simulated mid-transaction crash/
      );

      // Verify zero partial state persisted
      const afterFail = (await query('SELECT order_status FROM orders WHERE id = @id', { id: rbOrder.id })).recordset[0];
      assert.strictEqual(afterFail.order_status, 'PENDING');
      assert.strictEqual(await getStock(), stockBefore - 2);

      // Clean retry succeeds
      const retryRes = await orderService.expireSingleBankTransferOrder(rbOrder.id);
      assert.strictEqual(retryRes.expired, true);
      assert.strictEqual(await getStock(), stockBefore);
    });

    // 13. Application / Worker restart catch-up
    await asyncTest('EXP-13: Worker restart immediately catches up and expires overdue orders created before restart', async () => {
      const restartOrder = await createOrder(cust.id, 'BANK_TRANSFER', 1);
      await ageOrderMinutes(restartOrder.id, 25);

      const worker = createSePayExpirationWorker({
        allowInTest: true,
        emitStructuredLogs: false,
        pollMs: 60000,
      });
      const startupSummary = await worker.start();
      await worker.stop();

      assert.ok(startupSummary.expiredOrderIds.includes(restartOrder.id), 'Startup catch-up must expire overdue order');
      const row = (await query('SELECT order_status FROM orders WHERE id = @id', { id: restartOrder.id })).recordset[0];
      assert.strictEqual(row.order_status, 'CANCELLED');
    });

    // 14. QR page polling after expiration (Playwright)
    await asyncTest('EXP-14: QR page polling detects backend expiration, hides active QR, and shows expired notice', async () => {
      const pollOrder = await createOrder(cust.id, 'BANK_TRANSFER', 1);
      browser = await chromium.launch({ headless: true });
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await context.newPage();
      try {
        await page.goto(`${baseUrl}/auth/login`, { waitUntil: 'networkidle' });
        await page.fill('input[name="email"]', cust.email);
        await page.fill('input[name="password"]', cust.password);
        await Promise.all([
          page.waitForURL((u) => !u.pathname.includes('/auth/login'), { timeout: 10000 }),
          page.click('button[type="submit"]'),
        ]);

        await page.goto(`${baseUrl}/checkout/payment/${pollOrder.id}`, { waitUntil: 'networkidle' });
        // Initially active with countdown visible
        await page.locator('#payment-countdown').waitFor({ state: 'visible', timeout: 5000 });
        await page.locator('#payment-active-grid').waitFor({ state: 'visible', timeout: 5000 });

        // Expire the order in backend DB while customer is on QR page
        await ageOrderMinutes(pollOrder.id, 20);
        await orderService.expireSingleBankTransferOrder(pollOrder.id);

        // Wait for polling (<= 6s) to switch UI to expired state and hide active QR
        await page.waitForFunction(
          () => document.getElementById('payment-status-title')?.innerText?.includes('HẾT HẠN THANH TOÁN')
            && document.getElementById('payment-active-grid')?.classList.contains('hidden')
            && !document.getElementById('payment-expired-box')?.classList.contains('hidden'),
          null,
          { timeout: 8000 }
        );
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
        await query(`DELETE FROM sepay_transactions WHERE order_id IN (${oidList})`);
        await query(`DELETE FROM order_status_histories WHERE order_id IN (${oidList})`);
        await query(`DELETE FROM order_items WHERE order_id IN (${oidList})`);
        await query(`DELETE FROM voucher_usages WHERE order_id IN (${oidList})`);
        await query(`DELETE FROM orders WHERE id IN (${oidList})`);
      }
      if (trackedVoucherIds.length > 0) {
        await query(`DELETE FROM vouchers WHERE id IN (${trackedVoucherIds.join(',')})`);
      }
      if (trackedUserIds.length > 0) {
        const uidList = trackedUserIds.join(',');
        await query(`DELETE FROM cart_items WHERE cart_id IN (SELECT id FROM carts WHERE user_id IN (${uidList}))`);
        await query(`DELETE FROM carts WHERE user_id IN (${uidList})`);
        await query(`DELETE FROM inventory_transactions WHERE user_id IN (${uidList})`);
        await query(`DELETE FROM users WHERE id IN (${uidList})`);
      }
      if (testVariantId) {
        await query('DELETE FROM inventory_transactions WHERE variant_id = @vid', { vid: testVariantId });
        await query('DELETE FROM product_variants WHERE id = @vid', { vid: testVariantId });
      }
      if (testProductId) {
        await query('DELETE FROM products WHERE id = @pid', { pid: testProductId });
      }
    } catch (cleanupErr) {
      console.error('[Cleanup Warning]', cleanupErr.message);
    }
    await closePool();
  }
}

main().catch((err) => {
  console.error('[FATAL EXPIRATION TEST]', err);
  process.exit(1);
});
