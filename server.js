const config = require('./src/config/app.config');
const appModule = require('./src/app');
const { testDbConnection, closePool } = require('./src/config/database');
const { createRedisSessionStore } = require('./src/config/redis-session');
const { createSePayExpirationWorker } = require('./src/workers/sepayExpirationWorker');

const PORT = config.app.port;
let server = null;
let redisSession = null;
let sepayExpirationWorker = null;
let shuttingDown = false;

async function startServer() {
  let app = appModule;

  // In Production, Redis MUST be connected and verified before the app accepts any traffic (fail-closed).
  if (config.app.isProduction) {
    redisSession = await createRedisSessionStore();
    app = appModule.createApp({
      isProduction: true,
      sessionStore: redisSession.store,
      healthRedisProbe: redisSession.ping,
    });
  }

  server = app.listen(PORT, async () => {
    console.log('========================================================');
    console.log(`🚀 ${config.app.name} Server is running!`);
    console.log(`🌐 Local URL:   http://localhost:${PORT}`);
    console.log(`⚙️  Environment: ${config.app.env}`);
    console.log(`🔐 Session:     ${redisSession ? 'RedisStore (persistent)' : 'MemoryStore (non-production)'}`);
    console.log('========================================================');

    // Test Database Connection
    const isDbConnected = await testDbConnection();
    if (isDbConnected) {
      console.log(`✅ [Database] Connected successfully to Microsoft SQL Server (${config.db.server}:${config.db.port}/${config.db.database})`);
      if (config.app.env !== 'test' && process.env.SEPAY_IN_PROCESS_EXPIRATION !== 'false') {
        sepayExpirationWorker = createSePayExpirationWorker({ emitStructuredLogs: true });
        void sepayExpirationWorker.start().catch(() => {});
      }
    } else {
      console.log(`ℹ️  [Database] Database server is not currently reachable (${config.db.server}:${config.db.port}).`);
      console.log(`   (Website UI and static routes function normally).`);
    }
  });
}

// Graceful Shutdown
async function handleShutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`👋 ${signal} received. Shutting down gracefully...`);

  const finishCleanup = async () => {
    try {
      if (sepayExpirationWorker) {
        await sepayExpirationWorker.stop();
      }
      if (redisSession) {
        await redisSession.close();
      }
      await closePool();
      console.log('💤 Process terminated.');
      process.exit(0);
    } catch (err) {
      console.error('[SHUTDOWN CLEANUP ERROR]:', err.message);
      process.exit(1);
    }
  };

  if (server) {
    const forceTimer = setTimeout(() => {
      console.warn('[SHUTDOWN]: Force-closing lingering connections after grace deadline.');
      if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
      void finishCleanup();
    }, 15000);
    if (typeof forceTimer.unref === 'function') forceTimer.unref();

    server.close(() => {
      clearTimeout(forceTimer);
      void finishCleanup();
    });
    if (typeof server.closeIdleConnections === 'function') {
      server.closeIdleConnections();
    }
  } else {
    await finishCleanup();
  }
}

process.on('SIGTERM', () => { void handleShutdown('SIGTERM'); });
process.on('SIGINT', () => { void handleShutdown('SIGINT'); });

startServer().catch(async (err) => {
  console.error('[SERVER BOOT CRITICAL]:', err.message);
  if (redisSession) {
    await redisSession.close();
  }
  await closePool().catch(() => {});
  process.exit(1);
});
