/**
 * VAMOS STORE — Self-Match-Safe Process Healthcheck for sepay-expiration-worker
 *
 * Inspects Linux /proc/<pid>/cmdline using NUL-delimited argv tokens:
 * - Excludes its own PID and parent PID.
 * - Requires executable basename to be "node" (never matches shell wrappers or npm).
 * - Rejects eval/print invocations (-e, --eval, -p, --print).
 * - Matches only when the resolved script argument ends with sepayExpirationWorker.js.
 * - Runs cleanly under non-root USER node (gracefully skips unreadable /proc entries).
 */

const fs = require('node:fs');
const path = require('node:path');

const WORKER_SCRIPT_RE = /(?:^|[\\/])sepayExpirationWorker\.js$/;
const EVAL_FLAGS = new Set(['-e', '--eval', '-p', '--print']);
const FLAGS_WITH_VALUE = new Set(['-r', '--require', '--import', '--conditions', '-C', '--loader', '--env-file']);

function extractNodeScriptArg(args) {
  if (!Array.isArray(args) || args.length < 2) return null;
  const exe = path.basename(String(args[0] || '')).toLowerCase();
  if (exe !== 'node' && exe !== 'node.exe') return null;

  for (let i = 1; i < args.length; i += 1) {
    const token = String(args[i] || '');
    if (!token) continue;
    if (EVAL_FLAGS.has(token) || token.startsWith('--eval=') || token.startsWith('--print=')) {
      return null;
    }
    if (token === '--') {
      return null;
    }
    if (FLAGS_WITH_VALUE.has(token)) {
      i += 1; // Skip option value
      continue;
    }
    if (token.startsWith('-')) {
      continue;
    }
    return token;
  }
  return null;
}

function isWorkerCmdline(args) {
  const scriptArg = extractNodeScriptArg(args);
  return Boolean(scriptArg && WORKER_SCRIPT_RE.test(scriptArg));
}

function isSepayWorkerRunning({ procDir = '/proc', selfPid = process.pid, parentPid = process.ppid } = {}) {
  let entries;
  try {
    entries = fs.readdirSync(procDir);
  } catch (_) {
    return false;
  }

  for (const entry of entries) {
    if (!/^\d+$/.test(entry)) continue;
    const pid = Number.parseInt(entry, 10);
    if (pid === selfPid || pid === parentPid) continue;
    try {
      const raw = fs.readFileSync(path.join(procDir, entry, 'cmdline'), 'utf8');
      const args = raw.split('\0').filter(Boolean);
      if (isWorkerCmdline(args)) {
        return true;
      }
    } catch (_) {
      // Process exited or owned by another user; ignore safely
    }
  }
  return false;
}

if (require.main === module) {
  process.exit(isSepayWorkerRunning() ? 0 : 1);
}

module.exports = {
  extractNodeScriptArg,
  isWorkerCmdline,
  isSepayWorkerRunning,
};
