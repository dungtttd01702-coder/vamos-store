# ĐỐI CHIẾU THIẾT KẾ ERD – MIGRATION – DATABASE THỰC TẾ – MÃ NGUỒN

Tài liệu này thực hiện kiểm toán đối chiếu chéo **4 nguồn dữ liệu** của dự án **VAMOS STORE**:
1. **Nguồn 1 — Thiết kế ERD & Tài liệu kiến trúc hiện có trong repo:**
   - Legacy MySQL schema: `labs/Lab 2 - ERD/schema.sql` (`v1.1`, `18` bảng)
   - Legacy ERD PlantUML: `docs/diagrams/erd/CONCEPTUAL_ERD.puml` (`18` thực thể) & `docs/diagrams/erd/vamos_store_erd.puml`
   - Physical ERD gần nhất: `docs/diagrams/erd/PHYSICAL_ERD.puml`
   - Tài liệu CSDL cũ: `docs/database/DATABASE_OVERVIEW.md`, `DATA_DICTIONARY.md`, `DATABASE_NORMALIZATION.md`, `PHASE_2_DATABASE_AUDIT.md` (`v2.2`, ngày `14/11/2026`)
2. **Nguồn 2 — SQL Migrations & Snapshot trong mã nguồn:**
   - `database/migrations/001_initial_schema.sql` đến `010_add_sepay_bank_transfer.sql`
   - `database/mssql_schema.sql`
3. **Nguồn 3 — Cơ sở dữ liệu thực tế (truy vấn Read-Only):**
   - `vamos_store_test_db` trên **Microsoft SQL Server 2025 RTM `17.0.1000.7`** (**`29` bảng** theo `6` nhóm nghiệp vụ: `3 + 7 + 2 + 9 + 7 + 1`, **`248` cột**, **`49` PK/UQ**, **`37` FKs**, **`60` CHECKs**, **`68` indexes**, **`8` Filtered Indexes**, **`10` bản ghi `schema_migrations`**).
   - *Lưu ý phạm vi:* `vamos_store_db` (`dev`) đã xác nhận trạng thái `ONLINE` qua `sys.databases` (`29 bảng / 10 migrations` theo đối chiếu ở `DATA_DICTIONARY.md` & `SEPAY_FINAL_ACCEPTANCE_REPORT.md`); môi trường `production` không tồn tại cục bộ (`CHƯA XÁC MINH`).
4. **Nguồn 4 — Mã nguồn truy cập dữ liệu (`src/`):**
   - `src/config/app.config.js`, `src/config/database.js`, `src/config/db-guard.js`, `src/models/repositories/*.js`, `src/services/*.js` (gồm `sepay.service.js`), `src/controllers/*.js` (`checkout`, `sepay`, `admin`...), `src/workers/loyaltyWorker.js` & `src/workers/sepayExpirationWorker.js`.

---

## PHẦN A. BẢNG MA TRẬN ĐỐI CHIẾU 4 NGUỒN THEO TỪNG BẢNG & THÀNH PHẦN

| Hạng mục / Bảng | Legacy ERD / MySQL (`Lab 2`, `vamos_store_erd.puml`) | Physical ERD gần nhất (`PHYSICAL_ERD.puml`) | Migrations `001–010` & `mssql_schema.sql` | Thực tế `vamos_store_test_db` & `src/` | Kết luận & Mức độ |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Hệ quản trị CSDL** | Ghi MySQL 8.0 (`AUTO_INCREMENT`, `ENUM`, `BOOLEAN`, `TIMESTAMP`) | Đã chuyển sang SQL Server 2022 (`INT IDENTITY`, `NVARCHAR`, `BIT`, `DATETIME2`) | T-SQL (`SYSUTCDATETIME()`, `BIT`, `DATETIME2`, `DECIMAL(12,0)`, `DECIMAL(15,0)`) | SQL Server 2025 RTM (`17.0.1000.7`), driver `mssql@12.7.14` (`tedious@20.3.8`) | **WARNING (Medium)** — Tài liệu cũ (`v2.2`) ghi SQL Server 2019/2022; legacy Lab 2 còn MySQL. |
| **Tổng số bảng (6 nhóm: `3+7+2+9+7+1`)** | `18` bảng (thiếu `voucher_usages`, `wishlist_items`, `sepay_transactions`, 7 bảng Loyalty, `schema_migrations`) | Tiêu đề ghi *"26 bảng nghiệp vụ + 1 bảng schema_migrations"* nhưng thiếu `schema_migrations` và `sepay_transactions` | **`29` bảng** (`001`: 19 + `003` + `004` + `005`: 7 + `010`: `sepay_transactions`) | Chính xác **`29` bảng** trong `sys.tables` (`is_ms_shipped = 0`), **`248` cột**, **`37` FK** | **FAIL ở tài liệu cũ (High)** — `PHYSICAL_ERD.puml` và `docs/database/` lệch số lượng (`26/27` vs `29`). |
| **Nhóm 1: `users`, `addresses`** | Có (MySQL `ENUM`/`BOOLEAN`, thiếu `uq_user_default_address`) | Có đầy đủ cột & `uq_user_default_address` | Migration `001` + `002` (`uq_user_default_address`) + `009` (UTC default) | Khớp schema test DB & sử dụng tại `auth/account/admin` controller & `order.service.js` | **PASS** |
| **Nhóm 1: `password_reset_tokens`** | Có trong `schema.sql` MySQL | Có trong `PHYSICAL_ERD.puml` | Định nghĩa đầy đủ trong `001_initial_schema.sql` & `mssql_schema.sql` | Bảng tồn tại trong DB (`0` dòng), nhưng **0 lượt truy vấn trong `src/`** | **WARNING (Medium)** — Cấu trúc chuẩn bị sẵn cho tính năng chưa có runtime code. |
| **Nhóm 2: 7 bảng Danh mục & Sản phẩm (`categories`, `brands`, `sizes`, `colors`, `products`, `product_images`, `product_variants`)** | Có trong `v1.1`, thiếu filtered index `uq_product_primary_image` | Có đầy đủ 7 bảng và `uq_product_primary_image` | Migration `001` + `002` (`uq_product_primary_image`) + `009` | Khớp schema test DB; truy vấn qua `ProductRepository` và `order.service.js` (`UPDLOCK, ROWLOCK`) | **PASS** |
| **Nhóm 3: 2 bảng Kho & Trang chủ (`inventory_transactions`, `banners`)** | Có trong `v1.1` | Có đầy đủ | Migration `001` + `009` | Khớp schema test DB; ghi log kho trong `order.service.js` & `admin.controller.js` | **PASS** |
| **Nhóm 4: `carts`, `cart_items`, `wishlist_items`** | Có `carts`/`cart_items` (`v1.1`); **không có** `wishlist_items` | Có đủ 3 bảng | Migration `001` + `004_create_wishlist_items.sql` (`UQ(user_id, product_id)`) | Khớp schema test DB; dùng tại `cart.controller.js`, `order.service.js`, `WishlistRepository` | **PASS** |
| **Nhóm 4: `vouchers`, `voucher_usages`** | Thiếu `voucher_usages`; thiếu `free_shipping` trong `discount_type` | Có `voucher_usages`, nhưng **chỉ ghi** `percentage` / `fixed_amount` | `003` thêm `voucher_usages`; `007` mở rộng `discount_type = 'free_shipping'` | Khớp giữa Migration `007` với DB test & `order.service.js` | **WARNING (Medium)** — `PHYSICAL_ERD.puml` chưa cập nhật giá trị `free_shipping` của Migration `007`. |
| **Nhóm 4: `orders`, `order_items`, `order_status_histories`, `sepay_transactions`** | `vamos_store_erd.puml` vẽ nhầm `UNIQUE(order_id, product_variant_id)` trên `order_items` | Thiếu `orders.shipping_discount_amount`, `orders.payment_code` và bảng `sepay_transactions` | `001` tạo 3 bảng; `007` thêm `shipping_discount_amount`; `010` thêm `payment_code`, mở rộng `BANK_TRANSFER` & tạo `sepay_transactions` | DB test có `21` cột trên `orders` (`payment_code` Filtered UQ) & `14` cột trên `sepay_transactions` (`1` FK, `1` Filtered UQ `PROCESSED`) | **FAIL ở ERD cũ (High)** — Đã khắc phục đồng bộ tại Hình `02`, `05`, `17` mới và `DATA_DICTIONARY.md`. |
| **Nhóm 5: 7 bảng VAMOS CLUB Loyalty (`reviews`, `review_media`, `user_points_wallets`, `point_transactions`, `loyalty_point_batches`, `point_reward_rules`, `voucher_redemptions`)** | **Không có** (ra đời ở giai đoạn Loyalty) | Có `7` bảng nhưng tài liệu `docs/database/*.md` ghi *"Migration 006 chưa chạy thực tế"* | `005` tạo 6 bảng + `reviews.points_earned`; `006` thêm `loyalty_point_batches` + 5 cột chu kỳ; `009` UTC | Cả `7` bảng, `5` cột chu kỳ, `3` filtered index Loyalty & `uq_point_tx_idempotency` đều tồn tại trong DB test | **WARNING (Medium)** — Tài liệu `docs/database/` lỗi thời so với trạng thái live test DB. |
| **Nhóm 6: `schema_migrations`** | **Không có** | Không vẽ thành entity trong ERD | `001` tạo bảng; `008` thêm cột `checksum VARCHAR(64)` | Có **`10` dòng** (`001`–`010`) kèm SHA-256 checksum đầy đủ | **WARNING (Low)** — ERD cũ bỏ sót bảng quản trị phiên bản schema. |
| **Lưu trữ Session đăng nhập (`sessions`)** | Không mô hình hóa | Không có bảng session | Không có bảng session | `express-session@1.19.0` dùng `MemoryStore` mặc định trong RAM Node.js | **WARNING (Medium)** — Rủi ro mất phiên khi restart server / không scale đa tiến trình. |

---

## PHẦN B. PHÂN LOẠI PHÁT HIỆN CHI TIẾT (FINDINGS & REMEDIATION PLAN)

### 1. Nhóm FAIL / Sai lệch nghiêm trọng giữa Tài liệu cũ và Thực tế (`High`)

1. **[HIGH-01] `docs/diagrams/erd/vamos_store_erd.puml` và `labs/Lab 2 - ERD/schema.sql` lỗi thời về hệ quản trị & sai ràng buộc khóa**
   - **Bằng chứng:** Tài liệu cũ dùng cú pháp MySQL (`AUTO_INCREMENT`, `ENUM`, `BOOLEAN`, `TIMESTAMP`), chỉ có `18` bảng và khai báo sai `UNIQUE(order_id, product_variant_id)` trên `order_items`.
   - **Khắc phục:** Bộ hồ sơ `report/ASSETS/CSDL/` (Hình `02`–`05`, `11`, `17`) và `DATA_DICTIONARY.md` đã thống nhất hoàn toàn theo **`29` bảng / `248` cột / `37` FK** (`6` nhóm `3+7+2+9+7+1`) của SQL Server thực tế sau Migration `010`.

2. **[HIGH-02] `docs/diagrams/erd/PHYSICAL_ERD.puml` và `docs/database/*.md` không phản ánh Migration 006–010**
   - **Bằng chứng:** `PHYSICAL_ERD.puml` thiếu cột `orders.shipping_discount_amount`, `orders.payment_code`, thiếu bảng `sepay_transactions`, thiếu giá trị `'free_shipping'` trên `vouchers.discount_type`, không vẽ bảng `schema_migrations` và sai đếm số bảng. Trong khi đó `docs/database/PHASE_2_DATABASE_AUDIT.md` (ngày `14/11/2026`) ghi chưa chạy Migration `006`, nhưng truy vấn trên `vamos_store_test_db` cho thấy `001`–`010` đã áp dụng đủ.
   - **Khắc phục:** Đã đồng bộ đầy đủ trong `report/CSDL/SOURCE/DATA_DICTIONARY.md` và bộ sơ đồ `29` bảng tại `report/ASSETS/CSDL/diagrams/`. Giữ `docs/database/` nguyên trạng theo nguyên tắc bảo toàn.

### 2. Nhóm WARNING (Rủi ro kiến trúc, kết nối & mã nguồn — `Medium` / `Low`)

3. **[MEDIUM-01] Tính không đồng nhất trong phân lớp truy cập dữ liệu (Hybrid MVC + Repository không trọn vẹn)**
   - **Bằng chứng:** Chỉ `ProductRepository` và `WishlistRepository` tách SQL qua lớp Repository; trong khi `OrderService`, `LoyaltyService`, `ReviewService` và một số controller (`auth.controller.js`, `account.controller.js`, `cart.controller.js`, `admin.controller.js`) gọi thẳng `getPool()`, `query()` hoặc `new sql.Transaction()`.
   - **Tác động:** Khó unit-test cô lập controller và làm mờ ranh giới nghiệp vụ – SQL.

4. **[MEDIUM-02] Bảng `password_reset_tokens` tồn tại trong schema nhưng chưa có code vận hành**
   - **Bằng chứng:** Tồn tại bảng + FK `CASCADE` tới `users.id` và index PK trong `001_initial_schema.sql` lẫn `vamos_store_test_db` (`0` dòng), nhưng tìm trong `src/` cho `0` lượt truy vấn.
   - **Khuyến nghị:** Định nghĩa rõ trong báo cáo đây là cấu trúc dữ liệu chuẩn bị trước cho tính năng Quên mật khẩu, chưa triển khai ở phiên bản ứng dụng hiện hành.

5. **[MEDIUM-03] Lưu Session bằng `MemoryStore` và fallback secret trong môi trường dev**
   - **Bằng chứng:** `src/app.js` dùng `express-session@1.19.0` không gắn external store; `src/config/app.config.js:25` có fallback `'vamos_store_dev_secret_change_in_prod'` khi `NODE_ENV !== 'production'`.
   - **Rủi ro:** Phiên đăng nhập nằm trong RAM nên mất khi server khởi động lại và không chia sẻ giữa nhiều worker/container Node.js.

6. **[MEDIUM-04] Xử lý `rollback()` thủ công trong `order.service.js` và `admin.controller.js`**
   - **Bằng chứng:** `src/config/database.js` có helper `withTransaction(callback)` bọc `await transaction.rollback()` trong `try/catch` riêng để tránh lỗi thứ cấp khi kết nối vừa đứt. Tuy nhiên `order.service.js` (các dòng `477, 628, 745`) và `admin.controller.js` (`388, 629`) vẫn mở `new sql.Transaction(pool)` thủ công và gọi `await transaction.rollback()` trực tiếp trong `catch` ngoài. (Ngược lại `review.service.js:243` đã bọc `try { await transaction.rollback(); } catch (rbErr) {}`).

7. **[LOW-01] Tên ràng buộc hệ thống tự sinh (System-named Constraints)**
   - **Bằng chứng:** Phần lớn PK/UQ/CHECK sử dụng tên hệ thống SQL Server tự sinh (VD: `PK__addresse__3213E83F1992AC66`, `CK__cart_item__quant__2A164134`), chỉ một phần FK (`fk_addresses_user`) và Filtered Index (`uq_user_default_address`) được đặt tên tường minh.

8. **[LOW-02] Hành vi `ON DELETE NO ACTION` trên `cart_items.variant_id`, `order_items.product_variant_id` và `sepay_transactions.order_id`**
   - **Bằng chứng:** Các khóa ngoại lịch sử giao dịch đều dùng `ON DELETE NO ACTION` (`37` FKs gồm **`22` NO ACTION**, `13` CASCADE, `2` SET NULL; `37/37` `ON UPDATE NO ACTION`).
   - **Giải thích:** SQL Server sẽ chặn thao tác `DELETE` bản ghi `product_variants` hoặc `orders` nếu vẫn còn dòng tham chiếu trong `order_items`, `cart_items` hay `sepay_transactions`. Do đó, nếu muốn ngừng kinh doanh sản phẩm đã bán, ứng dụng cần áp dụng cơ chế nghiệp vụ như cập nhật `status = 'inactive'` thay vì xóa cứng.

### 3. Các môi trường chưa kiểm chứng trực tiếp (`NOT VERIFIED`)

- **Nội dung dữ liệu & drift schema chi tiết trong `vamos_store_db` (`dev`):** Mới xác nhận `vamos_store_db` đang `ONLINE` qua `sys.databases`; chưa truy vấn bảng bên trong do giới hạn an toàn Read-Only chỉ vào `vamos_store_test_db`.
- **Cấu hình & hiệu năng `production`:** Không tồn tại cơ sở dữ liệu production cục bộ nên chưa đo được query plan hoặc hiệu năng tải thực tế.
