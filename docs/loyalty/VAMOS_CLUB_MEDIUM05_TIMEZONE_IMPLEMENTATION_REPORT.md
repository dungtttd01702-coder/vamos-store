# VAMOS STORE — MEDIUM-05: UTC TIMEZONE STANDARDIZATION & CLEAN DEV/TEST CUTOVER IMPLEMENTATION REPORT

**Repository:** `dungtttd01702-coder/vamos-store`  
**Branch:** `fix/master-repair-plan`  
**PR:** `#1` (Open / Draft / Unmerged)  
**Base Commit (before MEDIUM-05):** `c237b6a82795e0baff0572fcbd519c9853d0f5e0`  
**Implemented Commit:** `3873dc5ce3c2d666df2fb3513dd85f1e5dccd977` (`fix(time): standardize UTC storage and Vietnam timezone display`)  
**Audit Reference:** [VAMOS_CLUB_MEDIUM05_TIMEZONE_AUDIT.md](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/docs/loyalty/VAMOS_CLUB_MEDIUM05_TIMEZONE_AUDIT.md)  

---

## 1. Git Preflight

- `git fetch origin`: clean, no divergence.
- Active branch: `fix/master-repair-plan`.
- Pre-change `HEAD`, `origin/fix/master-repair-plan`, and `refs/pull/1/head`: `c237b6a82795e0baff0572fcbd519c9853d0f5e0`.
- Working tree preflight: zero tracked modifications; all 10 existing audit/implementation reports in `docs/loyalty/` preserved untouched.

## 2. Approved Timezone Policy (Q-01..Q-04)

- **Q-01 (Database UTC):** Toàn bộ `DATETIME2` lưu theo UTC dùng `SYSUTCDATETIME()` / `GETUTCDATE()`; `app.config.js` khai báo tường minh `options.useUTC = true`; JS `Date` biểu diễn instant UTC; giao diện hiển thị theo IANA `Asia/Ho_Chi_Minh`.
- **Q-02 (Voucher Admin `<input type="date">`):** `start_date` là `00:00:00.000 Asia/Ho_Chi_Minh`, `end_date` dùng **end-exclusive `00:00:00.000` ngày kế tiếp theo `Asia/Ho_Chi_Minh`**, lưu UTC; kiểm tra còn hiệu lực bằng `nowUtc < end_exclusive` (`end_date > SYSUTCDATETIME()`); bỏ trống fallback `nowUtc` -> `nowUtc + 30 ngày`. Không dùng `new Date('YYYY-MM-DD')`.
- **Q-03 (Voucher & Mã đơn):** `FREE_SHIPPING` 15 × 24h; rule khác giữ `voucher_valid_days × 24h`; voucher hết hạn tại `nowUtc >= expiresAtUtc`; hiển thị thời hạn kèm giờ và ngày Việt Nam; mã đơn `VAMYYMMDD-XXXX` dùng ngày lịch `Asia/Ho_Chi_Minh`. Giữ nguyên chính sách 365 ngày hết hạn điểm, tier cycle 12 tháng, Soft Landing, cycle anchor, qualifying points.
- **Q-04 (Dữ liệu dev/test):** Clean reset & reseed các DB dev/test đã xác minh danh tính, không suy diễn dịch hàng loạt dữ liệu cũ bằng `±7h`.

## 3. Root Cause

- Toàn bộ schema dùng `DATETIME2` + `DEFAULT GETDATE()` (trả wall-clock OS SQL Server: `+07:00` trên Windows local, `UTC` trên Docker/CI Ubuntu).
- `mssql`/`tedious` mặc định `useUTC = true` dù không khai báo tường minh trong `app.config.js`, làm wall-clock `+07:00` từ `GETDATE()` bị gán nhãn `Z` UTC khi đọc vào JS `Date`.
- Pug views dùng `.toLocaleString('vi-VN')` / `.toLocaleDateString('vi-VN')` thiếu `timeZone`, gây **lệch kép `+7h`** trên host `+07:00` (sau 17:00 ICT nhảy sai sang ngày hôm sau) hoặc hiển thị UTC trên Linux/Docker.
- `admin.controller.js` parse `<input type="date">` qua `new Date('YYYY-MM-DD')` ra `00:00:00Z` (hết hạn ngay từ đầu ngày cuối), và fallback `new Date()` lệch 7h với `GETDATE()`.
- `order.service.js` sinh `VAMYYMMDD` qua `new Date().toISOString()` (UTC -> sai ngày trong khung `00:00–06:59` ICT).

## 4. Database UTC Changes

- Giữ bất biến hoàn toàn lịch sử migrations `001`–`008` (không làm sai lệch checksum cũ).
- Tạo migration [009_standardize_utc_timestamp_defaults.sql](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/database/migrations/009_standardize_utc_timestamp_defaults.sql) idempotent, transactional trong `init_mssql.js`: drop tất cả `sys.default_constraints` dùng `GETDATE()` trên toàn bộ **36 cột thời gian** (28 bảng) và tái tạo với `DEFAULT SYSUTCDATETIME()` (giữ nguyên tên constraint tường minh `df_point_batches_created` và `df_point_batches_updated`), đồng thời `THROW 50009` nếu còn bất kỳ default constraint `GETDATE()` nào.
- Cập nhật [database/init_mssql.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/database/init_mssql.js#L125) dùng `DEFAULT SYSUTCDATETIME()` cho `schema_migrations.applied_at`.
- Đồng bộ snapshot [database/mssql_schema.sql](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/database/mssql_schema.sql) (36 `DEFAULT SYSUTCDATETIME()` + baseline row `009_standardize_utc_timestamp_defaults`) và cập nhật [database/seed_products.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/database/seed_products.js).
- Chuyển mọi câu SQL sinh giờ trong `src/` sang `SYSUTCDATETIME()`: `account.controller.js`, `admin.controller.js`, `cart.controller.js`, `wishlist.repository.js`, `loyalty.service.js`, `order.service.js`, `review.service.js`, `processLoyaltyCycle.js`, `backfillLoyaltyHistory.js`.

## 5. Node.js UTC Configuration

- [src/config/app.config.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/config/app.config.js#L47-L51): khai báo tường minh `options.useUTC: true`.
- [src/config/database.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/config/database.js#L96-L102): bind tham số `Date` với `sql.DateTime2` để bảo toàn độ chính xác UTC `DATETIME2` ở mọi query.

## 6. Date/Time Utility

- Tạo [src/utils/dateTime.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/utils/dateTime.js) dùng `Intl.DateTimeFormat(..., { timeZone: 'Asia/Ho_Chi_Minh', hourCycle: 'h23' })`, độc lập hoàn toàn với OS timezone:
  - `nowUtc()`, `toUtcDate()`, `toUtcISOString()`, `addDaysUtc()`
  - `parseVietnameseDateInput()` (validate ngày lịch thật, chặn `2026-02-30`, chuyển sang `[00:00:00.000 ICT, 00:00:00.000 next day ICT)`)
  - `getVietnameseCalendarDate()`, `getVietnameseOrderDatePrefix()`
  - `formatVietnameseDate()`, `formatVietnameseDateTime()`, `formatVietnameseVoucherEnd()`

## 7. Admin Voucher Date Handling

- [src/controllers/admin.controller.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/controllers/admin.controller.js#L838-L875): parse `start_date` và `end_date` qua `parseVietnameseDateInput()` (`startUtc` & `endExclusiveUtc`); kiểm tra `endDateUtc <= startDateUtc`; khi bỏ trống mặc định `[nowUtc, addDaysUtc(nowUtc, 30)]`.
- [src/services/order.service.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/services/order.service.js#L97): đổi điều kiện checkout sang `start_date <= SYSUTCDATETIME() AND end_date > SYSUTCDATETIME()` (`nowUtc < end_exclusive`).

## 8. Point Expiration

- `loyalty.service.js` (`getDbNow`) và `processLoyaltyCycle.js` lấy `SYSUTCDATETIME()` qua `sql.DateTime2` + `useUTC: true`.
- Giữ nguyên toán học 365 ngày (`addDaysUTC(..., 365)` = `365 * 24h`) và biên `expires_at > @nowTs` (hợp lệ) vs `expires_at <= @nowTs` (hết hạn), worker retry idempotent với `sp_getapplock`.

## 9. Voucher Expiration

- `loyaltyService.redeemVoucher`: `start_date = @nowTs` (UTC), `end_date = DATEADD(day, @validDays, @nowTs)` (`15 × 24h` cho `FREE_SHIPPING`, `voucher_valid_days × 24h` cho rule khác).
- Checkout enforces `end_date > SYSUTCDATETIME()`, tức voucher hết hạn đúng khi `nowUtc >= expiresAtUtc`.

## 10. Tier Cycle

- Giữ nguyên toàn bộ chính sách chu kỳ 12 tháng (`addYearsFromAnchor`), giữ neo năm nhuận `2024-02-29 -> 2025-02-28 -> 2028-02-29`, Soft Landing, backfill dry-run/apply trên nguồn UTC thật (`SYSUTCDATETIME()`).
- `INT-01` đến `INT-07` và `CYC-01` đến `CYC-20` pass toàn bộ.

## 11. Order Code

- [src/services/order.service.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/services/order.service.js#L292): đổi sang `getVietnameseOrderDatePrefix()` (`VAMYYMMDD-XXXX` theo lịch `Asia/Ho_Chi_Minh`), đảm bảo đúng ngày trong khung `00:00–06:59 ICT`.

## 12. Pug / UI Display

- Gắn `formatVnDate`, `formatVnDateTime`, `formatVnVoucherEnd`, `toUtcISOString` vào `res.locals` trong [src/middlewares/auth.middleware.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/middlewares/auth.middleware.js) và fallback thống nhất qua [src/views/partials/date-helpers.pug](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/views/partials/date-helpers.pug) (include vào `layouts/main.pug` & `layouts/admin.pug`).
- Cập nhật 11 view Pug customer/product/admin: `account/rewards.pug`, `account/orders.pug`, `account/order-detail.pug`, `products/detail.pug`, `admin/dashboard.pug`, `admin/orders.pug`, `admin/order-detail.pug`, `admin/customers.pug`, `admin/customer-detail.pug`, `admin/inventory-history.pug`, `admin/vouchers.pug`. Không còn view nào gọi `.toLocaleString('vi-VN')`/`.toLocaleDateString('vi-VN')` cho `Date` thiếu timezone.
- Client `src/public/js/main.js` đã kiểm tra: chỉ dùng `new Date().toISOString()` và `Date.now()` cache TTL, không render lệch TZ.

## 13. Historical Dev/Test Reset

- Tạo script bảo vệ nhiều lớp [database/reset_dev_test_db.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/database/reset_dev_test_db.js):
  - Chặn tuyệt đối `NODE_ENV=production`.
  - Bắt buộc `ALLOW_DEV_TEST_DB_RESET=1`.
  - Exact allowlist theo env (`test -> vamos_store_test_db`, `development -> vamos_store_db`), host allowlist cục bộ, và `db-guard.js`.
- Đã clean reset + migrate 001..009 + reseed + kiểm tra `remainingGetdateDefaults = 0` và UTC timestamps cho cả `vamos_store_test_db` và `vamos_store_db`.

## 14. Database Inventory & Reset Safety

- SQL Server instance xác minh: `127.0.0.1:1433` (user `sa`, host local).
- Databases quan sát trong instance: system DBs (`master`, `tempdb`, `model`, `msdb`), `bookstore_db` *(không liên quan — tuyệt đối không chạm)*, `vamos_store_db` *(dev — đã reset/reseed an toàn)*, `vamos_store_test_db` *(test — đã reset/reseed an toàn)*.
- `test_migration_schema_parity.js` dùng tạm `vamos_store_parity_test_db` & `vamos_store_upgrade_test_db` trong `db-guard.js` allowlist và dọn sạch sau khi chạy.

## 15. Regression Tests

- Mới:
  - [tests/test_timezone_unit.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/tests/test_timezone_unit.js): `TC02-STATIC`, `TC05-TC08` (chạy chéo process `TZ=UTC`, `TZ=Asia/Ho_Chi_Minh`, `TZ=America/New_York`), `TC09-TC14`, `TC27-TC30`, `TC31-TC33` — **5/5 PASS**.
  - [tests/test_timezone_integration.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/tests/test_timezone_integration.js): `TC01-TC04`, `TC09-TC12`, `TC15-TC17`, `TC18-TC26`, `ORDER-UTC-ICT`, `RESET-GUARD` — **6/6 PASS**.
- Cập nhật mock/fixture tương thích UTC: `test_migration_runner.js`, `test_migration_schema_parity.js`, `test_loyalty_cycle_unit.js`, `test_voucher_stock_unit.js`, `test_free_shipping_integration.js`, `test_voucher_stock.js`, `test_loyalty_module.js`, `test_csrf_multipart_review.js`, `test_audit_fixes.js`, `regression_suite.js`, `package.json` (`test:timezone:unit`, `test:timezone`, `test:all`).

## 16. Local Validation

- `git diff --check`: exit code `0` (sạch hoàn toàn).
- `npm run test:all` (đủ 29 scripts: `validate_pug.js` 42/42, `test_validator.js` 29/29, `test_db_guard.js` 13/13, `test_migration_runner.js` 12/12, `test_timezone_unit.js` 5/5, `test_loyalty_cycle_unit.js`, `test_csrf_http_unit.js` 9/9, `test_product_review_display.js` 8/8, `test_free_shipping_unit.js` 11/11, `test_voucher_stock_unit.js` 8/8, `setup_test_db.js`, `test_auth_flow.js`, `test_phase1`–`test_phase7`, `test_live_search.js`, `test_audit_fixes.js`, `test_loyalty_module.js`, `test_loyalty_cycle_integration.js` `INT-01..INT-07`, `test_csrf_multipart_review.js`, `test_free_shipping_integration.js`, `test_voucher_stock.js`, `test_migration_schema_parity.js` 4/4, `test_timezone_integration.js` 6/6, `regression_suite.js` 118/118): **EXIT CODE 0 (ALL PASS)**.

## 17. Commit SHA

- Commit SHA: **`3873dc5ce3c2d666df2fb3513dd85f1e5dccd977`** (`fix(time): standardize UTC storage and Vietnam timezone display`), 45 files changed (`+1439 / -137`).

## 18. Remote Verification

- Fast-forward push thành công lên `origin/fix/master-repair-plan` (`c237b6a..3873dc5`).
- PR `#1` giữ nguyên trạng thái **Open / Draft / Unmerged**.

## 19. Push CI

- Workflow: `VAMOS STORE CI` (`on: push`) — Run `#78` (`45788947134`), URL: `https://github.com/dungtttd01702-coder/vamos-store/actions/runs/45788947134`.
- Kết luận: **SUCCESS** (`1m 56s`):
  - `Build & Test (Node.js 22.x)` (`139802776341`): **SUCCESS** (`npm run test:all` gồm `test_timezone_unit` 5/5, `test_timezone_integration` 6/6, `test_migration_schema_parity` 4/4, `test_loyalty_cycle_integration` 7/7, `regression_suite` 118/118).
  - `Build & Test (Node.js 24.x)` (`139802775793`): **SUCCESS**.

## 20. Pull Request CI

- Workflow: `VAMOS STORE CI` (`on: pull_request`) — Run `#79` (`45788965792`), URL: `https://github.com/dungtttd01702-coder/vamos-store/actions/runs/45788965792`.
- Synthetic merge SHA verified: **`c92470629d4c3f8a48a52bca5843fe1523a8cffa`**.
- Kết luận: **SUCCESS** (`2m 0s`, cả Node.js 22.x & Node.js 24.x đều **PASS** toàn bộ step và `npm run test:all`).

## 21. SonarCloud

- GitHub Check `SonarQubeCloud / SonarCloud Code Analysis` (check `139803334758`, commit `3873dc5c`): **PASSED (`OK`)**.
- Reliability: **1.0 (A)** | Security: **1.0 (A)** | Maintainability: **1.0 (A)** | Hotspots Reviewed: **100.0%** | Duplication: **0.08% (0.1%)** | New Bugs: **0** | New Vulnerabilities: **0** | New Code Smells: **0** | New Security Hotspots: **0**.
- *(Ghi chú non-blocking: Automatic analysis hiển thị coverage new code = 0.0% và 1 encoding warning trên repo, không chặn Quality Gate).*

## 22. Known Limitations

- `processLoyaltyCycle.js` chưa có automatic cron/scheduler trong `server.js` (thuộc phạm vi `HIGH-01`, ngoài phạm vi `MEDIUM-05`).
- `reset_dev_test_db.js` phục vụ riêng môi trường local/dev/test (`vamos_store_db`, `vamos_store_test_db`); nếu cần cutover dữ liệu production thực tế trong tương lai sẽ phải thiết kế runbook kiểm chứng dữ liệu riêng.

---

## KẾT LUẬN CUỐI CÙNG (SECTION XXI CHECKLIST)

| Hạng mục | Kết luận |
| :--- | :--- |
| **Database UTC** | **PASS** |
| **Node.js UTC** | **PASS** |
| **ICT display** | **PASS** |
| **Admin voucher dates** | **PASS** |
| **Voucher expiration** | **PASS** |
| **Point expiration** | **PASS** |
| **Tier cycle** | **PASS** |
| **Order date code** | **PASS** |
| **Legacy dev/test reset** | **PASS** |
| **Migration integrity** | **PASS** |
| **Regression tests** | **PASS** |
| **Push CI** | **PASS** |
| **Pull Request CI** | **PASS** |
| **SonarCloud** | **PASS** |
| **MEDIUM-05** | **CLOSED** |
