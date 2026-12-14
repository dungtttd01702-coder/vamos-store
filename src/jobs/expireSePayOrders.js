/**
 * VAMOS STORE — SePay Unpaid Bank Transfer Expiration Job
 *
 * Concurrency & Safety:
 * - Coordinates multi-process / multi-worker runs via SQL Server sp_getapplock (Session-scoped)
 * - Delegates each overdue order to orderService.expireSingleBankTransferOrder() (UPDLOCK + ROWLOCK + ACID)
 * - Never exposes secrets, credentials, or PII in structured logs
 * - Safe to import in tests (CLI auto-executes only when require.main === module)
 */

require('dotenv').config();
const crypto = require('node:crypto');
const os = require('node:os');
const sql = require('mssql');
const appConfig = require('../config/app.config');
const { validateDatabaseConnection } = require('../config/db-guard');
const { closePool } = require('../config/database');
const orderService = require('../services/order.service');
const { sanitizeErrorSummary } = require('./processLoyaltyCycle');

const APPLOCK_RESOURCE = 'VAMOS_SEPAY_EXPIRATION_WORKER_LOCK';
const JOB_NAME = 'sepay-payment-expiration';

async function acquireSessionLock(lockTimeoutMs = 0) {
  validateDatabaseConnection(appConfig.db, process.env.NODE_ENV);
  const lockPool = new sql.ConnectionPool({
    ...appConfig.db,
    pool: { max: 1, min: 1, idleTimeoutMillis: 30000 },
  });
  lockPool.on('error', (err) => {
    console.error(JSON.stringify({
      event: 'sepay_expiration_lock_pool_error',
      errorSummary: sanitizeErrorSummary(err),
      timestampUtc: new Date().toISOString(),
    }));
  });
  await lockPool.connect();

  try {
    const req = lockPool.request();
    req.input('resource', sql.NVarChar(255), APPLOCK_RESOURCE);
    req.input('timeoutMs', sql.Int, Number.isSafeInteger(lockTimeoutMs) && lockTimeoutMs >= 0 ? lockTimeoutMs : 0);
    const res = await req.query(`
      DECLARE @lockResult INT;
      EXEC @lockResult = sp_getapplock
        @Resource = @resource,
        @LockMode = 'Exclusive',
        @LockOwner = 'Session',
        @LockTimeout = @timeoutMs;
      SELECT @lockResult AS lock_result;
    `);
    const lockResult = res.recordset[0]?.lock_result;
    if (lockResult === undefined || lockResult < 0) {
      await lockPool.close();
      return { acquired: false, lockResult, lockPool: null };
    }
    return { acquired: true, lockResult, lockPool };
  } catch (err) {
    try { await lockPool.close(); } catch (_) {}
    throw err;
  }
}

async function releaseSessionLock(lockPool) {
  if (!lockPool) return;
  try {
    if (lockPool.connected) {
      const req = lockPool.request();
      req.input('resource', sql.NVarChar(255), APPLOCK_RESOURCE);
      await req.query(`
        IF APPLOCK_MODE('public', @resource, 'Session') <> 'NoLock'
          EXEC sp_releaseapplock @Resource = @resource, @LockOwner = 'Session';
      `);
    }
  } catch (_) {
    // Best-effort release; closing the session connection automatically releases session applocks.
  } finally {
    try { await lockPool.close(); } catch (_) {}
  }
}

async function runSePayExpirationJob(options = {}) {
  const executionId = options.executionId || crypto.randomUUID();
  const instanceId = `${os.hostname()}:${process.pid}`;
  const trigger = options.trigger || 'manual';
  const startedAtMs = Date.now();
  const emitLog = typeof options.logger === 'function' ? options.logger : (entry) => console.log(JSON.stringify(entry));
  const logEnabled = options.emitStructuredLogs === true;

  const lockState = await acquireSessionLock(options.lockTimeoutMs ?? 0);
  if (!lockState.acquired) {
    const summary = {
      executionId,
      jobName: JOB_NAME,
      trigger,
      instanceId,
      skippedDueToLock: true,
      scannedCount: 0,
      expiredCount: 0,
      skippedCount: 0,
      failedCount: 0,
      expiredOrderIds: [],
      durationMs: Math.max(0, Date.now() - startedAtMs),
    };
    if (logEnabled) emitLog({ event: 'sepay_expiration_lock_skipped', ...summary });
    return summary;
  }

  try {
    const result = await orderService.expireOverdueBankTransferOrders({
      expireMinutes: options.expireMinutes,
      nowUtc: options.nowUtc,
      limit: options.limit,
      pool: options.workPool || lockState.lockPool,
      testHooks: options.testHooks,
    });

    const summary = {
      executionId,
      jobName: JOB_NAME,
      trigger,
      instanceId,
      skippedDueToLock: false,
      ...result,
      durationMs: Math.max(0, Date.now() - startedAtMs),
    };

    if (logEnabled && (result.expiredCount > 0 || result.failedCount > 0 || trigger === 'cli' || trigger === 'startup')) {
      emitLog({
        event: 'sepay_expiration_completed',
        executionId,
        trigger,
        instanceId,
        scannedCount: result.scannedCount,
        expiredCount: result.expiredCount,
        skippedCount: result.skippedCount,
        failedCount: result.failedCount,
        durationMs: summary.durationMs,
      });
    }
    return summary;
  } catch (err) {
    if (logEnabled) {
      emitLog({
        event: 'sepay_expiration_failed',
        executionId,
        trigger,
        instanceId,
        errorSummary: sanitizeErrorSummary(err),
        durationMs: Math.max(0, Date.now() - startedAtMs),
      });
    }
    throw err;
  } finally {
    await releaseSessionLock(lockState.lockPool);
  }
}

if (require.main === module) {
  runSePayExpirationJob({ trigger: 'cli', emitStructuredLogs: true })
    .then(async (summary) => {
      process.exitCode = summary.failedCount > 0 ? 1 : 0;
      await closePool();
    })
    .catch(async (err) => {
      console.error('[SEPAY EXPIRATION JOB ERROR]', sanitizeErrorSummary(err));
      process.exitCode = 1;
      await closePool();
    });
}

module.exports = {
  APPLOCK_RESOURCE,
  JOB_NAME,
  acquireSessionLock,
  releaseSessionLock,
  runSePayExpirationJob,
};
