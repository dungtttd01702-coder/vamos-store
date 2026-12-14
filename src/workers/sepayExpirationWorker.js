/**
 * VAMOS STORE — SePay Payment Expiration Worker
 * Runs startup catch-up + periodic sweep (default 60s) using sp_getapplock coordination.
 * Safe to run standalone (`npm run sepay:expire:worker`) or embedded in server.js.
 */

require('dotenv').config();
const { runSePayExpirationJob } = require('../jobs/expireSePayOrders');
const { sanitizeErrorSummary } = require('../jobs/processLoyaltyCycle');

const DEFAULT_POLL_MS = 60000;

function createSePayExpirationWorker(options = {}) {
  const envPollMs = Number.parseInt(process.env.SEPAY_EXPIRATION_POLL_MS, 10);
  const pollMs = Number.isInteger(options.pollMs) && options.pollMs >= 100
    ? options.pollMs
    : (Number.isInteger(envPollMs) && envPollMs >= 5000 ? envPollMs : DEFAULT_POLL_MS);
  const runJob = typeof options.runJob === 'function' ? options.runJob : runSePayExpirationJob;
  const emitStructuredLogs = options.emitStructuredLogs !== false;

  let timer = null;
  let running = false;
  let stopped = true;
  let activePromise = null;

  async function tick(trigger) {
    if (stopped || running) return null;
    running = true;
    activePromise = (async () => {
      try {
        return await runJob({
          trigger,
          emitStructuredLogs,
          expireMinutes: options.expireMinutes,
          nowUtc: options.nowUtc,
          logger: options.logger,
        });
      } catch (err) {
        console.error(JSON.stringify({
          event: 'sepay_expiration_worker_tick_error',
          trigger,
          errorSummary: sanitizeErrorSummary(err),
          timestampUtc: new Date().toISOString(),
        }));
        return null;
      } finally {
        running = false;
        activePromise = null;
      }
    })();
    return activePromise;
  }

  async function start() {
    if (process.env.NODE_ENV === 'test' && options.allowInTest !== true) {
      throw new Error('[WORKER GUARD]: SePay expiration worker auto-start is disabled in NODE_ENV=test.');
    }
    if (!stopped) return null;
    stopped = false;
    // Catch-up immediately on boot (handles orders that expired while app/worker was down)
    const startupSummary = await tick('startup');
    if (!stopped) {
      timer = setInterval(() => {
        void tick('interval');
      }, pollMs);
      if (typeof timer.unref === 'function') timer.unref();
    }
    return startupSummary;
  }

  async function stop() {
    stopped = true;
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
    if (activePromise) {
      await activePromise;
    }
  }

  return { start, stop, tick };
}

if (require.main === module) {
  const worker = createSePayExpirationWorker({ emitStructuredLogs: true });

  const handleStop = async (signal) => {
    console.log(JSON.stringify({ event: 'sepay_expiration_worker_stopping', signal, timestampUtc: new Date().toISOString() }));
    await worker.stop();
    try {
      const { closePool } = require('../config/database');
      await closePool();
    } catch (_) {}
    process.exit(0);
  };

  process.on('SIGTERM', () => { void handleStop('SIGTERM'); });
  process.on('SIGINT', () => { void handleStop('SIGINT'); });

  worker.start().catch((err) => {
    console.error('[SEPAY EXPIRATION WORKER BOOT ERROR]', sanitizeErrorSummary(err));
    process.exit(1);
  });
}

module.exports = {
  DEFAULT_POLL_MS,
  createSePayExpirationWorker,
};
