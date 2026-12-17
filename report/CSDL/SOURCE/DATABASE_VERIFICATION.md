# BÁO CÁO KIỂM CHỨNG CƠ SỞ DỮ LIỆU & KẾT NỐI (`DATABASE_VERIFICATION.md`)

Tài liệu này ghi nhận toàn bộ quy trình kiểm chứng **chỉ đọc (Read-Only Verification)** đối với cơ sở dữ liệu kiểm thử và lớp kết nối CSDL trong dự án **VAMOS STORE**, phân biệt rạch ròi giữa những gì **đã đo được trực tiếp** và những gì **chưa có điều kiện xác minh**.

---

## 1. Phạm vi & Nguyên tắc an toàn khi kiểm chứng

- **Môi trường kiểm thử thực thi:** `NODE_ENV = test`, mục tiêu kết nối là `vamos_store_test_db` trên SQL Server cục bộ (`127.0.0.1:1433`).
- **Quy tắc Read-Only tuyệt đối:**
  - Chỉ chạy truy vấn hệ thống `SELECT 1`, `SELECT DB_NAME()`, `SELECT @@VERSION`, `sys.databases`, `sys.tables`, `sys.columns`, `sys.key_constraints`, `sys.foreign_keys`, `sys.check_constraints`, `sys.indexes`, `dbo.schema_migrations`.
  - **Không** chạy `INSERT`, `UPDATE`, `DELETE`, `ALTER`, `DROP`, không chạy `reset_dev_test_db.js` hay bất kỳ migration/seed ghi dữ liệu nào.
  - **Không** in biến `DB_PASSWORD`, mật khẩu admin hay chuỗi kết nối chứa thông tin nhạy cảm ra file log hoặc báo cáo.
- **Tác nhân bảo vệ tích hợp sẵn của project:** `src/config/db-guard.js` thiết lập cơ chế khi `NODE_ENV=test` thì `validateDatabaseConnection()` chỉ cho phép đích kết nối thuộc allowlist là `vamos_store_test_db`, đồng thời sau `sql.connect()` tiếp tục chạy `SELECT DB_NAME() AS current_db` để ngăn kết nối nhầm sang cơ sở dữ liệu khác.

---

## 2. Kết quả kiểm chứng kết nối & phiên bản SQL Server

Truy vấn đọc trực tiếp từ `vamos_store_test_db` qua driver `mssql@12.7.14` (`tedious@20.3.8`) trả về kết quả:

| Hạng mục kiểm tra | Kết quả thực tế quan sát được | Trạng thái |
| :--- | :--- | :---: |
| Ping kết nối (`SELECT 1 AS ok`) | `ok = 1` | **PASS** |
| Cô lập DB theo `NODE_ENV=test` (`SELECT DB_NAME()`) | `vamos_store_test_db` | **PASS** |
| Phiên bản SQL Server (`@@VERSION` / `SERVERPROPERTY`) | `Microsoft SQL Server 2025 (RTM) - 17.0.1000.7 (X64)` — Enterprise Developer Edition (64-bit) trên Windows 10 Pro | **PASS** |
| Bộ mã ký tự (`Collation`) | `SQL_Latin1_General_CP1_CI_AS` | **PASS** |
| Danh sách DB cục bộ (`sys.databases`) | `vamos_store_db` (`ONLINE`), `vamos_store_test_db` (`ONLINE`) | **PASS** |

---

## 3. Kết quả kiểm kê đối tượng vật lý trong `vamos_store_test_db` (Ngày `2026-12-17`)

So sánh kết quả đếm Read-Only từ catalog hệ thống (`sys.*` trên bảng người dùng `is_ms_shipped = 0`) với `database/mssql_schema.sql` và chuỗi migration `001`–`010`:

| Chỉ số | Số lượng đo trong `vamos_store_test_db` | Khớp với Migrations `001–010` |
| :--- | :---: | :---: |
| Bảng (`sys.tables WHERE is_ms_shipped = 0`) | **29** | Khớp |
| Cột (`sys.columns` JOIN `sys.tables`) | **248** | Khớp (`mssql_schema.sql` 247 + Mig `008` `checksum`) |
| Khóa chính & Unique (`sys.key_constraints`) | **49** (`29 PK` + `20 UQ`) | Khớp |
| Khóa ngoại (`sys.foreign_keys`) | **37** (`13 CASCADE`, `22 NO ACTION`, `2 SET NULL`; `37/37 ON UPDATE NO ACTION`) | Khớp |
| Ràng buộc `CHECK` (`sys.check_constraints`) | **60** | Khớp |
| Ràng buộc `DEFAULT` (`sys.default_constraints`) | **80** | Khớp |
| Chỉ mục (`sys.indexes`) | **68** (`29 PK clustered` + `20 UQ constraint` + `5 Filtered UQ` + `1 Unfiltered UQ` + `3 Filtered Non-UQ` + `10 Secondary`) | Khớp |

### 3.1. Xác minh lịch sử Migrations (`dbo.schema_migrations`)

| ID | Phiên bản (`version`) | Tiền tố Checksum SHA-256 | Thời điểm áp dụng (`applied_at`) | Trạng thái |
| :-: | :--- | :--- | :--- | :---: |
| 1 | `001_initial_schema` | `1d9b3e61fec3...` | `2026-12-17T01:03:30.983Z` | **PASS** |
| 2 | `002_add_filtered_indexes` | `bbe0a6a79558...` | `2026-12-17T01:03:31.010Z` | **PASS** |
| 3 | `003_voucher_customer_usage` | `eeed106c41a5...` | `2026-12-17T01:03:31.062Z` | **PASS** |
| 4 | `004_create_wishlist_items` | `179ac2b3bc48...` | `2026-12-17T01:03:31.095Z` | **PASS** |
| 5 | `005_vamos_club_loyalty_system` | `2b36bdb6147b...` | `2026-12-17T01:03:31.220Z` | **PASS** |
| 6 | `006_vamos_club_expiration_and_tier_cycle` | `d26996c68660...` | `2026-12-17T01:03:31.314Z` | **PASS** |
| 7 | `007_vamos_club_true_free_shipping` | `92dd1fe5cbe3...` | `2026-12-17T01:03:31.371Z` | **PASS** |
| 8 | `008_add_schema_migration_checksum` | `d890a2203984...` | `2026-12-17T01:03:31.387Z` | **PASS** |
| 9 | `009_standardize_utc_timestamp_defaults` | `17660c955642...` | `2026-12-17T01:03:31.593Z` | **PASS** |
| 10 | `010_add_sepay_bank_transfer` | `7530da0f65c5...` | `2026-12-17T01:03:31.704Z` | **PASS** |

### 3.2. Xác minh 8 Filtered Indexes chuyên biệt trong SQL Server (`5` Unique + `3` Non-Unique)

| Bảng | Tên Index | Loại | Biểu thức lọc (`filter_definition`) | Mục đích nghiệp vụ / Hiệu năng |
| :--- | :--- | :--- | :--- | :--- |
| `addresses` | `uq_user_default_address` | `UNIQUE NONCLUSTERED` | `([is_default]=(1))` | Mỗi user chỉ có tối đa 1 địa chỉ mặc định |
| `product_images` | `uq_product_primary_image` | `UNIQUE NONCLUSTERED` | `([is_primary]=(1))` | Mỗi sản phẩm chỉ có tối đa 1 ảnh đại diện chính |
| `orders` | `uq_orders_payment_code` | `UNIQUE NONCLUSTERED` | `([payment_code] IS NOT NULL)` | Đảm bảo mỗi mã `payment_code` ánh xạ 1-1 đơn hàng (`COD` được phép `NULL`) |
| `sepay_transactions` | `uq_sepay_transactions_order_processed` | `UNIQUE NONCLUSTERED` | `([processing_status]='PROCESSED')` | Chốt cứng tối đa 1 giao dịch SePay thành công cho mỗi đơn hàng |
| `point_transactions` | `uq_point_tx_idempotency` | `UNIQUE NONCLUSTERED` | `([idempotency_key] IS NOT NULL)` | Ngăn cộng/trừ điểm lặp lại khi retry yêu cầu |
| `loyalty_point_batches` | `ix_point_batches_exp_due` | `NONCLUSTERED` | `([status]='ACTIVE')` | Covering Index hỗ trợ worker quét lô điểm hết hạn |
| `loyalty_point_batches` | `ix_point_batches_fefo` | `NONCLUSTERED` | `([status]='ACTIVE')` | Covering Index trừ điểm theo thứ tự hết hạn sớm nhất (FEFO) |
| `user_points_wallets` | `ix_wallets_cycle_due` | `NONCLUSTERED` | `([cycle_end_at] IS NOT NULL)` | Covering Index hỗ trợ quét chu kỳ xếp hạng 12 tháng |

---

## 4. Kiểm chứng tĩnh (Static Audit) đối với Connection Pool & DAO

Kiểm tra trực tiếp mã nguồn tại `src/config/app.config.js`, `src/config/database.js`, `src/config/db-guard.js`, `server.js`, `src/models/repositories/*.js` và `src/services/order.service.js`:

1. **Singleton Connection Pool (`database.js`):** Sử dụng một instance `pool` dùng chung trong phạm vi **một tiến trình Node.js** (`max: 10`, `min: 0`, `idleTimeoutMillis: 30000`, `connectionTimeout: 15000`, `requestTimeout: 15000`, `options.useUTC: true`). Nếu chạy nhiều tiến trình hoặc nhiều container, tổng kết nối tiềm năng tới SQL Server có thể lớn hơn `10`.
2. **Tham số hóa truy vấn trong phạm vi đã rà soát:** Hàm `query(queryStr, params)` tạo `pool.request()` mới và bind tham số giá trị đầu vào thông qua `request.input(key, val)`. Các truy vấn đã kiểm tra trong `ProductRepository`, `WishlistRepository`, `OrderService`, `AuthController` truyền giá trị người dùng qua `@param`; các mệnh đề cấu trúc động như `${sqlWhere}` hoặc `${sqlOrder}` ghép chuỗi hằng cố định và nhánh điều kiện định sẵn (allowlist) thay vì nhận biểu thức thô từ người dùng.
3. **Giao dịch & Row Lock Hints:** `OrderService` dùng `new sql.Transaction(await getPool())` kết hợp table hint `WITH (UPDLOCK, ROWLOCK)` trên `product_variants` (và `WITH (UPDLOCK, ROWLOCK)` / `HOLDLOCK` trên giỏ hàng) nhằm hạn chế race condition khi nhiều request đặt hàng đồng thời. Tính an toàn cuối cùng phụ thuộc vào toàn bộ thao tác thực hiện trong cùng transaction, điều kiện kiểm tra tồn kho, ràng buộc `CHECK (stock_quantity >= 0)` và xử lý lỗi/rollback ở ứng dụng.
4. **Đóng kết nối an toàn:** `server.js` lắng nghe `SIGTERM`/`SIGINT`, gọi `server.close()` rồi `await closePool()` trước khi thoát.

---

## 5. Giới hạn kiểm chứng (Các hạng mục chưa xác minh trực tiếp)

| Hạng mục | Lý do chưa xác minh | Mức độ cần lưu ý |
| :--- | :--- | :--- |
| Nội dung chi tiết bảng trong `vamos_store_db` (`dev`) | Tuân thủ phạm vi kiểm tra an toàn Read-Only chỉ vào `vamos_store_test_db`; mới xác nhận `vamos_store_db` ở trạng thái `ONLINE`. | Trước khi trình bày demo trên `dev`, sinh viên cần kiểm tra `SELECT COUNT(*) FROM dbo.schema_migrations` để xác nhận parity schema. |
| Cơ sở dữ liệu & thông số tải `production` | Không có hạ tầng SQL Server production trong môi trường cục bộ. | Thông số chịu tải cao hoặc chiến lược sao lưu production chỉ dừng ở phân tích lý thuyết & khuyến nghị. |
| Kiểm thử chịu tải đồng thời (Concurrency Load Test) | Phiên kiểm toán này chỉ đọc nên chưa chạy stress-test đồng thời để đo thực nghiệm lock escalation hay cạn pool ở tải lớn. | Tránh kết luận đã chứng minh triệt tiêu race condition ở mọi mức tải khi chưa chạy bài test tải đồng thời riêng. |
