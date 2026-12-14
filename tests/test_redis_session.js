/**
 * VAMOS STORE - Phase 5B Redis Persistent Session Store Test Suite
 *
 * Part A (Contract & Fail-Closed — always runs):
 *  - Missing/invalid REDIS_URL fails closed
 *  - Unreachable Redis fails closed before traffic (no MemoryStore fallback, no secret leak)
 *  - /health/ready requires both SQL Server and Redis in production (503 on Redis error/timeout)
 *  - Genuine connect-redis RedisStore configuration (prefix 'vamos:sess:', TTL 604800s, Secure/HttpOnly/SameSite cookie)
 *  - Development/Test modes remain unaffected without Redis
 *
 * Part B (Real Redis Integration — runs ONLY when REDIS_TEST_URL points to a live Redis server):
 *  - Session persists across Express app restart
 *  - Session expires automatically via Redis TTL
 *  - Logout deletes session key from Redis
 *  - Two Express instances share the same Redis session
 *  - If no live Redis is available, Part B is explicitly reported as NOT VERIFIED (never faked with mocks).
 */

const assert = require('node:assert');
const http = require('node:http');
const { spawnSync } = require('node:child_process');
const express = require('express');
const session = require('express-session');
const { createClient } = require('redis');
const config = require('../src/config/app.config');
const { createApp } = require('../src/app');
const { createRedisSessionStore } = require('../src/config/redis-session');
const { createSuiteRunner } = require('./helpers/loyalty-test-helpers');

async function withServer(app, fn) {
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    return await fn(baseUrl);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

async function main() {
  const { asyncTest, assertSummary } = createSuiteRunner('VAMOS STORE - PHASE 5B REDIS SESSION STORE SUITE');

  // REDIS-01: Missing or invalid REDIS_URL fails closed
  await asyncTest('REDIS-01: Missing or invalid REDIS_URL fails closed without leaking credentials', async () => {
    await assert.rejects(
      () => createRedisSessionStore({ redisUrl: '' }),
      /REDIS_URL is required/i
    );
    await assert.rejects(
      () => createRedisSessionStore({ redisUrl: 'http://user:SUPER_SECRET_PASS@127.0.0.1:6379' }),
      (err) => {
        assert.match(err.message, /redis:\/\/ or rediss:\/\//i);
        assert.ok(!err.message.includes('SUPER_SECRET_PASS'), 'Error message must NEVER leak Redis password');
        return true;
      }
    );
  });

  // REDIS-02: Unreachable Redis fails closed before accepting traffic & never leaks password
  await asyncTest('REDIS-02: Unreachable Redis aborts startup fail-closed without MemoryStore fallback or password leak', async () => {
    const secretPass = 'RedisSecretPass_NeverLeak_98765';
    await assert.rejects(
      () => createRedisSessionStore({
        redisUrl: `redis://:${secretPass}@127.0.0.1:6399`,
        connectTimeoutMs: 400,
      }),
      (err) => {
        assert.match(err.message, /Failed to connect to Redis session store/i);
        assert.ok(!err.message.includes(secretPass), 'Connection error must NEVER leak Redis password');
        assert.ok(!err.message.includes('6399'), 'Connection error must NEVER leak Redis host/port');
        return true;
      }
    );
  });

  // REDIS-03: /health/ready checks BOTH SQL Server and Redis in production; /health/live stays 200
  await asyncTest('REDIS-03: Production /health/ready requires both SQL Server and Redis (503 on Redis failure/timeout, no secret leak)', async () => {
    const { RedisStore } = await import('connect-redis');
    const stubClient = {
      get: async () => null,
      set: async () => 'OK',
      del: async () => 1,
      expire: async () => 1,
    };
    const store = new RedisStore({ client: stubClient, prefix: 'vamos:sess:', ttl: config.session.ttlSeconds });
    assert.ok(!(store instanceof session.MemoryStore), 'RedisStore must NOT be an instance of MemoryStore');

    // Case 1: Both DB and Redis up -> 200
    const appOk = createApp({
      isProduction: true,
      trustProxy: 'loopback',
      sessionStore: store,
      healthDbProbe: async () => ({ recordset: [{ ok: 1 }] }),
      healthRedisProbe: async () => 'PONG',
    });
    await withServer(appOk, async (baseUrl) => {
      const r = await fetch(`${baseUrl}/health/ready`);
      assert.strictEqual(r.status, 200);
      const json = await r.json();
      assert.strictEqual(json.status, 'ready');
      assert.strictEqual(json.db, 'up');
      assert.strictEqual(json.redis, 'up');
    });

    // Case 2: DB up, Redis down -> /health/ready 503 (no host/password leak), /health/live 200
    const appRedisDown = createApp({
      isProduction: true,
      trustProxy: 'loopback',
      sessionStore: store,
      healthDbProbe: async () => ({ recordset: [{ ok: 1 }] }),
      healthRedisProbe: async () => { throw new Error('ECONNREFUSED redis://:TOP_SECRET@redis-internal:6379'); },
    });
    await withServer(appRedisDown, async (baseUrl) => {
      const rLive = await fetch(`${baseUrl}/health/live`);
      assert.strictEqual(rLive.status, 200);

      const rReady = await fetch(`${baseUrl}/health/ready`);
      assert.strictEqual(rReady.status, 503);
      const txt = await rReady.text();
      const json = JSON.parse(txt);
      assert.strictEqual(json.status, 'not_ready');
      assert.strictEqual(json.db, 'up');
      assert.strictEqual(json.redis, 'down');
      assert.ok(!txt.includes('TOP_SECRET') && !txt.includes('redis-internal') && !txt.includes('6379'), 'Health 503 must NEVER leak Redis URL/password/host');
    });

    // Case 3: Redis hangs beyond timeout -> /health/ready 503
    const appRedisSlow = createApp({
      isProduction: true,
      trustProxy: 'loopback',
      sessionStore: store,
      healthTimeoutMs: 120,
      healthDbProbe: async () => ({ recordset: [{ ok: 1 }] }),
      healthRedisProbe: () => new Promise((resolve) => setTimeout(resolve, 1500)),
    });
    await withServer(appRedisSlow, async (baseUrl) => {
      const r = await fetch(`${baseUrl}/health/ready`);
      assert.strictEqual(r.status, 503);
      const json = await r.json();
      assert.strictEqual(json.redis, 'down');
    });
  });

  // REDIS-04: Genuine connect-redis RedisStore prefix, TTL sync, and Secure/HttpOnly/SameSite cookie
  await asyncTest('REDIS-04: RedisStore uses prefix "vamos:sess:", TTL synced with cookie.maxAge (604800s), and preserves Secure/HttpOnly/SameSite cookie', async () => {
    const savedKeys = [];
    const { RedisStore } = await import('connect-redis');
    const stubClient = {
      get: async () => null,
      set: async (key, val, opts) => { savedKeys.push({ key, opts }); return 'OK'; },
      del: async () => 1,
      expire: async () => 1,
    };
    const store = new RedisStore({
      client: stubClient,
      prefix: config.redis.prefix,
      ttl: config.session.ttlSeconds,
    });
    assert.strictEqual(config.redis.prefix, 'vamos:sess:');
    assert.strictEqual(config.session.ttlSeconds, Math.floor(config.session.cookie.maxAge / 1000));

    const prodApp = createApp({
      isProduction: true,
      trustProxy: 'loopback',
      sessionStore: store,
      healthDbProbe: async () => ({ recordset: [{ ok: 1 }] }),
      healthRedisProbe: async () => 'PONG',
    });

    await withServer(prodApp, async (baseUrl) => {
      const r = await fetch(`${baseUrl}/auth/login`, { headers: { 'X-Forwarded-Proto': 'https' } });
      assert.strictEqual(r.status, 200);
      const cookie = r.headers.get('set-cookie') || '';
      assert.ok(cookie.includes('vamos_sid='), 'Must set vamos_sid cookie');
      assert.ok(/;\s*Secure/i.test(cookie), 'Must set Secure flag in prod HTTPS');
      assert.ok(/;\s*HttpOnly/i.test(cookie), 'Must set HttpOnly flag');
      assert.ok(/;\s*SameSite=Lax/i.test(cookie), 'Must set SameSite=Lax flag');
      assert.ok(savedKeys.length >= 1 && savedKeys[0].key.startsWith('vamos:sess:'), 'Session key must use prefix vamos:sess:');
    });
  });

  // REDIS-05: Dev & Test modes do not require Redis
  await asyncTest('REDIS-05: Development and Test modes remain unaffected without Redis', async () => {
    const devApp = createApp({
      isProduction: false,
      healthDbProbe: async () => ({ recordset: [{ ok: 1 }] }),
    });
    await withServer(devApp, async (baseUrl) => {
      const r = await fetch(`${baseUrl}/health/ready`);
      assert.strictEqual(r.status, 200);
      const json = await r.json();
      assert.strictEqual(json.status, 'ready');
      assert.strictEqual(json.db, 'up');
      assert.strictEqual(json.redis, undefined);
    });
  });

  // Part B: Real Redis Runtime Integration Tests (ONLY when REDIS_TEST_URL is set — NEVER faked with mocks)
  const liveRedisUrl = (process.env.REDIS_TEST_URL || '').trim();
  const requireRealRedis = process.env.REQUIRE_REAL_REDIS === '1' || process.env.REQUIRE_REAL_REDIS === 'true';

  if (requireRealRedis && !liveRedisUrl) {
    throw new Error('REQUIRE_REAL_REDIS is enabled but REDIS_TEST_URL is not set. Refusing to skip real Redis tests.');
  }

  function createSessionProbeApp(store, { secret = 'ci_redis_session_probe_secret_32chars_min', cookieMaxAgeMs = 60000 } = {}) {
    const app = express();
    app.use(express.json());
    app.use(session({
      name: 'vamos_sid',
      secret,
      store,
      resave: false,
      saveUninitialized: false,
      cookie: { httpOnly: true, sameSite: 'lax', maxAge: cookieMaxAgeMs },
    }));
    app.post('/__probe/login', (req, res) => {
      req.session.user = { id: 9001, role: 'CUSTOMER', marker: req.body?.marker || 'ok' };
      req.session.save((err) => {
        if (err) return res.status(500).json({ ok: false });
        return res.json({ ok: true, sid: req.sessionID });
      });
    });
    app.get('/__probe/me', (req, res) => {
      res.json({ authenticated: Boolean(req.session.user), user: req.session.user || null, sid: req.sessionID });
    });
    app.post('/__probe/logout', (req, res) => {
      const sid = req.sessionID;
      req.session.destroy((err) => {
        if (err) return res.status(500).json({ ok: false });
        res.clearCookie('vamos_sid');
        return res.json({ ok: true, destroyedSid: sid });
      });
    });
    return app;
  }

  if (liveRedisUrl) {
    const testPrefix = `vamos:ci:sess:${Date.now()}:`;

    // REDIS-LIVE-01: Live Redis connection, production createApp /health/ready, and session create/read
    await asyncTest('REDIS-LIVE-01: Real Redis connection, /health/ready=200, and session create/read in Redis', async () => {
      const rs = await createRedisSessionStore({ redisUrl: liveRedisUrl, prefix: testPrefix, ttlSeconds: 60 });
      try {
        assert.strictEqual(await rs.ping(), 'PONG');

        const prodApp = createApp({
          isProduction: true,
          trustProxy: 'loopback',
          sessionStore: rs.store,
          healthDbProbe: async () => ({ recordset: [{ ok: 1 }] }),
          healthRedisProbe: rs.ping,
        });
        await withServer(prodApp, async (baseUrl) => {
          const rReady = await fetch(`${baseUrl}/health/ready`);
          assert.strictEqual(rReady.status, 200);
          const readyJson = await rReady.json();
          assert.strictEqual(readyJson.status, 'ready');
          assert.strictEqual(readyJson.redis, 'up');

          const rLogin = await fetch(`${baseUrl}/auth/login`, { headers: { 'X-Forwarded-Proto': 'https' } });
          assert.strictEqual(rLogin.status, 200);
          const cookie = rLogin.headers.get('set-cookie') || '';
          assert.ok(cookie.includes('vamos_sid=') && /;\s*Secure/i.test(cookie), 'Prod login must issue Secure vamos_sid');
        });

        const probeApp = createSessionProbeApp(rs.store);
        await withServer(probeApp, async (baseUrl) => {
          const rSet = await fetch(`${baseUrl}/__probe/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ marker: 'create-read' }),
          });
          assert.strictEqual(rSet.status, 200);
          const setJson = await rSet.json();
          const cookie = (rSet.headers.get('set-cookie') || '').split(';')[0];
          const rawKey = `${testPrefix}${setJson.sid}`;
          const stored = await rs.client.get(rawKey);
          assert.ok(stored && stored.includes('create-read'), 'Session key must exist in real Redis');

          const rMe = await fetch(`${baseUrl}/__probe/me`, { headers: { Cookie: cookie } });
          const meJson = await rMe.json();
          assert.strictEqual(meJson.authenticated, true);
          assert.strictEqual(meJson.user.marker, 'create-read');
          await rs.client.del(rawKey);
        });
      } finally {
        await rs.close();
      }
    });

    // REDIS-LIVE-02: Session persists across full Express app + Redis client restart
    await asyncTest('REDIS-LIVE-02: Session persists across full Express server and Redis client restart', async () => {
      let sidCookie = '';
      let rawKey = '';

      const rs1 = await createRedisSessionStore({ redisUrl: liveRedisUrl, prefix: testPrefix, ttlSeconds: 60 });
      try {
        await withServer(createSessionProbeApp(rs1.store), async (baseUrl) => {
          const r = await fetch(`${baseUrl}/__probe/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ marker: 'survives-restart' }),
          });
          const data = await r.json();
          sidCookie = (r.headers.get('set-cookie') || '').split(';')[0];
          rawKey = `${testPrefix}${data.sid}`;
        });
      } finally {
        await rs1.close();
      }

      // Fresh Redis client + fresh Express server instance
      const rs2 = await createRedisSessionStore({ redisUrl: liveRedisUrl, prefix: testPrefix, ttlSeconds: 60 });
      try {
        await withServer(createSessionProbeApp(rs2.store), async (baseUrl) => {
          const r = await fetch(`${baseUrl}/__probe/me`, { headers: { Cookie: sidCookie } });
          const data = await r.json();
          assert.strictEqual(data.authenticated, true, 'Session must survive server restart');
          assert.strictEqual(data.user.marker, 'survives-restart');
        });
        await rs2.client.del(rawKey);
      } finally {
        await rs2.close();
      }
    });

    // REDIS-LIVE-03: Session expires automatically via Redis TTL
    await asyncTest('REDIS-LIVE-03: Session expires automatically via real Redis TTL', async () => {
      const rs = await createRedisSessionStore({ redisUrl: liveRedisUrl, prefix: testPrefix, ttlSeconds: 2 });
      try {
        // Sync cookie.maxAge with RedisStore ttl (connect-redis derives EX from sess.cookie.expires when maxAge is set)
        await withServer(createSessionProbeApp(rs.store, { cookieMaxAgeMs: 2000 }), async (baseUrl) => {
          const r = await fetch(`${baseUrl}/__probe/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ marker: 'ttl-test' }),
          });
          const data = await r.json();
          const cookie = (r.headers.get('set-cookie') || '').split(';')[0];
          const rawKey = `${testPrefix}${data.sid}`;
          const ttlBefore = await rs.client.ttl(rawKey);
          assert.ok(ttlBefore > 0 && ttlBefore <= 3, `Expected Redis TTL in (0..3]s, got ${ttlBefore}s`);
          assert.ok(await rs.client.get(rawKey), 'Session key must exist before TTL expiry');

          await new Promise((resolve) => setTimeout(resolve, 3100));

          assert.strictEqual(await rs.client.get(rawKey), null, 'Session key must be expired by Redis TTL');
          const rAfter = await fetch(`${baseUrl}/__probe/me`, { headers: { Cookie: cookie } });
          const afterJson = await rAfter.json();
          assert.strictEqual(afterJson.authenticated, false, 'Expired session must no longer be authenticated');
        });
      } finally {
        await rs.close();
      }
    });

    // REDIS-LIVE-04: Logout deletes session key immediately from Redis
    await asyncTest('REDIS-LIVE-04: Logout destroys session and removes key from Redis immediately', async () => {
      const rs = await createRedisSessionStore({ redisUrl: liveRedisUrl, prefix: testPrefix, ttlSeconds: 60 });
      try {
        await withServer(createSessionProbeApp(rs.store), async (baseUrl) => {
          const rIn = await fetch(`${baseUrl}/__probe/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ marker: 'logout-test' }),
          });
          const inData = await rIn.json();
          const cookie = (rIn.headers.get('set-cookie') || '').split(';')[0];
          const rawKey = `${testPrefix}${inData.sid}`;
          assert.ok(await rs.client.get(rawKey), 'Session key must exist before logout');

          const rOut = await fetch(`${baseUrl}/__probe/logout`, { method: 'POST', headers: { Cookie: cookie } });
          assert.strictEqual(rOut.status, 200);
          assert.strictEqual(await rs.client.get(rawKey), null, 'Logout must immediately delete Redis session key');

          const rAfter = await fetch(`${baseUrl}/__probe/me`, { headers: { Cookie: cookie } });
          const afterJson = await rAfter.json();
          assert.strictEqual(afterJson.authenticated, false);
        });
      } finally {
        await rs.close();
      }
    });

    // REDIS-LIVE-05: Multi-process session sharing across 2 distinct OS processes
    await asyncTest('REDIS-LIVE-05: Two separate Node.js processes share the same Redis session', async () => {
      const rs = await createRedisSessionStore({ redisUrl: liveRedisUrl, prefix: testPrefix, ttlSeconds: 60 });
      try {
        let sid = '';
        await withServer(createSessionProbeApp(rs.store), async (baseUrl) => {
          const r = await fetch(`${baseUrl}/__probe/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ marker: 'multi-process-ok' }),
          });
          const data = await r.json();
          sid = data.sid;
        });

        const childScript = `
          const { createRedisSessionStore } = require('./src/config/redis-session');
          (async () => {
            const rs = await createRedisSessionStore({ redisUrl: process.env.REDIS_TEST_URL, prefix: process.env.TEST_PREFIX, ttlSeconds: 60 });
            try {
              const raw = await rs.client.get(process.env.TEST_PREFIX + process.env.TEST_SID);
              if (!raw || !raw.includes('multi-process-ok')) {
                console.error('SESSION_NOT_FOUND_IN_CHILD');
                process.exit(1);
              }
              console.log('CHILD_READ_OK');
            } finally {
              await rs.close();
            }
          })().catch((e) => { console.error(e); process.exit(1); });
        `;
        const res = spawnSync(process.execPath, ['-e', childScript], {
          cwd: process.cwd(),
          env: { ...process.env, REDIS_TEST_URL: liveRedisUrl, TEST_PREFIX: testPrefix, TEST_SID: sid },
          encoding: 'utf8',
          timeout: 15000,
        });
        assert.strictEqual(res.status, 0, `Child process must read Redis session (stderr: ${res.stderr})`);
        assert.ok((res.stdout || '').includes('CHILD_READ_OK'));
        await rs.client.del(`${testPrefix}${sid}`);
      } finally {
        await rs.close();
      }
    });

    // REDIS-LIVE-06: Real Redis disconnect & automatic reconnect recovery
    await asyncTest('REDIS-LIVE-06: Redis client automatically reconnects after server-side disconnect (CLIENT KILL)', async () => {
      const rs = await createRedisSessionStore({ redisUrl: liveRedisUrl, prefix: testPrefix, ttlSeconds: 60 });
      const admin = createClient({ url: liveRedisUrl });
      try {
        await admin.connect();
        const clientId = await rs.client.sendCommand(['CLIENT', 'ID']);
        assert.ok(clientId, 'Must obtain Redis CLIENT ID');

        let sawReconnect = false;
        const reconnectedPromise = new Promise((resolve, reject) => {
          const timer = setTimeout(() => reject(new Error('Timed out waiting for Redis reconnect')), 10000);
          rs.client.once('reconnecting', () => { sawReconnect = true; });
          rs.client.once('ready', () => {
            clearTimeout(timer);
            resolve();
          });
        });

        await admin.sendCommand(['CLIENT', 'KILL', 'ID', String(clientId)]);
        await reconnectedPromise;

        assert.strictEqual(sawReconnect, true, 'Client must trigger reconnectStrategy on unexpected disconnect');
        assert.strictEqual(await rs.ping(), 'PONG', 'Client must pass PING after reconnect');
      } finally {
        try { if (admin.isOpen) await admin.quit(); } catch (_) {}
        await rs.close();
      }
    });
  } else {
    console.log('\n  [INFO — REAL REDIS RUNTIME NOT VERIFIED]: No local Redis server / REDIS_TEST_URL configured.');
    console.log('  Real Redis tests (restart persistence, live TTL expiry, logout destroy, multi-process, reconnect) remain NOT VERIFIED until run against a live Redis instance.');
  }

  assertSummary();
  process.exit(0);
}

main().catch((err) => {
  console.error('[FATAL REDIS SESSION TEST]', err);
  process.exit(1);
});
