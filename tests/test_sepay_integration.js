/**
 * VAMOS STORE - SePay Bank Transfer Integration, Security & Concurrency Suite
 * Covers all 22+ required test scenarios against isolated fixtures in vamos_store_test_db:
 * - COD & BANK_TRANSFER order creation, payment_code uniqueness, QR amount/des
 * - Webhook HMAC-SHA256 valid/invalid/expired/missing signature
 * - Transfer in/out, wrong account, wrong code, wrong amount, duplicate ID,
 *   concurrent webhooks, order not found, cancelled order, already paid order
 * - Owner-only payment status API isolation
 * - Business guards (paid BANK_TRANSFER non-cancellable, unpaid BANK_TRANSFER non-completable)
 * - Regression: COD, voucher usage/restore, inventory atomic decrement/restore
 */

require('./test_bootstrap');

const assert = require('node:assert');
const crypto = require('node:crypto');
const http = require('node:http');
const bcrypt = require('bcryptjs');

// Configure deterministic synthetic SePay TEST values (never reads or exposes LIVE secrets/accounts)
const TEST_SEPAY_SECRET = 'test_sepay_hmac_secret_do_not_use_in_prod_987654321';
const DECOY_LIVE_SECRET = 'decoy_live_secret_must_never_be_accepted_in_test_000';
const DECOY_LIVE_ACCOUNT = '0779505574_DECOY_LIVE';
const TEST_SEPAY_ACCOUNT = '999988887777';
const TEST_SEPAY_PREFIX = 'VS';

process.env.SEPAY_BANK_CODE = 'MB';
process.env.SEPAY_BANK_ACCOUNT = DECOY_LIVE_ACCOUNT;
process.env.SEPAY_WEBHOOK_SECRET = DECOY_LIVE_SECRET;
process.env.SEPAY_WEBHOOK_AUTH = 'hmac';
process.env.SEPAY_PAYMENT_PREFIX = TEST_SEPAY_PREFIX;
process.env.SEPAY_TEST_BANK_ACCOUNT = TEST_SEPAY_ACCOUNT;
process.env.SEPAY_TEST_WEBHOOK_SECRET = TEST_SEPAY_SECRET;
process.env.SEPAY_TEST_WEBHOOK_AUTH = 'hmac';

const app = require('../src/app');
const { query, closePool } = require('../src/config/database');
const orderService = require('../src/services/order.service');
const sepayService = require('../src/services/sepay.service');
const { createSuiteRunner } = require('./helpers/loyalty-test-helpers');

function extractCookie(setCookieHeader) {
  return setCookieHeader ? setCookieHeader.split(';')[0] : '';
}

function signWebhook(rawBodyStr, timestampSec = Math.floor(Date.now() / 1000), secret = TEST_SEPAY_SECRET) {
  const sig = crypto
    .createHmac('sha256', secret)
    .update(`${timestampSec}.${rawBodyStr}`)
    .digest('hex');
  return {
    'Content-Type': 'application/json',
    'X-SePay-Signature': sig,
    'X-SePay-Timestamp': String(timestampSec),
  };
}

async function loginHttpSession(baseUrl, email, password) {
  const loginPageRes = await fetch(`${baseUrl}/auth/login`, { redirect: 'manual' });
  assert.strictEqual(loginPageRes.status, 200);
  const loginHtml = await loginPageRes.text();
  const initialCookie = extractCookie(loginPageRes.headers.get('set-cookie'));
  const csrfMatch = loginHtml.match(/name="_csrf" value="([^"]+)"/);
  assert.ok(csrfMatch && csrfMatch[1], 'Login CSRF token must be present');

  const loginRes = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { Cookie: initialCookie, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ email, password, _csrf: csrfMatch[1] }).toString(),
    redirect: 'manual',
  });
  assert.strictEqual(loginRes.status, 302, 'Customer login must succeed with 302 redirect');
  const authCookie = extractCookie(loginRes.headers.get('set-cookie')) || initialCookie;

  const checkoutRes = await fetch(`${baseUrl}/cart`, { headers: { Cookie: authCookie }, redirect: 'manual' });
  const cartHtml = await checkoutRes.text();
  const tokenMatch = cartHtml.match(/window\.CSRF_TOKEN = '([^']+)';/);
  return { cookie: authCookie, csrfToken: tokenMatch ? tokenMatch[1] : csrfMatch[1] };
}

async function main() {
  const dbCheck = await query('SELECT DB_NAME() AS current_db');
  const currentDb = dbCheck.recordset[0]?.current_db;
  if (!currentDb || !currentDb.toLowerCase().includes('test')) {
    throw new Error(`[ABORT] test_sepay_integration must run on test DB, got: ${currentDb}`);
  }

  const { asyncTest, assertSummary } = createSuiteRunner('VAMOS STORE - SEPAY BANK TRANSFER INTEGRATION SUITE');
  const runId = `sp_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
  const runtimePass = crypto.randomBytes(12).toString('hex');
  const passHash = await bcrypt.hash(runtimePass, 4);

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  let nextTxnId = Math.floor(Date.now() / 1000) * 1000 + crypto.randomInt(100, 900);
  const allocTxnId = () => ++nextTxnId;

  const trackedUserIds = [];
  const trackedOrderIds = [];
  const trackedVoucherIds = [];
  const trackedSepayTxnIds = [];
  let testProductId = null;
  let testVariantId = null;
  const INITIAL_STOCK = 50;

  async function createCustomer(tag) {
    const email = `${runId}_${tag}@test.vamos.local`;
    const res = await query(
      `INSERT INTO users (full_name, email, password_hash, role, status)
       OUTPUT INSERTED.id
       VALUES (@name, @email, @hash, 'CUSTOMER', 'active')`,
      { name: `SePay Customer ${tag}`, email, hash: passHash }
    );
    const id = res.recordset[0].id;
    trackedUserIds.push(id);
    return { id, email, password: runtimePass };
  }

  async function createAdmin(tag) {
    const email = `${runId}_admin_${tag}@test.vamos.local`;
    const res = await query(
      `INSERT INTO users (full_name, email, password_hash, role, status)
       OUTPUT INSERTED.id
       VALUES (@name, @email, @hash, 'ADMIN', 'active')`,
      { name: `SePay Admin ${tag}`, email, hash: passHash }
    );
    const id = res.recordset[0].id;
    trackedUserIds.push(id);
    return { id, email };
  }

  async function seedCartItem(userId, qty = 1) {
    let cartRes = await query('SELECT id FROM carts WHERE user_id = @userId', { userId });
    let cartId = cartRes.recordset[0]?.id;
    if (!cartId) {
      cartId = (await query('INSERT INTO carts (user_id) OUTPUT INSERTED.id VALUES (@userId)', { userId })).recordset[0].id;
    }
    await query('DELETE FROM cart_items WHERE cart_id = @cartId', { cartId });
    await query(
      'INSERT INTO cart_items (cart_id, variant_id, quantity) VALUES (@cartId, @variantId, @qty)',
      { cartId, variantId: testVariantId, qty }
    );
  }

  async function createBankOrder(userId, qty = 1, voucherCode = null) {
    await seedCartItem(userId, qty);
    const order = await orderService.createOrder({
      userId,
      recipientName: 'Nguyen Van Test',
      recipientPhone: '0912345678',
      deliveryAddress: '123 Le Loi, Hai Chau, Da Nang',
      customerNote: 'Test SePay',
      voucherCode,
      paymentMethod: 'BANK_TRANSFER',
    });
    trackedOrderIds.push(order.id);
    return order;
  }

  async function sendWebhook(payload, { customHeaders = null, secret = TEST_SEPAY_SECRET, timestampSec = Math.floor(Date.now() / 1000) } = {}) {
    if (payload && Number.isSafeInteger(Number(payload.id)) && Number(payload.id) > 0) {
      trackedSepayTxnIds.push(Number(payload.id));
    }
    const raw = JSON.stringify(payload);
    const headers = customHeaders || signWebhook(raw, timestampSec, secret);
    const res = await fetch(`${baseUrl}/webhook/sepay`, {
      method: 'POST',
      headers,
      body: raw,
    });
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch (_) {}
    return { status: res.status, json, text };
  }

  async function getStock() {
    const r = await query('SELECT stock_quantity FROM product_variants WHERE id = @id', { id: testVariantId });
    return Number(r.recordset[0].stock_quantity);
  }

  try {
    // Seed isolated product & variant (base_price = 600,000 VND -> free standard shipping >= 500,000)
    const catId = (await query('SELECT TOP 1 id FROM categories ORDER BY id ASC')).recordset[0].id;
    const brandId = (await query('SELECT TOP 1 id FROM brands ORDER BY id ASC')).recordset[0].id;
    const sizeId = (await query('SELECT TOP 1 id FROM sizes ORDER BY id ASC')).recordset[0].id;
    const colorId = (await query('SELECT TOP 1 id FROM colors ORDER BY id ASC')).recordset[0].id;

    testProductId = (await query(
      `INSERT INTO products (category_id, brand_id, product_code, name, slug, base_price, status)
       OUTPUT INSERTED.id
       VALUES (@catId, @brandId, @pcode, @name, @slug, 600000, 'active')`,
      { catId, brandId, pcode: `SP-${runId.slice(-8)}`, name: `SePay Test Shoe ${runId}`, slug: `sepay-shoe-${runId}` }
    )).recordset[0].id;

    testVariantId = (await query(
      `INSERT INTO product_variants (product_id, size_id, color_id, sku, stock_quantity, status)
       OUTPUT INSERTED.id
       VALUES (@pid, @sid, @cid, @sku, @stock, 'active')`,
      { pid: testProductId, sid: sizeId, cid: colorId, sku: `SKU-${runId}`, stock: INITIAL_STOCK }
    )).recordset[0].id;

    const custA = await createCustomer('A');
    const custB = await createCustomer('B');
    const adminUser = await createAdmin('1');

    // 1. Create COD order
    await asyncTest('TC01: Create COD order preserves COD defaults (payment_code NULL, UNPAID, PENDING, stock decremented)', async () => {
      const beforeStock = await getStock();
      await seedCartItem(custA.id, 1);
      const codOrder = await orderService.createOrder({
        userId: custA.id,
        recipientName: 'Nguyen COD',
        recipientPhone: '0912345678',
        deliveryAddress: '10 Tran Phu, Da Nang',
        paymentMethod: 'COD',
      });
      trackedOrderIds.push(codOrder.id);
      assert.strictEqual(codOrder.paymentMethod, 'COD');
      assert.strictEqual(codOrder.paymentCode, null);

      const dbOrder = (await query('SELECT payment_method, payment_status, order_status, payment_code, total_amount FROM orders WHERE id = @id', { id: codOrder.id })).recordset[0];
      assert.strictEqual(dbOrder.payment_method, 'COD');
      assert.strictEqual(dbOrder.payment_status, 'UNPAID');
      assert.strictEqual(dbOrder.order_status, 'PENDING');
      assert.strictEqual(dbOrder.payment_code, null);
      assert.strictEqual(Number(dbOrder.total_amount), 600000);
      assert.strictEqual(await getStock(), beforeStock - 1);
    });

    // 2. Create BANK_TRANSFER order
    let mainBankOrder;
    await asyncTest('TC02: Create BANK_TRANSFER order generates unique payment_code (VS + 10 digits) and decrements stock', async () => {
      const beforeStock = await getStock();
      mainBankOrder = await createBankOrder(custA.id, 1);
      assert.strictEqual(mainBankOrder.paymentMethod, 'BANK_TRANSFER');
      assert.match(mainBankOrder.paymentCode, /^VS\d{10}$/);

      const dbOrder = (await query('SELECT payment_method, payment_status, order_status, payment_code, total_amount FROM orders WHERE id = @id', { id: mainBankOrder.id })).recordset[0];
      assert.strictEqual(dbOrder.payment_method, 'BANK_TRANSFER');
      assert.strictEqual(dbOrder.payment_status, 'UNPAID');
      assert.strictEqual(dbOrder.order_status, 'PENDING');
      assert.strictEqual(dbOrder.payment_code, mainBankOrder.paymentCode);
      assert.strictEqual(Number(dbOrder.total_amount), 600000);
      assert.strictEqual(await getStock(), beforeStock - 1);
    });

    // 3 & 4. QR URL contains exact DB amount & payment_code, and page never leaks secrets
    const sessionA = await loginHttpSession(baseUrl, custA.email, custA.password);
    const sessionB = await loginHttpSession(baseUrl, custB.email, custB.password);

    await asyncTest('TC03-04: Payment page in TEST mode locks VietQR, hides LIVE bank/secrets, and displays TEST MODE banner + payment_code', async () => {
      const res = await fetch(`${baseUrl}/checkout/payment/${mainBankOrder.id}`, {
        headers: { Cookie: sessionA.cookie },
        redirect: 'manual',
      });
      assert.strictEqual(res.status, 200);
      const html = await res.text();
      assert.ok(html.includes('TEST MODE – KHÔNG CHUYỂN TIỀN THẬT'), 'TEST page must display TEST MODE banner');
      assert.ok(!html.includes('https://vietqr.app/img'), 'TEST page must NOT generate or render VietQR URL');
      assert.ok(!html.includes(DECOY_LIVE_ACCOUNT), 'TEST page must NEVER expose LIVE bank account');
      assert.ok(html.includes(mainBankOrder.paymentCode), 'TEST page must display order payment_code for simulation');
      assert.ok(!html.includes(TEST_SEPAY_SECRET), 'Page must NEVER leak SEPAY_TEST_WEBHOOK_SECRET');
      assert.ok(!html.includes(DECOY_LIVE_SECRET), 'Page must NEVER leak LIVE SEPAY_WEBHOOK_SECRET');
    });

    // 5-8. HMAC signature checks over HTTP POST /webhook/sepay
    await asyncTest('TC06-08: Webhook rejects invalid HMAC (401), expired timestamp (401), and missing signature (401)', async () => {
      const basePayload = {
        id: allocTxnId(),
        gateway: 'MBBank',
        transactionDate: '2026-12-13 10:00:00',
        accountNumber: TEST_SEPAY_ACCOUNT,
        code: mainBankOrder.paymentCode,
        content: mainBankOrder.paymentCode,
        transferType: 'in',
        transferAmount: 600000,
        referenceCode: 'FT_BAD',
      };

      // Invalid HMAC
      const badSigRes = await sendWebhook(basePayload, { secret: 'wrong_secret_value' });
      assert.strictEqual(badSigRes.status, 401);

      // Expired timestamp (>300s old)
      const expiredRes = await sendWebhook(basePayload, { timestampSec: Math.floor(Date.now() / 1000) - 400 });
      assert.strictEqual(expiredRes.status, 401);

      // Missing signature
      const missingRes = await sendWebhook(basePayload, {
        customHeaders: { 'Content-Type': 'application/json', 'X-SePay-Timestamp': String(Math.floor(Date.now() / 1000)) },
      });
      assert.strictEqual(missingRes.status, 401);

      // Order remains UNPAID
      const st = await sepayService.getPaymentStatus(mainBankOrder.id, custA.id);
      assert.strictEqual(st.paymentStatus, 'UNPAID');
    });

    // 10. Transfer out -> ignored
    await asyncTest('TC10: Webhook with transferType=out is ignored (200) and order stays UNPAID', async () => {
      const txnId = allocTxnId();
      const res = await sendWebhook({
        id: txnId,
        gateway: 'MBBank',
        transactionDate: '2026-12-13 10:05:00',
        accountNumber: TEST_SEPAY_ACCOUNT,
        code: mainBankOrder.paymentCode,
        content: mainBankOrder.paymentCode,
        transferType: 'out',
        transferAmount: 600000,
        referenceCode: 'FT_OUT',
      });
      assert.strictEqual(res.status, 200);
      assert.deepStrictEqual(res.json, { success: true });

      const txn = (await query('SELECT processing_status, rejection_reason FROM sepay_transactions WHERE sepay_transaction_id = @id', { id: txnId })).recordset[0];
      assert.strictEqual(txn.processing_status, 'IGNORED');
      assert.strictEqual(txn.rejection_reason, 'TRANSFER_OUT');

      const st = await sepayService.getPaymentStatus(mainBankOrder.id, custA.id);
      assert.strictEqual(st.paymentStatus, 'UNPAID');
    });

    // 11. Wrong receiving account -> rejected & logged
    await asyncTest('TC11: Webhook with wrong accountNumber is rejected/logged (200) and order stays UNPAID', async () => {
      const txnId = allocTxnId();
      const res = await sendWebhook({
        id: txnId,
        gateway: 'MBBank',
        transactionDate: '2026-12-13 10:06:00',
        accountNumber: '000000000000',
        code: mainBankOrder.paymentCode,
        content: mainBankOrder.paymentCode,
        transferType: 'in',
        transferAmount: 600000,
        referenceCode: 'FT_WRONG_ACC',
      });
      assert.strictEqual(res.status, 200);
      assert.deepStrictEqual(res.json, { success: true });

      const txn = (await query('SELECT processing_status, rejection_reason FROM sepay_transactions WHERE sepay_transaction_id = @id', { id: txnId })).recordset[0];
      assert.strictEqual(txn.processing_status, 'REJECTED');
      assert.strictEqual(txn.rejection_reason, 'ACCOUNT_MISMATCH');
      assert.strictEqual((await sepayService.getPaymentStatus(mainBankOrder.id, custA.id)).paymentStatus, 'UNPAID');
    });

    // 12 & 16. Wrong payment code / Order not found -> logged with order_id NULL
    await asyncTest('TC12 & TC16: Webhook with wrong/unknown payment_code is logged for reconciliation with order_id NULL', async () => {
      const txnId = allocTxnId();
      const res = await sendWebhook({
        id: txnId,
        gateway: 'MBBank',
        transactionDate: '2026-12-13 10:07:00',
        accountNumber: TEST_SEPAY_ACCOUNT,
        code: 'VS0000000000',
        content: 'Chuyen nham ma VS0000000000',
        transferType: 'in',
        transferAmount: 600000,
        referenceCode: 'FT_NOT_FOUND',
      });
      assert.strictEqual(res.status, 200);
      assert.deepStrictEqual(res.json, { success: true });

      const txn = (await query('SELECT order_id, processing_status, rejection_reason FROM sepay_transactions WHERE sepay_transaction_id = @id', { id: txnId })).recordset[0];
      assert.strictEqual(txn.order_id, null);
      assert.strictEqual(txn.processing_status, 'REJECTED');
      assert.strictEqual(txn.rejection_reason, 'ORDER_NOT_FOUND');
    });

    // 13. Wrong amount (underpaid & overpaid) -> rejected & logged
    await asyncTest('TC13: Webhook with underpaid or overpaid transferAmount is rejected and order stays UNPAID', async () => {
      const underTxnId = allocTxnId();
      const underRes = await sendWebhook({
        id: underTxnId,
        gateway: 'MBBank',
        transactionDate: '2026-12-13 10:08:00',
        accountNumber: TEST_SEPAY_ACCOUNT,
        code: mainBankOrder.paymentCode,
        content: mainBankOrder.paymentCode,
        transferType: 'in',
        transferAmount: 599000,
        referenceCode: 'FT_UNDER',
      });
      assert.strictEqual(underRes.status, 200);
      const underTxn = (await query('SELECT order_id, processing_status, rejection_reason FROM sepay_transactions WHERE sepay_transaction_id = @id', { id: underTxnId })).recordset[0];
      assert.strictEqual(underTxn.order_id, mainBankOrder.id);
      assert.strictEqual(underTxn.processing_status, 'REJECTED');
      assert.strictEqual(underTxn.rejection_reason, 'AMOUNT_MISMATCH');

      const overTxnId = allocTxnId();
      const overRes = await sendWebhook({
        id: overTxnId,
        gateway: 'MBBank',
        transactionDate: '2026-12-13 10:08:30',
        accountNumber: TEST_SEPAY_ACCOUNT,
        code: mainBankOrder.paymentCode,
        content: mainBankOrder.paymentCode,
        transferType: 'in',
        transferAmount: 601000,
        referenceCode: 'FT_OVER',
      });
      assert.strictEqual(overRes.status, 200);
      assert.strictEqual((await sepayService.getPaymentStatus(mainBankOrder.id, custA.id)).paymentStatus, 'UNPAID');
    });

    // 5 & 9. Valid HMAC + valid incoming transfer -> PAID
    const validTxnId = allocTxnId();
    await asyncTest('TC05 & TC09: Valid HMAC incoming webhook marks BANK_TRANSFER order PAID and logs PROCESSED', async () => {
      const res = await sendWebhook({
        id: validTxnId,
        gateway: 'MBBank',
        transactionDate: '2026-12-13 10:10:00',
        accountNumber: TEST_SEPAY_ACCOUNT,
        code: mainBankOrder.paymentCode,
        content: `Thanh toan don ${mainBankOrder.paymentCode}`,
        transferType: 'in',
        transferAmount: 600000,
        referenceCode: 'FT_VALID_01',
      });
      assert.strictEqual(res.status, 200);
      assert.deepStrictEqual(res.json, { success: true });

      const st = await sepayService.getPaymentStatus(mainBankOrder.id, custA.id);
      assert.strictEqual(st.paymentStatus, 'PAID');
      assert.strictEqual(st.paid, true);

      const txn = (await query('SELECT order_id, processing_status, rejection_reason FROM sepay_transactions WHERE sepay_transaction_id = @id', { id: validTxnId })).recordset[0];
      assert.strictEqual(txn.order_id, mainBankOrder.id);
      assert.strictEqual(txn.processing_status, 'PROCESSED');
      assert.strictEqual(txn.rejection_reason, null);
    });

    // 14. Duplicate transaction ID replay -> 200 idempotent
    await asyncTest('TC14: Duplicate sepay_transaction_id replay returns 200 without double-processing', async () => {
      const histBefore = (await query('SELECT COUNT(*) AS cnt FROM order_status_histories WHERE order_id = @id', { id: mainBankOrder.id })).recordset[0].cnt;
      const res = await sendWebhook({
        id: validTxnId,
        gateway: 'MBBank',
        transactionDate: '2026-12-13 10:10:00',
        accountNumber: TEST_SEPAY_ACCOUNT,
        code: mainBankOrder.paymentCode,
        content: mainBankOrder.paymentCode,
        transferType: 'in',
        transferAmount: 600000,
        referenceCode: 'FT_VALID_01',
      });
      assert.strictEqual(res.status, 200);
      assert.deepStrictEqual(res.json, { success: true });

      const txnCount = (await query('SELECT COUNT(*) AS cnt FROM sepay_transactions WHERE sepay_transaction_id = @id', { id: validTxnId })).recordset[0].cnt;
      const histAfter = (await query('SELECT COUNT(*) AS cnt FROM order_status_histories WHERE order_id = @id', { id: mainBankOrder.id })).recordset[0].cnt;
      assert.strictEqual(txnCount, 1);
      assert.strictEqual(histAfter, histBefore);
    });

    // 18. New transaction ID targeting already PAID order -> rejected/logged, stays PAID
    await asyncTest('TC18: Second distinct transaction targeting already PAID order is rejected/logged', async () => {
      const secondTxnId = allocTxnId();
      const res = await sendWebhook({
        id: secondTxnId,
        gateway: 'MBBank',
        transactionDate: '2026-12-13 10:11:00',
        accountNumber: TEST_SEPAY_ACCOUNT,
        code: mainBankOrder.paymentCode,
        content: mainBankOrder.paymentCode,
        transferType: 'in',
        transferAmount: 600000,
        referenceCode: 'FT_DUP_PAY',
      });
      assert.strictEqual(res.status, 200);
      assert.deepStrictEqual(res.json, { success: true });

      const txn = (await query('SELECT processing_status, rejection_reason FROM sepay_transactions WHERE sepay_transaction_id = @id', { id: secondTxnId })).recordset[0];
      assert.strictEqual(txn.processing_status, 'REJECTED');
      assert.strictEqual(txn.rejection_reason, 'ORDER_ALREADY_PAID');
    });

    // 15. Two concurrent webhooks for the same order -> confirmed exactly once
    await asyncTest('TC15: Two concurrent webhooks (Promise.all) confirm order exactly once without race error', async () => {
      const raceOrder = await createBankOrder(custA.id, 1);
      const raceTxn1 = allocTxnId();
      const raceTxn2 = allocTxnId();

      const [r1, r2] = await Promise.all([
        sendWebhook({
          id: raceTxn1,
          gateway: 'MBBank',
          transactionDate: '2026-12-13 10:15:00',
          accountNumber: TEST_SEPAY_ACCOUNT,
          code: raceOrder.paymentCode,
          content: raceOrder.paymentCode,
          transferType: 'in',
          transferAmount: 600000,
          referenceCode: 'FT_RACE_1',
        }),
        sendWebhook({
          id: raceTxn2,
          gateway: 'MBBank',
          transactionDate: '2026-12-13 10:15:00',
          accountNumber: TEST_SEPAY_ACCOUNT,
          code: raceOrder.paymentCode,
          content: raceOrder.paymentCode,
          transferType: 'in',
          transferAmount: 600000,
          referenceCode: 'FT_RACE_2',
        }),
      ]);

      assert.strictEqual(r1.status, 200);
      assert.strictEqual(r2.status, 200);

      const txns = (await query(
        'SELECT processing_status, rejection_reason FROM sepay_transactions WHERE sepay_transaction_id IN (@id1, @id2)',
        { id1: raceTxn1, id2: raceTxn2 }
      )).recordset;
      assert.strictEqual(txns.length, 2);
      const processed = txns.filter((t) => t.processing_status === 'PROCESSED');
      const rejected = txns.filter((t) => t.processing_status === 'REJECTED' && t.rejection_reason === 'ORDER_ALREADY_PAID');
      assert.strictEqual(processed.length, 1, 'Exactly one concurrent webhook must succeed as PROCESSED');
      assert.strictEqual(rejected.length, 1, 'Second concurrent webhook must be logged as ORDER_ALREADY_PAID');
    });

    // 17. Webhook targeting CANCELLED order -> rejected, stays UNPAID
    await asyncTest('TC17: Webhook targeting CANCELLED order is rejected and order remains UNPAID', async () => {
      const cancelOrder = await createBankOrder(custA.id, 1);
      const stockAfterCreate = await getStock();
      await orderService.cancelOrder(cancelOrder.id, custA.id);
      assert.strictEqual(await getStock(), stockAfterCreate + 1, 'Cancelling unpaid BANK_TRANSFER order restores stock once');

      // Double cancel must fail and not double-restock
      await assert.rejects(() => orderService.cancelOrder(cancelOrder.id, custA.id));
      assert.strictEqual(await getStock(), stockAfterCreate + 1);

      const cancelTxnId = allocTxnId();
      const res = await sendWebhook({
        id: cancelTxnId,
        gateway: 'MBBank',
        transactionDate: '2026-12-13 10:20:00',
        accountNumber: TEST_SEPAY_ACCOUNT,
        code: cancelOrder.paymentCode,
        content: cancelOrder.paymentCode,
        transferType: 'in',
        transferAmount: 600000,
        referenceCode: 'FT_CANCELLED',
      });
      assert.strictEqual(res.status, 200);

      const txn = (await query('SELECT processing_status, rejection_reason FROM sepay_transactions WHERE sepay_transaction_id = @id', { id: cancelTxnId })).recordset[0];
      assert.strictEqual(txn.processing_status, 'REJECTED');
      assert.strictEqual(txn.rejection_reason, 'ORDER_CANCELLED');

      const st = await sepayService.getPaymentStatus(cancelOrder.id, custA.id);
      assert.strictEqual(st.paymentStatus, 'UNPAID');
      assert.strictEqual(st.cancelled, true);
    });

    // 19. Payment status API authorization & isolation
    await asyncTest('TC19: Payment status API allows owner, blocks other customers (404) and unauthenticated guests', async () => {
      // Owner A -> 200 PAID
      const ownerRes = await fetch(`${baseUrl}/checkout/payment/${mainBankOrder.id}/status`, {
        headers: { Cookie: sessionA.cookie, Accept: 'application/json' },
      });
      assert.strictEqual(ownerRes.status, 200);
      const ownerJson = await ownerRes.json();
      assert.strictEqual(ownerJson.success, true);
      assert.strictEqual(ownerJson.data.paymentStatus, 'PAID');
      assert.strictEqual(ownerJson.data.paid, true);

      // Customer B -> 404 (cannot view Customer A's order)
      const otherRes = await fetch(`${baseUrl}/checkout/payment/${mainBankOrder.id}/status`, {
        headers: { Cookie: sessionB.cookie, Accept: 'application/json' },
      });
      assert.strictEqual(otherRes.status, 404);

      const otherPageRes = await fetch(`${baseUrl}/checkout/payment/${mainBankOrder.id}`, {
        headers: { Cookie: sessionB.cookie },
        redirect: 'manual',
      });
      assert.strictEqual(otherPageRes.status, 404);

      // Unauthenticated guest -> blocked (redirect to login or 401)
      const guestRes = await fetch(`${baseUrl}/checkout/payment/${mainBankOrder.id}/status`, {
        headers: { Accept: 'application/json' },
        redirect: 'manual',
      });
      assert.ok([302, 401].includes(guestRes.status), `Guest must be blocked, got ${guestRes.status}`);
    });

    // 20. Business & security guards
    await asyncTest('TC20: Business guards block cancelling PAID BANK_TRANSFER and completing UNPAID BANK_TRANSFER', async () => {
      // Customer cannot cancel PAID BANK_TRANSFER
      await assert.rejects(
        () => orderService.cancelOrder(mainBankOrder.id, custA.id),
        /đã được thanh toán/i
      );
      // Admin cannot cancel PAID BANK_TRANSFER
      await assert.rejects(
        () => orderService.updateOrderStatusByAdmin({ orderId: mainBankOrder.id, newStatus: 'CANCELLED', adminUserId: adminUser.id, note: 'test' }),
        /đã được thanh toán/i
      );

      // Admin cannot mark UNPAID BANK_TRANSFER as COMPLETED
      const unpaidOrder = await createBankOrder(custA.id, 1);
      await orderService.updateOrderStatusByAdmin({ orderId: unpaidOrder.id, newStatus: 'CONFIRMED', adminUserId: adminUser.id, note: 'ok' });
      await orderService.updateOrderStatusByAdmin({ orderId: unpaidOrder.id, newStatus: 'PROCESSING', adminUserId: adminUser.id, note: 'ok' });
      await orderService.updateOrderStatusByAdmin({ orderId: unpaidOrder.id, newStatus: 'SHIPPING', adminUserId: adminUser.id, note: 'ok' });
      await assert.rejects(
        () => orderService.updateOrderStatusByAdmin({ orderId: unpaidOrder.id, newStatus: 'COMPLETED', adminUserId: adminUser.id, note: 'try complete' }),
        /chưa được thanh toán/i
      );
    });

    // 21-22. Regression: COD + Voucher + Inventory restore
    await asyncTest('TC21-22: Regression COD + voucher usage + inventory decrement/restore remains intact', async () => {
      const vCode = `SPV${runId.slice(-6).toUpperCase()}`;
      const vId = (await query(
        `INSERT INTO vouchers (code, name, discount_type, discount_value, min_order_value, start_date, end_date, usage_limit, used_count, is_active)
         OUTPUT INSERTED.id
         VALUES (@code, N'SePay Reg Voucher', 'fixed_amount', 50000, 100000, DATEADD(day, -1, SYSUTCDATETIME()), DATEADD(day, 7, SYSUTCDATETIME()), 5, 0, 1)`,
        { code: vCode }
      )).recordset[0].id;
      trackedVoucherIds.push(vId);

      const stockBefore = await getStock();
      await seedCartItem(custA.id, 2);
      const codVoucherOrder = await orderService.createOrder({
        userId: custA.id,
        recipientName: 'Nguyen Voucher',
        recipientPhone: '0912345678',
        deliveryAddress: '99 Nguyen Van Linh, Da Nang',
        voucherCode: vCode,
        paymentMethod: 'COD',
      });
      trackedOrderIds.push(codVoucherOrder.id);

      assert.strictEqual(await getStock(), stockBefore - 2);
      const vAfterUse = (await query('SELECT used_count FROM vouchers WHERE id = @id', { id: vId })).recordset[0];
      assert.strictEqual(vAfterUse.used_count, 1);
      const oRow = (await query('SELECT subtotal, discount_amount, total_amount FROM orders WHERE id = @id', { id: codVoucherOrder.id })).recordset[0];
      assert.strictEqual(Number(oRow.subtotal), 1200000);
      assert.strictEqual(Number(oRow.discount_amount), 50000);
      assert.strictEqual(Number(oRow.total_amount), 1150000);

      // Cancel COD order -> restores both stock and voucher used_count
      await orderService.cancelOrder(codVoucherOrder.id, custA.id);
      assert.strictEqual(await getStock(), stockBefore);
      const vAfterCancel = (await query('SELECT used_count FROM vouchers WHERE id = @id', { id: vId })).recordset[0];
      assert.strictEqual(vAfterCancel.used_count, 0);
    });

    // 23. Flat JSON webhook with code=null -> fallback extracts VS+10 digits from content and marks PAID
    await asyncTest('TC23: Flat JSON webhook with code=null extracts VS+10 digits from content and marks order PAID', async () => {
      const flatOrder = await createBankOrder(custA.id, 1);
      const txnId = allocTxnId();
      const res = await sendWebhook({
        gateway: 'MBBank',
        transactionDate: '2026-12-13 10:25:00',
        accountNumber: TEST_SEPAY_ACCOUNT,
        subAccount: null,
        code: null,
        content: `MBVCB.99999999999.123456.${flatOrder.paymentCode}.SYNTHETIC`,
        transferType: 'in',
        description: 'Synthetic flat SePay payload',
        transferAmount: flatOrder.totalAmount,
        referenceCode: `FT_FLAT_${txnId}`,
        accumulated: 0,
        id: txnId,
      });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.json.success, true);

      const oRow = (await query('SELECT payment_status FROM orders WHERE id = @id', { id: flatOrder.id })).recordset[0];
      assert.strictEqual(oRow.payment_status, 'PAID');
      const tRow = (await query('SELECT processing_status, order_id, payment_code FROM sepay_transactions WHERE sepay_transaction_id = @tid', { tid: txnId })).recordset[0];
      assert.strictEqual(tRow.processing_status, 'PROCESSED');
      assert.strictEqual(tRow.order_id, flatOrder.id);
      assert.strictEqual(tRow.payment_code, flatOrder.paymentCode);
    });

    // 24. Safe reconciliation of REJECTED (NO_PAYMENT_CODE) transaction on authenticated replay without dropping UNIQUE constraint
    await asyncTest('TC24: Replay of REJECTED (NO_PAYMENT_CODE) transaction reconciles atomically with audit trail and stays idempotent', async () => {
      const recOrder = await createBankOrder(custA.id, 1);
      const txnId = allocTxnId();

      // Step 1: First delivery lacks payment code -> persisted as REJECTED (NO_PAYMENT_CODE)
      const r1 = await sendWebhook({
        gateway: 'MBBank',
        transactionDate: '2026-12-13 10:30:00',
        accountNumber: TEST_SEPAY_ACCOUNT,
        code: null,
        content: 'Chuyen khoan khong co ma thanh toan',
        transferType: 'in',
        transferAmount: recOrder.totalAmount,
        referenceCode: `FT_REC_${txnId}`,
        id: txnId,
      });
      assert.strictEqual(r1.status, 200);
      const t1 = (await query('SELECT processing_status, rejection_reason, order_id FROM sepay_transactions WHERE sepay_transaction_id = @tid', { tid: txnId })).recordset[0];
      assert.strictEqual(t1.processing_status, 'REJECTED');
      assert.strictEqual(t1.rejection_reason, 'NO_PAYMENT_CODE');
      assert.strictEqual(t1.order_id, null);

      // Step 2: Authenticated replay with valid payment code -> safely reconciled to PROCESSED + PAID
      const secondPayload = {
        gateway: 'MBBank',
        transactionDate: '2026-12-13 10:30:00',
        accountNumber: TEST_SEPAY_ACCOUNT,
        code: null,
        content: `MBVCB.88888888888.654321.${recOrder.paymentCode}.REPLAY`,
        transferType: 'in',
        transferAmount: recOrder.totalAmount,
        referenceCode: `FT_REC_${txnId}`,
        id: txnId,
      };
      const r2 = await sendWebhook(secondPayload);
      assert.strictEqual(r2.status, 200);
      const o2 = (await query('SELECT payment_status FROM orders WHERE id = @id', { id: recOrder.id })).recordset[0];
      assert.strictEqual(o2.payment_status, 'PAID');
      const t2 = (await query('SELECT processing_status, rejection_reason, order_id, payment_code FROM sepay_transactions WHERE sepay_transaction_id = @tid', { tid: txnId })).recordset[0];
      assert.strictEqual(t2.processing_status, 'PROCESSED');
      assert.strictEqual(t2.rejection_reason, 'RECONCILED_FROM_NO_PAYMENT_CODE');
      assert.strictEqual(t2.order_id, recOrder.id);
      assert.strictEqual(t2.payment_code, recOrder.paymentCode);

      // Step 3: 3rd replay of same transaction -> idempotent DUPLICATE (still 1 row, 1 reconciliation history note)
      const r3 = await sendWebhook(secondPayload);
      assert.strictEqual(r3.status, 200);
      const cnt = (await query('SELECT COUNT(*) AS c FROM sepay_transactions WHERE sepay_transaction_id = @tid', { tid: txnId })).recordset[0].c;
      assert.strictEqual(cnt, 1);
      const histCnt = (await query("SELECT COUNT(*) AS c FROM order_status_histories WHERE order_id = @id AND note LIKE '%REPLAY RECONCILIATION%'", { id: recOrder.id })).recordset[0].c;
      assert.strictEqual(histCnt, 1);
    });

    // 25. Strict TEST/LIVE secret isolation: LIVE-signed webhook rejected (401); missing TEST secret fails closed (503)
    await asyncTest('TC25: TEST webhook rejects LIVE-signed HMAC (401) and fails closed (503) when SEPAY_TEST_WEBHOOK_SECRET is missing', async () => {
      const isoOrder = await createBankOrder(custA.id, 1);
      const txnId = allocTxnId();
      const payload = {
        id: txnId,
        gateway: 'MBBank',
        transactionDate: '2026-12-13 10:35:00',
        accountNumber: TEST_SEPAY_ACCOUNT,
        code: isoOrder.paymentCode,
        content: isoOrder.paymentCode,
        transferType: 'in',
        transferAmount: isoOrder.totalAmount,
        referenceCode: `FT_ISO_${txnId}`,
      };
      // Signed with LIVE secret -> MUST be rejected (401)
      const resLiveSig = await sendWebhook(payload, { secret: DECOY_LIVE_SECRET });
      assert.strictEqual(resLiveSig.status, 401);

      // Temporarily unset SEPAY_TEST_WEBHOOK_SECRET while LIVE secret remains set -> MUST fail closed (503)
      const prevTestSecret = process.env.SEPAY_TEST_WEBHOOK_SECRET;
      const prevTestAuth = process.env.SEPAY_TEST_WEBHOOK_AUTH;
      delete process.env.SEPAY_TEST_WEBHOOK_SECRET;
      delete process.env.SEPAY_TEST_WEBHOOK_AUTH;
      try {
        const resUnconfigured = await sendWebhook(payload, { secret: DECOY_LIVE_SECRET });
        assert.strictEqual(resUnconfigured.status, 503);
      } finally {
        process.env.SEPAY_TEST_WEBHOOK_SECRET = prevTestSecret;
        process.env.SEPAY_TEST_WEBHOOK_AUTH = prevTestAuth;
      }

      const oRow = (await query('SELECT payment_status FROM orders WHERE id = @id', { id: isoOrder.id })).recordset[0];
      assert.strictEqual(oRow.payment_status, 'UNPAID');
    });

    assertSummary();
  } finally {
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
  console.error('[FATAL]', err);
  process.exit(1);
});
