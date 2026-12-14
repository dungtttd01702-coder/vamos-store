const express = require('express');
const config = require('../config/app.config');
const { query } = require('../config/database');

/**
 * Unauthenticated liveness & readiness health endpoints.
 * Mounted BEFORE session & CSRF so probes never create sessions or leak secrets/DB/Redis details.
 */
function createHealthRouter(options = {}) {
  const router = express.Router();
  const dbProbe = typeof options.dbProbe === 'function'
    ? options.dbProbe
    : () => query('SELECT 1 AS ok');
  const requireRedis = Boolean(options.requireRedis);
  const redisProbe = typeof options.redisProbe === 'function' ? options.redisProbe : null;

  router.get('/live', (req, res) => {
    res.set('Cache-Control', 'no-store');
    return res.status(200).json({
      status: 'ok',
      service: 'vamos-store',
      uptimeSec: Math.floor(process.uptime()),
    });
  });

  router.get('/ready', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const timeoutMs = Number.isInteger(options.timeoutMs) && options.timeoutMs > 0
      ? options.timeoutMs
      : config.app.healthReadyTimeoutMs;
    const startMs = Date.now();

    const runWithTimeout = async (fn) => {
      let timer = null;
      try {
        await Promise.race([
          Promise.resolve().then(() => fn()),
          new Promise((_, reject) => {
            timer = setTimeout(() => reject(new Error('HEALTH_READY_TIMEOUT')), timeoutMs);
            if (typeof timer.unref === 'function') timer.unref();
          }),
        ]);
        return true;
      } catch (_) {
        return false;
      } finally {
        if (timer) clearTimeout(timer);
      }
    };

    const shouldCheckRedis = requireRedis || Boolean(redisProbe);
    const [dbOk, redisOk] = await Promise.all([
      runWithTimeout(dbProbe),
      shouldCheckRedis
        ? (redisProbe ? runWithTimeout(redisProbe) : Promise.resolve(false))
        : Promise.resolve(null),
    ]);

    const allOk = dbOk && (redisOk === null || redisOk === true);
    const body = {
      status: allOk ? 'ready' : 'not_ready',
      db: dbOk ? 'up' : 'down',
    };
    if (shouldCheckRedis) {
      body.redis = redisOk ? 'up' : 'down';
    }
    if (allOk) {
      body.latencyMs = Math.max(0, Date.now() - startMs);
    }
    return res.status(allOk ? 200 : 503).json(body);
  });

  return router;
}

module.exports = createHealthRouter();
module.exports.createHealthRouter = createHealthRouter;
