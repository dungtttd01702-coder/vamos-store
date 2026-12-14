const sql = require('mssql');
const config = require('./app.config');
const { validateDatabaseConnection } = require('./db-guard');

let pool = null;
let poolPromise = null;
let isClosing = false;

/**
 * Create a single-flight MSSQL pool manager (HIGH-10: prevents concurrent cold-start pool leaks
 * and ensures no caller receives a pool before SELECT DB_NAME() verification completes).
 */
function createPoolManager({ connectFn = (cfg) => sql.connect(cfg), validateFn = validateDatabaseConnection, getDbConfig = () => config.db, getEnv = () => process.env.NODE_ENV } = {}) {
  let activePool = null;
  let initPromise = null;
  let closing = false;

  async function acquire() {
    if (closing) {
      throw new Error('[MSSQL Pool]: Cannot acquire connection, pool is closing.');
    }
    if (activePool) {
      return activePool;
    }
    if (!initPromise) {
      initPromise = (async () => {
        const dbCfg = getDbConfig();
        validateFn(dbCfg, getEnv());

        let candidatePool = null;
        try {
          candidatePool = await connectFn(dbCfg);

          // Defense-in-depth: Runtime verification that actual connected database matches expected target
          const dbCheck = await candidatePool.request().query('SELECT DB_NAME() AS current_db');
          const actualDb = dbCheck.recordset[0]?.current_db?.toLowerCase();
          const expectedDb = dbCfg.database?.toLowerCase();
          if (actualDb && expectedDb && actualDb !== expectedDb) {
            await candidatePool.close();
            throw new Error(
              `[DATABASE GUARD BLOCKED]: Runtime database mismatch. Connected to "${actualDb}" but expected "${expectedDb}". Connection aborted.`
            );
          }

          if (typeof candidatePool.on === 'function') {
            candidatePool.on('error', (err) => {
              console.error('[MSSQL Pool Internal Error]:', err.message);
              activePool = null;
              initPromise = null;
            });
          }

          activePool = candidatePool;
          return activePool;
        } catch (err) {
          if (candidatePool && activePool !== candidatePool) {
            try { await candidatePool.close(); } catch (_) {}
          }
          activePool = null;
          initPromise = null;
          console.error('[MSSQL Pool Connect Error]:', err.message);
          throw err;
        }
      })();
    }
    return initPromise;
  }

  async function close() {
    closing = true;
    const target = activePool;
    activePool = null;
    initPromise = null;
    try {
      if (target) {
        await target.close();
        console.log('[MSSQL Pool]: Connection pool closed gracefully.');
      }
    } catch (err) {
      console.error('[MSSQL Pool Close Error]:', err.message);
    } finally {
      closing = false;
    }
  }

  return { acquire, close };
}

const defaultManager = createPoolManager();

/**
 * Get or create the MSSQL Connection Pool (single-flight)
 * @returns {Promise<sql.ConnectionPool>}
 */
async function getPool() {
  return defaultManager.acquire();
}

/**
 * Close Connection Pool cleanly
 * @returns {Promise<void>}
 */
async function closePool() {
  return defaultManager.close();
}

/**
 * Test Database Connection
 * @returns {Promise<boolean>}
 */
async function testDbConnection() {
  try {
    const currentPool = await getPool();
    const result = await currentPool.request().query('SELECT @@VERSION AS version, DB_NAME() AS current_db');
    if (result && result.recordset && result.recordset.length > 0) {
      return true;
    }
    return false;
  } catch (err) {
    console.warn(`[Database Connection Warning]: Cannot connect to Microsoft SQL Server at ${config.db.server}:${config.db.port} (${err.message})`);
    return false;
  }
}

/**
 * Execute a SQL query helper with parameters
 * @param {string} queryStr 
 * @param {object} params 
 * @returns {Promise<sql.IResult<any>>}
 */
async function query(queryStr, params = {}) {
  const currentPool = await getPool();
  const request = currentPool.request();
  
  for (const [key, val] of Object.entries(params)) {
    if (val instanceof Date) {
      request.input(key, sql.DateTime2, val);
    } else {
      request.input(key, val);
    }
  }
  
  return request.query(queryStr);
}

/**
 * Execute an atomic transaction helper
 * @param {Function} callback (transaction, request) => Promise<any>
 * @returns {Promise<any>}
 */
async function withTransaction(callback) {
  const currentPool = await getPool();
  const transaction = new sql.Transaction(currentPool);
  await transaction.begin();

  try {
    const result = await callback(transaction);
    await transaction.commit();
    return result;
  } catch (err) {
    try {
      await transaction.rollback();
    } catch (rbErr) {
      console.error('[Transaction Rollback Error]:', rbErr.message);
    }
    throw err;
  }
}

module.exports = {
  sql,
  getPool,
  closePool,
  createPoolManager,
  testDbConnection,
  query,
  withTransaction,
  validateDatabaseConnection,
};
