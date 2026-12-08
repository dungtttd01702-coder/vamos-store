# VAMOS STORE — HIGH-01: AUTOMATED LOYALTY CYCLE SCHEDULER AUDIT

**Repository:** `dungtttd01702-coder/vamos-store`  
**Branch:** `fix/master-repair-plan`  
**PR:** `#1` (Open / Draft / Unmerged)  
**Commit Audited:** `3873dc5ce3c2d666df2fb3513dd85f1e5dccd977`  
**Audit Mode:** STRICTLY READ-ONLY OPERATIONAL AUDIT (không chỉnh sửa source/test/config, không kích hoạt scheduler/cron, không chạy worker/backfill/migration, không ghi DB)  
**Ngày kiểm toán:** 2026-11-26  

---

## KẾT LUẬN TỔNG THỂ

> **TRẠNG THÁI:** **`NOT READY — BUSINESS APPROVAL REQUIRED`**  
>
> - **Kiến trúc khuyến nghị:** **Option B — Dedicated Worker Process / Container** (`src/worker.js` chạy độc lập với Express HTTP server, vẫn hỗ trợ CLI `npm run loyalty:process` cho **Option C — External Cron** khi deploy lên cloud/VM). Không nên chạy scheduler in-process trong Express (`Option A`) ở môi trường nhiều instance.  
> - **Lịch chạy đề xuất (cần phê duyệt):** Chạy chính mỗi ngày lúc **`17:05 UTC`** (**`00:05 Asia/Ho_Chi_Minh`**) kết hợp retry sweep định kỳ (hoặc sweep mỗi giờ tại phút `:05 UTC`) tùy mức SLA hiển thị số dư hết hạn chủ dự án mong muốn.  
> - **Cơ chế lock:** Giữ SQL Server `sp_getapplock` (`Exclusive`, `Session`-scoped trên pinned connection) kết hợp tầng DB idempotency (`uq_point_tx_idempotency` + `UPDLOCK/ROWLOCK` + monotonic `cycle_end_at`), bổ sung `lockPool.on('error')` và kiểm tra `APPLOCK_MODE` khi release.  
> - **Chính sách retry & failure:** Bắt buộc sửa lỗi **fail-fast toàn batch** hiện tại trong `runLoyaltyCycleWorker` sang **cô lập lỗi theo từng batch/wallet** để một tài khoản lỗi dữ liệu không làm kẹt toàn bộ hệ thống; retry an toàn ở chu kỳ/lần thử kế tiếp nhờ DB idempotency.  
> - **Monitoring tối thiểu:** Structured JSON log cho mọi lần chạy (`executionId`, `startedAtUtc`, `finishedAtUtc`, `durationMs`, `instanceId`, counts, `lockStatus`, `errorSummary`) không chứa PII/secrets, kèm cảnh báo khi job miss schedule, lock contention kéo dài hoặc `failedRecords > 0`.

---

## 1. Git Preflight

- `git fetch origin`: clean, đồng bộ tuyệt đối.
- Branch hiện tại: `fix/master-repair-plan`.
- `HEAD` = `origin/fix/master-repair-plan` = `refs/pull/1/head`: **`3873dc5ce3c2d666df2fb3513dd85f1e5dccd977`**.
- Working tree: zero file tracked bị chỉnh sửa (`git diff --check` sạch), toàn bộ 11 báo cáo hiện có trong `docs/loyalty/` được giữ nguyên vẹn.

---

## 2. Current Worker Architecture

Thành phần liên quan:
- **Worker CLI:** [src/jobs/processLoyaltyCycle.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/jobs/processLoyaltyCycle.js) (chạy qua `npm run loyalty:process` trong [package.json#L36](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/package.json#L36)).
- **Domain Engine:** [src/utils/loyaltyCycle.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/utils/loyaltyCycle.js) (pure function: 12-month tier cycle, Soft Landing, 365-day FEFO, ledger replay).
- **Backfill CLI (tách biệt):** [src/jobs/backfillLoyaltyHistory.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/jobs/backfillLoyaltyHistory.js) (`npm run loyalty:backfill:dry`).
- **Real-time Loyalty Service:** [src/services/loyalty.service.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/services/loyalty.service.js).
- **Web Server Entrypoint:** [server.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/server.js) tại repo root *(lưu ý: file `src/server.js` không tồn tại trong repo)*.

### Phân định rạch ròi các tác vụ

| Tác vụ | File / Script | Nhiệm vụ thực tế | Chế độ vận hành hiện tại |
| :--- | :--- | :--- | :--- |
| **Point Expiration + Tier Cycle Worker** | `src/jobs/processLoyaltyCycle.js` | Phase 1: Hết hạn `loyalty_point_batches` 365 ngày.<br>Phase 2: Rollover `user_points_wallets` 12 tháng + Soft Landing. | CLI chạy tay (`npm run loyalty:process`); **chưa có scheduler tự động**. |
| **Historical Backfill** | `src/jobs/backfillLoyaltyHistory.js` | Đối soát lịch sử & tạo batch/cycle cho dữ liệu trước Stage 2. | CLI chạy tay có `--dry-run` (mặc định) và `--apply --confirm-apply`. |
| **Real-time Earn / Redeem** | `src/services/loyalty.service.js` | Cộng điểm 3% đơn / review (`365d` batch), đổi voucher FEFO (`expires_at > @nowTs`). | Chạy trong Express request/order tx; tự roll cycle nếu phát sinh giao dịch earn mới sau `cycle_end_at`. |
| **Voucher Expiration Enforcement** | `src/services/order.service.js#L97` | Chặn voucher hết hạn tại checkout (`end_date > SYSUTCDATETIME()`). | Real-time SQL check khi preview/đặt đơn. *(Worker không cập nhật `voucher_redemptions.status = 'EXPIRED'`).* |

**Input / Output của `runLoyaltyCycleWorker(options)`:**
- `options`: `{ lockTimeoutMs = 0, nowOverride = null, testHooks = { beforeExpireBatch } }`.
- Nguồn thời gian: `SELECT SYSUTCDATETIME() AS db_now` ([processLoyaltyCycle.js#L265](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/jobs/processLoyaltyCycle.js#L265)) chuẩn UTC từ MEDIUM-05.
- Return khi thành công: `{ skippedDueToLock, processedAt, expiredBatches, pointsExpiredTotal, skippedBatches, walletsRolledOver, cyclesProcessedTotal }`.

---

## 3. Cycle Processing Audit

- **Điều kiện quét Phase 2 ([processLoyaltyCycle.js#L300-L308](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/jobs/processLoyaltyCycle.js#L300-L308)):**
  ```sql
  SELECT user_id FROM user_points_wallets
  WHERE cycle_end_at IS NOT NULL AND cycle_end_at < @nowTs
  ORDER BY cycle_end_at ASC, user_id ASC
  ```
  Sử dụng filtered index `ix_wallets_cycle_due` ([006#L93-L96](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/database/migrations/006_vamos_club_expiration_and_tier_cycle.sql#L93-L96)).
- **Logic `processDueWalletCycle` ([#L185-L246](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/jobs/processLoyaltyCycle.js#L185-L246)):**
  - Mở transaction riêng cho từng wallet, khóa `user_points_wallets WITH (UPDLOCK, ROWLOCK)`.
  - Gọi `loyaltyCycle.rolloverCyclesThroughTimestamp(wallet, nowTs)` ([loyaltyCycle.js#L127-L188](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/utils/loyaltyCycle.js#L127-L188)): vòng `while (asOf > cycle_end_at)` xử lý liên hoàn mọi chu kỳ bị bỏ lỡ (worker downtime multi-cycle catch-up), áp dụng `evaluateCycleEndTier` (giữ/nâng hạng nếu đủ `qualifying_points_cycle`, hoặc Soft Landing tụt tối đa 1 bậc), reset `qualifying_points_cycle = 0`, giữ nguyên `cycle_anchor_at` (`addYearsFromAnchor` không trượt `2024-02-29`).
  - Chỉ update `tier_code`, `cycle_number`, `cycle_start_at`, `cycle_end_at`, `qualifying_points_cycle`, `updated_at = @nowTs`. Không đụng `available_points`, `loyalty_point_batches`, `point_transactions`.
- **Điểm cần lưu ý (`F-02`):** `rolloverCyclesThroughTimestamp` trả về mảng `rolled.history` (ghi rõ từng chu kỳ `tierBefore -> tierAfter`, `qualifyingPoints`), nhưng `processDueWalletCycle` **không lưu ledger/bảng audit nào cho việc đổi hạng chu kỳ** mà bỏ qua sau khi return.

---

## 4. Point Expiration Audit

- **Điều kiện quét Phase 1 ([processLoyaltyCycle.js#L271-L280](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/jobs/processLoyaltyCycle.js#L271-L280)):**
  ```sql
  SELECT id, user_id FROM loyalty_point_batches
  WHERE status = 'ACTIVE' AND remaining_points > 0 AND expires_at <= @nowTs
  ORDER BY expires_at ASC, id ASC
  ```
  Sử dụng filtered index `ix_point_batches_exp_due` ([006#L147-L150](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/database/migrations/006_vamos_club_expiration_and_tier_cycle.sql#L147-L150)).
- **Logic `expireSingleBatch` ([#L74-L183](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/jobs/processLoyaltyCycle.js#L74-L183)):**
  - Transaction riêng cho từng batch. Khóa đúng thứ tự **Lock Hierarchy: `user_points_wallets` (`#L84`) -> `loyalty_point_batches` (`#L98`)**, trùng khớp hoàn toàn với `loyaltyService.redeemVoucher` và `_awardPointsWithBatch`, phòng deadlock với luồng đặt đơn/đổi điểm.
  - Kiểm tra lại `batch.status !== 'ACTIVE' || remaining_points <= 0 || batchExpiresAt > nowTs` -> skip sạch nếu người dùng vừa đổi điểm FEFO tiêu hết batch trong tích tắc trước đó.
  - Kiểm tra `idempotency_key = EXP_BATCH_${batch.id}` và `wallet.available_points >= batch.remaining_points` -> ném `[INVARIANT VIOLATION]` nếu bất thường.
  - Trừ **chỉ `available_points`** (không chạm `qualifying_points_cycle`), ghi `point_transactions` (`POINT_EXPIRATION`, `-remaining_points`, `reference_type = 'POINT_BATCH'`, `reference_id = String(batch.id)`, `created_at = @nowTs`), đặt batch `remaining_points = 0, status = 'EXPIRED'`.

---

## 5. Distributed Locking Audit (`sp_getapplock`)

Đánh giá đối chiếu `acquireSessionAppLock` / `releaseSessionAppLock` ([processLoyaltyCycle.js#L18-L72](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/jobs/processLoyaltyCycle.js#L18-L72)) với [database/init_mssql.js#L68-L112](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/database/init_mssql.js#L68-L112):

| Tiêu chí | Thực tế trong `processLoyaltyCycle.js` | Đánh giá |
| :--- | :--- | :--- |
| **Dùng `sp_getapplock`?** | Có (`#L34-L39`), tách biệt resource với migration lock (`init_mssql.js`). | `VERIFIED` |
| **Resource name ổn định?** | `VAMOS_LOYALTY_CYCLE_WORKER_LOCK` (`#L18`), không động theo timestamp. | `VERIFIED` |
| **LockOwner?** | `Session` (`@LockOwner = 'Session'`) trên `lockPool` `max: 1, min: 1`. | `VERIFIED` |
| **Lock timeout?** | Mặc định `0` ms (non-blocking skip ngay khi instance khác đang giữ lock). | `VERIFIED` |
| **Kiểm tra return code?** | Kiểm tra `lockResult === undefined || lockResult < 0` (`#L42`), đóng `lockPool` ngay. | `VERIFIED` |
| **Cùng connection thực thi job?** | `lockPool` giữ Session lock ở 1 kết nối riêng; query/tx chạy trên `getPool()` (shared pool `max: 10`). **Không lỗi khi pool ổn định, nhưng nếu `lockPool` rớt mạng giữa chừng mà `getPool()` còn sống, lock mất mà loop chưa biết (`F-03`).** | `NEEDS FIX` |
| **Release lock khi exception / leak?** | `finally` luôn gọi `releaseSessionAppLock(lockState.lockPool)` (`#L330-L332`), đóng `lockPool` trong `finally` (`#L67-L70`). Tuy nhiên thiếu kiểm tra `APPLOCK_MODE(...) <> 'NoLock'` trước `sp_releaseapplock` và thiếu `lockPool.on('error')` (`F-03`). | `NEEDS FIX` |

### Phân tích các kịch bản cạnh tranh lock
- **2 container cùng khởi động scheduler / 2 worker chạy cùng ngày:** Instance 1 lấy `sp_getapplock` (`0`), Instance 2 nhận `-1` (`lockTimeoutMs = 0`) và trả `{ skippedDueToLock: true }`, thoát êm không tạo duplicate tx (`INT-05` đã test).
- **1 container bị restart / crash (`SIGKILL` / OOM) giữa job:** SQL Server tự động giải phóng lock `@LockOwner = 'Session'` ngay khi TCP socket đóng; transaction đang dở tự rollback; batch đã commit được bảo vệ bởi `status = 'EXPIRED'` và `uq_point_tx_idempotency`; batch chưa commit được xử lý ở lần chạy tiếp theo.
- **Job chạy lâu hơn chu kỳ scheduling:** Lần trigger kế tiếp thấy `sp_getapplock` đang bận (`-1`) nên skip an toàn, không chồng chéo.
- **Mất kết nối DB giữa job:** Transaction đang mở tự rollback; `getPool()` error handler ([database.js#L36-L39](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/config/database.js#L36-L39)) reset `pool = null`, nhưng nếu chạy thành vòng lặp daemon dài ngày thì phải có reconnect guard cho `lockPool` và `pool`.

---

## 6. Idempotency & Database Invariants Audit

Worker **không chỉ dựa vào `sp_getapplock`** mà được bảo vệ kép tại tầng database:
1. **Point Expiration Idempotency:**
   - Filtered Unique Index `uq_point_tx_idempotency` trên `point_transactions(idempotency_key) WHERE idempotency_key IS NOT NULL` ([005#L123-L125](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/database/migrations/005_vamos_club_loyalty_system.sql#L123-L125)) chặn trùng key `EXP_BATCH_<batch.id>`.
   - Constraint `chk_point_batches_status_remaining` ([006#L121-L125](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/database/migrations/006_vamos_club_expiration_and_tier_cycle.sql#L121-L125)) bảo đảm `EXPIRED` luôn có `remaining_points = 0`.
   - Service guard re-read batch với `UPDLOCK, ROWLOCK` (`#L110`) và kiểm tra `EXP_BATCH_<id>` (`#L118`).
2. **Tier Rollover Idempotency:**
   - Điều kiện `cycle_end_at < @nowTs` kết hợp `rolloverCyclesThroughTimestamp` (`asOf > cycle_end_at`). Khi đã cập nhật `cycle_number`, `cycle_start_at`, `cycle_end_at` sang chu kỳ mới, chạy lại với cùng `nowTs` luôn trả `changed: false`.
   - Constraint `chk_wallets_cycle_consistency` ([006#L80-L84](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/database/migrations/006_vamos_club_expiration_and_tier_cycle.sql#L80-L84)) và `chk_wallets_qualifying_points` giữ trạng thái hợp lệ.
3. **Lỗ hổng cô lập lỗi (`F-01`):**
   - Trong `runLoyaltyCycleWorker` (`#L286-L297` và `#L313-L319`), vòng lặp `for` gọi `expireSingleBatch` và `processDueWalletCycle` **không có `try/catch` từng item**. Chỉ 1 batch/wallet hỏng invariant hoặc deadlock sẽ làm **toàn bộ job throw và dừng xử lý** các tài khoản đứng sau (`queue head-of-line blocking`).

---

## 7. Application Lifecycle Audit

- **Entrypoint thực tế:** [server.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/server.js#L1-L32) (root repo). Khởi chạy Express ngay trên `PORT`, sau đó gọi `testDbConnection()` chỉ để `console.log` — **không chặn khởi động** và **không halt nếu DB down** (`L16-L22`).
- **Graceful Shutdown (`server.js#L26-L31`):** `SIGTERM` chỉ gọi `server.close(...)`, **chưa gọi `closePool()`** (kết nối MSSQL có thể treo đến hết idle timeout) và **chưa quản lý shutdown của worker/timer** (`F-04`).
- **Docker / Compose:**
  - [Dockerfile](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/Dockerfile): chạy `CMD ["node", "server.js"]`, 1 container `vamos_store_app` ([docker-compose.yml#L6-L31](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/docker-compose.yml#L6-L31)).
  - `docker-compose.yml`: chỉ có healthcheck cho `mssql` (`condition: service_healthy`), **chưa có service `worker` riêng**, chưa có `HEALTHCHECK` cho `app`, chưa chạy `init_mssql.js` tách biệt (migration chạy thủ công hoặc trước khi app serve).
- **Endpoint `/health` ([src/routes/index.js#L33-L40](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/routes/index.js#L33-L40)):** chỉ trả HTTP 200 `{ status: 'ok', timestamp, uptime }`, không kiểm tra DB connectivity hay trạng thái scheduler.
- **Tác động tới module import:** `processLoyaltyCycle.js` chỉ tự chạy khi `require.main === module` (`#L335`), hiện tại an toàn khi import trong test nhưng chưa có bảo vệ chống tạo timer nếu sau này gắn nhầm vào `app.js` / `server.js`.

---

## 8. Scheduler Options Comparison

| Tiêu chí | Option A: In-process trong `server.js` (HTTP Web Server) | Option B: Dedicated Worker Process / Container (`worker.js`) *(Khuyến nghị chính)* | Option C: External Infrastructure Cron (`npm run loyalty:process`) *(Phương án thay thế cho Cloud/VM)* |
| :--- | :--- | :--- | :--- |
| **Cách thức** | `setInterval` / timer loop trong `server.js` sau khi DB ready (phải guard `NODE_ENV !== 'test'`). | Entrypoint riêng (`node worker.js` / service `worker` trong `docker-compose.yml`) chạy loop có backoff + `SIGTERM` wait. | Crontab OS / systemd timer / Kubernetes CronJob / Cloud Scheduler gọi CLI `node src/jobs/processLoyaltyCycle.js`. |
| **Process lifecycle & Restart** | Gắn chặt với Express; restart web cắt ngang job, crash worker làm sập web HTTP server. | Tách hoàn toàn web và worker; restart web không gián đoạn job và ngược lại. | Quá trình sống ngắn (ephemeral run-to-completion), tự thoát sau mỗi lượt. |
| **Multi-instance / Concurrency** | N web replicas tạo N scheduler tranh `sp_getapplock`; vẫn tiêu tốn RAM/event-loop nếu quên tắt flag. | Thường deploy 1–2 replicas; `sp_getapplock` đảm bảo chỉ 1 chạy, **không đụng event-loop xử lý checkout/order**. | Nền tảng cron kích 1 lần/kỳ; nếu kích trùng vẫn được `sp_getapplock` chặn. |
| **DB Connection Pool** | Dùng chung pool `max: 10` (`app.config.js#L52`) với checkout & admin -> **nguy cơ tranh pool khi backlog lớn**. | Có pool `max: 2..5` riêng biệt hoàn toàn với pool phục vụ khách hàng. | Pool riêng ngắn hạn mỗi lần chạy, đóng sạch cuối phiên. |
| **Crash / Retry / Monitoring** | Khó theo dõi tách biệt trạng thái web vs job. | Dễ theo dõi heartbeat, JSON log riêng, health/exit restart qua Docker `restart: unless-stopped`. | Dễ nhận exit code từ cron platform, nhưng phụ thuộc hạ tầng ngoài repo (`cron`/Cloud). |
| **Độ phức tạp triển khai** | Thấp nhất, nhưng rủi ro coupling cao. | Trung bình, **0 dependency mới**, hợp tự nhiên với `docker-compose.yml` + `Dockerfile` sẵn có. | Rất gọn trong code, nhưng bắt buộc cấu hình ngoài app (VPS crontab/Cloud). |

---

## 9. Recommended Architecture

- **Lựa chọn kiến trúc:** **Option B — Dedicated Worker Entrypoint** (ví dụ `worker.js` + service `worker` trong `docker-compose.yml`, tái sử dụng chung `Dockerfile` với command `["node", "worker.js"]`), đồng thời **giữ nguyên CLI `src/jobs/processLoyaltyCycle.js` (`npm run loyalty:process`)** để môi trường dùng **Option C (External Scheduler)** vẫn chạy trực tiếp không cần sửa code.
- **Lý do kỹ thuật:**
  1. Tách hoàn toàn event-loop & DB pool `max: 10` của Express web server khỏi batch loyalty (`zero impact` lên luồng đặt đơn `createCodOrder`).
  2. Không cần cài thêm package scheduler (`node-cron`, `bullmq`, Redis) theo triết lý gọn nhẹ và phù hợp stack Node.js + MSSQL của repo.
  3. An toàn tuyệt đối với test suite và `init_mssql.js`: Express `app.js` và test imports không bao giờ vô tình bật background timer.
  4. Chịu scale ngang Web (`app`) mà không nhân bản timer; nếu chạy nhiều `worker` cho HA, `sp_getapplock` + DB invariants bảo đảm duy nhất 1 worker xử lý tại một thời điểm.

---

## 10. Schedule Recommendation (UTC & Asia/Ho_Chi_Minh)

- **Đặc điểm nghiệp vụ thời gian:**
  - Điểm hết hạn 365 ngày (`created_at + 365 * 24h`) và chu kỳ 12 tháng (`addYearsFromAnchor(anchor, n)`) gắn với **mốc thời gian chính xác của giao dịch kích hoạt**, *không phải* chốt cứng `00:00 ICT`.
  - Lớp read real-time (`loyaltyService.getRewardsCenterData` & `redeemVoucher`) **đã tự lọc `expires_at > @nowTs` tức thì**, nên người dùng không thể đổi điểm đã quá hạn ngay cả khi worker chưa quét. Tuy nhiên, nếu worker chạy quá thưa, `user_points_wallets.available_points` trên DB và UI dòng *"điểm đã hết hạn chờ worker đối soát"* ([rewards.pug#L93](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/views/pages/account/rewards.pug#L93)) sẽ trễ hơn thực tế, và `tier_code` chưa hạ Soft Landing trên hồ sơ cho đến lúc worker chạy.
- **Đề xuất lịch chạy (`NEEDS APPROVAL` ở Q-02):**
  - **Phương án S1 (Daily Sweep — tối thiểu):** Chạy mỗi ngày lúc **`17:05 UTC`** (= **`00:05 Asia/Ho_Chi_Minh`** ngày hôm sau). Tránh trùng đúng `00:00:00` để không nghẽn DB lúc chuyển ngày, đồng thời quét gọn toàn bộ batch/cycle hết hạn tính đến đầu ngày Việt Nam. Độ trễ tối đa với tài khoản hết hạn ban ngày là ~24h (hoặc ~12h nếu thêm lượt `05:05 UTC` = `12:05 ICT`).
  - **Phương án S2 (Hourly Catch-up Sweep — khuyến nghị cho UX mượt):** Chạy **mỗi 60 phút** (hoặc cron `5 * * * *`, tức `:05 UTC` hàng giờ, bao gồm `17:05 UTC = 00:05 ICT`). Khi không có record đến hạn, worker chỉ chạy 2 câu `SELECT` trên filtered index hết vài ms với zero writes; khi hệ thống restart hoặc lỡ 1 lượt bất kỳ, lượt giờ kế tiếp tự động catch-up ngay (không cần đợi 24h).
- **Hành vi khi trễ / không có dữ liệu:** `rolloverCyclesThroughTimestamp` dùng vòng `while`, nên dù server downtime nhiều ngày/tháng vẫn catch-up đầy đủ số chu kỳ và Soft Landing chính xác; khi không có record đến hạn, kết thúc sạch với `{ expiredBatches: 0, walletsRolledOver: 0 }`.

---

## 11. Failure, Retry & Recovery Matrix

| # | Kịch bản lỗi | Hành vi hiện tại (`processLoyaltyCycle.js`) | Có retry toàn job được không? | Nguy cơ trùng tx / double downgrade? | Khuyến nghị sửa trước khi bật scheduler |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | Job không khởi động | Chưa có watchdog/heartbeat nên không tự phát hiện. | Có | Không | Log startup + heartbeat timestamp/status. |
| **2** | DB không kết nối được | Throw lỗi connect `lockPool` / `getPool()`, không có backoff retry. | Có | Không | Exponential backoff (ví dụ 15s -> 30s -> 60s), không crash loop vô hạn. |
| **3** | Thành công một phần | Batch trước đã commit, batch lỗi & toàn bộ batch/wallet sau bị bỏ lại (`F-01`). | Có (`status = 'ACTIVE'` lọc lại đúng phần còn lại) | **Không** (nhờ `uq_point_tx_idempotency` & `status = 'EXPIRED'`) | **Bắt buộc (`NEEDS FIX`)**: bọc `try/catch` từng batch/wallet để lỗi cục bộ không chặn toàn bộ queue. |
| **4** | Job bị `SIGTERM` / terminate | Đóng đột ngột giữa vòng lặp nếu không bắt signal; SQL Server rollback tx đang mở & thả Session lock. | Có | **Không** | Bắt `SIGINT`/`SIGTERM`, dừng nhận tick mới, đợi tx hiện tại xong rồi `releaseSessionAppLock` + `closePool`. |
| **5** | Process restart | Worker tự chạy lại (nếu supervisor/Compose `restart`). | Có | **Không** | Chạy tick đầu sau delay khởi động an toàn khi DB ready. |
| **6** | Lock timeout | Với `lockTimeoutMs = 0`, trả `skippedDueToLock: true` (exit cleanly). | Có (chờ chu kỳ kế tiếp) | **Không** | Theo dõi số lần `skippedDueToLock` liên tiếp để phát hiện lock treo. |
| **7** | Deadlock | Transaction bị SQL Server kill & rollback. *(Đã giảm thiểu nhờ cùng Lock Hierarchy với `loyaltyService`).* | Có (tối đa 1-2 lần retry cục bộ) | **Không** | Thêm retry ngắn cho SQL error `1205` (deadlock victim) ở mức per-item. |
| **8** | Transaction rollback | `expireSingleBatch` / `processDueWalletCycle` tự rollback sạch. | Có | **Không** | Ghi rõ error summary (chỉ `code`, `batchId`/`userId` nội bộ, không PII). |
| **9** | 1 account có invariant lỗi (`F-01`) | Dừng toàn bộ worker ngay lập tức! | Retry vẫn kẹt mãi ở account đó | **Không** | Isolate account lỗi vào `failedRecords`, tiếp tục các account hợp lệ và bắn alert. |
| **10** | Chạy lại cùng timestamp | Batch `EXPIRED` bị bỏ qua; wallet `cycle_end_at >= nowTs` bị bỏ qua. | An toàn | **Không** | Giữ nguyên idempotency test (`INT-04`). |

*(Lưu ý về checkpoint: Không cần bảng checkpoint offset phức tạp vì bản thân SQL `WHERE status = 'ACTIVE' AND expires_at <= @nowTs` và `WHERE cycle_end_at < @nowTs` đã hoạt động như state machine idempotent theo từng record ở cấp transaction.)*

---

## 12. Logging & Monitoring

Hiện tại `processLoyaltyCycle.js#L338` chỉ in `console.log('[LOYALTY WORKER SUMMARY]', JSON.stringify(summary))` khi chạy trực tiếp từ CLI.

- **Schema Structured JSON Log bắt buộc (cho mỗi execution):**
  `jobName`, `executionId` (UUID), `startedAtUtc`, `finishedAtUtc`, `durationMs`, `instanceId` (`hostname:pid`), `lockStatus` (`ACQUIRED` | `SKIPPED_LOCK_BUSY` | `LOCK_ERROR`), `processedAccounts` (distinct user IDs touched), `processedCycles`, `expiredPointBatches`, `pointsExpiredTotal`, `skippedRecords`, `failedRecords` (count + mã lỗi `batchId`/`userId`/`errCode`, **tuyệt đối không log email, tên, SĐT, secrets, connection string**), `errorSummary`.
- **Health Check & Monitoring:**
  - Cần giữ `/health` web server tách biệt hoặc mở rộng `/health/ready` kiểm tra `SELECT 1` (read-only), tránh gộp worker error làm Kubernetes/Compose restart web HTTP server một cách oan uổng.
  - Cần theo dõi **last successful `finishedAtUtc`**, **duration threshold** (ví dụ > 5 phút), **missed run alert** (ví dụ quá 2× chu kỳ chưa có execution `SUCCESS`), và **partial failure alert** (`failedRecords > 0`). *(Có thể persist vào 1 bảng `loyalty_job_runs` nhẹ ở DB hoặc qua log aggregator nếu chủ dự án duyệt Q-04).*

---

## 13. Backfill Separation

- Xác minh trực tiếp trong [src/jobs/backfillLoyaltyHistory.js#L76-L82](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/jobs/backfillLoyaltyHistory.js#L76-L82) & `#L280-L285`:
  - Mặc định chạy `DRY_RUN` (chỉ đọc).
  - Chế độ ghi `APPLY` bắt buộc cả 2 điều kiện `options.apply === true` (`--apply`) **VÀ** `options.confirmApply === true` (`--confirm-apply`), nếu thiếu ném `[BACKFILL GUARD]`.
  - Khi chạy `APPLY`, dùng chung `acquireSessionAppLock` (`VAMOS_LOYALTY_CYCLE_WORKER_LOCK`) để loại trừ xung đột với worker định kỳ.
- **Yêu cầu bắt buộc:** Backfill chỉ là công cụ vận hành thủ công (one-off trước khi bật scheduler lần đầu nếu có dữ liệu pre-Stage 2), **tuyệt đối không** gắn vào scheduler tự động hay startup hook của app.

---

## 14. Test Coverage (`TC01`–`TC12`)

| Mã | Kịch bản kiểm thử scheduler | Tình trạng hiện tại | Kết luận |
| :--- | :--- | :--- | :--- |
| **TC01** | Scheduler khởi động đúng & thực thi tick định kỳ | Chưa có scheduler | `GAP` |
| **TC02** | Scheduler không chạy job / backoff an toàn khi DB chưa sẵn sàng | Chưa có | `GAP` |
| **TC03** | Hai scheduler instances chạy đồng thời -> chỉ 1 worker xử lý (`sp_getapplock`) | Đã test hàm `runLoyaltyCycleWorker` (`INT-05`), chưa test ở mức scheduler loop 2 instance | `PARTIAL` |
| **TC04** | Lock timeout (`lockTimeoutMs > 0` và `= 0`) trả skipped cleanly & đóng `lockPool` | Đã test ở `test_loyalty_cycle_integration.js` (`INT-05`) & `test_migration_schema_parity.js` | `COVERED (Worker)` |
| **TC05** | Job đã hoàn thành chạy lại không tạo tx trùng | Đã test (`INT-04`) | `VERIFIED` |
| **TC06** | Job lỗi giữa chừng / 1 account lỗi có thể cô lập & retry an toàn | `INT-04` test abort toàn cục; **chưa test per-item isolation để các user sau vẫn chạy** | `GAP` |
| **TC07** | Process restart không làm mất kỳ chưa xử lý | Logic `rolloverCyclesThroughTimestamp` đã cover; chưa test lifecycle restart worker | `PARTIAL` |
| **TC08** | Job chạy trễ qua nhiều cycle boundary (`2.5 years` catch-up) | Đã test (`CYC-17`, `INT-04`) | `VERIFIED` |
| **TC09** | Scheduler không làm sai lệch tier cycle / Soft Landing | Chưa test e2e thông qua scheduler runner | `PARTIAL` |
| **TC10** | Point expiration không bị xử lý trùng (`EXP_BATCH_<id>`) | Đã test (`INT-04`, `INT-05`) | `VERIFIED` |
| **TC11** | Graceful shutdown (`SIGTERM` đợi tx hiện tại xong rồi nhả lock & `closePool`) | Chưa có (`server.js` cũng chưa đóng `pool`) | `GAP` |
| **TC12** | Scheduler tuyệt đối không tự chạy trong `NODE_ENV=test`, `validate_pug`, hay `init_mssql.js` | Chưa có scheduler guard test | `GAP` |

---

## 15. Deployment Runbook (Tách biệt 4 pha, không gộp startup hook)

1. **Backup Database:** Chụp full backup DB mục tiêu trước khi thay đổi hạ tầng/vận hành.
2. **Xác minh Schema/Migrations (tách biệt app):** Chạy `node database/init_mssql.js` (riêng bước release/pre-deploy), xác minh đủ migrations `001`–`009` checksum hợp lệ và `SYSUTCDATETIME()` defaults.
3. **Production Backfill DRY_RUN Audit (chỉ khi nâng cấp từ dữ liệu cũ trước Stage 2):** Chạy `npm run loyalty:backfill:dry` (`read-only`). Nếu sạch mới xét chạy `--apply --confirm-apply` (có bảo trì ngắn), tuyệt đối không chạy tự động.
4. **Deploy Application Code (`app` + `worker`):** Build & deploy web container (`server.js`) trước, xác minh `/health` và DB connectivity; vẫn đảm bảo không có timer ẩn trong web process.
5. **Khởi động Dedicated Worker / External Cron:** Bật container `worker` (hoặc cron gọi `npm run loyalty:process`).
6. **Xác nhận Distributed Lock & Lần chạy đầu tiên:** Kiểm tra log JSON đầu tiên có `lockStatus: "ACQUIRED"`, `failedRecords: 0`, `startedAtUtc`/`finishedAtUtc` khớp UTC; thử trigger thêm 1 process thứ 2 kiểm tra thấy `SKIPPED_LOCK_BUSY`.
7. **Xác minh Wallet / Batch / Ledger:** Đối chiếu ngẫu nhiên `user_points_wallets` (`cycle_number`, `cycle_end_at`, `tier_code`), `loyalty_point_batches` (`EXPIRED` + `0`), và `point_transactions` (`POINT_EXPIRATION`).
8. **Bật Monitoring & Alerts:** Cảnh báo missed run, duration quá ngưỡng, `failedRecords > 0`, `LOCK_ERROR`.
9. **Rollback khi lỗi:** Tắt/pause service `worker` (hoặc cron) trước — luồng mua sắm/checkout web vẫn hoạt động bình thường nhờ real-time filtering ở `loyalty.service.js`; điều tra bản ghi lỗi dựa theo `executionId`.
10. **Resume sau sự cố:** Sau khi fix dữ liệu/code, chạy lại `npm run loyalty:process` một lần để worker tự catch-up toàn bộ kỳ và lô điểm tồn đọng trước khi mở lại schedule định kỳ.

---

## 16. Danh sách Findings chi tiết

| ID | Severity | Status | File & Line | Evidence | Impact | Recommendation |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **H01-F01** | **HIGH** | `NEEDS FIX` | [processLoyaltyCycle.js#L286-L319](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/jobs/processLoyaltyCycle.js#L286-L319) | `for` loop gọi `expireSingleBatch` & `processDueWalletCycle` không bọc `try/catch` per-item | Chỉ 1 account/batch lỗi invariant sẽ abort toàn bộ worker run, làm mọi account đứng sau bị treo vô thời hạn | Bọc `try/catch` từng batch/wallet (giữ propagation cho `testHooks` hoặc flag test fail), thu thập `failedRecords` và tiếp tục các item hợp lệ |
| **H01-F02** | **MEDIUM** | `NEEDS APPROVAL` | [processLoyaltyCycle.js#L204-L239](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/jobs/processLoyaltyCycle.js#L204-L239) | `rolled.history` được tính nhưng không lưu vào DB và không ghi audit log có cấu trúc | Không có lịch sử vết đối soát khi khách hỏi vì sao hạng bị Soft Landing ở chu kỳ trước | Lưu structured log cho mỗi cycle transition (và/hoặc cân nhắc bảng `loyalty_cycle_histories` nếu Q-04 phê duyệt) |
| **H01-F03** | **MEDIUM** | `NEEDS FIX` | [processLoyaltyCycle.js#L20-L72](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/jobs/processLoyaltyCycle.js#L20-L72) | `lockPool` không gắn `.on('error')`, không kiểm tra `APPLOCK_MODE` trước `sp_releaseapplock`, chạy tách `getPool()` | Mất kết nối im lặng trên `lockPool` không được cảnh báo trong quá trình chạy dài; đóng pool kém sạch | Gắn `lockPool.on('error')`, kiểm tra `APPLOCK_MODE('public', @resource, 'Session') <> 'NoLock'` như `init_mssql.js`, kiểm tra lock vẫn sống giữa các phase |
| **H01-F04** | **HIGH** | `NEEDS FIX` | [server.js#L26-L31](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/server.js#L26-L31), [docker-compose.yml#L6-L31](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/docker-compose.yml#L6-L31) | Không có worker service/scheduler nào; `SIGTERM` của `server.js` không gọi `closePool()` | Loyalty point expiration & Soft Landing không bao giờ tự chạy trên production; `SIGTERM` không đóng pool DB | Triển khai dedicated worker entrypoint (`Option B`) hoặc external cron (`Option C`), bổ sung `closePool()` + graceful shutdown cho `server.js` và `worker` |
| **H01-F05** | **LOW** | `UNVERIFIED` / `NEEDS APPROVAL` | [processLoyaltyCycle.js#L270-L320](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/jobs/processLoyaltyCycle.js#L270-L320), [rewards.pug#L232-L237](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/views/pages/account/rewards.pug#L232-L237) | Worker chỉ xử lý `loyalty_point_batches` & `user_points_wallets`, không quét `voucher_redemptions.status = 'EXPIRED'` | Voucher cá nhân quá `end_date` bị chặn ở checkout (`order.service.js#L97`) nhưng vẫn hiển thị `CHƯA SỬ DỤNG` trên `rewards.pug` | Chốt ở Q-05 xem có quét `voucher_redemptions` sang `EXPIRED` trong worker hoặc một phase/UI riêng hay không |
| **H01-F06** | **MEDIUM** | `NEEDS FIX` | [processLoyaltyCycle.js#L321-L347](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/jobs/processLoyaltyCycle.js#L321-L347), [routes/index.js#L33-L40](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/routes/index.js#L33-L40) | Thiếu `executionId`, `startedAtUtc`, `finishedAtUtc`, `durationMs`, `instanceId`, `failedRecords` | Không đủ dữ liệu monitoring/alerting vận hành (missed job, duration spike, partial error) | Chuẩn hóa structured JSON execution report (không PII) và readiness health check cho worker |
| **H01-F07** | **VERIFIED** | `VERIFIED` | [backfillLoyaltyHistory.js#L76-L82](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/jobs/backfillLoyaltyHistory.js#L76-L82), [loyaltyCycle.js#L51-L188](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/utils/loyaltyCycle.js#L51-L188) | Backfill guard (`--apply --confirm-apply`), FEFO/Soft Landing/leap-year math, DB `uq_point_tx_idempotency` | Đã kiểm chứng qua `CYC-01..20`, `EXP-01..05`, `INT-01..07` | Giữ nguyên domain math và tách biệt tuyệt đối backfill |
| **H01-F08** | **MEDIUM** | `NEEDS FIX` | `tests/` | Thiếu test lifecycle scheduler (`TC01`, `TC02`, `TC06`, `TC11`, `TC12`) | Không phát hiện sớm regression timer rò vào test hoặc treo khi DB down/SIGTERM | Bổ sung đủ suite test lifecycle scheduler khi triển khai HIGH-01 |

---

## 17. Decisions Requiring Owner Approval (`NEEDS APPROVAL`)

Trước khi mở task triển khai `HIGH-01`, chủ dự án cần phê duyệt **5 quyết định vận hành sau**:

1. **Q-01 — Kiến trúc Scheduler (Option B vs Option C):**
   - Duyệt **Option B (Dedicated Worker entrypoint + container `worker` trong `docker-compose.yml`)** chạy vòng lặp định kỳ độc lập với Express, đồng thời giữ `npm run loyalty:process` tương thích Option C; hay chỉ triển khai **Option C (External OS/Cloud Cron)**? *(Không khuyến nghị Option A in-process cho production đa instance).*
2. **Q-02 — Tần suất & Giờ chạy (`UTC` / `Asia/Ho_Chi_Minh`):**
   - Chọn **Daily 1 lần lúc `17:05 UTC` (`00:05 Asia/Ho_Chi_Minh`)**; **hay Hourly sweep (`:05 UTC` mỗi giờ)** để số dư ví & Soft Landing cập nhật sát thời điểm hết hạn hơn?
3. **Q-03 — Chính sách cô lập lỗi (`H01-F01`):**
   - Phê duyệt thay đổi vòng lặp worker từ fail-fast sang **per-account/per-batch error isolation**: bỏ qua record lỗi invariant (ghi `failedRecords` + non-zero exit/alert) để các tài khoản hợp lệ khác vẫn được xử lý đúng hạn?
4. **Q-04 — Lưu trữ Job Run & Cycle Transition Audit (`H01-F02` / `H01-F06`):**
   - Chỉ xuất **structured JSON logs** ra `stdout` (Zero DB schema change, gọn nhất); **hay** tạo thêm migration bảng `loyalty_job_runs` / `loyalty_cycle_histories` để truy vấn lịch sử chạy job và Soft Landing trong DB?
5. **Q-05 — Trạng thái `voucher_redemptions.status = 'EXPIRED'` (`H01-F05`):**
   - Giữ phạm vi `HIGH-01` thuần 365-day points + 12-month tier cycle như thiết kế ban đầu của `processLoyaltyCycle.js`, **hay** bổ sung thêm Phase 3 đánh dấu `voucher_redemptions.status = 'EXPIRED'` (hoặc compute display ở `getRewardsCenterData` khi `v.end_date <= @nowTs`)?
