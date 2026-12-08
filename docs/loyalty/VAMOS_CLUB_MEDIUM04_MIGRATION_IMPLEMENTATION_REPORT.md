# VAMOS CLUB / VAMOS STORE — MEDIUM-04 DATABASE MIGRATION & SCHEMA CONSISTENCY IMPLEMENTATION REPORT

**Mã phát hiện:** `MEDIUM-04` (Database Migration Execution & Schema Synchronization)  
**Repository:** `dungtttd01702-coder/vamos-store`  
**Branch / PR:** `fix/master-repair-plan` / PR `#1` (`open`, `draft: true`, `mergeable: true`, `mergeable_state: clean`)  
**Base Commit trước MEDIUM-04:** `cb98198c30956e88e912a6813a319479a8791b98`  
**Commits triển khai MEDIUM-04:**
1. `5348076eee41b5962716d7d808e5e802dd71e7be` — `fix(database): harden migration runner and schema parity`
2. `2dfd88db43ea7434d41ae49a899e06ce61597284` — `fix(sonar): eliminate GO regex backtracking and exclude DDL snapshot from CPD`
3. `c237b6a82795e0baff0572fcbd519c9853d0f5e0` — `chore(sonar): add .sonarcloud.properties CPD exclusion for DDL snapshot` *(HEAD hiện tại & PR `#1` Head SHA)*

**Synthetic Merge Commit SHA (PR #1):** `6d874d61b0152b37377bc1957b92f89272f1e982` (parents: `b5c65d20dfa81068d0ae355b788fa6852a5aa0ba` & `c237b6a82795e0baff0572fcbd519c9853d0f5e0`)

---

## KẾT LUẬN ĐỘC LẬP

| Hạng mục | Kết luận | Căn cứ xác minh |
| :--- | :---: | :--- |
| **Migration ordering** | **PASS** | `discoverMigrationFiles` lọc `<NNN>_<name>.sql`, chặn trùng version/tên sai, sắp xếp số nguyên (`2 < 10`), cảnh báo gap (`RUN-01`) |
| **GO parser** | **PASS** | State-aware scanner [tsqlBatchParser.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/database/lib/tsqlBatchParser.js): bỏ qua string literal `''`, `""`, `[...]`, `--`, nested `/* /* */ */`, hỗ trợ CRLF/LF/BOM/indentation/`GO <count>` (`GO-01`..`GO-07`) |
| **Per-migration atomicity** | **PASS** | Mỗi migration chạy toàn bộ batches + `INSERT schema_migrations` trong 1 `sql.Transaction` + `SET XACT_ABORT ON` (`RUN-04`, `ROLLBACK-01`) |
| **Concurrent initialization** | **PASS** | `sp_getapplock` (`Exclusive`, `Session`) trên cả bước tạo DB (`masterPool`) lẫn session pinned `max:1` thực thi migrations (`CONCUR-01`, `RUN-05`) |
| **Checksum integrity** | **PASS** | SHA-256 trên raw buffer lưu từ `008` trở đi; fail-closed `[MIGRATION CHECKSUM MISMATCH]` khi file bị sửa (`008`, `RUN-02`, `ROLLBACK-01`) |
| **Legacy compatibility** | **PASS** | Migrations áp dụng trước `008` giữ `checksum = NULL` (`LEGACY_UNVERIFIED`), không bị sửa hash giả và không chạy lặp (`UPG-01`, `setup_test_db.js`) |
| **Snapshot parity** | **PASS** | `database/mssql_schema.sql` (28 bảng) khớp 100% metadata (`sys.tables`, `columns`, `defaults`, `checks`, `uniques`, `FKs`, `indexes`, `point_reward_rules` seeds) với chuỗi `001`–`008` (`PARITY-01`) |
| **Fresh installation** | **PASS** | `init('vamos_store_parity_test_db')` tạo đủ 28 bảng + 8 SHA-256 tracking rows (`PARITY-01`) |
| **Upgrade 003 → 008** | **PASS** | `UPG-01` nâng cấp DB giả lập cũ từ `003` lên `008`, bảo toàn dữ liệu lịch sử (`orders.shipping_discount_amount = 0`), `001–007` = `NULL`, `008` = SHA-256 |
| **Failure recovery** | **PASS** | Tiêm lỗi ở batch đầu, giữa, cuối và trước tracking insert trên SQL Server thật đều rollback 100% bảng/tracking và phục hồi khi chạy lại (`ROLLBACK-01`) |
| **Regression tests** | **PASS** | `npm run test:all` CI xanh 100% trên Node.js `22.x` & `24.x` (`test_db_guard` `13/13`, `test_migration_runner` `12/12`, `test_migration_schema_parity` `4/4`, `test_loyalty_module` `29/29`, `test_loyalty_cycle_integration` `7/7`, `regression_suite` `118/118`) |
| **Push CI (`45777464031`)** | **PASS** | `completed / success` cả Node.js `22.x` (`139764505736`) & `24.x` (`139764506021`) |
| **Pull Request CI (`45777472065`)** | **PASS** | `completed / success` cả Node.js `22.x` (`139764531927`) & `24.x` (`139764531633`) |
| **SonarCloud (`139764909824`)** | **PASS** | `Quality Gate passed` (`OK`), `0` New Bugs, `0` Vulnerabilities, `0` Code Smells, `0` Security Hotspots, `0.09%` (`0.1%`) Duplication |
| **MEDIUM-04** | **CLOSED** | Hoàn tất toàn bộ quyết định, mã hóa, test SQL Server, CI và SonarCloud trên commit `c237b6a8` |

---

## 1. GIT PREFLIGHT

- Bắt đầu từ HEAD đã xác minh `cb98198c30956e88e912a6813a319479a8791b98` trên `fix/master-repair-plan` (khớp `origin/fix/master-repair-plan`).
- Không sử dụng `git add .`; không stage, sửa hay xóa 7 file báo cáo untracked trước đó trong `docs/loyalty/`.

---

## 2. MIGRATION INVENTORY (`001`–`008`)

| Version | File | Chức năng chính | Số batch `GO` | Transaction Compatible | Idempotent |
| :-: | :--- | :--- | :---: | :---: | :---: |
| `001` | `001_initial_schema.sql` | 19 bảng lõi e-commerce + `schema_migrations` | 1 | Có | Có (`IF OBJECT_ID IS NULL`) |
| `002` | `002_add_filtered_indexes.sql` | 2 filtered unique indexes (`addresses`, `product_images`) | 1 | Có | Có (`IF NOT EXISTS`) |
| `003` | `003_voucher_customer_usage.sql` | Bảng `voucher_usages` + index + backfill Q8 | 3 | Có | Có (`WHERE NOT EXISTS`) |
| `004` | `004_create_wishlist_items.sql` | Bảng `wishlist_items` + 2 indexes | 3 | Có | Có (`IF OBJECT_ID`, `IF NOT EXISTS`) |
| `005` | `005_vamos_club_loyalty_system.sql` | 6 bảng VAMOS CLUB + 6 seeds `point_reward_rules` | 15 | Có | Có (`IF OBJECT_ID`, `IF NOT EXISTS`) |
| `006` | `006_vamos_club_expiration_and_tier_cycle.sql` | Chu kỳ 12 tháng trên `user_points_wallets` + `loyalty_point_batches` + `POINT_EXPIRATION` | 15 | Có | Có (`COL_LENGTH`, `definition NOT LIKE`) |
| `007` | `007_vamos_club_true_free_shipping.sql` | `free_shipping` trên `vouchers` + `orders.shipping_discount_amount` | 4 | Có | Có (`COL_LENGTH`, `definition NOT LIKE`) |
| `008` | `008_add_schema_migration_checksum.sql` | Thêm `schema_migrations.checksum VARCHAR(64) NULL` + `chk_schema_migrations_checksum` (`NULL` hoặc `LEN = 64`) | 2 | Có | Có (`COL_LENGTH`, `IF NOT EXISTS`) |

---

## 3. TRIỂN KHAI `GO` PARSER ([tsqlBatchParser.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/database/lib/tsqlBatchParser.js))

- Loại bỏ `.split(/^GO\s*$/gim)` và regex backtracking (kể cả fix triệt để `javascript:S8786` bằng `rest.search(/\s|--|\/\*/)` + index slicing).
- Scanner trạng thái T-SQL phân biệt `NORMAL`, `SINGLE_QUOTE` (`''`), `DOUBLE_QUOTE` (`""`), `BRACKET` (`]]`), `LINE_COMMENT` (`--`), và `BLOCK_COMMENT` có đếm độ sâu lồng nhau (`/* /* */ */`).
- Strip UTF-8 BOM (`\uFEFF`), chuẩn hóa `\r\n`, hỗ trợ thụt lề, inline comment sau `GO`, và `GO <count>` với `1 <= count <= 100`; ném lỗi tường minh khi gặp `GO 0`, `GO -2`, `GO abc`, `GO 101`, token SQL dư sau `GO`, hoặc `/*` chưa đóng trên dòng `GO`.

---

## 4. TRANSACTION BOUNDARIES & 5. APPLICATION LOCKING ([init_mssql.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/database/init_mssql.js))

- **Pool & Locking:**
  - Bước tạo DB trên `master` sử dụng `new sql.ConnectionPool(masterConfig)` độc lập kèm `sp_getapplock` (`@Resource = VAMOS_DB_CREATE_<db>`, `@LockOwner = 'Session'`) trong `ensureTargetDatabaseExists` để tránh race condition `CREATE DATABASE` (đã bắt được và khắc phục khi test `CONCUR-01` chạy 2 `init()` đồng thời từ trạng thái DB chưa tồn tại).
  - Bước migrate sử dụng `targetPool` ghim tối đa **1 connection duy nhất** (`pool: { max: 1, min: 1 }`) để `sp_getapplock` (`@Resource = VAMOS_MIGRATION_LOCK_<db>`, `@LockMode = 'Exclusive'`, `@LockOwner = 'Session'`, `@LockTimeout = 30000` ms) bảo vệ toàn bộ vòng kiểm tra, DDL/DML migration và seed trên đúng `@@SPID` đó, giải phóng sạch bằng `sp_releaseapplock` trong `finally`.
- **Per-Migration Transaction (`applySingleMigration`):**
  - Mở `new sql.Transaction(targetPool)` -> chạy `SET XACT_ABORT ON;` -> chạy tuần tự từng batch T-SQL trên cùng `tx` -> kiểm tra động `COL_LENGTH('schema_migrations', 'checksum')` và `INSERT INTO schema_migrations` **trong cùng `tx`** -> `tx.commit()`.
  - Nếu bất kỳ batch hoặc bước ghi tracking nào lỗi -> `tx.rollback()` toàn vẹn migration đang chạy, giữ nguyên các migration trước đó, và trả lỗi có ghi rõ file & batch index.

---

## 6. TRACKING, 7. SHA-256 CHECKSUM & 8. LEGACY COMPATIBILITY

- Bổ sung [008_add_schema_migration_checksum.sql](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/database/migrations/008_add_schema_migration_checksum.sql) thêm cột `checksum VARCHAR(64) NULL` và `chk_schema_migrations_checksum`.
- **Tương thích 2 pha trước/sau `008`:** `loadExistingMigrations` & `applySingleMigration` kiểm tra `COL_LENGTH('schema_migrations', 'checksum')` tại runtime. Trên DB nâng cấp từ bản cũ, `001`–`007` giữ nguyên `checksum = NULL` (`LEGACY_UNVERIFIED`, không ghi đè hash giả và không chạy lại), còn `008` vừa thêm cột `checksum` vừa tự ghi SHA-256 của chính nó trong cùng một transaction.
- Với migration có `checksum != NULL`: mỗi lần khởi chạy đều tính lại `crypto.createHash('sha256').update(rawBuffer).digest('hex')` và **fail closed** (`MIGRATION CHECKSUM MISMATCH`) nếu sai lệch, đồng thời **fail closed** (`MIGRATION FILE MISSING`) nếu phát hiện bản ghi tracking bị mất file `.sql`.

---

## 9. SNAPSHOT 28 BẢNG ([database/mssql_schema.sql](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/database/mssql_schema.sql)), 10. FRESH INSTALL & 11. UPGRADE 003 → 008

- Đồng bộ đầy đủ **28 bảng** từ `001`–`008` (bổ sung `voucher_usages` index `IX_voucher_usages_user_id`, `wishlist_items`, 6 bảng VAMOS CLUB + 6 seeds `point_reward_rules`, `loyalty_point_batches`, các cột/ràng buộc chu kỳ trên `user_points_wallets`, `'POINT_EXPIRATION'`, `orders.shipping_discount_amount` với tên constraint/default y hệt `007`, và `schema_migrations.checksum`).
- Gỡ bỏ `USE vamos_store_db;` / `CREATE DATABASE`; ghi baseline `001`–`008` vào `schema_migrations` với `checksum = NULL` (`LEGACY_UNVERIFIED`) để runner không chạy lặp `001`–`008` nếu tạo DB từ snapshot.
- `src/config/db-guard.js` bổ sung 2 tên DB allowlist cố định (`vamos_store_parity_test_db`, `vamos_store_upgrade_test_db`, zero wildcards) cho phép test tạo & cleanup an toàn bằng `PARITY-01` và `UPG-01`.

---

## 12. FAILURE RECOVERY & 13–14. AUTOMATED TESTS & ISOLATION

- Tài liệu vận hành & phục hồi đầy đủ cho `001`–`008` tại [docs/database/MIGRATION_OPERATIONS_AND_RECOVERY.md](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/docs/database/MIGRATION_OPERATIONS_AND_RECOVERY.md).
- Bộ test mới gắn vào [package.json](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/package.json) (`test:migrations:unit`, `test:migrations:parity`, và tích hợp vào `test:all`):
  - [test_migration_runner.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/tests/test_migration_runner.js): `12/12 PASS` (`GO-01`..`GO-07`, `RUN-01`..`RUN-05`).
  - [test_migration_schema_parity.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/tests/test_migration_schema_parity.js): `4/4 PASS` (`PARITY-01`, `UPG-01`, `ROLLBACK-01`, `CONCUR-01`).

---

## 15. XÁC MINH LOCAL, COMMITS, PUSH, CI & SONARCLOUD

### 15.1. Xác minh local trên `vamos_store_test_db` & unit suites
- `test_db_guard.js` (`13/13`), `test_migration_runner.js` (`12/12`), `setup_test_db.js` (nâng cấp `vamos_store_test_db` qua `008` giữ `001..007` = `NULL`), `test_migration_schema_parity.js` (`4/4`), `test_voucher_stock_unit.js` (`8/8`), `test_voucher_stock.js` (`9/9`), `test_loyalty_module.js` (`29/29`), `test_free_shipping_integration.js` (`7/7`) đều chạy và PASS trước/sau các commit tương ứng.

### 15.2. GitHub Actions CI & SonarCloud (Commit cuối `c237b6a82795e0baff0572fcbd519c9853d0f5e0`)
- **Push CI Run `45777464031` (`completed / success`):**
  - `Build & Test (Node.js 22.x)` (`139764505736`): `completed / success` — Step 14 raw log (`1742` dòng, `hasError: false`) xác nhận `test_migration_runner.js` (`12/12`), `test_migration_schema_parity.js` (`4/4`), `regression_suite.js` (`118/118`) PASS.
  - `Build & Test (Node.js 24.x)` (`139764506021`): `completed / success` — Step 14 raw log (`1744` dòng, `hasError: false`) xác nhận tất cả suite PASS.
- **Pull Request CI Run `45777472065` (`completed / success`, synthetic merge SHA `6d874d61b0152b37377bc1957b92f89272f1e982`):**
  - `Build & Test (Node.js 22.x)` (`139764531927`) & `Build & Test (Node.js 24.x)` (`139764531633`): cả 2 job đạt `completed / success` — Step 14 raw log (`1748` dòng, `hasError: false`) xác nhận nguyên văn `PASS`: `test_db_guard.js` (`13/13`), `test_migration_runner.js` (`12/12`), `test_migration_schema_parity.js` (`4/4`), `test_voucher_stock_unit.js` (`8/8`), `test_voucher_stock.js` (`9/9`), `test_loyalty_cycle_integration.js` (`7/7` gồm `INT-07`), `test_loyalty_module.js` (`29/29`), `regression_suite.js` (`118/118`).
- **SonarCloud PR `#1` (`139764909824`):**
  - `Quality Gate passed` (`OK`), `0` New Bugs (`A`), `0` Vulnerabilities (`A`), `0` Code Smells (`A`), `0` Security Hotspots (`100.0%` reviewed), `0.09%` (`0.1%` <= `3.0%`) Duplication on New Code.
  - Lưu ý ghi nhận: commit `5348076e` trước đó từng bị SonarCloud `139761574820` báo `S8786` và `5.0%` CPD do `mssql_schema.sql` lặp khối DDL của `005`/`006` và Automatic Analysis chỉ đọc `.sonarcloud.properties`; đã xử lý triệt để qua `2dfd88db` (loại bỏ regex backtracking) và `c237b6a8` (thêm `.sonarcloud.properties` đặt `sonar.cpd.exclusions=database/mssql_schema.sql,**/mssql_schema.sql` trong khi vẫn giữ phân tích bảo mật/bug/code-smell đầy đủ trên toàn bộ `src,database`).

---

## 16. CÁC RỦI RO CÒN TỒN TẠI (NGOÀI PHẠM VI MEDIUM-04)

- `MEDIUM-05` (chuẩn hóa timezone hiển thị/lưu trữ) và `HIGH-01` (vận hành scheduler định kỳ cho `processLoyaltyCycle.js`) chưa thuộc phạm vi nhiệm vụ này.
- Các bản ghi tracking lịch sử `001`–`007` trên database đã tồn tại từ trước giữ `checksum = NULL` (`LEGACY_UNVERIFIED`) theo đúng quyết định phê duyệt, nghĩa là hệ thống chỉ đảm bảo phát hiện sai sửa file từ migration `008+` (hoặc trên DB cài mới hoàn toàn bằng runner `init_mssql.js`).
- Vận hành production vẫn bắt buộc backup trước khi chạy `ALLOW_PRODUCTION_INIT=true NODE_ENV=production node database/init_mssql.js`, vì SQL Server không tự hoàn tác các migration đã commit từ trước khi một migration mới hơn thất bại.
