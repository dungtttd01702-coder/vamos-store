/**
 * VAMOS STORE - SePay Bank Transfer Unit Test Suite (Zero-DB)
 * Verifies VietQR URL generation, HMAC-SHA256 & API Key webhook authentication,
 * replay window protection, fail-closed config, and webhook payload validation.
 */

const assert = require('node:assert');
const crypto = require('node:crypto');
const config = require('../src/config/app.config');
const sepayService = require('../src/services/sepay.service');
const { validateDatabaseConnection } = require('../src/config/db-guard');
const { createSuiteRunner } = require('./helpers/loyalty-test-helpers');

function signHmac(rawBodyStr, timestampSec, secret) {
  return crypto
    .createHmac('sha256', secret)
    .update(`${timestampSec}.${rawBodyStr}`)
    .digest('hex');
}

function withEnv(overrides, fn) {
  const backup = {};
  for (const [k, v] of Object.entries(overrides)) {
    backup[k] = process.env[k];
    if (v === undefined) {
      delete process.env[k];
    } else {
      process.env[k] = v;
    }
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
  const { test, asyncTest, assertSummary } = createSuiteRunner('VAMOS STORE - SEPAY UNIT TESTS');

  const TEST_ENV = {
    NODE_ENV: 'development',
    SEPAY_BANK_CODE: 'MB',
    SEPAY_BANK_ACCOUNT: '0123456789',
    SEPAY_ACCOUNT_NAME: 'VAMOS STORE TEST',
    SEPAY_PAYMENT_PREFIX: 'VS',
    SEPAY_WEBHOOK_SECRET: 'unit_test_hmac_secret_32_bytes_min',
    SEPAY_WEBHOOK_API_KEY: 'unit_test_api_key_value',
    SEPAY_WEBHOOK_AUTH: 'hmac',
  };

  test('UNIT-01: generateQrUrl encodes exact acc, bank, amount, and paymentCode (des)', () => {
    withEnv(TEST_ENV, () => {
      const qr = sepayService.generateQrUrl({ amount: 1450000, paymentCode: 'VS1234567890' });
      const parsed = new URL(qr);
      assert.strictEqual(`${parsed.origin}${parsed.pathname}`, 'https://vietqr.app/img');
      assert.strictEqual(parsed.searchParams.get('acc'), '0123456789');
      assert.strictEqual(parsed.searchParams.get('bank'), 'MB');
      assert.strictEqual(parsed.searchParams.get('amount'), '1450000');
      assert.strictEqual(parsed.searchParams.get('des'), 'VS1234567890');
    });
  });

  test('UNIT-02: generateQrUrl rejects invalid amount, missing paymentCode, or missing bank config', () => {
    withEnv(TEST_ENV, () => {
      assert.throws(() => sepayService.generateQrUrl({ amount: 0, paymentCode: 'VS1234567890' }));
      assert.throws(() => sepayService.generateQrUrl({ amount: -100, paymentCode: 'VS1234567890' }));
      assert.throws(() => sepayService.generateQrUrl({ amount: 100.5, paymentCode: 'VS1234567890' }));
      assert.throws(() => sepayService.generateQrUrl({ amount: 500000, paymentCode: '' }));
    });
    withEnv({ ...TEST_ENV, SEPAY_BANK_ACCOUNT: '' }, () => {
      assert.throws(() => sepayService.generateQrUrl({ amount: 500000, paymentCode: 'VS1234567890' }));
    });
  });

  test('UNIT-03: verifyWebhookSignature accepts valid HMAC-SHA256 (plain hex and sha256= prefix)', () => {
    withEnv(TEST_ENV, () => {
      const now = 1700000000000;
      const ts = String(Math.floor(now / 1000));
      const raw = Buffer.from(JSON.stringify({ id: 101, transferType: 'in' }), 'utf8');
      const sig = signHmac(raw.toString('utf8'), ts, TEST_ENV.SEPAY_WEBHOOK_SECRET);

      const res1 = sepayService.verifyWebhookSignature({
        rawBody: raw,
        headers: { 'x-sepay-signature': sig, 'x-sepay-timestamp': ts },
        now,
      });
      assert.strictEqual(res1.ok, true);
      assert.strictEqual(res1.method, 'hmac');

      const res2 = sepayService.verifyWebhookSignature({
        rawBody: raw,
        headers: { 'x-sepay-signature': `sha256=${sig.toUpperCase()}`, 'x-sepay-timestamp': ts },
        now,
      });
      assert.strictEqual(res2.ok, true);
    });
  });

  test('UNIT-04: verifyWebhookSignature rejects invalid HMAC signature or mutated rawBody', () => {
    withEnv(TEST_ENV, () => {
      const now = 1700000000000;
      const ts = String(Math.floor(now / 1000));
      const raw = Buffer.from('{"id":101,"transferAmount":500000}', 'utf8');
      const badSig = 'a'.repeat(64);

      const resBad = sepayService.verifyWebhookSignature({
        rawBody: raw,
        headers: { 'x-sepay-signature': badSig, 'x-sepay-timestamp': ts },
        now,
      });
      assert.strictEqual(resBad.ok, false);
      assert.strictEqual(resBad.code, 'BAD_SIGNATURE');

      // Mutating whitespace changes raw bytes -> must fail (proves rawBody is signed, not re-stringified JSON)
      const sigForOriginal = signHmac(raw.toString('utf8'), ts, TEST_ENV.SEPAY_WEBHOOK_SECRET);
      const mutatedRaw = Buffer.from('{"id": 101, "transferAmount": 500000}', 'utf8');
      const resMutated = sepayService.verifyWebhookSignature({
        rawBody: mutatedRaw,
        headers: { 'x-sepay-signature': sigForOriginal, 'x-sepay-timestamp': ts },
        now,
      });
      assert.strictEqual(resMutated.ok, false);
      assert.strictEqual(resMutated.code, 'BAD_SIGNATURE');
    });
  });

  test('UNIT-05: verifyWebhookSignature rejects expired timestamp (>300s) and missing signature/timestamp', () => {
    withEnv(TEST_ENV, () => {
      const now = 1700000000000;
      const expiredTs = String(Math.floor(now / 1000) - 301);
      const raw = Buffer.from('{"id":1}', 'utf8');
      const sig = signHmac(raw.toString('utf8'), expiredTs, TEST_ENV.SEPAY_WEBHOOK_SECRET);

      const resExpired = sepayService.verifyWebhookSignature({
        rawBody: raw,
        headers: { 'x-sepay-signature': sig, 'x-sepay-timestamp': expiredTs },
        now,
      });
      assert.strictEqual(resExpired.ok, false);
      assert.strictEqual(resExpired.code, 'TIMESTAMP_EXPIRED');

      const resMissingSig = sepayService.verifyWebhookSignature({
        rawBody: raw,
        headers: { 'x-sepay-timestamp': String(Math.floor(now / 1000)) },
        now,
      });
      assert.strictEqual(resMissingSig.ok, false);
      assert.strictEqual(resMissingSig.code, 'MISSING_SIGNATURE');

      const resMissingTs = sepayService.verifyWebhookSignature({
        rawBody: raw,
        headers: { 'x-sepay-signature': sig },
        now,
      });
      assert.strictEqual(resMissingTs.ok, false);
      assert.strictEqual(resMissingTs.code, 'MISSING_TIMESTAMP');
    });
  });

  test('UNIT-06: verifyWebhookSignature supports API Key mode and fails closed when unconfigured', () => {
    withEnv({ ...TEST_ENV, SEPAY_WEBHOOK_AUTH: 'apikey' }, () => {
      const raw = Buffer.from('{"id":1}', 'utf8');
      const okRes = sepayService.verifyWebhookSignature({
        rawBody: raw,
        headers: { authorization: `Apikey ${TEST_ENV.SEPAY_WEBHOOK_API_KEY}` },
      });
      assert.strictEqual(okRes.ok, true);
      assert.strictEqual(okRes.method, 'apikey');

      const badRes = sepayService.verifyWebhookSignature({
        rawBody: raw,
        headers: { authorization: 'Apikey wrong_key' },
      });
      assert.strictEqual(badRes.ok, false);
      assert.strictEqual(badRes.code, 'BAD_API_KEY');
    });

    withEnv({ ...TEST_ENV, SEPAY_WEBHOOK_SECRET: '', SEPAY_WEBHOOK_API_KEY: '', SEPAY_WEBHOOK_AUTH: '' }, () => {
      const res = sepayService.verifyWebhookSignature({
        rawBody: Buffer.from('{"id":1}', 'utf8'),
        headers: {},
      });
      assert.strictEqual(res.ok, false);
      assert.strictEqual(res.code, 'NOT_CONFIGURED');
    });
  });

  test('UNIT-07: validateWebhookPayload accepts valid SePay payload and rejects malformed payloads', () => {
    withEnv(TEST_ENV, () => {
      const valid = sepayService.validateWebhookPayload({
        id: 90001,
        gateway: 'MBBank',
        transactionDate: '2026-12-13 10:00:00',
        accountNumber: '0123456789',
        code: 'VS1234567890',
        content: 'Thanh toan VS1234567890',
        transferType: 'in',
        transferAmount: 500000,
        referenceCode: 'FT263470001',
      });
      assert.strictEqual(valid.valid, true);
      assert.strictEqual(valid.data.id, 90001);
      assert.strictEqual(valid.data.code, 'VS1234567890');
      assert.strictEqual(valid.data.transferAmount, 500000);

      // Invalid payloads & strict transaction ID checks
      assert.strictEqual(sepayService.validateWebhookPayload(null).valid, false);
      assert.strictEqual(sepayService.validateWebhookPayload({ id: 0, accountNumber: '123', transferType: 'in', transferAmount: 100 }).valid, false);
      assert.strictEqual(sepayService.validateWebhookPayload({ id: -5, accountNumber: '123', transferType: 'in', transferAmount: 100 }).valid, false);
      assert.strictEqual(sepayService.validateWebhookPayload({ id: Number.MAX_SAFE_INTEGER + 1, accountNumber: '123', transferType: 'in', transferAmount: 100 }).valid, false);
      assert.strictEqual(sepayService.validateWebhookPayload({ id: '9999999999999999', accountNumber: '123', transferType: 'in', transferAmount: 100 }).valid, false);
      assert.strictEqual(sepayService.validateWebhookPayload({ id: '', accountNumber: '123', transferType: 'in', transferAmount: 100 }).valid, false);
      assert.strictEqual(sepayService.validateWebhookPayload({ id: '   ', accountNumber: '123', transferType: 'in', transferAmount: 100 }).valid, false);
      assert.strictEqual(sepayService.validateWebhookPayload({ id: '12345abc', accountNumber: '123', transferType: 'in', transferAmount: 100 }).valid, false);
      assert.strictEqual(sepayService.validateWebhookPayload({ id: '12345\r\nFAKE', accountNumber: '123', transferType: 'in', transferAmount: 100 }).valid, false);
      assert.strictEqual(sepayService.validateWebhookPayload({ id: '90002', accountNumber: '123', transferType: 'in', transferAmount: 100 }).valid, true);
      assert.strictEqual(sepayService.validateWebhookPayload({ id: 1, accountNumber: '123', transferType: 'other', transferAmount: 100 }).valid, false);
      assert.strictEqual(sepayService.validateWebhookPayload({ id: 1, accountNumber: '123', transferType: 'in', transferAmount: -1 }).valid, false);
      assert.strictEqual(sepayService.validateWebhookPayload({ id: 1, accountNumber: '', transferType: 'in', transferAmount: 100 }).valid, false);
    });
  });

  test('UNIT-08: resolveBankInfo & buildPaymentInstructions map valid bank names and reject account-as-bankCode', () => {
    const okMb = sepayService.resolveBankInfo('MB', '0123456789');
    assert.strictEqual(okMb.valid, true);
    assert.strictEqual(okMb.bankCode, 'MB');
    assert.ok(okMb.bankName.includes('MB Bank'));

    const okBin = sepayService.resolveBankInfo('970436', '0123456789');
    assert.strictEqual(okBin.valid, true);
    assert.strictEqual(okBin.bankCode, 'VCB');
    assert.ok(okBin.bankName.includes('Vietcombank'));

    // Bank code equal to account number must be rejected (never rendered as bank name)
    const sameAsAcc = sepayService.resolveBankInfo('0123456789', '0123456789');
    assert.strictEqual(sameAsAcc.valid, false);
    assert.strictEqual(sameAsAcc.bankName, '');

    // 10-digit account number as bank code must be rejected
    const tenDigits = sepayService.resolveBankInfo('0779505574', '9999888877');
    assert.strictEqual(tenDigits.valid, false);

    withEnv({ ...TEST_ENV, SEPAY_BANK_CODE: TEST_ENV.SEPAY_BANK_ACCOUNT }, () => {
      const now = new Date('2026-12-13T18:00:00Z');
      const order = {
        payment_method: 'BANK_TRANSFER',
        payment_status: 'UNPAID',
        order_status: 'PENDING',
        payment_code: 'VS1234567890',
        total_amount: 350000,
        created_at: new Date('2026-12-13T17:55:00Z'),
      };
      const instr = sepayService.buildPaymentInstructions(order, now);
      assert.strictEqual(instr.qrUrl, null);
      assert.ok(instr.qrError && instr.qrError.length > 0);
      assert.strictEqual(instr.bankName, '');
      assert.strictEqual(instr.bankCode, '');
      assert.strictEqual(instr.bankAccount, TEST_ENV.SEPAY_BANK_ACCOUNT);
      assert.strictEqual(instr.remainingSeconds, 600);
      assert.strictEqual(instr.expireMinutes, 15);
    });
  });

  test('UNIT-09: extractPaymentCode covers CODE-01..CODE-10 (flat content fallback, strict 10-digit, mismatch & ambiguity)', () => {
    withEnv(TEST_ENV, () => {
      // CODE-01: code has VS + 10 digits
      const c1 = sepayService.extractPaymentCode({ code: 'VS1234567890', content: 'Thanh toan VS1234567890' });
      assert.strictEqual(c1.ok, true);
      assert.strictEqual(c1.code, 'VS1234567890');
      assert.strictEqual(c1.source, 'code');

      // CODE-02: code=null, flat SePay content has exactly 1 VS + 10 digits
      const c2 = sepayService.extractPaymentCode({ code: null, content: 'MBVCB.99999999999.123456.VS1234567890.SYNTHETIC' });
      assert.strictEqual(c2.ok, true);
      assert.strictEqual(c2.code, 'VS1234567890');
      assert.strictEqual(c2.source, 'content');

      // CODE-03: no VS code
      assert.strictEqual(sepayService.extractPaymentCode({ code: null, content: 'Chuyen khoan khong co ma' }).ok, false);
      assert.strictEqual(sepayService.extractPaymentCode({ code: null, content: 'Chuyen khoan khong co ma' }).reason, 'NO_PAYMENT_CODE');

      // CODE-04: wrong prefix
      assert.strictEqual(sepayService.extractPaymentCode({ code: 'AB1234567890', content: '' }).ok, false);
      assert.strictEqual(sepayService.extractPaymentCode({ code: null, content: 'MBVCB.AB1234567890.CT' }).ok, false);

      // CODE-05: 9-digit suffix (too short)
      assert.strictEqual(sepayService.extractPaymentCode({ code: null, content: 'Thanh toan VS123456789' }).ok, false);

      // CODE-06: 11-digit suffix (too long) & embedded token
      assert.strictEqual(sepayService.extractPaymentCode({ code: null, content: 'Thanh toan VS12345678901' }).ok, false);
      assert.strictEqual(sepayService.extractPaymentCode({ code: null, content: 'Thanh toan XVS1234567890' }).ok, false);

      // CODE-07: two distinct codes in content -> reject ambiguous
      const c7 = sepayService.extractPaymentCode({ code: null, content: 'VS1111111111 va VS2222222222' });
      assert.strictEqual(c7.ok, false);
      assert.strictEqual(c7.reason, 'AMBIGUOUS_PAYMENT_CODE');

      // CODE-08: code and content mismatch -> reject
      const c8 = sepayService.extractPaymentCode({ code: 'VS1111111111', content: 'MBVCB.VS2222222222.CT' });
      assert.strictEqual(c8.ok, false);
      assert.strictEqual(c8.reason, 'PAYMENT_CODE_MISMATCH');

      // CODE-09: same code repeated twice in content -> single unique code accepted
      const c9 = sepayService.extractPaymentCode({ code: null, content: 'VS1234567890 - nhac lai VS1234567890' });
      assert.strictEqual(c9.ok, true);
      assert.strictEqual(c9.code, 'VS1234567890');

      // CODE-10: lowercase prefix normalized to uppercase
      const c10 = sepayService.extractPaymentCode({ code: null, content: 'mbvcb.vs1234567890.ct' });
      assert.strictEqual(c10.ok, true);
      assert.strictEqual(c10.code, 'VS1234567890');
    });
  });

  test('UNIT-10: isTransactionWithinWindow handles VN UTC+7->UTC conversion, delayed retry, boundary, and late payment', () => {
    const createdAt = new Date('2026-12-13T18:39:28.000Z'); // 01:39:28 VN, expires 01:54:28 VN (18:54:28Z)
    // Parse VN local string via validateWebhookPayload -> 2026-12-13T18:41:00.000Z
    const parsed = sepayService.validateWebhookPayload({
      id: 1001,
      transferType: 'in',
      transferAmount: 350000,
      accountNumber: '0123456789',
      transactionDate: '2026-12-14 01:41:00',
    });
    assert.strictEqual(parsed.valid, true);
    assert.strictEqual(parsed.data.transactionDate.toISOString(), '2026-12-13T18:41:00.000Z');

    // 1. Transfer before deadline, webhook before deadline
    const w1 = sepayService.isTransactionWithinWindow({
      createdAt, expireMinutes: 15, transactionDate: parsed.data.transactionDate, dbNow: new Date('2026-12-13T18:42:00.000Z'),
    });
    assert.strictEqual(w1.withinWindow, true);
    assert.strictEqual(w1.basis, 'transaction_date');

    // 2. Transfer before deadline (01:41 VN), delayed webhook retry arrives after deadline (01:56 VN)
    const w2 = sepayService.isTransactionWithinWindow({
      createdAt, expireMinutes: 15, transactionDate: parsed.data.transactionDate, dbNow: new Date('2026-12-13T18:56:00.000Z'),
    });
    assert.strictEqual(w2.withinWindow, true);

    // 3. Transfer genuinely after deadline (01:55 VN = 18:55Z)
    const w3 = sepayService.isTransactionWithinWindow({
      createdAt, expireMinutes: 15, transactionDate: new Date('2026-12-13T18:55:00.000Z'), dbNow: new Date('2026-12-13T18:56:00.000Z'),
    });
    assert.strictEqual(w3.withinWindow, false);

    // 4. Exact boundary (txnMs === expiresAtMs)
    const w4 = sepayService.isTransactionWithinWindow({
      createdAt, expireMinutes: 15, transactionDate: new Date('2026-12-13T18:54:28.000Z'), dbNow: new Date('2026-12-13T18:54:30.000Z'),
    });
    assert.strictEqual(w4.withinWindow, true);
  });

  test('UNIT-11: verifyWebhookSignature rejects future timestamp (>+300s) and non-numeric timestamp', () => {
    withEnv(TEST_ENV, () => {
      const now = 1700000000000;
      const raw = Buffer.from('{"id": 1,   "transferAmount": 100}', 'utf8');
      const futureTs = String(Math.floor(now / 1000) + 301);
      const futureSig = signHmac(raw.toString('utf8'), futureTs, TEST_ENV.SEPAY_WEBHOOK_SECRET);
      assert.strictEqual(
        sepayService.verifyWebhookSignature({ rawBody: raw, headers: { 'x-sepay-signature': `sha256=${futureSig}`, 'x-sepay-timestamp': futureTs }, now }).code,
        'TIMESTAMP_EXPIRED'
      );
      assert.strictEqual(
        sepayService.verifyWebhookSignature({ rawBody: raw, headers: { 'x-sepay-signature': `sha256=${futureSig}`, 'x-sepay-timestamp': 'not_a_number' }, now }).code,
        'BAD_TIMESTAMP'
      );
      // Preserved non-standard JSON whitespace must pass when raw bytes match signature
      const validTs = String(Math.floor(now / 1000));
      const validSig = signHmac(raw.toString('utf8'), validTs, TEST_ENV.SEPAY_WEBHOOK_SECRET);
      assert.strictEqual(
        sepayService.verifyWebhookSignature({ rawBody: raw, headers: { 'x-sepay-signature': `sha256=${validSig}`, 'x-sepay-timestamp': validTs }, now }).ok,
        true
      );
    });
  });

  test('UNIT-12: TEST mode NEVER reads LIVE webhook secret/API key or LIVE bank account/code', () => {
    withEnv({
      NODE_ENV: 'test',
      SEPAY_BANK_CODE: 'MB',
      SEPAY_BANK_ACCOUNT: '0779505574',
      SEPAY_ACCOUNT_NAME: 'LIVE HOLDER',
      SEPAY_WEBHOOK_SECRET: 'live_secret_must_never_be_used_in_test',
      SEPAY_WEBHOOK_API_KEY: 'live_apikey_must_never_be_used_in_test',
      SEPAY_WEBHOOK_AUTH: 'hmac',
      SEPAY_TEST_BANK_CODE: undefined,
      SEPAY_TEST_BANK_ACCOUNT: undefined,
      SEPAY_TEST_ACCOUNT_NAME: undefined,
      SEPAY_TEST_WEBHOOK_SECRET: undefined,
      SEPAY_TEST_WEBHOOK_API_KEY: undefined,
      SEPAY_TEST_WEBHOOK_AUTH: undefined,
    }, () => {
      assert.strictEqual(config.sepay.isTestMode, true);
      assert.strictEqual(config.sepay.webhookSecret, '');
      assert.strictEqual(config.sepay.webhookApiKey, '');
      assert.strictEqual(config.sepay.webhookAuth, 'none');
      assert.strictEqual(config.sepay.bankCode, '');
      assert.strictEqual(config.sepay.bankAccount, '');
      assert.strictEqual(config.sepay.accountName, '');
    });
  });

  test('UNIT-13: TEST mode blocks VietQR generation and hides all LIVE bank details in payment instructions', () => {
    withEnv({
      NODE_ENV: 'test',
      SEPAY_BANK_CODE: 'MB',
      SEPAY_BANK_ACCOUNT: '0779505574',
      SEPAY_ACCOUNT_NAME: 'LIVE HOLDER',
      SEPAY_TEST_WEBHOOK_SECRET: 'test_only_secret_12345',
      SEPAY_TEST_WEBHOOK_AUTH: 'hmac',
    }, () => {
      assert.throws(
        () => sepayService.generateQrUrl({ amount: 350000, paymentCode: 'VS1234567890' }),
        /TEST MODE/i
      );
      const now = new Date('2026-12-14T00:00:00Z');
      const order = {
        payment_method: 'BANK_TRANSFER',
        payment_status: 'UNPAID',
        order_status: 'PENDING',
        payment_code: 'VS1234567890',
        total_amount: 350000,
        created_at: new Date('2026-12-13T23:55:00Z'),
      };
      const instr = sepayService.buildPaymentInstructions(order, now);
      assert.strictEqual(instr.isTestMode, true);
      assert.strictEqual(instr.qrUrl, null);
      assert.strictEqual(instr.bankCode, '');
      assert.strictEqual(instr.bankName, '');
      assert.strictEqual(instr.bankAccount, '');
      assert.strictEqual(instr.accountName, '');
      assert.strictEqual(instr.paymentCode, 'VS1234567890');
      assert.strictEqual(instr.amount, 350000);
      assert.strictEqual(instr.remainingSeconds, 600);
    });
  });

  test('UNIT-14: TEST mode fails closed without SEPAY_TEST_WEBHOOK_SECRET and rejects LIVE-signed HMAC', () => {
    const now = 1700000000000;
    const ts = String(Math.floor(now / 1000));
    const raw = Buffer.from('{"id":555,"transferAmount":350000}', 'utf8');
    const liveSecret = 'live_secret_only_for_prod_999';
    const testSecret = 'test_secret_only_for_test_111';
    const liveSig = signHmac(raw.toString('utf8'), ts, liveSecret);
    const testSig = signHmac(raw.toString('utf8'), ts, testSecret);

    // Missing SEPAY_TEST_WEBHOOK_SECRET -> fail-closed NOT_CONFIGURED even when LIVE secret exists
    withEnv({
      NODE_ENV: 'test',
      SEPAY_WEBHOOK_SECRET: liveSecret,
      SEPAY_WEBHOOK_AUTH: 'hmac',
      SEPAY_TEST_WEBHOOK_SECRET: undefined,
      SEPAY_TEST_WEBHOOK_API_KEY: undefined,
      SEPAY_TEST_WEBHOOK_AUTH: undefined,
    }, () => {
      const r = sepayService.verifyWebhookSignature({
        rawBody: raw,
        headers: { 'x-sepay-signature': `sha256=${liveSig}`, 'x-sepay-timestamp': ts },
        now,
      });
      assert.strictEqual(r.ok, false);
      assert.strictEqual(r.code, 'NOT_CONFIGURED');
    });

    // With SEPAY_TEST_WEBHOOK_SECRET -> accepts testSig, rejects liveSig
    withEnv({
      NODE_ENV: 'test',
      SEPAY_WEBHOOK_SECRET: liveSecret,
      SEPAY_TEST_WEBHOOK_SECRET: testSecret,
      SEPAY_TEST_WEBHOOK_AUTH: 'hmac',
    }, () => {
      const rOk = sepayService.verifyWebhookSignature({
        rawBody: raw,
        headers: { 'x-sepay-signature': `sha256=${testSig}`, 'x-sepay-timestamp': ts },
        now,
      });
      assert.strictEqual(rOk.ok, true);
      assert.strictEqual(rOk.method, 'hmac');

      const rLiveRejected = sepayService.verifyWebhookSignature({
        rawBody: raw,
        headers: { 'x-sepay-signature': `sha256=${liveSig}`, 'x-sepay-timestamp': ts },
        now,
      });
      assert.strictEqual(rLiveRejected.ok, false);
      assert.strictEqual(rLiveRejected.code, 'BAD_SIGNATURE');
    });
  });

  test('UNIT-15: LIVE/development mode remains 100% unaffected by TEST isolation', () => {
    withEnv({
      NODE_ENV: 'development',
      SEPAY_BANK_CODE: 'MB',
      SEPAY_BANK_ACCOUNT: '0123456789',
      SEPAY_ACCOUNT_NAME: 'VAMOS LIVE',
      SEPAY_WEBHOOK_SECRET: 'live_secret_abc',
      SEPAY_WEBHOOK_AUTH: 'hmac',
      SEPAY_TEST_WEBHOOK_SECRET: 'test_secret_xyz',
    }, () => {
      assert.strictEqual(config.sepay.isTestMode, false);
      const instr = sepayService.buildPaymentInstructions({
        payment_method: 'BANK_TRANSFER',
        payment_status: 'UNPAID',
        order_status: 'PENDING',
        payment_code: 'VS1234567890',
        total_amount: 350000,
        created_at: new Date(),
      });
      assert.strictEqual(instr.isTestMode, false);
      assert.ok(instr.qrUrl && instr.qrUrl.startsWith('https://vietqr.app/img'));
      assert.ok(instr.bankName.includes('MB Bank'));
      assert.strictEqual(instr.bankAccount, '0123456789');
      assert.strictEqual(config.sepay.webhookSecret, 'live_secret_abc');
    });
  });

  test('UNIT-16: DB Guard strictly blocks NODE_ENV=test from connecting to vamos_store_db or production DBs', () => {
    assert.strictEqual(validateDatabaseConnection({ database: 'vamos_store_test_db' }, 'test'), true);
    assert.throws(() => validateDatabaseConnection({ database: 'vamos_store_db' }, 'test'), /BLOCKED|forbidden/i);
    assert.throws(() => validateDatabaseConnection({ database: 'vamos_store_prod_db' }, 'test'), /BLOCKED|forbidden/i);
  });

  test('UNIT-17: _verifyApiKey handles ReDoS-shaped interior whitespace + newline input in linear time and rejects bad keys', () => {
    withEnv({ ...TEST_ENV, SEPAY_WEBHOOK_AUTH: 'apikey' }, () => {
      const raw = Buffer.from('{"id":1}', 'utf8');
      // Valid & malformed edge cases
      assert.strictEqual(sepayService.verifyWebhookSignature({ rawBody: raw, headers: { authorization: `  Apikey   ${TEST_ENV.SEPAY_WEBHOOK_API_KEY}  ` } }).ok, true);
      assert.strictEqual(sepayService.verifyWebhookSignature({ rawBody: raw, headers: { authorization: 'Apikey wrong_key_value' } }).code, 'BAD_API_KEY');
      assert.strictEqual(sepayService.verifyWebhookSignature({ rawBody: raw, headers: { authorization: 'Apikey    ' } }).code, 'MISSING_API_KEY');
      assert.strictEqual(sepayService.verifyWebhookSignature({ rawBody: raw, headers: { authorization: 'ApikeyNoSpace' } }).code, 'MISSING_API_KEY');

      // True ReDoS input for old regex /^Apikey\s+(.+)$/i:
      // Interior spaces between "Apikey" and "a\nb" are NOT stripped by outer trim(),
      // forcing old \s+(.+)$ to backtrack quadratically O(n^2) when failing at \n.
      const evilHeader = `Apikey${' '.repeat(40000)}a\nb`;
      const t0 = Date.now();
      const res = sepayService.verifyWebhookSignature({ rawBody: raw, headers: { authorization: evilHeader } });
      const elapsed = Date.now() - t0;
      assert.strictEqual(res.ok, false);
      assert.strictEqual(res.code, 'BAD_API_KEY', 'Must reject non-matching key with BAD_API_KEY (not stripped by trim)');
      assert.ok(elapsed < 500, `Expected linear-time API key check (<500ms), took ${elapsed}ms`);
    });
  });

  await asyncTest('UNIT-18: SepayController sanitizes reconciliation logs against CRLF injection and rejects trailing-garbage IDs', async () => {
    const sepayController = require('../src/controllers/sepay.controller');
    const origVerify = sepayService.verifyWebhookSignature;
    const origValidate = sepayService.validateWebhookPayload;
    const origProcess = sepayService.processIncomingTransaction;
    const origWarn = console.warn;
    const origInfo = console.info;
    const warns = [];
    const infos = [];

    try {
      sepayService.verifyWebhookSignature = () => ({ ok: true, code: 'OK', method: 'hmac' });
      sepayService.validateWebhookPayload = () => ({ valid: true, data: { id: 987654 } });
      sepayService.processIncomingTransaction = async () => ({
        outcome: 'REJECTED',
        reason: 'AMOUNT_MISMATCH\r\n[FAKE LOG LINE]',
        orderId: null,
      });
      console.warn = (msg) => warns.push(String(msg));
      console.info = (msg) => infos.push(String(msg));

      let statusCode = 0;
      const req = {
        headers: { 'x-sepay-signature': 'sig', 'x-sepay-timestamp': '1700000000' },
        body: Buffer.from('{"id":987654}', 'utf8'),
      };
      const res = {
        status(code) { statusCode = code; return this; },
        json() { return this; },
      };

      await sepayController.handleWebhook(req, res);
      assert.strictEqual(statusCode, 200);
      assert.strictEqual(warns.length, 1);
      assert.ok(!/[\r\n]/.test(warns[0]), 'console.warn output must not contain CR/LF log injection characters');
      assert.ok(warns[0].includes('987654'));
      assert.strictEqual(infos.length, 1);
      assert.ok(!/[\r\n]/.test(infos[0]), 'Structured JSON log line itself must not contain raw CR/LF');
      const parsed = JSON.parse(infos[0]);
      assert.strictEqual(parsed.transactionId, 987654);
      assert.ok(!/[\r\n]/.test(parsed.reason), 'Structured log reason must not contain CR/LF');

      // Defense-in-depth: even if validator returned a malformed string with trailing garbage, controller must coerce to 0 (never parseInt -> 123)
      sepayService.validateWebhookPayload = () => ({ valid: true, data: { id: '123\r\nFAKE' } });
      warns.length = 0;
      infos.length = 0;
      await sepayController.handleWebhook(req, res);
      assert.strictEqual(warns.length, 1);
      assert.ok(!/[\r\n]/.test(warns[0]), 'Malformed ID must not inject CRLF into console.warn');
      assert.ok(warns[0].includes('transaction 0 '), 'Trailing-garbage ID must coerce strictly to 0');
      assert.strictEqual(JSON.parse(infos[0]).transactionId, 0);
    } finally {
      sepayService.verifyWebhookSignature = origVerify;
      sepayService.validateWebhookPayload = origValidate;
      sepayService.processIncomingTransaction = origProcess;
      console.warn = origWarn;
      console.info = origInfo;
    }
  });

  assertSummary();
}

main().catch((err) => {
  console.error('[FATAL SEPAY UNIT TEST]', err);
  process.exit(1);
});
