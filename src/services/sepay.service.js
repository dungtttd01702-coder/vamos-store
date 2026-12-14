const crypto = require('crypto');
const config = require('../config/app.config');
const { sql, getPool, query } = require('../config/database');

const VIETQR_IMG_URL = 'https://vietqr.app/img';
const PAYMENT_CODE_DIGITS = 10;
const SQL_UNIQUE_VIOLATION_NUMBERS = new Set([2601, 2627]);

// Standard VietQR / NAPAS bank codes & 6-digit BINs -> canonical short code + official display name.
const VIETQR_BANKS = {
  MB: { code: 'MB', name: 'Ngân hàng TMCP Quân Đội (MB Bank)' },
  MBBANK: { code: 'MB', name: 'Ngân hàng TMCP Quân Đội (MB Bank)' },
  '970422': { code: 'MB', name: 'Ngân hàng TMCP Quân Đội (MB Bank)' },
  VCB: { code: 'VCB', name: 'Ngân hàng TMCP Ngoại Thương Việt Nam (Vietcombank)' },
  VIETCOMBANK: { code: 'VCB', name: 'Ngân hàng TMCP Ngoại Thương Việt Nam (Vietcombank)' },
  '970436': { code: 'VCB', name: 'Ngân hàng TMCP Ngoại Thương Việt Nam (Vietcombank)' },
  TCB: { code: 'TCB', name: 'Ngân hàng TMCP Kỹ Thương Việt Nam (Techcombank)' },
  TECHCOMBANK: { code: 'TCB', name: 'Ngân hàng TMCP Kỹ Thương Việt Nam (Techcombank)' },
  '970407': { code: 'TCB', name: 'Ngân hàng TMCP Kỹ Thương Việt Nam (Techcombank)' },
  ACB: { code: 'ACB', name: 'Ngân hàng TMCP Á Châu (ACB)' },
  '970416': { code: 'ACB', name: 'Ngân hàng TMCP Á Châu (ACB)' },
  BIDV: { code: 'BIDV', name: 'Ngân hàng TMCP Đầu tư và Phát triển Việt Nam (BIDV)' },
  '970418': { code: 'BIDV', name: 'Ngân hàng TMCP Đầu tư và Phát triển Việt Nam (BIDV)' },
  ICB: { code: 'ICB', name: 'Ngân hàng TMCP Công Thương Việt Nam (VietinBank)' },
  VIETINBANK: { code: 'ICB', name: 'Ngân hàng TMCP Công Thương Việt Nam (VietinBank)' },
  '970415': { code: 'ICB', name: 'Ngân hàng TMCP Công Thương Việt Nam (VietinBank)' },
  VPB: { code: 'VPB', name: 'Ngân hàng TMCP Việt Nam Thịnh Vượng (VPBank)' },
  VPBANK: { code: 'VPB', name: 'Ngân hàng TMCP Việt Nam Thịnh Vượng (VPBank)' },
  '970432': { code: 'VPB', name: 'Ngân hàng TMCP Việt Nam Thịnh Vượng (VPBank)' },
  TPB: { code: 'TPB', name: 'Ngân hàng TMCP Tiên Phong (TPBank)' },
  TPBANK: { code: 'TPB', name: 'Ngân hàng TMCP Tiên Phong (TPBank)' },
  '970423': { code: 'TPB', name: 'Ngân hàng TMCP Tiên Phong (TPBank)' },
  STB: { code: 'STB', name: 'Ngân hàng TMCP Sài Gòn Thương Tín (Sacombank)' },
  SACOMBANK: { code: 'STB', name: 'Ngân hàng TMCP Sài Gòn Thương Tín (Sacombank)' },
  '970403': { code: 'STB', name: 'Ngân hàng TMCP Sài Gòn Thương Tín (Sacombank)' },
  HDB: { code: 'HDB', name: 'Ngân hàng TMCP Phát triển TP.HCM (HDBank)' },
  HDBANK: { code: 'HDB', name: 'Ngân hàng TMCP Phát triển TP.HCM (HDBank)' },
  '970437': { code: 'HDB', name: 'Ngân hàng TMCP Phát triển TP.HCM (HDBank)' },
  VIB: { code: 'VIB', name: 'Ngân hàng TMCP Quốc Tế Việt Nam (VIB)' },
  '970441': { code: 'VIB', name: 'Ngân hàng TMCP Quốc Tế Việt Nam (VIB)' },
  SHB: { code: 'SHB', name: 'Ngân hàng TMCP Sài Gòn - Hà Nội (SHB)' },
  '970443': { code: 'SHB', name: 'Ngân hàng TMCP Sài Gòn - Hà Nội (SHB)' },
  OCB: { code: 'OCB', name: 'Ngân hàng TMCP Phương Đông (OCB)' },
  '970448': { code: 'OCB', name: 'Ngân hàng TMCP Phương Đông (OCB)' },
  MSB: { code: 'MSB', name: 'Ngân hàng TMCP Hàng Hải Việt Nam (MSB)' },
  '970426': { code: 'MSB', name: 'Ngân hàng TMCP Hàng Hải Việt Nam (MSB)' },
  EIB: { code: 'EIB', name: 'Ngân hàng TMCP Xuất Nhập Khẩu Việt Nam (Eximbank)' },
  EXIMBANK: { code: 'EIB', name: 'Ngân hàng TMCP Xuất Nhập Khẩu Việt Nam (Eximbank)' },
  '970431': { code: 'EIB', name: 'Ngân hàng TMCP Xuất Nhập Khẩu Việt Nam (Eximbank)' },
  LPB: { code: 'LPB', name: 'Ngân hàng TMCP Lộc Phát Việt Nam (LPBank)' },
  LPBANK: { code: 'LPB', name: 'Ngân hàng TMCP Lộc Phát Việt Nam (LPBank)' },
  '970449': { code: 'LPB', name: 'Ngân hàng TMCP Lộc Phát Việt Nam (LPBank)' },
  SEAB: { code: 'SEAB', name: 'Ngân hàng TMCP Đông Nam Á (SeABank)' },
  SEABANK: { code: 'SEAB', name: 'Ngân hàng TMCP Đông Nam Á (SeABank)' },
  '970440': { code: 'SEAB', name: 'Ngân hàng TMCP Đông Nam Á (SeABank)' },
  VBA: { code: 'VBA', name: 'Ngân hàng Nông nghiệp và Phát triển Nông thôn (Agribank)' },
  AGRIBANK: { code: 'VBA', name: 'Ngân hàng Nông nghiệp và Phát triển Nông thôn (Agribank)' },
  '970405': { code: 'VBA', name: 'Ngân hàng Nông nghiệp và Phát triển Nông thôn (Agribank)' },
  CAKE: { code: 'CAKE', name: 'Ngân hàng số CAKE by VPBank' },
  '546034': { code: 'CAKE', name: 'Ngân hàng số CAKE by VPBank' },
  TIMO: { code: 'TIMO', name: 'Ngân hàng số Timo by BVBank' },
  '963388': { code: 'TIMO', name: 'Ngân hàng số Timo by BVBank' },
};

function isUniqueViolation(err) {
  const num = err?.number ?? err?.originalError?.info?.number;
  return SQL_UNIQUE_VIOLATION_NUMBERS.has(num);
}

function sha256(value) {
  return crypto.createHash('sha256').update(String(value)).digest();
}

/** Constant-time string comparison (hashes both sides so lengths never leak). */
function safeEqualStrings(a, b) {
  return crypto.timingSafeEqual(sha256(a), sha256(b));
}

function headerValue(headers, name) {
  const v = headers?.[name.toLowerCase()];
  return Array.isArray(v) ? v[0] : v;
}

class SepayService {
  /**
   * Generate a unique payment code: PREFIX + 10 random digits (e.g. VS1234567890).
   * Uniqueness is checked in DB (inside the caller's transaction when provided);
   * the filtered unique index uq_orders_payment_code is the final guarantee.
   */
  async generatePaymentCode(transaction = null) {
    const prefix = config.sepay.paymentPrefix;
    for (let attempt = 0; attempt < 8; attempt++) {
      const digits = String(crypto.randomInt(0, 10 ** PAYMENT_CODE_DIGITS)).padStart(PAYMENT_CODE_DIGITS, '0');
      const candidate = `${prefix}${digits}`;
      let exists;
      if (transaction) {
        const req = new sql.Request(transaction);
        req.input('code', candidate);
        exists = (await req.query('SELECT 1 AS hit FROM orders WHERE payment_code = @code')).recordset.length > 0;
      } else {
        exists = (await query('SELECT 1 AS hit FROM orders WHERE payment_code = @code', { code: candidate })).recordset.length > 0;
      }
      if (!exists) return candidate;
    }
    throw new Error('Không thể tạo mã thanh toán duy nhất. Vui lòng thử lại.');
  }

  /**
   * Resolve and validate SEPAY_BANK_CODE against VietQR/NAPAS bank codes (never infer bank from account number).
   */
  resolveBankInfo(rawBankCode = config.sepay.bankCode, bankAccount = config.sepay.bankAccount) {
    const raw = String(rawBankCode || '').trim();
    const acc = String(bankAccount || '').trim();
    if (!raw) {
      return { valid: false, bankCode: '', bankName: '', error: 'Thiếu mã ngân hàng (SEPAY_BANK_CODE).' };
    }
    if (acc && raw === acc) {
      return {
        valid: false,
        bankCode: '',
        bankName: '',
        error: 'SEPAY_BANK_CODE đang bị cấu hình trùng số tài khoản. Vui lòng nhập mã ngân hàng VietQR hợp lệ (VD: MB, VCB, TCB, ACB, BIDV, TPB...).',
      };
    }
    const key = raw.toUpperCase();
    const known = VIETQR_BANKS[key];
    if (known) {
      return { valid: true, bankCode: known.code, bankName: known.name, error: null };
    }
    // Reject purely numeric values that are not a 6-digit NAPAS BIN (prevents account numbers slipping through).
    if (/^\d+$/.test(key) && !/^\d{6}$/.test(key)) {
      return {
        valid: false,
        bankCode: '',
        bankName: '',
        error: 'SEPAY_BANK_CODE không đúng định dạng mã ngân hàng hoặc mã BIN 6 chữ số.',
      };
    }
    if (!/^[A-Z0-9]{2,15}$/.test(key)) {
      return { valid: false, bankCode: '', bankName: '', error: 'SEPAY_BANK_CODE chứa ký tự không hợp lệ.' };
    }
    return { valid: true, bankCode: key, bankName: key, error: null };
  }

  /**
   * Build VietQR image URL. Amount MUST come from orders.total_amount stored in DB (never from client).
   * Strictly disabled in NODE_ENV=test to prevent generating scannable real-money QR codes.
   */
  generateQrUrl({ amount, paymentCode }) {
    if (config.sepay.isTestMode) {
      throw new Error('Chế độ TEST MODE không cho phép tạo mã VietQR thanh toán thật.');
    }
    const acc = config.sepay.bankAccount;
    const bankInfo = this.resolveBankInfo(config.sepay.bankCode, acc);
    if (!acc || !bankInfo.valid) {
      throw new Error(bankInfo.error || 'Cấu hình ngân hàng SePay chưa đầy đủ (SEPAY_BANK_ACCOUNT / SEPAY_BANK_CODE).');
    }
    const amt = Number(amount);
    if (!Number.isSafeInteger(amt) || amt <= 0) {
      throw new Error('Số tiền thanh toán không hợp lệ.');
    }
    if (!paymentCode) {
      throw new Error('Thiếu mã thanh toán.');
    }
    const url = new URL(VIETQR_IMG_URL);
    url.searchParams.set('acc', acc);
    url.searchParams.set('bank', bankInfo.bankCode);
    url.searchParams.set('amount', String(amt));
    url.searchParams.set('des', String(paymentCode));
    return url.toString();
  }

  getOrderExpirationMeta(order, nowUtc = new Date()) {
    const expireMinutes = config.sepay.paymentExpireMinutes;
    const createdMs = new Date(order.created_at).getTime();
    const nowMs = new Date(nowUtc).getTime();
    const safeCreatedMs = Number.isNaN(createdMs) ? nowMs : createdMs;
    const expiresAt = new Date(safeCreatedMs + expireMinutes * 60 * 1000);
    const remainingSeconds = Math.max(0, Math.floor((expiresAt.getTime() - nowMs) / 1000));
    const expired = order.payment_method === 'BANK_TRANSFER'
      && order.payment_status === 'UNPAID'
      && (order.order_status === 'CANCELLED' || nowMs >= expiresAt.getTime());
    return {
      expireMinutes,
      expiresAt: expiresAt.toISOString(),
      remainingSeconds: order.payment_status === 'PAID' || order.order_status === 'CANCELLED' ? 0 : remainingSeconds,
      expired,
    };
  }

  buildPaymentInstructions(order, nowUtc = new Date()) {
    const exp = this.getOrderExpirationMeta(order, nowUtc);
    if (config.sepay.isTestMode) {
      // TEST MODE: never call VietQR and never expose LIVE bank account / bank code / account holder.
      return {
        isTestMode: true,
        bankCode: '',
        bankName: '',
        bankAccount: '',
        accountName: '',
        paymentCode: order.payment_code,
        amount: Number(order.total_amount),
        qrUrl: null,
        qrError: null,
        expireMinutes: exp.expireMinutes,
        expiresAt: exp.expiresAt,
        remainingSeconds: exp.remainingSeconds,
        expired: exp.expired,
      };
    }
    const bankInfo = this.resolveBankInfo(config.sepay.bankCode, config.sepay.bankAccount);
    let qrUrl = null;
    let qrError = null;
    if (bankInfo.valid && config.sepay.bankAccount) {
      try {
        qrUrl = this.generateQrUrl({ amount: order.total_amount, paymentCode: order.payment_code });
      } catch (err) {
        qrError = err.message;
      }
    } else {
      qrError = bankInfo.error || 'Cấu hình ngân hàng SePay chưa đầy đủ.';
    }
    return {
      isTestMode: false,
      bankCode: bankInfo.valid ? bankInfo.bankCode : '',
      bankName: bankInfo.valid ? bankInfo.bankName : '',
      bankAccount: config.sepay.bankAccount,
      accountName: config.sepay.accountName,
      paymentCode: order.payment_code,
      amount: Number(order.total_amount),
      qrUrl,
      qrError,
      expireMinutes: exp.expireMinutes,
      expiresAt: exp.expiresAt,
      remainingSeconds: exp.remainingSeconds,
      expired: exp.expired,
    };
  }

  _verifyHmac({ rawBody, headers, now }) {
    const secret = config.sepay.webhookSecret;
    if (!secret) return { ok: false, code: 'NOT_CONFIGURED' };

    const signatureHeader = headerValue(headers, 'x-sepay-signature');
    const timestampHeader = headerValue(headers, 'x-sepay-timestamp');
    if (!signatureHeader) return { ok: false, code: 'MISSING_SIGNATURE' };
    if (!timestampHeader) return { ok: false, code: 'MISSING_TIMESTAMP' };

    const tsRaw = String(timestampHeader).trim();
    if (!/^\d{9,13}$/.test(tsRaw)) return { ok: false, code: 'BAD_TIMESTAMP' };
    const tsNum = Number(tsRaw);
    const tsSeconds = tsNum > 1e12 ? Math.floor(tsNum / 1000) : tsNum;
    const nowSeconds = Math.floor(now / 1000);
    if (Math.abs(nowSeconds - tsSeconds) > config.sepay.webhookToleranceSeconds) {
      return { ok: false, code: 'TIMESTAMP_EXPIRED' };
    }

    const provided = String(signatureHeader).trim().replace(/^sha256=/i, '').toLowerCase();
    if (!/^[0-9a-f]{64}$/.test(provided)) return { ok: false, code: 'BAD_SIGNATURE' };

    // HMAC_SHA256(timestamp + "." + rawBody, secret) over the exact received bytes.
    const expected = crypto
      .createHmac('sha256', secret)
      .update(`${tsRaw}.`)
      .update(rawBody)
      .digest();
    const providedBuf = Buffer.from(provided, 'hex');
    if (providedBuf.length !== expected.length || !crypto.timingSafeEqual(providedBuf, expected)) {
      return { ok: false, code: 'BAD_SIGNATURE' };
    }
    return { ok: true, code: 'OK', method: 'hmac' };
  }

  _verifyApiKey({ headers }) {
    const expected = config.sepay.webhookApiKey;
    if (!expected) return { ok: false, code: 'NOT_CONFIGURED' };
    const auth = headerValue(headers, 'authorization');
    if (typeof auth !== 'string') return { ok: false, code: 'MISSING_API_KEY' };
    const trimmed = auth.trim();
    if (!/^apikey\s/i.test(trimmed)) return { ok: false, code: 'MISSING_API_KEY' };
    const providedKey = trimmed.slice(6).trim();
    if (!providedKey) return { ok: false, code: 'MISSING_API_KEY' };
    if (!safeEqualStrings(providedKey, expected)) return { ok: false, code: 'BAD_API_KEY' };
    return { ok: true, code: 'OK', method: 'apikey' };
  }

  /**
   * Authenticate a webhook request. Fail-closed: with no valid configuration or credentials it never returns ok.
   * @param {{ rawBody: Buffer, headers: object, now?: number }} input
   * @returns {{ ok: boolean, code: string, method?: string }}
   */
  verifyWebhookSignature({ rawBody, headers, now = Date.now() }) {
    const mode = config.sepay.webhookAuth;
    if (!Buffer.isBuffer(rawBody) || rawBody.length === 0) {
      return { ok: false, code: 'EMPTY_BODY' };
    }
    if (mode === 'hmac') return this._verifyHmac({ rawBody, headers, now });
    if (mode === 'apikey') return this._verifyApiKey({ headers });
    if (mode === 'either') {
      const viaKey = this._verifyApiKey({ headers });
      if (viaKey.ok) return viaKey;
      const viaHmac = this._verifyHmac({ rawBody, headers, now });
      if (viaHmac.ok) return viaHmac;
      // Report the more specific failure (prefer one whose credential is actually configured)
      return viaHmac.code === 'NOT_CONFIGURED' ? viaKey : viaHmac;
    }
    return { ok: false, code: 'NOT_CONFIGURED' };
  }

  /**
   * Validate and normalise SePay payload. Never trusts types blindly.
   */
  validateWebhookPayload(payload) {
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      return { valid: false, reason: 'PAYLOAD_NOT_OBJECT' };
    }

    const idRaw = payload.id;
    const id = typeof idRaw === 'string' && /^\d{1,15}$/.test(idRaw.trim()) ? Number(idRaw.trim()) : idRaw;
    if (!Number.isSafeInteger(id) || id <= 0) return { valid: false, reason: 'INVALID_ID' };

    const transferType = typeof payload.transferType === 'string' ? payload.transferType.trim().toLowerCase() : '';
    if (transferType !== 'in' && transferType !== 'out') return { valid: false, reason: 'INVALID_TRANSFER_TYPE' };

    const amountRaw = payload.transferAmount;
    const amount = typeof amountRaw === 'string' && /^\d{1,15}$/.test(amountRaw.trim()) ? Number(amountRaw.trim()) : amountRaw;
    if (!Number.isSafeInteger(amount) || amount < 0) return { valid: false, reason: 'INVALID_AMOUNT' };

    const accountNumber = payload.accountNumber === undefined || payload.accountNumber === null ? '' : String(payload.accountNumber).trim();
    if (!accountNumber || accountNumber.length > 50) return { valid: false, reason: 'INVALID_ACCOUNT_NUMBER' };

    const optionalString = (v, max) => (v === undefined || v === null ? null : String(v).trim().slice(0, max) || null);

    let transactionDate = null;
    if (typeof payload.transactionDate === 'string') {
      const m = payload.transactionDate.trim().match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}:\d{2})$/);
      if (m) {
        // SePay transactionDate is Vietnam local time (UTC+7); stored as UTC.
        const d = new Date(`${m[1]}T${m[2]}+07:00`);
        if (!Number.isNaN(d.getTime())) transactionDate = d;
      }
    }

    return {
      valid: true,
      data: {
        id,
        gateway: optionalString(payload.gateway, 100),
        transactionDate,
        accountNumber,
        code: optionalString(payload.code, 64),
        content: optionalString(payload.content, 500),
        transferType,
        transferAmount: amount,
        referenceCode: optionalString(payload.referenceCode, 100),
      },
    };
  }

  /**
   * Extract and cross-check payment code from flat SePay payload (code + content).
   * - Uses configured SEPAY_PAYMENT_PREFIX (escaped for RegExp safety) + exact 10 digits.
   * - Never scans description (avoids duplication with content).
   * - Rejects ambiguous multi-code content and code-vs-content mismatches.
   */
  extractPaymentCode({ code, content } = {}) {
    const prefix = config.sepay.paymentPrefix;
    const escapedPrefix = prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const exactRe = new RegExp(`^${escapedPrefix}\\d{${PAYMENT_CODE_DIGITS}}$`, 'i');
    const tokenRe = new RegExp(`(?<![A-Z0-9])${escapedPrefix}\\d{${PAYMENT_CODE_DIGITS}}(?![A-Z0-9])`, 'gi');

    const rawCode = code === undefined || code === null ? '' : String(code).trim();
    const rawContent = content === undefined || content === null ? '' : String(content);

    const contentMatches = rawContent.match(tokenRe) || [];
    const uniqueContentCodes = [...new Set(contentMatches.map((m) => m.toUpperCase()))];
    if (uniqueContentCodes.length > 1) {
      return { ok: false, code: null, reason: 'AMBIGUOUS_PAYMENT_CODE' };
    }

    if (rawCode) {
      if (!exactRe.test(rawCode)) {
        return { ok: false, code: null, reason: 'INVALID_PAYMENT_CODE_FORMAT' };
      }
      const normalizedCode = rawCode.toUpperCase();
      if (uniqueContentCodes.length === 1 && uniqueContentCodes[0] !== normalizedCode) {
        return { ok: false, code: null, reason: 'PAYMENT_CODE_MISMATCH' };
      }
      return { ok: true, code: normalizedCode, source: 'code', reason: null };
    }

    if (uniqueContentCodes.length === 1) {
      return { ok: true, code: uniqueContentCodes[0], source: 'content', reason: null };
    }

    return { ok: false, code: null, reason: 'NO_PAYMENT_CODE' };
  }

  /**
   * Determine whether a bank transfer occurred within the order's payment window.
   * Uses bank transactionDate (UTC, converted from SePay's Vietnam UTC+7) when it is
   * plausible relative to order creation and dbNow; otherwise falls back to dbNow.
   */
  isTransactionWithinWindow({ createdAt, expireMinutes = config.sepay.paymentExpireMinutes, transactionDate, dbNow = new Date() }) {
    const createdMs = new Date(createdAt).getTime();
    const dbNowMs = new Date(dbNow).getTime();
    const expiresAtMs = createdMs + expireMinutes * 60 * 1000;
    const txnMs = transactionDate ? new Date(transactionDate).getTime() : Number.NaN;
    const hasPlausibleTxnDate = !Number.isNaN(txnMs)
      && txnMs >= createdMs - 60 * 1000
      && txnMs <= dbNowMs + 5 * 60 * 1000;

    if (hasPlausibleTxnDate) {
      return { withinWindow: txnMs <= expiresAtMs, basis: 'transaction_date', expiresAtMs };
    }
    return { withinWindow: dbNowMs < expiresAtMs, basis: 'db_now', expiresAtMs };
  }

  async _evaluateAndConfirmInTransaction({ transaction, rowId, data, expectedAccount, isReconciliation = false }) {
    const finish = async (status, reason, orderId = null, resolvedCode = null) => {
      const upd = new sql.Request(transaction);
      upd.input('rowId', rowId);
      upd.input('status', status);
      upd.input('reason', reason);
      upd.input('orderId', orderId);
      upd.input('resolvedCode', sql.NVarChar(64), resolvedCode);
      await upd.query(`
        UPDATE sepay_transactions
        SET processing_status = @status,
            rejection_reason = @reason,
            order_id = @orderId,
            payment_code = COALESCE(@resolvedCode, payment_code)
        WHERE id = @rowId
      `);
      await transaction.commit();
      return { outcome: status, reason, orderId };
    };

    if (data.transferType !== 'in') {
      return await finish('IGNORED', 'TRANSFER_OUT', null);
    }
    if (expectedAccount && data.accountNumber !== expectedAccount) {
      return await finish('REJECTED', 'ACCOUNT_MISMATCH', null);
    }

    const extracted = this.extractPaymentCode({ code: data.code, content: data.content });
    if (!extracted.ok) {
      return await finish('REJECTED', extracted.reason, null);
    }
    const paymentCode = extracted.code;

    const orderReq = new sql.Request(transaction);
    orderReq.input('code', paymentCode);
    const orderRes = await orderReq.query(`
      SELECT id, user_id, order_code, payment_method, payment_status, order_status, total_amount, created_at, SYSUTCDATETIME() AS db_now
      FROM orders WITH (UPDLOCK, ROWLOCK)
      WHERE payment_code = @code
    `);
    if (orderRes.recordset.length === 0) {
      return await finish('REJECTED', 'ORDER_NOT_FOUND', null, paymentCode);
    }

    const order = orderRes.recordset[0];
    if (order.payment_method !== 'BANK_TRANSFER') {
      return await finish('REJECTED', 'NOT_BANK_TRANSFER_ORDER', order.id, paymentCode);
    }

    if (order.order_status === 'CANCELLED') {
      const expHistReq = new sql.Request(transaction);
      expHistReq.input('orderId', order.id);
      const expHistRes = await expHistReq.query(`
        SELECT TOP 1 id FROM order_status_histories
        WHERE order_id = @orderId AND new_status = 'CANCELLED' AND note LIKE N'%quá thời hạn thanh toán%'
      `);
      const isExpiredCancel = expHistRes.recordset.length > 0;
      if (isExpiredCancel) {
        const lateHistReq = new sql.Request(transaction);
        lateHistReq.input('orderId', order.id);
        lateHistReq.input('userId', order.user_id);
        lateHistReq.input('note', `[SEPAY LATE PAYMENT] Nhận chuyển khoản đến muộn sau khi đơn hết hạn (giao dịch #${data.id}, ${data.transferAmount} VND) — CẦN ADMIN XỬ LÝ THỦ CÔNG.`);
        await lateHistReq.query(`
          INSERT INTO order_status_histories (order_id, changed_by, previous_status, new_status, note)
          VALUES (@orderId, @userId, 'CANCELLED', 'CANCELLED', @note)
        `);
        return await finish('REJECTED', 'LATE_PAYMENT_MANUAL_REVIEW', order.id, paymentCode);
      }
      return await finish('REJECTED', 'ORDER_CANCELLED', order.id, paymentCode);
    }
    if (order.payment_status !== 'UNPAID') {
      return await finish('REJECTED', 'ORDER_ALREADY_PAID', order.id, paymentCode);
    }

    const winCheck = this.isTransactionWithinWindow({
      createdAt: order.created_at,
      expireMinutes: config.sepay.paymentExpireMinutes,
      transactionDate: data.transactionDate,
      dbNow: order.db_now,
    });
    if (!winCheck.withinWindow) {
      const lateHistReq = new sql.Request(transaction);
      lateHistReq.input('orderId', order.id);
      lateHistReq.input('userId', order.user_id);
      lateHistReq.input('status', order.order_status);
      lateHistReq.input('note', `[SEPAY LATE PAYMENT] Nhận chuyển khoản quá hạn (giao dịch #${data.id}, ${data.transferAmount} VND) — KHÔNG tự động xác nhận, CẦN ADMIN XỬ LÝ THỦ CÔNG.`);
      await lateHistReq.query(`
        INSERT INTO order_status_histories (order_id, changed_by, previous_status, new_status, note)
        VALUES (@orderId, @userId, @status, @status, @note)
      `);
      return await finish('REJECTED', 'LATE_PAYMENT_MANUAL_REVIEW', order.id, paymentCode);
    }
    if (Number(order.total_amount) !== data.transferAmount) {
      return await finish('REJECTED', 'AMOUNT_MISMATCH', order.id, paymentCode);
    }

    // Confirm payment (guarded UPDATE)
    const payReq = new sql.Request(transaction);
    payReq.input('orderId', order.id);
    const payRes = await payReq.query(`
      UPDATE orders
      SET payment_status = 'PAID', updated_at = SYSUTCDATETIME()
      WHERE id = @orderId AND payment_status = 'UNPAID' AND order_status <> 'CANCELLED'
    `);
    if (payRes.rowsAffected[0] !== 1) {
      return await finish('REJECTED', 'ORDER_STATE_CHANGED', order.id, paymentCode);
    }

    const histReq = new sql.Request(transaction);
    histReq.input('orderId', order.id);
    histReq.input('userId', order.user_id);
    histReq.input('status', order.order_status);
    const note = isReconciliation
      ? `[SEPAY REPLAY RECONCILIATION] Khôi phục từ giao dịch REJECTED (NO_PAYMENT_CODE) trước đó và xác nhận thanh toán (giao dịch #${data.id}, ${data.transferAmount} VND).`
      : `SePay xác nhận thanh toán chuyển khoản (giao dịch #${data.id}, ${data.transferAmount} VND).`;
    histReq.input('note', note);
    await histReq.query(`
      INSERT INTO order_status_histories (order_id, changed_by, previous_status, new_status, note)
      VALUES (@orderId, @userId, @status, @status, @note)
    `);

    const finalReason = isReconciliation ? 'RECONCILED_FROM_NO_PAYMENT_CODE' : null;
    return await finish('PROCESSED', finalReason, order.id, paymentCode);
  }

  /**
   * Handle replay of an existing sepay_transaction_id safely without deleting rows or dropping UNIQUE constraints.
   * Only REJECTED rows caused by NO_PAYMENT_CODE (with order_id NULL) may be reconciled on an authenticated replay.
   */
  async _handleDuplicateTransaction(data, expectedAccount) {
    const pool = await getPool();
    const transaction = new sql.Transaction(pool);
    await transaction.begin();
    try {
      const existingReq = new sql.Request(transaction);
      existingReq.input('txnId', sql.BigInt, data.id);
      const existingRes = await existingReq.query(`
        SELECT id, order_id, processing_status, rejection_reason
        FROM sepay_transactions WITH (UPDLOCK, ROWLOCK)
        WHERE sepay_transaction_id = @txnId
      `);
      const existing = existingRes.recordset[0];
      if (!existing) {
        await transaction.rollback();
        return { outcome: 'DUPLICATE', reason: 'ALREADY_RECEIVED', orderId: null };
      }
      if (existing.processing_status === 'PROCESSED') {
        await transaction.commit();
        return { outcome: 'DUPLICATE', reason: 'ALREADY_PROCESSED', orderId: existing.order_id };
      }
      if (existing.processing_status === 'IGNORED') {
        await transaction.commit();
        return { outcome: 'DUPLICATE', reason: 'ALREADY_IGNORED', orderId: existing.order_id };
      }
      const canReconcile = existing.processing_status === 'REJECTED'
        && existing.rejection_reason === 'NO_PAYMENT_CODE'
        && existing.order_id === null;
      if (!canReconcile) {
        await transaction.commit();
        return { outcome: 'DUPLICATE', reason: 'ALREADY_RECEIVED', orderId: existing.order_id };
      }
      return await this._evaluateAndConfirmInTransaction({
        transaction,
        rowId: existing.id,
        data,
        expectedAccount,
        isReconciliation: true,
      });
    } catch (err) {
      try {
        await transaction.rollback();
      } catch (_) {}
      throw err;
    }
  }

  /**
   * Process one validated incoming transaction atomically and idempotently.
   * Outcomes: PROCESSED | REJECTED | IGNORED | DUPLICATE. All except DB errors mean "acknowledge to SePay".
   */
  async processIncomingTransaction(data, rawPayload) {
    const expectedAccount = config.sepay.bankAccount;
    if (!config.sepay.isTestMode && !expectedAccount) {
      // Configuration problem in LIVE/dev: throw (HTTP 500 => SePay retries) instead of burning the transaction id as REJECTED.
      throw new Error('SEPAY_BANK_ACCOUNT chưa được cấu hình.');
    }

    const pool = await getPool();
    const transaction = new sql.Transaction(pool);
    await transaction.begin();

    let claimed = false;
    try {
      // 1. Claim transaction id (DB-level idempotency; concurrent duplicates block here until the first commits).
      const claimReq = new sql.Request(transaction);
      claimReq.input('txnId', sql.BigInt, data.id);
      claimReq.input('gateway', sql.NVarChar(100), data.gateway);
      claimReq.input('account', sql.NVarChar(50), data.accountNumber);
      claimReq.input('code', sql.NVarChar(64), data.code);
      claimReq.input('type', sql.NVarChar(10), data.transferType);
      claimReq.input('amount', sql.Decimal(15, 0), data.transferAmount);
      claimReq.input('ref', sql.NVarChar(100), data.referenceCode);
      claimReq.input('txnDate', sql.DateTime2, data.transactionDate);
      claimReq.input('raw', sql.NVarChar(sql.MAX), rawPayload);
      const claimRes = await claimReq.query(`
        INSERT INTO sepay_transactions (
          sepay_transaction_id, gateway, account_number, payment_code, transfer_type,
          transfer_amount, reference_code, transaction_date, raw_payload, processing_status, rejection_reason
        )
        OUTPUT INSERTED.id
        VALUES (@txnId, @gateway, @account, @code, @type, @amount, @ref, @txnDate, @raw, 'REJECTED', 'EVALUATING')
      `);
      claimed = true;
      const rowId = claimRes.recordset[0].id;

      return await this._evaluateAndConfirmInTransaction({
        transaction,
        rowId,
        data,
        expectedAccount,
        isReconciliation: false,
      });
    } catch (err) {
      try {
        await transaction.rollback();
      } catch (_) {
        // transaction already completed or aborted
      }
      if (!claimed && isUniqueViolation(err)) {
        return await this._handleDuplicateTransaction(data, expectedAccount);
      }
      throw err;
    }
  }

  /**
   * Payment status for the order owner only (user isolation enforced in SQL).
   * Uses SQL Server SYSUTCDATETIME() as the single source of truth for expiration.
   */
  async getPaymentStatus(orderId, userId) {
    const res = await query(
      `SELECT id, order_code, payment_method, payment_status, order_status, created_at, SYSUTCDATETIME() AS db_now
       FROM orders WHERE id = @orderId AND user_id = @userId`,
      { orderId, userId }
    );
    const row = res.recordset[0];
    if (!row) return null;
    const exp = this.getOrderExpirationMeta(row, row.db_now);
    return {
      orderId: row.id,
      orderCode: row.order_code,
      paymentMethod: row.payment_method,
      paymentStatus: row.payment_status,
      orderStatus: row.order_status,
      paid: row.payment_status === 'PAID',
      cancelled: row.order_status === 'CANCELLED',
      expired: exp.expired,
      expiresAt: exp.expiresAt,
      remainingSeconds: exp.remainingSeconds,
      expireMinutes: exp.expireMinutes,
    };
  }
}

module.exports = new SepayService();
module.exports.isUniqueViolation = isUniqueViolation;
