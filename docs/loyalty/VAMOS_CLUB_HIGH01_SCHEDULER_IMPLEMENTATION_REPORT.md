# VAMOS STORE — HIGH-01: DEDICATED LOYALTY WORKER & HOURLY SCHEDULER IMPLEMENTATION REPORT

**Repository:** `dungtttd01702-coder/vamos-store`  
**Branch:** `fix/master-repair-plan`  
**PR:** `#1` (Open / Draft / Unmerged)  
**Base Commit (before HIGH-01):** `3873dc5ce3c2d666df2fb3513dd85f1e5dccd977`  
**Implementation Commit:** `1043865a7a0b263d951170b7134dc16b59f1e625` (`feat(loyalty): add dedicated hourly cycle worker`)  
**Follow-up SonarCloud Fix Commit:** `9c26e50e558f60c0078d7428ed07bb05125b7fdd` (`fix(loyalty): resolve SonarCloud regex and floating promise issues`)  
**Audit Reference:** [VAMOS_CLUB_HIGH01_SCHEDULER_AUDIT.md](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/docs/loyalty/VAMOS_CLUB_HIGH01_SCHEDULER_AUDIT.md)

---

## 1. Git Preflight & Repo State

- `git fetch origin`: clean, no divergence trước khi triển khai.
- Active branch: `fix/master-repair-plan`.
- Tất cả 12 báo cáo trước đó trong `docs/loyalty/` được giữ nguyên hoàn toàn (không chỉnh sửa, không stage/commit nhầm).
- Host Windows local không cài Docker CLI; cấu hình `docker-compose.yml` được kiểm chứng trực tiếp trên GitHub Actions `ubuntu-latest` (`Validate Docker Compose configuration`).

---

## 2. Approved Policy Decisions (`Q-01`–`Q-05`)

- **`Q-01` — Dedicated Worker Architecture (Option B):** Tách hoàn toàn worker process/container khỏi Express web server (`server.js` / `src/app.js`); dùng chung `Dockerfile`; giữ nguyên CLI chạy tay `npm run loyalty:process` và bổ sung `npm run loyalty:worker`; khóa phân tán dùng SQL Server `sp_getapplock`; **zero** package npm mới.
- **`Q-02` — Hourly UTC Schedule & Startup Catch-Up:** Chạy đúng phút `:05 UTC` mỗi giờ (`computeNextHourlyTickUtc`), hoàn toàn độc lập `process.env.TZ`; khi khởi động sẽ đợi DB sẵn sàng rồi chạy 1 lượt `startup_catchup`; không cho phép overlap trong cùng process; các tick lỡ được gộp (coalesce) thành tối đa 1 `pendingCatchUp`.
- **`Q-03` — Error Isolation, Systemic Fail-Fast & Retry:** Lỗi có thể phục hồi ở từng batch/wallet được rollback cục bộ, ghi nhận vào `failedRecords` (ẩn PII/secret qua `sanitizeErrorSummary`), worker tiếp tục các mục còn lại. Lỗi mang tính hệ thống (DB mất kết nối, schema/permission hỏng, mất session lock) dừng an toàn để supervisor khởi động lại. Deadlock (`1205`) được retry có giới hạn với transaction sạch; nghiêm cấm retry nếu `isCommitOutcomeUncertain = true`.
- **`Q-04` — Structured JSON Logging & Health:** Log JSON chuẩn ra stdout/stderr (`loyalty_job_started`, `loyalty_job_completed`, `loyalty_job_failed`, `loyalty_lock_*`, `loyalty_worker_*`), không tạo bảng `loyalty_job_runs`, không log PII/credentials/tokens.
- **`Q-05` — Scope Boundaries:** Không cập nhật `voucher_redemptions.status = 'EXPIRED'`; tách biệt hoàn toàn `src/jobs/backfillLoyaltyHistory.js` (manual-only, mặc định `DRY_RUN`, yêu cầu `--apply --confirm-apply`).

---

## 3. Web Server & Lifecycle Separation

- [server.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/server.js#L1-L37): Không import hay khởi chạy scheduler/worker trong Express HTTP process; bổ sung `handleShutdown` gọi `server.close(...)` và `closePool()` khi nhận `SIGTERM` / `SIGINT`.
- `src/app.js`: Không chứa tham chiếu tới scheduler hoặc loyalty worker.

---

## 4. Worker Job & Distributed Lock Hardening

- [src/jobs/processLoyaltyCycle.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/jobs/processLoyaltyCycle.js):
  - Duy trì chế độ chạy một lần qua CLI (`npm run loyalty:process`) và xuất API cho scheduler.
  - Khóa phân tán dùng SQL Server session lock (`APPLOCK_RESOURCE`): `acquireSessionAppLock`, `verifySessionLockHeld`, `releaseSessionAppLock` (kiểm tra `APPLOCK_MODE` trước khi nhả lock), xử lý lỗi pool trên `lockPool`.
  - Cô lập lỗi từng item trong `expireSingleBatch` và `processDueWalletCycle`; phát hiện trạng thái commit bất định (`commitAttempted` -> `isCommitOutcomeUncertain`) để chặn retry kép.
  - `executeWithDeadlockRetry` retry có giới hạn cho mã lỗi SQL `1205`.
  - `isSystemicError` phân biệt lỗi hạ tầng/schema/mất kết nối với lỗi dữ liệu từng wallet/batch.
  - Commit `9c26e50`: cập nhật `sanitizeErrorSummary` dùng regex tuyến tính có giới hạn lượng tử (khắc phục SonarCloud `javascript:S8786`).

---

## 5. Hourly UTC Scheduler Service

- [src/services/loyaltyScheduler.service.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/services/loyaltyScheduler.service.js):
  - `HOURLY_MINUTE_UTC = 5`, `ONE_HOUR_MS = 3600000`, `DEFAULT_DB_READY_RETRY_MS = 5000`, `DEFAULT_GRACE_PERIOD_MS = 20000`.
  - `computeNextHourlyTickUtc(nowMs)` dùng `Date.UTC(...)` trả mốc `HH:05:00.000Z` tiếp theo trong tương lai.
  - `createLoyaltyScheduler(deps)` hỗ trợ inject clock/timer phục vụ unit test xác định; đợi `checkDbReady()`, chạy 1 lượt `startup_catchup`, gộp tối đa 1 `pendingCatchUp` khi tick chồng lên lượt đang chạy, dừng gracefully trong `stop(gracePeriodMs)`, và cung cấp `getHealthSnapshot` với các trạng thái `starting` / `ready` / `running` / `degraded` / `stopping` / `fatal`.

---

## 6. Dedicated Worker Entrypoint & Loopback Health Server

- [src/workers/loyaltyWorker.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/workers/loyaltyWorker.js):
  - Validate cấu hình DB qua `validateDatabaseConnection` (`src/config/db-guard.js`).
  - `checkWorkerDatabaseReady()` kiểm tra `SYSUTCDATETIME()` và sự tồn tại của bảng `loyalty_point_batches`.
  - Chỉ tự khởi động khi `require.main === module` (an toàn khi `require` trong test).
  - Xử lý `SIGTERM`, `SIGINT`, `unhandledRejection`, `uncaughtException`, và lỗi `runtime.start()`.
  - Commit `9c26e50`: gắn `.catch(() => process.exit(1))` rõ ràng cho 5 lệnh gọi `runtime.shutdown(...)` (khắc phục hoàn toàn 5 lỗi `javascript:S9383`).
- [src/workers/healthServer.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/workers/healthServer.js):
  - Dùng `node:http` chuẩn (không thêm dependency), bind loopback (`127.0.0.1:3100`), trả JSON kèm `X-Content-Type-Options: nosniff` và `Cache-Control: no-store`.
  - Endpoint `GET /health`, `GET /health/live` (`200` khi `liveness`, `503` ngược lại) và `GET /health/ready` (`200` khi `readiness`, `503` ngược lại). Chỉ chấp nhận `GET` (`405` cho method khác, `404` cho path khác), không trả PII hay thông tin nhạy cảm.

---

## 7. Container, Scripts & CI Integration

- [package.json](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/package.json#L25-L43): Bổ sung `loyalty:worker`, `test:scheduler:unit`, `test:scheduler`, và gộp cả 2 script kiểm thử scheduler vào `test:all` (tổng 31 script tuần tự).
- [docker-compose.yml](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/docker-compose.yml#L32-L62): Khai báo service `loyalty-worker` (`container_name: vamos_store_loyalty_worker`, `profiles: ["loyalty-worker"]`, `command: ["npm", "run", "loyalty:worker"]`, `init: true`, `stop_grace_period: 30s`, `restart: unless-stopped`, phụ thuộc `mssql` `service_healthy`, `HEALTHCHECK` gọi `http://127.0.0.1:3100/health/live`, không publish cổng ra ngoài).
- [.github/workflows/ci.yml](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/.github/workflows/ci.yml#L67-L71): Bổ sung bước `Validate Docker Compose configuration` chạy `docker compose --profile loyalty-worker config --quiet` với placeholder env.

---

## 8. Test Coverage (`Unit` + `Real MSSQL Integration`)

- [tests/test_loyalty_scheduler_unit.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/tests/test_loyalty_scheduler_unit.js): Kiểm thử zero-DB (`TC01-TC34`) cho `:05 UTC` alignment, TZ independence, overlap coalescing, lock session/release, per-item error isolation, systemic fail-fast, bounded deadlock `1205` retry, uncertain-commit no-retry, graceful `SIGTERM` shutdown, health states, và ranh giới tách biệt với backfill/Express.
- [tests/test_loyalty_scheduler_integration.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/tests/test_loyalty_scheduler_integration.js): Kiểm thử trên SQL Server test DB cô lập `vamos_store_test_db` (`db-guard.js`):
  1. Hai OS process độc lập tranh chấp `sp_getapplock` trên 2 DB session thật.
  2. Cô lập lỗi invariant của 1 wallet trong DB thật khi các batch/cycle hợp lệ khác vẫn chạy xong, và chạy lại sạch sau khi sửa dữ liệu mà không sinh trùng `POINT_EXPIRATION`.
  3. Runtime worker thật kiểm tra DB readiness, startup catch-up, live HTTP `/health/live` & `/health/ready`, nhận `SIGTERM`, tắt gracefully và nhả sạch SQL Server session lock.

---

## 9. Local Verification (Sau Commit Cuối `9c26e50`)

Chạy với `NODE_ENV=test`, `DB_TEST_NAME=vamos_store_test_db`:

- `git diff --check`: **exit code 0**.
- `npm run loyalty:process`: **exit code 0** — JSON log `loyalty_lock_acquired` (`lockResult: 0`), `loyalty_job_started`, `loyalty_job_completed` (`outcome: "success"`), `loyalty_lock_released` (`releaseResult: 0`).
- `npm run loyalty:backfill:dry`: **exit code 0** — `DRY_RUN_READY`, `applied: false`.
- `npm run test:all` (đầy đủ 31 scripts, bao gồm `validate_pug.js`, `test_loyalty_scheduler_unit.js`, `test_loyalty_scheduler_integration.js`, và kết thúc tại `tests/regression_suite.js`): **exit code 0 (`118 PASSED, 0 FAILED`)**.

---

## 10. Commit History & Remote State

| Bước | Commit SHA | Thông điệp | Phạm vi |
| :--- | :--- | :--- | :--- |
| Triển khai chính | `1043865a7a0b263d951170b7134dc16b59f1e625` | `feat(loyalty): add dedicated hourly cycle worker` | 10 files (`+1985 / -68`) |
| Sửa SonarCloud | `9c26e50e558f60c0078d7428ed07bb05125b7fdd` | `fix(loyalty): resolve SonarCloud regex and floating promise issues` | 2 files (`+8 / -8`: `processLoyaltyCycle.js`, `loyaltyWorker.js`) |

- Push fast-forward thành công lên `origin/fix/master-repair-plan`.
- PR `#1` giữ nguyên trạng thái **Open / Draft / Unmerged** (`head.sha = 9c26e50e558f60c0078d7428ed07bb05125b7fdd`).

---

## 11. GitHub Actions CI & SonarCloud Verification

- **Push CI (Commit `9c26e50`):**
  - Workflow: `VAMOS STORE CI` (`on: push`) — Run `#82` (`45817233426`), URL: `https://github.com/dungtttd01702-coder/vamos-store/actions/runs/45817233426`.
  - Kết luận: **SUCCESS** (`Build & Test (Node.js 22.x)` `139899994409` & `Build & Test (Node.js 24.x)` `139899994794` đều **SUCCESS**, 0 step lỗi, bao gồm `Validate Docker Compose configuration` và `npm run test:all`).
- **Pull Request CI (Commit `9c26e50`, PR `#1`):**
  - Workflow: `VAMOS STORE CI` (`on: pull_request`) — Run `#83` (`45817251867`), URL: `https://github.com/dungtttd01702-coder/vamos-store/actions/runs/45817251867`.
  - Merge commit verified: `c52fc79b41518ba742b4e53a430dc196720df774`.
  - Kết luận: **SUCCESS** (`Build & Test (Node.js 22.x)` `139900059803` & `Build & Test (Node.js 24.x)` `139900059352` đều **SUCCESS**, 0 step lỗi).
- **SonarCloud PR `#1` Quality Gate (Commit `9c26e50`):**
  - Trạng thái Quality Gate: **`OK`** (analysis `2026-11-26T12:11:09+0000`).
  - Chỉ số: **Bugs: `0`** | **Vulnerabilities: `0`** | **Code Smells: `0`** | **Open Unresolved Issues: `0`**.
  - Conditions: `new_reliability_rating = 1` (`OK`), `new_security_rating = 1` (`OK`), `new_maintainability_rating = 1` (`OK`), `new_duplicated_lines_density = 0.1` (`OK`), `new_security_hotspots_reviewed = 100.0` (`OK`).
  - *(Hai phát hiện ở lần quét trước trên `1043865` — `S8786` và 5× `S9383` — đã được đóng hoàn toàn bởi commit `9c26e50`.)*

---

## 12. Operator Activation Commands (Chỉ chạy khi triển khai/vận hành chủ đích)

- **Docker Compose (bật profile worker cùng database/app):**
  ```bash
  docker compose --profile loyalty-worker up -d loyalty-worker
  ```
- **Chạy trực tiếp bằng Node.js / process manager:**
  ```bash
  npm run loyalty:worker
  ```
- **Chạy thủ công 1 lượt xử lý chu kỳ (CLI):**
  ```bash
  npm run loyalty:process
  ```
- **Kiểm tra health nội bộ của worker (trên container/host nội bộ):**
  - Liveness: `GET http://127.0.0.1:3100/health/live`
  - Readiness: `GET http://127.0.0.1:3100/health/ready`

---

## 13. KẾT LUẬN CUỐI CÙNG (SECTION XIX CHECKLIST)

| # | Hạng mục kiểm soát | Trạng thái |
| :--- | :--- | :--- |
| 1 | Dedicated Worker Architecture (`Option B`) | **PASS** |
| 2 | Express Web Server Isolation (`server.js` / `src/app.js`) | **PASS** |
| 3 | Hourly UTC Schedule (`:05 UTC`, TZ-independent) | **PASS** |
| 4 | DB Readiness Wait & Single Startup Catch-Up | **PASS** |
| 5 | Overlap Prevention & Bounded Coalescing (`pendingCatchUp`) | **PASS** |
| 6 | Distributed Lock (`sp_getapplock` + `APPLOCK_MODE` verify/release) | **PASS** |
| 7 | Per-Item Error Isolation (`failedRecords`, tiếp tục batch/wallet hợp lệ) | **PASS** |
| 8 | Systemic Error Fail-Fast (`fatal` state để supervisor restart) | **PASS** |
| 9 | Bounded Deadlock (`1205`) Retry & Uncertain-Commit No-Retry | **PASS** |
| 10 | Structured JSON Logging (Zero PII / Zero Secrets) | **PASS** |
| 11 | Loopback HTTP Health Endpoints (`/health`, `/health/live`, `/health/ready`) | **PASS** |
| 12 | Graceful Shutdown (`SIGTERM` / `SIGINT` + `closePool` / lock release) | **PASS** |
| 13 | Backfill & Voucher Expiry Scope Isolation (`backfillLoyaltyHistory.js` tách biệt) | **PASS** |
| 14 | Local Test Suite (`git diff --check`, CLI dry/process, 31/31 `test:all`) | **PASS** |
| 15 | Docker Compose Validation (`--profile loyalty-worker config --quiet` trên CI) | **PASS** |
| 16 | GitHub Actions Push CI (Run `#82`, Node 22.x & 24.x) | **PASS** |
| 17 | GitHub Actions Pull Request CI (Run `#83`, PR `#1`, Node 22.x & 24.x) | **PASS** |
| 18 | SonarCloud Quality Gate (`OK`, 0 bugs / 0 vulnerabilities / 0 smells) | **PASS** |

**HIGH-01 STATUS:** **CLOSED — ALL CHECKS PASSED**
