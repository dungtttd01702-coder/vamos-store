# VAMOS STORE — MEDIUM-04 DATABASE MIGRATION & SCHEMA CONSISTENCY AUDIT

**Mã phát hiện:** `MEDIUM-04` (Database Migration Execution & Schema Synchronization)  
**Repository:** `dungtttd01702-coder/vamos-store`  
**Branch / PR:** `fix/master-repair-plan` / PR `#1` (`open`, `draft: true`, `mergeable: true`, `mergeable_state: clean`)  
**Commit kiểm toán:** `cb98198c30956e88e912a6813a319479a8791b98` (khớp `origin/fix/master-repair-plan`)  
**Chế độ thực hiện:** **READ-ONLY AUDIT** — Không sửa source, test, SQL schema/migration; không tạo/chạy migration; không thay đổi database; không stage/commit/push/merge PR `#1`.

---

## KẾT LUẬN TỔNG THỂ: `NOT READY — FIX REQUIRED`

> **Tóm tắt điều hành:** Chuỗi migration `001`–`007` thực thi qua [database/init_mssql.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/database/init_mssql.js) khởi tạo được đủ **28 bảng** với các ràng buộc invariant VAMOS CLUB, TRUE FREE SHIPPING (`007`) và VOUCHER STOCK (`005` + `cb98198c`). Tuy nhiên, hệ thống tồn tại **6 vấn đề thực chất** khiến `MEDIUM-04` chưa đạt chuẩn production:
> 1. **[HIGH / `NEEDS FIX`] `database/mssql_schema.sql` bị lệch nghiêm trọng (`Fresh-Install Drift`):** Chỉ chứa **20/28 bảng** (thiếu toàn bộ Migration `004`, `005`, `006`, thiếu index của `003`, sai tên constraint của `007`, không ghi `schema_migrations`, thiếu `COLLATE` và hardcode `USE vamos_store_db;`).
> 2. **[HIGH / `NEEDS FIX`] Thiếu Transaction Boundary cho từng Migration:** `init_mssql.js` chạy từng batch `GO` auto-commit và ghi `schema_migrations` ở câu `INSERT` rời phía sau, dẫn tới nguy cơ partial DDL/DML commit khi lỗi giữa chừng hoặc mất kết nối.
> 3. **[MEDIUM / `NEEDS FIX`] Thiếu Distributed Lock khi khởi chạy song song:** `init_mssql.js` chưa dùng `sp_getapplock`, nên 2 tiến trình chạy đồng thời có thể đụng độ DDL/tracking.
> 4. **[MEDIUM / `NEEDS FIX`] Bộ tách `GO` bằng Regex `/^GO\s*$/gim` mong manh:** Không xử lý `  GO`, `GO -- comment`, `GO <count>`, string literal chứa `GO` đầu dòng hay block comment `/* ... */`.
> 5. **[MEDIUM / `NEEDS APPROVAL` + `NEEDS FIX`] Tracking `schema_migrations` thiếu checksum/dirty state** và thiếu hướng dẫn/cơ chế rollback cho `001`–`006`.
> 6. **[MEDIUM / `NEEDS FIX`] Thiếu test kiểm chứng migration runner, `GO` parser, rollback khi fail giữa batch, re-run idempotency và parity fresh-vs-upgrade.**

---

## 1. GIT PREFLIGHT

| Hạng mục | Giá trị xác minh trực tiếp |
| :--- | :--- |
| Branch hiện tại | `fix/master-repair-plan` |
| Local `HEAD` | `cb98198c30956e88e912a6813a319479a8791b98` |
| Remote `origin/fix/master-repair-plan` | `cb98198c30956e88e912a6813a319479a8791b98` |
| PR `#1` | `open`, `draft: true`, `mergeable: true`, `mergeable_state: clean`, `head_sha: cb98198c30956e88e912a6813a319479a8791b98` |
| Tracked working tree | Sạch (`git diff --check` = 0) |
| Untracked reports được bảo toàn | 7 file báo cáo trước đó trong `docs/loyalty/` (không sửa, không stage, không xóa) |

---

## 2. MIGRATION INVENTORY (`database/migrations/*.sql`)

Kiểm tra thực tế thư mục `database/migrations/` chỉ có đúng 7 file `.sql` sau (cùng runner `init_mssql.js`, file `mssql_schema.sql`, archive `archive_mysql_schema.sql.bak`, và 3 seed script `seed_customer.js`, `seed_products.js`, `seed_vouchers.js`):

| Version | Mục đích | Bảng tạo / sửa | Cột / Constraint / Index / Seed | Phụ thuộc | Re-run an toàn? | Rollback |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| `001_initial_schema.sql` | Tạo 19 bảng nền (`schema_migrations` + 18 bảng core) | Tạo 19 bảng (`users`, `categories`, `brands`, `sizes`, `colors`, `vouchers`, `banners`, `addresses`, `password_reset_tokens`, `carts`, `products`, `product_images`, `product_variants`, `cart_items`, `orders`, `order_items`, `order_status_histories`, `inventory_transactions`, `schema_migrations`) | Nhiều `UNIQUE`, `CHECK`, `FK` (một số có `ON DELETE CASCADE`/`SET NULL`) | Không | **Có** (`IF OBJECT_ID(...) IS NULL`, 1 batch) | Không có script rollback |
| `002_add_filtered_indexes.sql` | Unique mỗi user 1 địa chỉ default, mỗi SP 1 ảnh primary | Không tạo bảng | Index `uq_user_default_address`, `uq_product_primary_image` (`WHERE ... = 1`) | `001` (`addresses`, `product_images`) | **Có** (`IF NOT EXISTS sys.indexes`), có thể fail nếu dữ liệu cũ đã có >1 row `= 1` | Không có script |
| `003_voucher_customer_usage.sql` | Quy tắc Q8: mỗi khách dùng 1 mã tối đa 1 lần (trừ đơn hủy) | Tạo `voucher_usages` (hoặc tái tạo `FK_voucher_usages_order`) | `UQ_voucher_user_usage (voucher_id, user_id)`, `IX_voucher_usages_user_id`, **DML backfill** từ `orders` khác `CANCELLED` | `001` (`vouchers`, `users`, `orders`) | **Có** (`IF OBJECT_ID`, `WHERE NOT EXISTS`) nhưng cần `001` đã có sẵn | Không có script |
| `004_create_wishlist_items.sql` | Wishlist theo tài khoản | Tạo `wishlist_items` | `uq_wishlist_user_product`, `fk_wishlist_items_user/product` (`ON DELETE CASCADE`), `ix_wishlist_items_user_id`, `ix_wishlist_items_product_id` | `001` (`users`, `products`) | **Có** (`IF OBJECT_ID` / `IF NOT EXISTS`) | Không có script |
| `005_vamos_club_loyalty_system.sql` | Hệ thống VAMOS CLUB + Review Media | Tạo 6 bảng (`reviews`, `review_media`, `user_points_wallets`, `point_transactions`, `point_reward_rules`, `voucher_redemptions`) | `uq_reviews_order_product`, `uq_point_tx_idempotency` (filtered), `uq_redemptions_voucher` (unique index), `chk_reward_rules_stock (>= 0)`, `chk_redemptions_status`, **seed 6 rows** `point_reward_rules` | `001` (`users`, `orders`, `products`, `vouchers`) | **Có** (`IF OBJECT_ID` / `IF NOT EXISTS (SELECT 1 FROM point_reward_rules)`) | Không có script |
| `006_vamos_club_expiration_and_tier_cycle.sql` | Chu kỳ xét hạng 12 tháng & lô điểm hết hạn 365 ngày | Sửa `user_points_wallets` (+5 cột), tạo `loyalty_point_batches`, sửa `point_transactions` | `chk_wallets_cycle_number`, `chk_wallets_qualifying_points`, `chk_wallets_cycle_consistency`, `ix_wallets_cycle_due`, `uq_point_batches_transaction`, `ix_point_batches_fefo/exp_due`, mở rộng `chk_point_tx_type` thêm `'POINT_EXPIRATION'` | `005` (`user_points_wallets`, `point_transactions`), `001` (`users`) | **Có** (`COL_LENGTH`, `definition NOT LIKE`) | Không có script |
| `007_vamos_club_true_free_shipping.sql` | `MEDIUM-01` True Free Shipping | Sửa `vouchers` & `orders` | Thay constraint trên `vouchers.discount_type` thêm `'free_shipping'`; thêm `orders.shipping_discount_amount NOT NULL DEFAULT 0`, `chk_orders_shipping_discount_non_negative`, `chk_orders_shipping_discount_cap` | `001` (`vouchers`, `orders`) | **Có** (`COL_LENGTH`, `definition NOT LIKE '%free_shipping%'`) | Có **hướng dẫn rollback bằng comment** (`L8-16`) |

---

## 3. KIẾN TRÚC MIGRATION RUNNER ([database/init_mssql.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/database/init_mssql.js))

1. **Production Guard (`L61-63`):** Chặn `NODE_ENV === 'production'` trừ khi có `ALLOW_PRODUCTION_INIT === 'true'`.
2. **Master DB Verification (`L79-104`):** Kết nối `master` qua `validateDatabaseConnection(..., { allowMasterAdmin: true, targetDatabase })` (`db-guard.js`), tạo database với `COLLATE SQL_Latin1_General_CP1_CI_AS` nếu chưa có, rồi đóng `masterPool`.
3. **Target Pool & Tracking Table (`L110-125`):** Kết nối `targetPool` (có kiểm tra `db-guard.js`), tạo `schema_migrations` nếu chưa tồn tại.
4. **Discovery & Sorting (`L128-130`):** `fs.readdirSync(migrationsDir).filter(f => f.endsWith('.sql')).sort()` — sắp xếp từ điển ASCII. Hoạt động đúng cho prefix `001_`..`999_`, có thể lệch nếu đổi quy ước đánh số (vd `10_` trước `2_`, hoặc `1000_`).
5. **Check & Execution (`L131-161`):**
   - Kiểm tra `SELECT id FROM schema_migrations WHERE version = @v` (lấy `version` = tên file bỏ `.sql`).
   - Tách batch bằng `GO`, chạy tuần tự `await targetPool.request().query(batch)` (KHÔNG mở `sql.Transaction`).
   - Ghi `INSERT INTO schema_migrations (version, description) VALUES (@v, @desc)` sau vòng lặp batch.
6. **Seeds sau Migration (`L165-191`):** Chạy `initialSeedsSql` (sizes, colors, categories, brands, banners — idempotent bằng `IF NOT EXISTS`) và seed Admin nếu chưa có (`ADMIN_DEFAULT_PASSWORD` >= 8 ký tự, từ chối mật khẩu yếu). **Không gọi** tự động từ `server.js` / `src/app.js`; chỉ gọi thủ công CLI hoặc từ `tests/setup_test_db.js`.
7. **Connection Lifecycle & Error Handling (`L197-215`):** Đóng `masterPool` / `targetPool` trong `catch`; nếu gọi qua `require` (`setup_test_db.js`) thì ném lại `err` (`L213`). Không có retry tự động.

---

## 4. KIỂM TOÁN `GO` BATCH PARSER (`init_mssql.js:143-146`)

Mã hiện tại:
```js
const batches = sqlContent
  .split(/^GO\s*$/gim)
  .map(b => b.trim())
  .filter(b => b.length > 0);
```

| Trường hợp T-SQL `GO` | Kết quả parser hiện tại | Đánh giá |
| :--- | :--- | :---: |
| `GO` đứng riêng đầu dòng (`LF` hoặc `CRLF`) | Tách đúng (`\s*` ăn `\r` trước `$`) | **VERIFIED** (cho 001–007) |
| `GO` không phân biệt hoa/thường (`go`, `Go`) | Tách đúng (flag `/i`) | **VERIFIED** |
| Dòng trống / cuối file | `.trim()` + `.filter(b => b.length > 0)` bỏ qua sạch | **VERIFIED** |
| Khoảng trắng **trước** `GO` (`  GO`) | **Không khớp `^GO`** -> giữ `GO` lại trong T-SQL -> lỗi cú pháp SQL Server | **`NEEDS FIX`** |
| Comment cùng dòng (`GO -- end`) | **Không khớp `\s*$`** -> gửi `GO -- end` lên SQL Server -> lỗi cú pháp | **`NEEDS FIX`** |
| String literal có dòng `GO` (`N'abc\nGO\ndef'`) | **Tách nhầm giữa chuỗi** -> unclosed string literal ở cả 2 batch | **`NEEDS FIX`** |
| Block comment `/* \n GO \n */` | **Tách nhầm giữa comment** -> unclosed `/*` ở batch 1, orphan `*/` ở batch 2 | **`NEEDS FIX`** |
| Repeat count (`GO 5`) | **Không khớp**, gửi nguyên `GO 5` vào T-SQL -> lỗi cú pháp | **`NEEDS FIX`** |

---

## 5. TRANSACTION BOUNDARIES & CHÍNH SÁCH THEO TỪNG MIGRATION

Kiểm tra toàn bộ câu lệnh trong `001`–`007`: **Không có migration nào chứa lệnh bị SQL Server cấm trong explicit transaction** (`CREATE/ALTER DATABASE` nằm ngoài file migration ở `init_mssql.js:97`; các file `001`–`007` chỉ dùng `CREATE TABLE`, `ALTER TABLE`, `CREATE INDEX`, `INSERT`, `IF OBJECT_ID/COL_LENGTH`, `sp_executesql`).

| Migration | Số batch `GO` | Có `BEGIN TRAN` nội bộ? | Phụ thuộc giữa các batch & hệ quả nếu fail giữa chừng | Chiến lược Transaction đề xuất |
| :--- | :---: | :---: | :--- | :--- |
| `001_initial_schema.sql` | 1 | Không | Chạy như 1 batch; nếu bảng thứ 15 lỗi thì bảng 1..14 không rollback tự động (auto-commit từng statement khi thiếu `XACT_ABORT` / `BEGIN TRAN`) | Bọc `sql.Transaction` + `SET XACT_ABORT ON` |
| `002_add_filtered_indexes.sql` | 1 | Không | 2 filtered indexes trong 1 batch; nếu index 2 lỗi do dữ liệu trùng, index 1 vẫn giữ lại | Bọc `sql.Transaction` + `SET XACT_ABORT ON` |
| `003_voucher_customer_usage.sql` | 3 | Không | Batch 1 tạo `voucher_usages`; Batch 2 tạo index; Batch 3 backfill DML từ `orders`. Nếu Batch 3 fail -> bảng đã tạo nhưng không có backfill và `schema_migrations` chưa ghi | Bọc cả 3 batch + `INSERT schema_migrations` trong 1 `sql.Transaction` |
| `004_create_wishlist_items.sql` | 3 | Không | Batch 1 tạo bảng; Batch 2–3 tạo 2 indexes | Bọc `sql.Transaction` |
| `005_vamos_club_loyalty_system.sql` | 15 | Không | Batch 1–13 tạo 6 bảng + indexes; Batch 15 seed 6 `point_reward_rules`. Fail ở Batch 15 để lại 6 bảng trống dữ liệu rule | Bọc toàn bộ file `005` + tracking row trong 1 `sql.Transaction` *(lưu ý SQL Server xử lý DDL + `SELECT`/DML cùng transaction hợp lệ với `CREATE TABLE`/`CREATE INDEX` trước khi seed)* |
| `006_vamos_club_expiration_and_tier_cycle.sql` | 14 | Không | Batch 1–5 `ALTER TABLE user_points_wallets` thêm cột; Batch 6–9 thêm constraint/index. **Phụ thuộc chặt:** nếu Batch 2 thêm `cycle_number` fail/rollback mà không rollback Batch 1, hay Batch 9 (`chk_wallets_cycle_consistency`) fail -> bảng `user_points_wallets` thiếu invariant | Bọc toàn bộ file `006` + tracking row trong 1 `sql.Transaction` (có `SET XACT_ABORT ON`); lưu ý T-SQL trong cùng 1 batch phải tránh tham chiếu cột mới thêm ở cùng batch (hiện `006` đã tách batch qua `GO` nên hợp lệ khi chạy qua `sql.Transaction` nhiều `Request(tx)`) |
| `007_vamos_club_true_free_shipping.sql` | 4 | Không | Batch 1 sửa `vouchers`; Batch 2 thêm `orders.shipping_discount_amount`; Batch 3–4 thêm 2 CHECK constraints. Nếu Batch 1 OK, Batch 4 fail -> app có cột mới nhưng thiếu cap constraint `<= shipping_fee` | Bọc toàn bộ file `007` + tracking row trong 1 `sql.Transaction` |

---

## 6. MIGRATION TRACKING (`schema_migrations`)

- **Cấu trúc (`init_mssql.js:118-123` & `001:5-13`):**
  - `id INT IDENTITY(1,1) PRIMARY KEY`
  - `version VARCHAR(50) NOT NULL UNIQUE`
  - `description NVARCHAR(255) NOT NULL`
  - `applied_at DATETIME2 NOT NULL DEFAULT GETDATE()`
- **Thiếu sót đã xác minh (`NEEDS FIX` / `NEEDS APPROVAL`):**
  1. `INSERT INTO schema_migrations` (`L156`) nằm **ngoài transaction** sau khi chạy hết các batch DDL/DML: nếu mất kết nối đúng giữa dòng `L150` và `L156`, schema đã áp dụng xong nhưng `schema_migrations` trống version đó.
  2. Không có `checksum` để phát hiện file migration đã chạy nhưng sau này bị sửa nội dung.
  3. Không có trạng thái `status` hoặc khóa `sp_getapplock` ngăn 2 tiến trình cùng chạy 1 version.
  4. Không tự ghi các row `001..007` nếu ai đó khởi tạo DB bằng `mssql_schema.sql`.

---

## 7. ĐỐI CHIẾU SCHEMA CONSISTENCY: `database/mssql_schema.sql` vs `001`–`007`

So sánh toàn bộ [database/mssql_schema.sql](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/database/mssql_schema.sql) (416 dòng) với chuỗi `001`–`007` (`init_mssql.js` tạo **28 bảng**):

| Thành phần | Kết quả qua `init_mssql.js` (`001–007`) | Kết quả qua `database/mssql_schema.sql` | Trạng thái |
| :--- | :--- | :--- | :---: |
| **Tổng số bảng** | **28 bảng** | **20 bảng** | **LỆCH (-8 bảng)** |
| **Migration `001` (19 bảng)** | Có đủ 19 bảng | Có đủ 19 bảng | Tương đương |
| **Migration `002` (2 indexes)** | `uq_user_default_address`, `uq_product_primary_image` | Có đủ 2 indexes (`L174-180, 257-263`) | Tương đương |
| **Migration `003` (`voucher_usages`)** | Có bảng + `IX_voucher_usages_user_id` + backfill | Có bảng (`L404-414`), **THIẾU index `IX_voucher_usages_user_id`** (`003:27`) | **LỆCH (thiếu index)** |
| **Migration `004` (`wishlist_items`)** | Có bảng + 2 FK CASCADE + `uq_wishlist_user_product` + 2 indexes | **KHÔNG CÓ** | **THIẾU HOÀN TOÀN** |
| **Migration `005` (VAMOS CLUB)** | Có 6 bảng (`reviews`, `review_media`, `user_points_wallets`, `point_transactions`, `point_reward_rules`, `voucher_redemptions`), indexes + **6 seed rows** | **KHÔNG CÓ** | **THIẾU HOÀN TOÀN (-6 bảng, -6 seeds)** |
| **Migration `006` (Cycle & Expiration)** | Có `loyalty_point_batches`, 5 cột cycle + constraints + `ix_wallets_cycle_due`, `'POINT_EXPIRATION'` trong `chk_point_tx_type` | **KHÔNG CÓ** | **THIẾU HOÀN TOÀN (-1 bảng, -5 cột)** |
| **Migration `007` (True Free Shipping)** | `chk_vouchers_discount_type` (có `'free_shipping'`), `orders.shipping_discount_amount` với `CONSTRAINT df_orders_shipping_discount_amount DEFAULT 0`, `chk_orders_shipping_discount_non_negative`, `chk_orders_shipping_discount_cap` | Có `chk_vouchers_discount_type` (`L119`), `chk_orders_shipping_discount_cap` (`L333`), nhưng `DEFAULT 0` & `CHECK (shipping_discount_amount >= 0)` **không đặt tên chuẩn** (`L322`). Nếu chạy `007` sau `mssql_schema.sql` sẽ sinh thêm **CHECK constraint thứ 2 trùng lặp** | **LỆCH TÊN CONSTRAINT / RỦI RO TRÙNG** |
| **DB Creation & Collation** | Tùy biến tên DB theo `env`; ép `COLLATE SQL_Latin1_General_CP1_CI_AS` | Hardcode `USE vamos_store_db;`; không ép `COLLATE` | **LỆCH MÔI TRƯỜNG** |
| **`schema_migrations` tracking** | Ghi nhận đủ 7 bản ghi `001`..`007` | Bảng trống `0` bản ghi | **LỆCH TRACKING** |

### Đánh giá 5 kịch bản triển khai thực tế
1. **Fresh DB bằng `mssql_schema.sql`:** **THẤT BẠI** cho ứng dụng hiện tại (thiếu `wishlist_items` và toàn bộ 7 bảng VAMOS CLUB/Cycle).
2. **Fresh DB bằng `init_mssql.js` (`001–007`):** **ĐẠT** (tạo đủ 28 bảng + 6 seeds + constraints; đã kiểm chứng trên `vamos_store_test_db` & CI SQL Server 2022).
3. **Existing DB nâng cấp từ `003` qua `init_mssql.js`:** **ĐẠT** (`004`–`007` tự chạy bù qua check `IF OBJECT_ID`/`COL_LENGTH`).
4. **Existing DB đã chạy `005` hoặc `006` nâng cấp tiếp:** **ĐẠT** (chạy `006`–`007` hoặc `007` sạch, giữ nguyên ví/lô điểm/đơn hàng/voucher cũ).
5. **Existing DB nâng cấp `007` TRUE FREE SHIPPING:** **ĐẠT** (`shipping_discount_amount` mặc định `0` cho đơn cũ, `vouchers` cũ nguyên vẹn).

---

## 8. KIỂM TOÁN VAMOS CLUB DATABASE INVARIANTS

Đối chiếu schema (`001`–`007`) với code runtime hiện hành ([loyalty.service.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/services/loyalty.service.js), [order.service.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/services/order.service.js), [review.service.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/services/review.service.js), [processLoyaltyCycle.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/jobs/processLoyaltyCycle.js)):

| Domain / Bảng | Ràng buộc DB đã xác minh | Đồng bộ code hiện hành | Trạng thái |
| :--- | :--- | :--- | :---: |
| **`user_points_wallets`** | `available_points >= 0`, `lifetime_* >= 0`, `cycle_number >= 0`, `qualifying_points_cycle >= 0`, `chk_wallets_cycle_consistency` (ép `cycle_number=0` đồng bộ `NULL` timestamps & `qualifying=0`) | `loyalty.service.js` & `processLoyaltyCycle.js` cập nhật nhất quán; `test_voucher_stock.js` từng va constraint này và đã chứng minh constraint hoạt động đúng | **`VERIFIED`** |
| **`loyalty_point_batches`** | `initial_points > 0`, `remaining_points BETWEEN 0 AND initial_points`, `status IN ('ACTIVE','EXHAUSTED','EXPIRED')`, `chk_point_batches_status_remaining`, `uq_point_batches_transaction` | Khớp 1-1 logic FEFO và Worker hết hạn 365 ngày (`INT-01`..`INT-06`) | **`VERIFIED`** |
| **`point_transactions`** | `amount <> 0`, `balance_after >= 0`, `chk_point_tx_type` gồm `'POINT_EXPIRATION'`, unique filtered index `uq_point_tx_idempotency` | Chống double credit/redemption khi `idempotency_key` giống nhau | **`VERIFIED`** |
| **`vouchers` & `orders` (FREE_SHIPPING)** | `vouchers.discount_type IN ('percentage','fixed_amount','free_shipping')`; `orders.shipping_discount_amount DECIMAL(12,0) NOT NULL DEFAULT 0 CHECK >= 0` & `CHECK <= shipping_fee` | Khớp `order.service.js calculateOrderPricing`; đơn cũ mặc định `0`, voucher cũ không bị sửa (`007`) | **`VERIFIED`** (khi đi qua `007`) |
| **`point_reward_rules` (Voucher Stock)** | `stock_quantity INT NOT NULL DEFAULT 0`, `chk_reward_rules_stock CHECK (stock_quantity >= 0)` | Khớp 100% logic atomic decrement ở `cb98198c` (`MEDIUM-03`); không có đường `NULL` hay số âm | **`VERIFIED`** |
| **`voucher_redemptions`** | `status IN ('AVAILABLE','USED','EXPIRED','REVOKED')`, `uq_redemptions_voucher`, `fk_redemptions_rule/voucher/user` | Checkout & cancellation khớp (`AVAILABLE` <-> `USED`); thiếu job đánh dấu `'EXPIRED'` (hiện checkout vẫn check `vouchers.end_date`) | **`VERIFIED`** |
| **`inventory_transactions`** | `old_quantity >= 0`, `new_quantity >= 0`, `variant_id`, `user_id` | Khớp `order.service.js` & `admin.controller.js` | **`VERIFIED`** |

---

## 9. PHÂN TÍCH CÁC TÌNH HUỐNG LỖI MIGRATION & KHẢ NĂNG PHỤC HỒI (8 SCENARIOS)

*(Phân tích tĩnh dựa trên mã nguồn `init_mssql.js` và SQL `001`–`007`, không chạy DDL làm thay đổi DB)*

| # | Tình huống sự cố | Để lại object dở dang? | Chạy lại `init_mssql.js` được không? | Nguy cơ duplicate / cần manual recovery? | Ảnh hưởng app khi khởi động? |
| :-: | :--- | :---: | :---: | :--- | :--- |
| **1** | Fail ngay Batch 1 của 1 migration | Có thể (nếu Batch 1 nhiều câu lệnh DDL và câu thứ 2 fail, do thiếu `BEGIN TRAN` + `XACT_ABORT ON`) | **Có** (do `001–007` dùng `IF OBJECT_ID` / `IF NOT EXISTS`) | Thấp với `001–007` (trừ rủi ro dữ liệu trùng khi tạo unique index `002`) | **Cao:** App có thể start (`server.js` không gọi `init_mssql.js`) trên schema thiếu bảng và lỗi lúc runtime |
| **2** | Batch 1 OK, Batch 2 fail (vd `005`, `006`, `007`) | **Có** — Batch 1 đã auto-commit | **Có** nếu Batch 2 idempotent (`004`–`007`); nhưng mất tính nguyên tử | Nếu fail sau `ALTER TABLE DROP CONSTRAINT` (`006:70`, `007:38`) trước khi `ADD CONSTRAINT` ở batch kế tiếp? *(Ghi chú: `006:70` & `ADD` ở `006:79` tách `GO`, nên nếu Batch 8 OK & Batch 9 fail, constraint `chk_wallets_cycle_consistency` tạm biến mất tới khi chạy lại)* | App start thiếu constraint bảo vệ |
| **3** | Toàn bộ DDL/DML thành công nhưng `INSERT schema_migrations` (`L156`) fail | Toàn bộ object đã tạo, chỉ thiếu row tracking | **Có** cho `001–007` nhờ guard idempotent; ngoại lệ `003` chạy lại drop/add `FK_voucher_usages_order` và `007` không lặp lại nếu đã có `definition` | Thấp cho `001–007`, **nguy hiểm cho migration `008+`** nếu `008+` có DML không idempotent | App hoạt động bình thường nhưng tracking sai lệch |
| **4** | Mất kết nối giữa các batch | **Có** — các batch trước đã commit | **Có** nếu sửa lỗi kết nối và chạy lại | Như mục (2) & (3) | Schema thiếu phần còn lại của migration bị ngắt |
| **5** | Process bị kill (`SIGKILL`) giữa chừng | **Có** | **Có** với `001–007` | Như mục (2); riêng `005` nếu kill giữa 15 batch, một phần bảng loyalty có, phần sau chưa có | App crash ở trang Loyalty nếu chưa chạy lại |
| **6** | Hai instance chạy `init()` đồng thời | **Có** | Instance 2 crash khi `INSERT schema_migrations` (`UNIQUE version`) hoặc đụng `CREATE TABLE` race | Nguy cơ `003` chạy 2 lần `DROP/ADD FK` hoặc `005` race insert 6 rules (chỉ check `IF NOT EXISTS`) | Instance 2 fail init; Instance 1 có thể chưa kịp hoàn tất trước khi Instance 2 crash |
| **7** | Chạy lại migration sau khi sửa nguyên nhân lỗi | Xem (1)-(3) | **Có** với `001–007` | Tự phục hồi với `001–007` nhờ `IF NOT EXISTS`/`COL_LENGTH`; không tự dọn phần thừa nếu fail do dữ liệu sai | Hết lỗi sau re-run thành công |
| **8** | DB đã tạo trước một phần bằng `mssql_schema.sql` rồi mới chạy `init_mssql.js` | **Có (`shipping_discount_amount` constraint trùng)** | Chạy được tới hết `007`, nhưng `007` tạo thêm **CHECK constraint thứ 2** `chk_orders_shipping_discount_non_negative` cạnh unnamed check của `mssql_schema.sql:322` | Không crash nhưng gây schema bẩn / dư constraint; cần cleanup thủ công constraint vô danh nếu muốn chuẩn hóa | App chạy được sau khi `init_mssql.js` chạy bù `004`–`007` |

---

## 10. ĐÁNH GIÁ TEST COVERAGE CHO MIGRATION

| Thành phần kiểm thử | Hiện có trong repo | Kiểm chứng thực tế hay chỉ exit code 0? | Đánh giá |
| :--- | :--- | :--- | :---: |
| Bootstrap tổng thể (`setup_test_db.js`, CI bước 10) | Gọi `init('vamos_store_test_db')` | Chỉ chạy trên DB mới hoặc DB đã migrate sẵn rồi log `Total tables`; không assert schema parity với `mssql_schema.sql`, không test `GO` parser edge cases, không test rollback/failure | **THIẾU NHIỀU** |
| DB Isolation Guard (`test_db_guard.js`) | 13/13 unit tests PASS | Kiểm tra **thực chất** fail-closed env & allowlist (kể cả `allowMasterAdmin` cho `init_mssql.js`) | **`VERIFIED`** |
| Schema Migration `006` (`test_loyalty_cycle_integration.js:147-170` `INT-01`) | Kiểm tra thực tế cột/bảng & trigger `chk_wallets_cycle_consistency` trên SQL Server | Kiểm chứng thực chất schema `006` | **`VERIFIED`** (chỉ phạm vi 006) |
| Schema Migration `007` (`test_free_shipping_unit.js:128-136`, `test_free_shipping_integration.js:189-199`) | Kiểm tra chuỗi DDL `007` & query `sys.check_constraints` trên SQL Server | Kiểm chứng thực chất 3 constraints của `007` | **`VERIFIED`** (chỉ phạm vi 007) |
| Schema Migration `005` (`test_voucher_stock.js TC21`, `test_loyalty_module.js`) | Kiểm tra `chk_reward_rules_stock >= 0` & các bảng loyalty hoạt động | Kiểm chứng gián tiếp qua tích hợp | **`VERIFIED`** (gián tiếp) |
| `GO` Parser edge cases / Partial Batch Failure Rollback / Multi-instance Lock / Upgrade from `003` -> `007` / Parity với `mssql_schema.sql` | **KHÔNG CÓ** | Chưa từng được kiểm thử tự động | **`UNVERIFIED` / `NEEDS FIX`** |

---

## 11. DANH SÁCH FINDINGS CHI TIẾT

### `F01` — `mssql_schema.sql` lệch nặng so với chuỗi migration `001`–`007`
- **Severity:** High | **Classification:** `NEEDS FIX` (đồng bộ hoặc chọn Single Source of Truth `NEEDS APPROVAL`)
- **File / Line:** `database/mssql_schema.sql:1-416` vs `database/migrations/003_voucher_customer_usage.sql:27`, `004_create_wishlist_items.sql:1-29`, `005_vamos_club_loyalty_system.sql:1-223`, `006_vamos_club_expiration_and_tier_cycle.sql:1-186`, `007_vamos_club_true_free_shipping.sql:50-82`.
- **Evidence:** `mssql_schema.sql` chỉ định nghĩa **20/28 bảng**; thiếu hoàn toàn `wishlist_items`, 6 bảng VAMOS CLUB + 6 seeds, `loyalty_point_batches`, 5 cột cycle + constraints trên `user_points_wallets`, `'POINT_EXPIRATION'`, và `IX_voucher_usages_user_id`. Dùng unnamed constraints ở `orders.shipping_discount_amount` (`L322`), hardcode `USE vamos_store_db;`, và để trống `schema_migrations`.
- **Impact:** Fresh install từ `mssql_schema.sql` làm app lỗi toàn bộ phân hệ Wishlist & Loyalty; chạy tiếp `init_mssql.js` tạo constraint trùng trên `orders`.
- **Reproduction:** Chạy `mssql_schema.sql` trên SQL Server sạch -> truy vấn `SELECT COUNT(*) FROM sys.tables` được 20 (thiếu 8 bảng so với `init_mssql.js` cho ra 28 bảng).
- **Recommendation:** Chọn 1 trong 2 phương án ở Mục 12: hoặc đồng bộ hoàn chỉnh `mssql_schema.sql` (28 bảng + chuẩn tên constraint + seed `schema_migrations`), hoặc đặt `init_mssql.js` + `migrations/` làm nguồn chuẩn duy nhất và gắn cảnh báo / thu gọn `mssql_schema.sql`.

### `F02` — `init_mssql.js` thực thi batch không có outer Transaction & Tracking ghi rời ngoài Transaction
- **Severity:** High | **Classification:** `NEEDS FIX`
- **File / Line:** `database/init_mssql.js:143-156`
- **Evidence:** Vòng `for (const batch of batches) await targetPool.request().query(batch);` auto-commit từng batch; `INSERT INTO schema_migrations` chạy ở request riêng tại `L156`.
- **Impact:** Lỗi giữa batch (hoặc rớt kết nối trước `L156`) để lại migration áp dụng nửa chừng nhưng `schema_migrations` chưa đánh dấu.
- **Reproduction:** Nếu migration N có 2 batch `GO`, batch 1 `CREATE TABLE A`, batch 2 lỗi cú pháp/dữ liệu -> `A` tồn tại vĩnh viễn dù runner ném lỗi.
- **Recommendation:** Bọc tất cả batch của **từng file migration** cùng câu `INSERT INTO schema_migrations` trong **một `new sql.Transaction(targetPool)`** bật `SET XACT_ABORT ON;` (an toàn cho toàn bộ DDL/DML trong `001–007` vì `CREATE DATABASE` đã tách riêng trên `masterPool`).

### `F03` — Thiếu cơ chế khóa đồng thời (`sp_getapplock`) khi hai process chạy `init_mssql.js`
- **Severity:** Medium | **Classification:** `NEEDS FIX`
- **File / Line:** `database/init_mssql.js:114-162` (đối chiếu mẫu có sẵn ở `src/jobs/processLoyaltyCycle.js:20-53`).
- **Evidence:** Kiểm tra `schema_migrations` và chạy DDL không có session/transaction lock.
- **Impact:** 2 container/deploy step khởi chạy cùng lúc có thể race vào cùng migration, lỗi trùng `schema_migrations.version` hoặc race tạo object/seed.
- **Reproduction:** Khởi chạy `node database/init_mssql.js` đồng thời ở 2 tiến trình trên DB mới.
- **Recommendation:** Dùng `sp_getapplock` (`Exclusive`, `Session` hoặc `Transaction`) tương tự `processLoyaltyCycle.js`.

### `F04` — Regex split `/^GO\s*$/gim` không an toàn với comment, thụt lề, string literal & `GO <n>`
- **Severity:** Medium | **Classification:** `NEEDS FIX`
- **File / Line:** `database/init_mssql.js:143-146`
- **Evidence:** `sqlContent.split(/^GO\s*$/gim)` tách chuỗi thuần túy không theo ngữ cảnh cú pháp T-SQL.
- **Impact:** Hỏng batch nếu file migration mới có `  GO`, `GO -- comment`, `/* GO */`, hoặc `N'...\nGO\n...'`.
- **Reproduction:** Thêm một dòng `GO -- create table` hoặc `N'Line1\nGO\nLine2'` trong file SQL -> SQL Server báo lỗi cú pháp ngay batch đó.
- **Recommendation:** Viết hàm helper nhỏ `splitSqlBatches(sqlText)` quét từng dòng có theo dõi trạng thái `'...'` string literal và `/* ... */` block comment, tách khi gặp `^\s*GO(?:\s+\d+)?\s*(?:--.*)?$/i` ngoài string/comment.

### `F05` — Tracking `schema_migrations` thiếu checksum/kiểm soát sửa đổi & format version
- **Severity:** Medium | **Classification:** `NEEDS APPROVAL`
- **File / Line:** `database/init_mssql.js:118-123, 130-156`
- **Evidence:** Chỉ lưu `version, description, applied_at`, sắp xếp `.sort()` thuần chuỗi.
- **Impact:** Nếu sửa file migration cũ đã apply ở một môi trường, các môi trường cũ không bao giờ nhận bản sửa và không có cảnh báo sai lệch checksum.
- **Recommendation:** Thêm check format tên file (`^\d{3,}_.+\.sql$`); nếu được phê duyệt nâng cấp `schema_migrations`, bổ sung cột `checksum VARCHAR(64)` kiểm tra đối chiếu file đã chạy.

### `F06` — Thiếu Test Suite cho Migration Runner, `GO` Parser, Failure Rollback & Upgrade Parity
- **Severity:** Medium | **Classification:** `NEEDS FIX`
- **File / Line:** `tests/setup_test_db.js:1-43`, `.github/workflows/ci.yml:73-86`
- **Evidence:** Không có test unit/integration nào cho `splitSqlBatches`, transaction rollback khi batch migration fail, chạy lại `init()` 2 lần liên tiếp trên cùng DB, nâng cấp từ `003` lên `007`, hay so sánh schema giữa `mssql_schema.sql` và `001–007`.
- **Impact:** Hồi quy trong `init_mssql.js` hoặc schema drift sẽ lọt qua CI nếu không làm sập `setup_test_db.js` ở lần chạy sạch.
- **Recommendation:** Bổ sung unit test (`splitSqlBatches` + mocked `sql.Transaction` failure rollback) và integration test re-run `init('vamos_store_test_db')` + schema parity assertion.

### `F07` — Khác biệt tên/cách định danh nhỏ trong `007` & thiếu down-migration cho `001`–`006`
- **Severity:** Low | **Classification:** `NEEDS APPROVAL` (về chuẩn tài liệu rollback/quy trình)
- **File / Line:** `database/migrations/007_vamos_club_true_free_shipping.sql:30-34`; `database/migrations/001`–`006`.
- **Evidence:** `007:34` tìm constraint cần drop qua `cc.definition LIKE '%discount_type%'`; `001`–`006` chưa có section rollback guidance như `007:8-16`; `006:70` & `006:79` tách drop/add `chk_wallets_cycle_consistency` qua `GO` (sẽ an toàn khi runner có transaction bao trọn file như `F02`).
- **Impact:** Rủi ro vận hành khi cần rollback hoặc bảo trì thủ công trên production.
- **Recommendation:** Bổ sung rollback guidance tối thiểu vào docs vận hành DB và sửa query tìm constraint ở `007` sang join `sys.columns` nếu có sửa `007` (tránh sửa file migration đã apply trừ khi thật cần thiết).

---

## 12. ĐỀ XUẤT PHƯƠNG ÁN & QUYẾT ĐỊNH CẦN PHÊ DUYỆT TRƯỚC KHI SỬA

### Các quyết định cần chủ dự án chốt (`NEEDS APPROVAL`)
1. **Vai trò của `database/mssql_schema.sql` (`F01`):**
   - *Phương án 1 (Khuyến nghị — YAGNI & Single Source of Truth):* Xác định rõ `database/init_mssql.js` + `database/migrations/*.sql` là nguồn sự thật duy nhất để tạo/nâng cấp DB; đồng bộ cập nhật `database/mssql_schema.sql` lên đủ **28 bảng** (y hệt kết quả `001–007`, kèm `schema_migrations` seed hoặc ghi chú rõ mục đích tham khảo snapshot) để mọi tài liệu/script đều khớp 100%.
   - *Phương án 2:* Đánh dấu `database/mssql_schema.sql` là legacy archive (tương tự `archive_mysql_schema.sql.bak`) và cập nhật README/docs trỏ 100% sang `init_mssql.js`.
2. **Mở rộng `schema_migrations` thêm `checksum` (`F05`):**
   - Có muốn thêm cột `checksum NVARCHAR(64) NULL` vào `schema_migrations` để phát hiện file migration cũ bị chỉnh sửa không, hay giữ nguyên 4 cột hiện tại và chỉ thêm transaction + `sp_getapplock` + `GO` parser an toàn?

### Gói sửa tối thiểu đề xuất khi được duyệt (`MEDIUM-04`)
1. Sửa [database/init_mssql.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/database/init_mssql.js):
   - Thay `split(/^GO\s*$/gim)` bằng state-aware `splitSqlBatches(sqlContent)` tôn trọng string literal, `--`/`/* */` comments, thụt lề và `GO <count>`.
   - Bọc mỗi file migration (toàn bộ batches + `INSERT INTO schema_migrations`) trong một `sql.Transaction(targetPool)` với `SET XACT_ABORT ON`.
   - Thêm session lock `sp_getapplock` quanh vòng migration để chống chạy song song hai process.
2. Đồng bộ [database/mssql_schema.sql](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/database/mssql_schema.sql) theo phương án được chọn ở câu hỏi (1).
3. Thêm test unit & SQL Server integration cho `init_mssql.js` (GO parser, transaction rollback khi batch giữa fail, idempotent re-run `init()`, kiểm tra 28 bảng & parity với `mssql_schema.sql`).

---

## 13. RỦI RO PRODUCTION MIGRATION

- **Khởi tạo sai công cụ:** Nếu DBA chạy nhầm `mssql_schema.sql` trên server mới thay vì `node database/init_mssql.js`, toàn bộ tính năng Wishlist và VAMOS CLUB bị lỗi ngay lúc runtime.
- **Mất kết nối giữa chừng hoặc deploy đa replica:** Với `init_mssql.js` hiện tại (chưa có transaction per-migration & chưa có `sp_getapplock`), nếu container bị restart giữa chừng khi chạy một migration lớn hoặc 2 pod khởi động cùng lúc `init()`, DB có thể rơi vào trạng thái chỉ có một phần bảng/constraint/dữ liệu seed.
- **Không có rollback tự động cho dữ liệu tài chính/loyalty:** Trong production tuyệt đối không chạy lệnh drop bảng/cột từ `005`–`007` khi đã phát sinh ví điểm, giao dịch điểm hay đơn hàng `shipping_discount_amount > 0` — phải backup trước khi nâng cấp.
