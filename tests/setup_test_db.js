/**
 * Automated Test Database Initializer for VAMOS STORE
 * Creates and migrates `vamos_store_test_db` on MSSQL
 */

require('./test_bootstrap');

const bcrypt = require('bcryptjs');
const { init } = require('../database/init_mssql');
const { closePool, query } = require('../src/config/database');
const { seedCustomer } = require('../database/seed_customer');
const { seedVouchers } = require('../database/seed_vouchers');
const { seedProducts } = require('../database/seed_products');

const TEST_DB_NAME = 'vamos_store_test_db';
const ADMIN_EMAIL = 'admin@vamos.vn';
const BCRYPT_SALT_ROUNDS = 10;
const WEAK_ADMIN_PASSWORDS = [
  '12345678',
  'password',
  'admin123',
  'admin1234',
  'admin12345',
  'qwerty123',
  'root1234',
  'vamos123',
];

/**
 * Classify ADMIN_DEFAULT_PASSWORD state without logging or exposing the secret.
 * @param {NodeJS.ProcessEnv} env
 * @returns {{ status: 'UNSET'|'EMPTY'|'BELOW_MIN_LENGTH'|'REJECTED_BY_WEAK_PASSWORD_POLICY'|'ACCEPTED', length: number, trimmedValue?: string }}
 */
function classifyAdminPasswordFromEnv(env = process.env) {
  if (!env || env.ADMIN_DEFAULT_PASSWORD === undefined || env.ADMIN_DEFAULT_PASSWORD === null) {
    return { status: 'UNSET', length: 0 };
  }
  if (typeof env.ADMIN_DEFAULT_PASSWORD !== 'string') {
    return { status: 'EMPTY', length: 0 };
  }
  const adminPass = env.ADMIN_DEFAULT_PASSWORD.trim();
  if (adminPass.length === 0) {
    return { status: 'EMPTY', length: 0 };
  }
  if (adminPass.length < 8) {
    return { status: 'BELOW_MIN_LENGTH', length: adminPass.length };
  }
  if (WEAK_ADMIN_PASSWORDS.includes(adminPass.toLowerCase())) {
    return { status: 'REJECTED_BY_WEAK_PASSWORD_POLICY', length: adminPass.length };
  }
  return { status: 'ACCEPTED', length: adminPass.length, trimmedValue: adminPass };
}

/**
 * Validate ADMIN_DEFAULT_PASSWORD using the exact rules from database/init_mssql.js.
 * Distinguishes UNSET, EMPTY, BELOW_MIN_LENGTH, and REJECTED_BY_WEAK_PASSWORD_POLICY without exposing the secret.
 * @param {NodeJS.ProcessEnv} env
 * @returns {string}
 */
function validateAdminPasswordFromEnv(env = process.env) {
  const diag = classifyAdminPasswordFromEnv(env);
  if (diag.status === 'UNSET') {
    throw new Error(
      '[TEST ADMIN SYNC ERROR] [UNSET]: ADMIN_DEFAULT_PASSWORD environment variable is not set in Node.js process.'
    );
  }
  if (diag.status === 'EMPTY') {
    throw new Error(
      '[TEST ADMIN SYNC ERROR] [EMPTY]: ADMIN_DEFAULT_PASSWORD environment variable is empty or whitespace-only (length=0).'
    );
  }
  if (diag.status === 'BELOW_MIN_LENGTH') {
    throw new Error(
      `[TEST ADMIN SYNC ERROR] [BELOW_MIN_LENGTH]: ADMIN_DEFAULT_PASSWORD length is ${diag.length} characters (minimum required is 8).`
    );
  }
  if (diag.status === 'REJECTED_BY_WEAK_PASSWORD_POLICY') {
    throw new Error(
      `[TEST ADMIN SYNC ERROR] [REJECTED_BY_WEAK_PASSWORD_POLICY]: ADMIN_DEFAULT_PASSWORD (length=${diag.length}) is rejected by the weak-password policy.`
    );
  }
  return diag.trimmedValue;
}

/**
 * Synchronize admin@vamos.vn password_hash strictly inside vamos_store_test_db when NODE_ENV === 'test'.
 * Idempotent: skips UPDATE if bcrypt.compare matches, and updates only password_hash on mismatch.
 * @param {{ env?: NodeJS.ProcessEnv, query?: Function, bcrypt?: typeof bcrypt }} [deps]
 * @returns {Promise<{ matched: boolean, updated: boolean }>}
 */
async function syncTestAdminPassword(deps = {}) {
  const env = deps.env || process.env;
  const dbQuery = deps.query || query;
  const bcryptLib = deps.bcrypt || bcrypt;

  if (env.NODE_ENV !== 'test') {
    throw new Error(
      `[TEST ADMIN SYNC BLOCKED]: Refusing to sync Admin credentials when NODE_ENV="${env.NODE_ENV || ''}". Expected "test".`
    );
  }

  const diag = classifyAdminPasswordFromEnv(env);
  console.log(`[TEST DB BOOTSTRAP] ADMIN_DEFAULT_PASSWORD diagnostic: ${diag.status} (length=${diag.length}).`);
  const adminPass = validateAdminPasswordFromEnv(env);

  const dbRes = await dbQuery('SELECT DB_NAME() AS current_db');
  const currentDb = dbRes?.recordset?.[0]?.current_db;
  if (currentDb !== TEST_DB_NAME) {
    throw new Error(
      `[TEST ADMIN SYNC BLOCKED]: Connected database "${currentDb || 'unknown'}" does not match required "${TEST_DB_NAME}".`
    );
  }

  const userRes = await dbQuery(
    `SELECT id, email, role, password_hash
     FROM users
     WHERE email = @email`,
    { email: ADMIN_EMAIL }
  );

  const rows = userRes?.recordset || [];
  if (rows.length !== 1) {
    throw new Error(
      `[TEST ADMIN SYNC ERROR]: Expected exactly 1 account for "${ADMIN_EMAIL}" in "${TEST_DB_NAME}", found ${rows.length}.`
    );
  }

  const adminUser = rows[0];
  if (adminUser.email !== ADMIN_EMAIL || adminUser.role !== 'ADMIN') {
    throw new Error(
      `[TEST ADMIN SYNC BLOCKED]: Target account mismatch (email="${adminUser.email}", role="${adminUser.role}"). Expected "${ADMIN_EMAIL}" with role "ADMIN".`
    );
  }
  if (typeof adminUser.password_hash !== 'string' || !adminUser.password_hash) {
    throw new Error(
      `[TEST ADMIN SYNC ERROR]: Existing password_hash for "${ADMIN_EMAIL}" is missing or invalid.`
    );
  }

  const isMatch = await bcryptLib.compare(adminPass, adminUser.password_hash);
  if (isMatch) {
    console.log(
      `[TEST DB BOOTSTRAP] Admin credentials for "${ADMIN_EMAIL}" already match current ADMIN_DEFAULT_PASSWORD (no update needed).`
    );
    return { matched: true, updated: false };
  }

  const newHash = await bcryptLib.hash(adminPass, BCRYPT_SALT_ROUNDS);
  const updateRes = await dbQuery(
    `UPDATE users
     SET password_hash = @passwordHash
     WHERE id = @id AND email = @email AND role = @role`,
    {
      passwordHash: newHash,
      id: adminUser.id,
      email: ADMIN_EMAIL,
      role: 'ADMIN',
    }
  );

  const affectedRows = Array.isArray(updateRes?.rowsAffected) ? updateRes.rowsAffected[0] : 0;
  if (affectedRows !== 1) {
    throw new Error(
      `[TEST ADMIN SYNC ERROR]: Expected 1 updated row for "${ADMIN_EMAIL}" in "${TEST_DB_NAME}", got ${affectedRows}.`
    );
  }

  console.log(
    `[TEST DB BOOTSTRAP] Synchronized password_hash for "${ADMIN_EMAIL}" in "${TEST_DB_NAME}" to match current ADMIN_DEFAULT_PASSWORD.`
  );
  return { matched: false, updated: true };
}

async function setupTestDb() {
  console.log('\n[TEST DB BOOTSTRAP] Initializing dedicated test database: vamos_store_test_db...');
  
  // 1. Run migrations and base seeds
  await init('vamos_store_test_db');

  try {
    // 2. Synchronize test Admin credentials strictly in vamos_store_test_db (fail-closed)
    await syncTestAdminPassword();

    // 3. Run domain seeds
    try {
      await seedCustomer();
      await seedVouchers();
      await seedProducts();
      console.log('[TEST DB BOOTSTRAP] ✅ Database bootstrap & test seeds completed successfully.\n');
    } catch (err) {
      console.warn('[TEST DB BOOTSTRAP] Seed notice:', err.message);
    }
  } finally {
    await closePool();
  }
}

if (require.main === module) {
  setupTestDb()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[TEST DB BOOTSTRAP ERROR]:', err);
      process.exit(1);
    });
}

module.exports = { setupTestDb, syncTestAdminPassword, validateAdminPasswordFromEnv, classifyAdminPasswordFromEnv };

