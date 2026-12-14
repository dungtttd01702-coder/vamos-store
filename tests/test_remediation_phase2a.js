/**
 * VAMOS STORE - Remediation Phase 2A Integration & Concurrency Test Suite (Real SQL Server)
 * Covers:
 *  - HIGH-03: Loyalty idempotency key scoping (same user retry, concurrent retry, cross-user isolation, system namespace protection)
 *  - HIGH-04: Block UNPAID BANK_TRANSFER transitions (CONFIRMED/PROCESSING/SHIPPING), COD intact, duplicate webhook, Admin vs Webhook concurrency
 *  - HIGH-05: Global lock ordering deadlock prevention (voucher race, opposite multi-variant checkout, checkout vs cancellation, double-cancel race)
 */

process.env.NODE_ENV = 'test';

const assert = require('node:assert');
const { getPool, closePool, sql } = require('../src/config/database');
const loyaltyService = require('../src/services/loyalty.service');
const orderService = require('../src/services/order.service');
const sepayService = require('../src/services/sepay.service');
const { createSuiteRunner } = require('./helpers/loyalty-test-helpers');

async function ensureCustomer(pool, suffix) {
  const email = `p2a_${suffix}_${Date.now()}_${Math.floor(Math.random() * 10000)}@test.vamos.vn`;
  const res = await pool.request()
    .input('name', sql.NVarChar(100), `P2A User ${suffix}`)
    .input('email', sql.NVarChar(150), email)
    .input('hash', sql.NVarChar(255), '$2a$10$abcdefghijklmnopqrstuv123456789012345678901234567890')
    .query(`
      INSERT INTO users (full_name, email, password_hash, phone, role, status)
      OUTPUT INSERTED.id
      VALUES (@name, @email, @hash, '0909123456', 'CUSTOMER', 'active')
    `);
  return res.recordset[0].id;
}

async function seedPoints(pool, userId, points) {
  const wallet = await loyaltyService.getOrCreateWallet(userId);
  const now = new Date();
  const exp = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
  const txRes = await pool.request()
    .input('uid', sql.Int, userId)
    .input('pts', sql.Int, points)
    .input('now', sql.DateTime2, now)
    .query(`
      UPDATE user_points_wallets
      SET available_points = available_points + @pts,
          lifetime_earned_points = lifetime_earned_points + @pts,
          updated_at = @now
      WHERE user_id = @uid;

      INSERT INTO point_transactions
      (user_id, transaction_type, amount, balance_after, reference_type, reference_id, description, created_at)
      OUTPUT INSERTED.id
      VALUES (@uid, 'ADMIN_ADJUSTMENT', @pts, (SELECT available_points FROM user_points_wallets WHERE user_id = @uid), 'P2A_SEED', CONCAT('SEED_', @uid), 'Phase 2A seed points', @now);
    `);
  const txId = txRes.recordset[0].id;
  await pool.request()
    .input('uid', sql.Int, userId)
    .input('txId', sql.Int, txId)
    .input('pts', sql.Int, points)
    .input('exp', sql.DateTime2, exp)
    .query(`
      INSERT INTO loyalty_point_batches
      (user_id, transaction_id, initial_points, remaining_points, expires_at, status)
      VALUES (@uid, @txId, @pts, @pts, @exp, 'ACTIVE');
    `);
  return wallet.id;
}

async function createRewardRule(pool, pointsRequired = 100, stockQuantity = 10) {
  const res = await pool.request()
    .input('title', sql.NVarChar(200), `P2A Test Voucher Rule ${Date.now()}`)
    .input('pts', sql.Int, pointsRequired)
    .input('stock', sql.Int, stockQuantity)
    .query(`
      INSERT INTO point_reward_rules
      (title, description, reward_type, points_required, discount_type, discount_value, min_order_amount, voucher_valid_days, stock_quantity, is_active)
      OUTPUT INSERTED.id
      VALUES (@title, 'Phase 2A test rule', 'VOUCHER', @pts, 'fixed_amount', 20000, 0, 30, @stock, 1)
    `);
  return res.recordset[0].id;
}

async function getTwoActiveVariants(pool) {
  const res = await pool.request().query(`
    SELECT TOP 2 pv.id, pv.stock_quantity, COALESCE(p.sale_price, p.base_price) AS unit_price
    FROM product_variants pv
    JOIN products p ON p.id = pv.product_id
    WHERE pv.status = 'active' AND p.status = 'active'
    ORDER BY pv.id ASC
  `);
  assert.strictEqual(res.recordset.length, 2, 'Test DB must have at least 2 active variants');
  return res.recordset;
}

async function setCartItems(pool, userId, items) {
  let cartRes = await pool.request().input('uid', sql.Int, userId).query('SELECT id FROM carts WHERE user_id = @uid');
  let cartId = cartRes.recordset[0]?.id;
  if (!cartId) {
    cartRes = await pool.request().input('uid', sql.Int, userId).query('INSERT INTO carts (user_id) OUTPUT INSERTED.id VALUES (@uid)');
    cartId = cartRes.recordset[0].id;
  }
  await pool.request().input('cid', sql.Int, cartId).query('DELETE FROM cart_items WHERE cart_id = @cid');
  for (const it of items) {
    await pool.request()
      .input('cid', sql.Int, cartId)
      .input('vid', sql.Int, it.variantId)
      .input('qty', sql.Int, it.quantity)
      .query('INSERT INTO cart_items (cart_id, variant_id, quantity) VALUES (@cid, @vid, @qty)');
  }
  return cartId;
}

async function createVoucher(pool, { usageLimit = 1, discountValue = 10000 } = {}) {
  const code = `P2AV${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 1000)}`;
  const start = new Date(Date.now() - 3600000);
  const end = new Date(Date.now() + 86400000);
  const res = await pool.request()
    .input('code', sql.NVarChar(50), code)
    .input('val', sql.Decimal(12, 2), discountValue)
    .input('lim', sql.Int, usageLimit)
    .input('s', sql.DateTime2, start)
    .input('e', sql.DateTime2, end)
    .query(`
      INSERT INTO vouchers (code, name, discount_type, discount_value, min_order_value, usage_limit, used_count, start_date, end_date, is_active)
      OUTPUT INSERTED.id, INSERTED.code
      VALUES (@code, 'P2A Concurrency Voucher', 'fixed_amount', @val, 0, @lim, 0, @s, @e, 1)
    `);
  return res.recordset[0];
}

async function main() {
  const pool = await getPool();
  const { test, asyncTest, assertSummary } = createSuiteRunner('VAMOS STORE - REMEDIATION PHASE 2A SUITE');

  const adminRes = await pool.request().query("SELECT TOP 1 id FROM users WHERE role = 'ADMIN' ORDER BY id ASC");
  const adminId = adminRes.recordset[0]?.id || 1;

  // =========================================================================
  // PART A — HIGH-03: Loyalty Idempotency Key Scoping
  // =========================================================================
  test('P2A-01 (HIGH-03): buildScopedRedemptionIdempotencyKey scopes by user, blocks system namespaces, fits NVARCHAR(100)', () => {
    const k1 = loyaltyService.buildScopedRedemptionIdempotencyKey(42, 'EXP_BATCH_99');
    assert.strictEqual(k1, 'REDEEM_U42_EXP_BATCH_99');
    assert.ok(!k1.startsWith('EXP_BATCH_'));
    assert.ok(k1.length <= 100);

    const kOtherUser = loyaltyService.buildScopedRedemptionIdempotencyKey(43, 'EXP_BATCH_99');
    assert.notStrictEqual(k1, kOtherUser);

    const kLong = loyaltyService.buildScopedRedemptionIdempotencyKey(42, 'x'.repeat(200));
    assert.ok(kLong.startsWith('REDEEM_U42_H_') && kLong.length <= 100);
    assert.strictEqual(kLong, loyaltyService.buildScopedRedemptionIdempotencyKey(42, 'x'.repeat(200)));

    assert.strictEqual(loyaltyService.buildScopedRedemptionIdempotencyKey(42, '   '), null);
  });

  await asyncTest('P2A-02 (HIGH-03): Same user + same key (sequential & concurrent) redeems exactly once', async () => {
    const u = await ensureCustomer(pool, 'idem_same');
    await seedPoints(pool, u, 500);
    const ruleId = await createRewardRule(pool, 100, 10);
    const clientKey = `CLIENT_RETRY_${Date.now()}`;

    // Concurrent duplicate requests with identical user + key
    const [r1, r2] = await Promise.all([
      loyaltyService.redeemVoucher(u, ruleId, { idempotencyKey: clientKey }),
      loyaltyService.redeemVoucher(u, ruleId, { idempotencyKey: clientKey }),
    ]);
    assert.strictEqual(r1.voucherCode, r2.voucherCode, 'Concurrent retry must resolve to same voucher');

    // Sequential retry
    const r3 = await loyaltyService.redeemVoucher(u, ruleId, { idempotencyKey: clientKey });
    assert.strictEqual(r3.idempotent, true);
    assert.strictEqual(r3.voucherCode, r1.voucherCode);

    // Wallet debited exactly once (500 - 100 = 400) and rule stock decremented once (10 - 1 = 9)
    const w = await pool.request().input('uid', sql.Int, u).query('SELECT available_points FROM user_points_wallets WHERE user_id = @uid');
    assert.strictEqual(w.recordset[0].available_points, 400, 'Points must be deducted exactly once');
    const st = await pool.request().input('rid', sql.Int, ruleId).query('SELECT stock_quantity FROM point_reward_rules WHERE id = @rid');
    assert.strictEqual(st.recordset[0].stock_quantity, 9, 'Reward stock must be decremented exactly once');
  });

  await asyncTest('P2A-03 (HIGH-03): Two different users with identical client key succeed independently', async () => {
    const u1 = await ensureCustomer(pool, 'idem_u1');
    const u2 = await ensureCustomer(pool, 'idem_u2');
    await seedPoints(pool, u1, 300);
    await seedPoints(pool, u2, 300);
    const ruleId = await createRewardRule(pool, 100, 10);
    const sharedKey = `SHARED_KEY_${Date.now()}`;

    const [a, b] = await Promise.all([
      loyaltyService.redeemVoucher(u1, ruleId, { idempotencyKey: sharedKey }),
      loyaltyService.redeemVoucher(u2, ruleId, { idempotencyKey: sharedKey }),
    ]);
    assert.strictEqual(a.success, true);
    assert.strictEqual(b.success, true);
    assert.notStrictEqual(a.voucherCode, b.voucherCode, 'Distinct users must receive distinct vouchers');
  });

  await asyncTest('P2A-04 (HIGH-03): Client cannot poison EXP_BATCH / ORDER_PURCHASE / REVIEW system keys; order award retry stays idempotent', async () => {
    const attacker = await ensureCustomer(pool, 'idem_atk');
    const victim = await ensureCustomer(pool, 'idem_vic');
    await seedPoints(pool, attacker, 500);
    const ruleId = await createRewardRule(pool, 100, 10);
    const fakeOrderId = 800000 + Math.floor(Math.random() * 90000);
    const sysOrderKey = `ORDER_PURCHASE_${fakeOrderId}`;

    // Attacker tries to claim system key ORDER_PURCHASE_<fakeOrderId>
    const atkRes = await loyaltyService.redeemVoucher(attacker, ruleId, { idempotencyKey: sysOrderKey });
    assert.strictEqual(atkRes.success, true);

    // Raw system key must NOT exist in point_transactions
    const rawCheck = await pool.request().input('k', sql.NVarChar(100), sysOrderKey)
      .query('SELECT id FROM point_transactions WHERE idempotency_key = @k');
    assert.strictEqual(rawCheck.recordset.length, 0, 'Client redemption must NEVER occupy raw ORDER_PURCHASE_* key');

    // Legitimate system awardOrderPurchasePoints for victim MUST still award points, and retry must be idempotent
    const tx1 = new sql.Transaction(pool);
    await tx1.begin();
    const aw1 = await loyaltyService.awardOrderPurchasePoints(tx1, { orderId: fakeOrderId, userId: victim, eligibleAmount: 100000 });
    await tx1.commit();
    assert.strictEqual(aw1.pointsAwarded, 3000);
    assert.strictEqual(aw1.idempotent, false);

    const tx2 = new sql.Transaction(pool);
    await tx2.begin();
    const aw2 = await loyaltyService.awardOrderPurchasePoints(tx2, { orderId: fakeOrderId, userId: victim, eligibleAmount: 100000 });
    await tx2.commit();
    assert.strictEqual(aw2.pointsAwarded, 0);
    assert.strictEqual(aw2.idempotent, true);
  });

  await asyncTest('P2A-13 (HIGH-03 edge): Reusing same idempotency key for a different reward throws conflict without double-debiting', async () => {
    const uA = await ensureCustomer(pool, 'idem_conflict_a');
    const uB = await ensureCustomer(pool, 'idem_conflict_b');
    await seedPoints(pool, uA, 500);
    await seedPoints(pool, uB, 500);
    const ruleA = await createRewardRule(pool, 100, 10);
    const ruleB = await createRewardRule(pool, 150, 10);
    const key = `REUSE_KEY_${Date.now()}`;

    // 1. User A redeems Rule A with key -> succeeds
    const rA = await loyaltyService.redeemVoucher(uA, ruleA, { idempotencyKey: key });
    assert.strictEqual(rA.success, true);

    // 2. User A retries Rule A with same key -> idempotent
    const rARetry = await loyaltyService.redeemVoucher(uA, ruleA, { idempotencyKey: key });
    assert.strictEqual(rARetry.idempotent, true);
    assert.strictEqual(rARetry.voucherCode, rA.voucherCode);

    // 3. User A attempts Rule B with SAME key -> MUST throw IDEMPOTENCY_KEY_CONFLICT (409)
    await assert.rejects(
      () => loyaltyService.redeemVoucher(uA, ruleB, { idempotencyKey: key }),
      (err) => err.code === 'IDEMPOTENCY_KEY_CONFLICT' && err.status === 409
    );

    // Verify User A points stayed 400 (500 - 100) and Rule B stock stayed 10
    const wA = (await pool.request().input('uid', sql.Int, uA).query('SELECT available_points FROM user_points_wallets WHERE user_id = @uid')).recordset[0];
    assert.strictEqual(wA.available_points, 400);
    const sB = (await pool.request().input('rid', sql.Int, ruleB).query('SELECT stock_quantity FROM point_reward_rules WHERE id = @rid')).recordset[0];
    assert.strictEqual(sB.stock_quantity, 10);

    // 4. User B using the exact same raw key on Rule B succeeds independently
    const rB = await loyaltyService.redeemVoucher(uB, ruleB, { idempotencyKey: key });
    assert.strictEqual(rB.success, true);
    assert.notStrictEqual(rB.voucherCode, rA.voucherCode);

    // 5. Concurrent User A requests with same fresh key for different rules -> 1 succeeds, 1 rejects with conflict
    const raceKey = `REUSE_RACE_${Date.now()}`;
    const raceRes = await Promise.allSettled([
      loyaltyService.redeemVoucher(uA, ruleA, { idempotencyKey: raceKey }),
      loyaltyService.redeemVoucher(uA, ruleB, { idempotencyKey: raceKey }),
    ]);
    assert.strictEqual(raceRes.filter((r) => r.status === 'fulfilled').length, 1, 'Exactly 1 concurrent mismatched-reward request may succeed');
    const rejected = raceRes.find((r) => r.status === 'rejected');
    assert.ok(rejected && rejected.reason.code === 'IDEMPOTENCY_KEY_CONFLICT', 'Competing mismatched-reward request must fail with IDEMPOTENCY_KEY_CONFLICT');
  });

  // =========================================================================
  // PART B — HIGH-04: Block UNPAID BANK_TRANSFER Fulfillment + Concurrency
  // =========================================================================
  const variants = await getTwoActiveVariants(pool);
  const v1 = variants[0];
  const v2 = variants[1];
  await pool.request().input('v1', sql.Int, v1.id).input('v2', sql.Int, v2.id)
    .query('UPDATE product_variants SET stock_quantity = 50 WHERE id IN (@v1, @v2)');

  await asyncTest('P2A-05 (HIGH-04): COD order PENDING -> CONFIRMED remains allowed', async () => {
    const u = await ensureCustomer(pool, 'cod_ok');
    await setCartItems(pool, u, [{ variantId: v1.id, quantity: 1 }]);
    const ord = await orderService.createOrder({
      userId: u,
      recipientName: 'COD Buyer',
      recipientPhone: '0909111222',
      deliveryAddress: '123 Le Loi, Q1, HCM',
      paymentMethod: 'COD',
    });
    const res = await orderService.updateOrderStatusByAdmin({ orderId: ord.orderId, newStatus: 'CONFIRMED', adminUserId: adminId });
    assert.strictEqual(res.newStatus, 'CONFIRMED');
    assert.strictEqual(res.paymentStatus, 'UNPAID');
  });

  await asyncTest('P2A-06 (HIGH-04): BANK_TRANSFER UNPAID is strictly rejected for CONFIRMED, PROCESSING, and SHIPPING', async () => {
    const u = await ensureCustomer(pool, 'bt_unpaid');
    await setCartItems(pool, u, [{ variantId: v1.id, quantity: 1 }]);
    const ord = await orderService.createOrder({
      userId: u,
      recipientName: 'BT Buyer',
      recipientPhone: '0909111333',
      deliveryAddress: '123 Le Loi, Q1, HCM',
      paymentMethod: 'BANK_TRANSFER',
    });

    await assert.rejects(
      () => orderService.updateOrderStatusByAdmin({ orderId: ord.orderId, newStatus: 'CONFIRMED', adminUserId: adminId }),
      /chưa được thanh toán|UNPAID/i
    );

    // Even if an order were forced to CONFIRMED+UNPAID in DB, PROCESSING must be rejected
    await pool.request().input('oid', sql.Int, ord.orderId).query("UPDATE orders SET order_status = 'CONFIRMED' WHERE id = @oid");
    await assert.rejects(
      () => orderService.updateOrderStatusByAdmin({ orderId: ord.orderId, newStatus: 'PROCESSING', adminUserId: adminId }),
      /chưa được thanh toán|UNPAID/i
    );

    // Even if forced to PROCESSING+UNPAID, SHIPPING must be rejected
    await pool.request().input('oid', sql.Int, ord.orderId).query("UPDATE orders SET order_status = 'PROCESSING' WHERE id = @oid");
    await assert.rejects(
      () => orderService.updateOrderStatusByAdmin({ orderId: ord.orderId, newStatus: 'SHIPPING', adminUserId: adminId }),
      /chưa được thanh toán|UNPAID/i
    );
  });

  await asyncTest('P2A-07 (HIGH-04): BANK_TRANSFER PAID via webhook allows CONFIRMED; duplicate webhook does not double-update', async () => {
    const u = await ensureCustomer(pool, 'bt_paid');
    await setCartItems(pool, u, [{ variantId: v1.id, quantity: 1 }]);
    const ord = await orderService.createOrder({
      userId: u,
      recipientName: 'BT Paid Buyer',
      recipientPhone: '0909111444',
      deliveryAddress: '123 Le Loi, Q1, HCM',
      paymentMethod: 'BANK_TRANSFER',
    });

    const txId = Date.now() * 10 + 1;
    const payload = {
      id: txId,
      gateway: 'MBBank',
      transactionDate: new Date(Date.now() + 7 * 3600 * 1000).toISOString().replace('T', ' ').slice(0, 19),
      accountNumber: '0000000000',
      code: ord.paymentCode,
      content: ord.paymentCode,
      transferType: 'in',
      transferAmount: ord.totalAmount,
      referenceCode: `FT_P2A_${txId}`,
    };

    const w1 = await sepayService.processIncomingTransaction(payload, JSON.stringify(payload));
    assert.strictEqual(w1.outcome, 'PROCESSED');

    const w2 = await sepayService.processIncomingTransaction(payload, JSON.stringify(payload));
    assert.strictEqual(w2.outcome, 'DUPLICATE');

    const adm = await orderService.updateOrderStatusByAdmin({ orderId: ord.orderId, newStatus: 'CONFIRMED', adminUserId: adminId });
    assert.strictEqual(adm.newStatus, 'CONFIRMED');
    assert.strictEqual(adm.paymentStatus, 'PAID');
  });

  await asyncTest('P2A-08 (HIGH-04): Concurrent Admin CONFIRMED + SePay webhook never produces UNPAID+CONFIRMED state', async () => {
    const u = await ensureCustomer(pool, 'bt_race');
    await setCartItems(pool, u, [{ variantId: v1.id, quantity: 1 }]);
    const ord = await orderService.createOrder({
      userId: u,
      recipientName: 'BT Race Buyer',
      recipientPhone: '0909111555',
      deliveryAddress: '123 Le Loi, Q1, HCM',
      paymentMethod: 'BANK_TRANSFER',
    });

    const txId = Date.now() * 10 + 2;
    const payload = {
      id: txId,
      gateway: 'MBBank',
      transactionDate: new Date(Date.now() + 7 * 3600 * 1000).toISOString().replace('T', ' ').slice(0, 19),
      accountNumber: '0000000000',
      code: ord.paymentCode,
      content: ord.paymentCode,
      transferType: 'in',
      transferAmount: ord.totalAmount,
      referenceCode: `FT_P2A_${txId}`,
    };

    const [admRes, whRes] = await Promise.allSettled([
      orderService.updateOrderStatusByAdmin({ orderId: ord.orderId, newStatus: 'CONFIRMED', adminUserId: adminId }),
      sepayService.processIncomingTransaction(payload, JSON.stringify(payload)),
    ]);

    assert.strictEqual(whRes.status, 'fulfilled', `Webhook must succeed: ${whRes.reason}`);
    assert.strictEqual(whRes.value.outcome, 'PROCESSED');

    const row = (await pool.request().input('oid', sql.Int, ord.orderId).query('SELECT order_status, payment_status FROM orders WHERE id = @oid')).recordset[0];
    assert.strictEqual(row.payment_status, 'PAID');
    if (admRes.status === 'fulfilled') {
      assert.strictEqual(row.order_status, 'CONFIRMED');
    } else {
      assert.match(admRes.reason.message, /chưa được thanh toán|UNPAID/i);
      assert.strictEqual(row.order_status, 'PENDING');
    }
  });

  // =========================================================================
  // PART C — HIGH-05: SQL Deadlock Prevention & Concurrency
  // =========================================================================
  await asyncTest('P2A-09 (HIGH-05): Two concurrent checkouts competing for single-use voucher produce zero deadlocks and used_count=1', async () => {
    const u1 = await ensureCustomer(pool, 'v_race1');
    const u2 = await ensureCustomer(pool, 'v_race2');
    await setCartItems(pool, u1, [{ variantId: v1.id, quantity: 1 }]);
    await setCartItems(pool, u2, [{ variantId: v1.id, quantity: 1 }]);
    const voucher = await createVoucher(pool, { usageLimit: 1 });

    const results = await Promise.allSettled([
      orderService.createOrder({ userId: u1, recipientName: 'V1', recipientPhone: '0901', deliveryAddress: 'Addr', voucherCode: voucher.code }),
      orderService.createOrder({ userId: u2, recipientName: 'V2', recipientPhone: '0902', deliveryAddress: 'Addr', voucherCode: voucher.code }),
    ]);

    const ok = results.filter((r) => r.status === 'fulfilled');
    const deadlocks = results.filter((r) => r.status === 'rejected' && r.reason?.number === 1205);
    assert.strictEqual(deadlocks.length, 0, 'Must have zero SQL 1205 deadlocks');
    assert.strictEqual(ok.length, 1, 'Exactly 1 checkout must win the single-use voucher');

    const vRow = (await pool.request().input('vid', sql.Int, voucher.id).query('SELECT used_count FROM vouchers WHERE id = @vid')).recordset[0];
    assert.strictEqual(vRow.used_count, 1);
  });

  await asyncTest('P2A-10 (HIGH-05): Concurrent multi-variant checkouts with opposite cart insertion orders ([v1,v2] vs [v2,v1]) have zero deadlocks', async () => {
    await pool.request().input('v1', sql.Int, v1.id).input('v2', sql.Int, v2.id)
      .query('UPDATE product_variants SET stock_quantity = 20 WHERE id IN (@v1, @v2)');
    const u1 = await ensureCustomer(pool, 'mv_race1');
    const u2 = await ensureCustomer(pool, 'mv_race2');
    await setCartItems(pool, u1, [{ variantId: v1.id, quantity: 2 }, { variantId: v2.id, quantity: 3 }]);
    await setCartItems(pool, u2, [{ variantId: v2.id, quantity: 4 }, { variantId: v1.id, quantity: 1 }]);

    const results = await Promise.allSettled([
      orderService.createOrder({ userId: u1, recipientName: 'MV1', recipientPhone: '0903', deliveryAddress: 'Addr' }),
      orderService.createOrder({ userId: u2, recipientName: 'MV2', recipientPhone: '0904', deliveryAddress: 'Addr' }),
    ]);

    const deadlocks = results.filter((r) => r.status === 'rejected' && r.reason?.number === 1205);
    assert.strictEqual(deadlocks.length, 0, 'Opposite-order multi-variant checkouts must have zero SQL 1205 deadlocks');
    assert.strictEqual(results.filter((r) => r.status === 'fulfilled').length, 2, 'Both checkouts must succeed');

    const stocks = (await pool.request().input('v1', sql.Int, v1.id).input('v2', sql.Int, v2.id)
      .query('SELECT id, stock_quantity FROM product_variants WHERE id IN (@v1, @v2) ORDER BY id ASC')).recordset;
    assert.strictEqual(stocks[0].stock_quantity, 17, 'v1 stock must be 20 - 2 - 1 = 17');
    assert.strictEqual(stocks[1].stock_quantity, 13, 'v2 stock must be 20 - 3 - 4 = 13');
  });

  await asyncTest('P2A-11 (HIGH-05): Checkout racing with cancellation on same voucher + variants has zero AB-BA deadlocks', async () => {
    await pool.request().input('v1', sql.Int, v1.id).input('v2', sql.Int, v2.id)
      .query('UPDATE product_variants SET stock_quantity = 20 WHERE id IN (@v1, @v2)');
    const uExisting = await ensureCustomer(pool, 'cc_exist');
    const uNew = await ensureCustomer(pool, 'cc_new');
    const voucher = await createVoucher(pool, { usageLimit: 5 });

    await setCartItems(pool, uExisting, [{ variantId: v2.id, quantity: 2 }, { variantId: v1.id, quantity: 1 }]);
    const existingOrder = await orderService.createOrder({
      userId: uExisting,
      recipientName: 'Existing',
      recipientPhone: '0905',
      deliveryAddress: 'Addr',
      voucherCode: voucher.code,
    });

    await setCartItems(pool, uNew, [{ variantId: v1.id, quantity: 3 }, { variantId: v2.id, quantity: 1 }]);

    const results = await Promise.allSettled([
      orderService.createOrder({ userId: uNew, recipientName: 'New', recipientPhone: '0906', deliveryAddress: 'Addr', voucherCode: voucher.code }),
      orderService.cancelOrder(existingOrder.orderId, uExisting, 'P2A concurrency cancel'),
    ]);

    const deadlocks = results.filter((r) => r.status === 'rejected' && r.reason?.number === 1205);
    assert.strictEqual(deadlocks.length, 0, 'Checkout vs Cancellation must have zero AB-BA deadlocks');
    assert.strictEqual(results.filter((r) => r.status === 'fulfilled').length, 2, 'Both checkout and cancellation must succeed');

    const stocks = (await pool.request().input('v1', sql.Int, v1.id).input('v2', sql.Int, v2.id)
      .query('SELECT id, stock_quantity FROM product_variants WHERE id IN (@v1, @v2) ORDER BY id ASC')).recordset;
    assert.strictEqual(stocks[0].stock_quantity, 17, 'v1 stock must be 20 - 1 + 1 - 3 = 17');
    assert.strictEqual(stocks[1].stock_quantity, 19, 'v2 stock must be 20 - 2 + 2 - 1 = 19');

    const vRow = (await pool.request().input('vid', sql.Int, voucher.id).query('SELECT used_count FROM vouchers WHERE id = @vid')).recordset[0];
    assert.strictEqual(vRow.used_count, 1, 'Voucher used_count must be 1 - 1 + 1 = 1');
  });

  await asyncTest('P2A-12 (HIGH-05): Concurrent cancellations on the same order restore stock & voucher exactly once', async () => {
    await pool.request().input('v1', sql.Int, v1.id).query('UPDATE product_variants SET stock_quantity = 20 WHERE id = @v1');
    const u = await ensureCustomer(pool, 'dbl_cancel');
    const voucher = await createVoucher(pool, { usageLimit: 2 });
    await setCartItems(pool, u, [{ variantId: v1.id, quantity: 2 }]);
    const ord = await orderService.createOrder({
      userId: u,
      recipientName: 'DblCancel',
      recipientPhone: '0907',
      deliveryAddress: 'Addr',
      voucherCode: voucher.code,
    });

    const results = await Promise.allSettled([
      orderService.cancelOrder(ord.orderId, u, 'Cancel A'),
      orderService.cancelOrder(ord.orderId, u, 'Cancel B'),
    ]);

    const deadlocks = results.filter((r) => r.status === 'rejected' && r.reason?.number === 1205);
    assert.strictEqual(deadlocks.length, 0);
    assert.strictEqual(results.filter((r) => r.status === 'fulfilled').length, 1, 'Exactly 1 cancellation must succeed');

    const sRow = (await pool.request().input('v1', sql.Int, v1.id).query('SELECT stock_quantity FROM product_variants WHERE id = @v1')).recordset[0];
    assert.strictEqual(sRow.stock_quantity, 20, 'Stock must be restored exactly once (20 - 2 + 2 = 20)');
    const vRow = (await pool.request().input('vid', sql.Int, voucher.id).query('SELECT used_count FROM vouchers WHERE id = @vid')).recordset[0];
    assert.strictEqual(vRow.used_count, 0, 'Voucher used_count must be restored exactly once');
  });

  assertSummary();
  await closePool();
  process.exit(0);
}

main().catch(async (err) => {
  console.error('[FATAL REMEDIATION PHASE 2A TEST]', err);
  try { await closePool(); } catch (_) {}
  process.exit(1);
});
