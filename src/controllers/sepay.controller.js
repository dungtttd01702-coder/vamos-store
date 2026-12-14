const crypto = require('crypto');
const sepayService = require('../services/sepay.service');

class SepayController {
  /**
   * POST /webhook/sepay  (mounted BEFORE express.json / session / CSRF; req.body is the raw Buffer)
   * 200 {"success":true} = acknowledged (processed, duplicate, ignored, or logged for reconciliation)
   * 4xx = rejected request (SePay must not treat as delivered)   5xx = transient failure (SePay retries)
   */
  async handleWebhook(req, res) {
    const correlationId = crypto.randomUUID();
    const receivedAt = new Date().toISOString();
    const startMs = Date.now();
    const signaturePresent = Boolean(req.headers['x-sepay-signature']);
    const timestampPresent = Boolean(req.headers['x-sepay-timestamp']);
    const apiKeyPresent = Boolean(req.headers['authorization']);

    const logOutcome = (httpStatus, extra = {}) => {
      // Never log raw body, secrets, signatures, API keys, account numbers, or sender personal data.
      console.info(JSON.stringify({
        event: 'sepay_webhook_delivery',
        correlationId,
        receivedAt,
        durationMs: Date.now() - startMs,
        httpStatus,
        signaturePresent,
        timestampPresent,
        apiKeyPresent,
        ...extra,
      }));
    };

    const rawBody = req.body;
    if (!Buffer.isBuffer(rawBody) || rawBody.length === 0) {
      logOutcome(400, { hmacValid: false, outcome: 'BAD_REQUEST', reason: 'EMPTY_OR_NON_RAW_BODY' });
      return res.status(400).json({ success: false, message: 'Invalid request body' });
    }

    const auth = sepayService.verifyWebhookSignature({ rawBody, headers: req.headers });
    if (!auth.ok) {
      const status = auth.code === 'NOT_CONFIGURED' ? 503 : 401;
      console.warn(`[SePay Webhook]: authentication rejected (${auth.code})`);
      logOutcome(status, { hmacValid: false, authMethod: auth.method || null, outcome: 'AUTH_FAILED', reason: auth.code });
      return res.status(status).json({ success: false, message: 'Unauthorized' });
    }

    const hmacValid = auth.method === 'hmac';
    let payload;
    const rawText = rawBody.toString('utf8');
    try {
      payload = JSON.parse(rawText);
    } catch (_) {
      logOutcome(400, { hmacValid, authMethod: auth.method, outcome: 'BAD_REQUEST', reason: 'INVALID_JSON' });
      return res.status(400).json({ success: false, message: 'Invalid JSON' });
    }

    const validation = sepayService.validateWebhookPayload(payload);
    if (!validation.valid) {
      console.warn(`[SePay Webhook]: payload rejected (${validation.reason})`);
      logOutcome(400, { hmacValid, authMethod: auth.method, outcome: 'BAD_PAYLOAD', reason: validation.reason });
      return res.status(400).json({ success: false, message: 'Invalid payload' });
    }

    const rawIdStr = typeof validation.data.id === 'number' || typeof validation.data.id === 'string'
      ? String(validation.data.id).trim()
      : '';
    const parsedId = /^\d{1,15}$/.test(rawIdStr) ? Number(rawIdStr) : Number.NaN;
    const safeTransactionId = Number.isSafeInteger(parsedId) && parsedId > 0 ? parsedId : 0;

    try {
      const result = await sepayService.processIncomingTransaction(validation.data, rawText);
      const safeReason = result.reason ? String(result.reason).replace(/[\r\n]/g, '') : null;
      if (result.outcome === 'REJECTED') {
        console.warn(`[SePay Webhook]: transaction ${safeTransactionId} logged for reconciliation (${safeReason || 'UNKNOWN'})`);
      }
      logOutcome(200, {
        hmacValid,
        authMethod: auth.method,
        transactionId: safeTransactionId,
        outcome: result.outcome,
        reason: safeReason,
        orderId: result.orderId || null,
      });
      return res.status(200).json({ success: true });
    } catch (error) {
      console.error('[SePay Webhook]: processing error:', error.message);
      logOutcome(500, {
        hmacValid,
        authMethod: auth.method,
        transactionId: safeTransactionId,
        outcome: 'INTERNAL_ERROR',
      });
      return res.status(500).json({ success: false, message: 'Internal error' });
    }
  }
}

module.exports = new SepayController();
