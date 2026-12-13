const { createClient } = require('redis');
const config = require('./app.config');

/**
 * Initialize a persistent Redis session store (connect-redis + redis) for Production.
 * - Fail-closed: validates REDIS_URL and verifies live connection + PING before app accepts traffic.
 * - Never logs REDIS_URL, passwords, hostnames, or session payloads.
 */
async function createRedisSessionStore(options = {}) {
  const redisUrl = options.redisUrl !== undefined ? String(options.redisUrl || '').trim() : config.redis.url;
  if (!redisUrl) {
    throw new Error('[SECURITY CRITICAL]: REDIS_URL is required to initialize Redis session store in production.');
  }
  if (!/^rediss?:\/\//i.test(redisUrl)) {
    throw new Error('[SECURITY CRITICAL]: REDIS_URL must use redis:// or rediss:// scheme.');
  }

  const prefix = options.prefix || config.redis.prefix;
  const ttlSeconds = Number.isInteger(options.ttlSeconds) && options.ttlSeconds > 0
    ? options.ttlSeconds
    : config.session.ttlSeconds;
  const connectTimeoutMs = Number.isInteger(options.connectTimeoutMs) && options.connectTimeoutMs > 0
    ? options.connectTimeoutMs
    : config.redis.connectTimeoutMs;

  let hasConnectedOnce = false;
  const client = typeof options.clientFactory === 'function'
    ? options.clientFactory({ url: redisUrl, connectTimeoutMs })
    : createClient({
        url: redisUrl,
        socket: {
          connectTimeout: connectTimeoutMs,
          reconnectStrategy: (retries) => {
            // Fail-closed fast on initial boot; auto-reconnect with backoff only after a healthy connection existed.
            if (!hasConnectedOnce) return false;
            if (retries > 20) return new Error('REDIS_RECONNECT_EXHAUSTED');
            return Math.min(retries * 200, 3000);
          },
        },
      });

  if (typeof client.on === 'function') {
    client.on('error', (err) => {
      const code = err?.code || err?.name || 'REDIS_ERROR';
      console.error(JSON.stringify({ event: 'redis_session_error', code, timestampUtc: new Date().toISOString() }));
    });
    client.on('reconnecting', () => {
      console.warn(JSON.stringify({ event: 'redis_session_reconnecting', timestampUtc: new Date().toISOString() }));
    });
    client.on('ready', () => {
      hasConnectedOnce = true;
      console.info(JSON.stringify({ event: 'redis_session_ready', timestampUtc: new Date().toISOString() }));
    });
  }

  try {
    await client.connect();
    await client.ping();
  } catch (err) {
    try {
      if (client.isOpen) await client.disconnect();
    } catch (_) {}
    const code = err?.code || err?.name || 'REDIS_CONNECT_FAILED';
    throw new Error(`[SECURITY CRITICAL]: Failed to connect to Redis session store (${code}). Production startup aborted.`);
  }

  const { RedisStore } = await import('connect-redis');
  const store = new RedisStore({
    client,
    prefix,
    ttl: ttlSeconds,
  });

  return {
    store,
    client,
    prefix,
    ttlSeconds,
    ping: async () => {
      const pong = await client.ping();
      if (pong !== 'PONG') throw new Error('REDIS_PING_INVALID');
      return pong;
    },
    close: async () => {
      try {
        if (client.isOpen) {
          await client.quit();
        }
      } catch (_) {
        try {
          if (client.isOpen) await client.disconnect();
        } catch (__) {}
      }
    },
  };
}

module.exports = {
  createRedisSessionStore,
};
