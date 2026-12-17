# TỪ ĐIỂN DỮ LIỆU CHI TIẾT — CƠ SỞ DỮ LIỆU VAMOS STORE (29 BẢNG / 248 CỘT)

> **Nguồn xác minh thực tế:** Truy xuất Read-Only trực tiếp từ catalog hệ thống `sys.tables`, `sys.columns`, `sys.key_constraints`, `sys.foreign_keys`, `sys.check_constraints`, `sys.indexes` trên **`vamos_store_db` & `vamos_store_test_db`** (**Microsoft SQL Server 2025 RTM**, Collation `SQL_Latin1_General_CP1_CI_AS`) và đối chiếu 1:1 với `database/mssql_schema.sql` cùng Migrations `001`–`010`.

## TỔNG QUAN THỐNG KÊ METADATA

> **Thời điểm kiểm toán đối chiếu 2 môi trường:** `2026-12-13T13:56:02Z` — Cả `vamos_store_db` (dev) và `vamos_store_test_db` (test) khớp nhau **100%** (0 sai lệch bảng, cột, constraint, index và 10/10 SHA-256 checksum).

| Hạng mục | `vamos_store_db` | `vamos_store_test_db` | Ghi chú kiểm toán |
| :--- | :---: | :---: | :--- |
| Tổng số bảng vật lý | **29** | **29** | 28 bảng nghiệp vụ + 1 bảng `schema_migrations` |
| Tổng số cột | **248** | **248** | Gồm **28** cột `IDENTITY` (`user_points_wallets` dùng `user_id` làm PK không identity), **0** cột `computed` |
| Primary Keys (`PK`) | **29** | **29** | Mỗi bảng đúng 1 khóa chính |
| Unique Constraints (`UQ`) | **20** | **20** | Ràng buộc `sys.key_constraints (type='UQ')` — tách biệt với Unique Index |
| Standalone Unique Indexes | **6** | **6** | 5 Filtered (`uq_user_default_address`, `uq_orders_payment_code`, `uq_point_tx_idempotency`, `uq_product_primary_image`, `uq_sepay_transactions_order_processed`) + 1 Unfiltered (`uq_redemptions_voucher`) |
| Non-Unique Secondary Indexes | **13** | **13** | Tổng Non-PK/UQ Indexes = **19** (`6 + 13`); tổng `sys.indexes` = **68** |
| Foreign Keys (`FK`) | **37** | **37** | Bổ sung `fk_sepay_transactions_order` (`sepay_transactions.order_id -> orders.id`) ở Migration `010` |
| CHECK Constraints | **60** | **60** | Kiểm soát enum trạng thái, `COD`/`BANK_TRANSFER`, `payment_code`, tồn kho, chu kỳ ví điểm |
| Default Constraints | **80** | **80** | Chuẩn hóa thời gian `SYSUTCDATETIME()` |
| Số Migration đã áp dụng | **10** | **10** | `001_initial_schema` → `010_add_sepay_bank_transfer` (10/10 SHA-256 khớp giữa 2 môi trường) |

## DANH MỤC 29 BẢNG THEO NHÓM NGHIỆP VỤ

| # | Tên bảng | Nhóm nghiệp vụ | Số cột | Số FK đi | Bản ghi seed trong `test_db` | Mục đích chính |
| :-: | :--- | :--- | :-: | :-: | :-: | :--- |
| 1 | [`users`](#bảng-1-users) | Tài khoản, Phân quyền & Sổ địa chỉ | 9 | 0 | 2 | Lưu trữ thông tin tài khoản khách hàng và quản trị viên (`CUSTOMER`, `ADMIN`) kèm mật khẩu băm Bcrypt. |
| 2 | [`addresses`](#bảng-2-addresses) | Tài khoản, Phân quyền & Sổ địa chỉ | 11 | 1 | 0 | Sổ địa chỉ giao hàng của từng khách hàng; có filtered unique index đảm bảo tối đa 1 địa chỉ mặc định. |
| 3 | [`password_reset_tokens`](#bảng-3-password_reset_tokens) | Tài khoản, Phân quyền & Sổ địa chỉ | 6 | 1 | 0 | Lưu token đặt lại mật khẩu dạng hash (`SHA-256`), hiện tồn tại trong schema nhưng chưa gắn mã xử lý runtime. |
| 4 | [`categories`](#bảng-4-categories) | Danh mục & Sản phẩm Giày dép | 6 | 0 | 4 | Phân loại dòng giày (Sneaker, Running, Boots, Accessories...) phục vụ điều hướng và lọc catalog. |
| 5 | [`brands`](#bảng-5-brands) | Danh mục & Sản phẩm Giày dép | 5 | 0 | 3 | Thương hiệu giày (Nike, Adidas, New Balance...) gán tùy chọn qua khóa ngoại `ON DELETE SET NULL`. |
| 6 | [`sizes`](#bảng-6-sizes) | Danh mục & Sản phẩm Giày dép | 3 | 0 | 7 | Bảng tra chuẩn kích cỡ giày (`36`–`43`...) kèm `display_order` để sắp xếp thứ tự hiển thị. |
| 7 | [`colors`](#bảng-7-colors) | Danh mục & Sản phẩm Giày dép | 3 | 0 | 5 | Bảng tra màu sắc sản phẩm kèm mã màu `hex_code` phục vụ hiển thị swatch. |
| 8 | [`products`](#bảng-8-products) | Danh mục & Sản phẩm Giày dép | 13 | 2 | 40 | Thông tin gốc sản phẩm giày (SPU), giá niêm yết, giá khuyến mãi (`sale_price < base_price`), giới tính mục tiêu. |
| 9 | [`product_images`](#bảng-9-product_images) | Danh mục & Sản phẩm Giày dép | 5 | 1 | 43 | Danh sách ảnh theo sản phẩm; filtered unique index `uq_product_primary_image` đảm bảo 1 ảnh chính (`is_primary = 1`). |
| 10 | [`product_variants`](#bảng-10-product_variants) | Danh mục & Sản phẩm Giày dép | 9 | 3 | 150 | Biến thể SKU cụ thể theo `(product_id, size_id, color_id)`, quản lý tồn kho `stock_quantity >= 0`. |
| 11 | [`inventory_transactions`](#bảng-11-inventory_transactions) | Kho hàng & Nội dung Trang chủ | 8 | 2 | 8 | Sổ nhật ký biến động tồn kho từng biến thể (`old_quantity`, `new_quantity`, `change_quantity`, `reason`) phục vụ truy vết kiểm toán. |
| 12 | [`banners`](#bảng-12-banners) | Kho hàng & Nội dung Trang chủ | 7 | 0 | 1 | Dữ liệu slide banner quảng cáo trên trang chủ, sắp xếp theo `display_order`. |
| 13 | [`carts`](#bảng-13-carts) | Giỏ hàng, Yêu thích, Khuyến mãi & Đơn hàng COD | 4 | 1 | 2 | Giỏ hàng lưu bền vững theo từng người dùng (quan hệ `1 : 0..1` với `users` qua `UNIQUE(user_id)`). |
| 14 | [`cart_items`](#bảng-14-cart_items) | Giỏ hàng, Yêu thích, Khuyến mãi & Đơn hàng COD | 6 | 2 | 0 | Chi tiết sản phẩm biến thể trong giỏ hàng; chặn trùng biến thể bằng `UQ(cart_id, variant_id)` và `quantity > 0`. |
| 15 | [`wishlist_items`](#bảng-15-wishlist_items) | Giỏ hàng, Yêu thích, Khuyến mãi & Đơn hàng COD | 4 | 2 | 0 | Danh sách sản phẩm yêu thích của khách hàng (bổ sung ở Migration `004`), chặn trùng theo `(user_id, product_id)`. |
| 16 | [`vouchers`](#bảng-16-vouchers) | Giỏ hàng, Yêu thích, Khuyến mãi & Đơn hàng COD | 13 | 0 | 3 | Mã giảm giá hỗ trợ 3 loại: `percentage`, `fixed_amount` và `free_shipping` (Migration `007`). |
| 17 | [`voucher_usages`](#bảng-17-voucher_usages) | Giỏ hàng, Yêu thích, Khuyến mãi & Đơn hàng COD | 5 | 3 | 0 | Lịch sử dùng voucher gắn chặt `(voucher_id, user_id)` bằng `UNIQUE` constraint để chống dùng lặp 1 mã (Rule Q8). |
| 18 | [`orders`](#bảng-18-orders) | Giỏ hàng, Yêu thích, Khuyến mãi & Đơn hàng | 21 | 2 | 0 | Đơn hàng hỗ trợ `COD` & `BANK_TRANSFER` (SePay), lưu snapshot thông tin đơn hàng, `shipping_discount_amount` (Mig 007) và `payment_code` (Mig 010). |
| 19 | [`order_items`](#bảng-19-order_items) | Giỏ hàng, Yêu thích, Khuyến mãi & Đơn hàng COD | 10 | 2 | 0 | Chi tiết dòng hàng tại thời điểm đặt mua, lưu snapshot tên, SKU, size, màu, đơn giá để không bị thay đổi theo biến động catalog. |
| 20 | [`order_status_histories`](#bảng-20-order_status_histories) | Giỏ hàng, Yêu thích, Khuyến mãi & Đơn hàng COD | 7 | 2 | 0 | Lịch sử chuyển trạng thái đơn hàng (`PENDING -> CONFIRMED -> PROCESSING -> SHIPPING -> COMPLETED/CANCELLED`). |
| 21 | [`reviews`](#bảng-21-reviews) | Hệ thống Khách hàng Thân thiết VAMOS CLUB & Review-to-Earn | 11 | 3 | 0 | Đánh giá sản phẩm đã mua (`COMPLETED`), gắn duy nhất theo `(order_id, product_id)` (`uq_reviews_order_product`), cộng 100–300 điểm. |
| 22 | [`review_media`](#bảng-22-review_media) | Hệ thống Khách hàng Thân thiết VAMOS CLUB & Review-to-Earn | 7 | 1 | 0 | Ảnh/Video đính kèm đánh giá để nhận thưởng điểm cao hơn (`200`–`300` điểm), kiểm soát `file_size > 0`. |
| 23 | [`user_points_wallets`](#bảng-23-user_points_wallets) | Hệ thống Khách hàng Thân thiết VAMOS CLUB & Review-to-Earn | 12 | 1 | 0 | Ví điểm 1-1 (`PK = FK = user_id`), lưu số dư khả dụng, điểm tích lũy trọn đời và chu kỳ xếp hạng 12 tháng (Migration `006`). |
| 24 | [`point_transactions`](#bảng-24-point_transactions) | Hệ thống Khách hàng Thân thiết VAMOS CLUB & Review-to-Earn | 10 | 1 | 0 | Sổ cái ghi nhận lịch sử giao dịch điểm (`balance_after >= 0`, `amount <> 0`), có `uq_point_tx_idempotency` chống cộng/trừ trùng. |
| 25 | [`loyalty_point_batches`](#bảng-25-loyalty_point_batches) | Hệ thống Khách hàng Thân thiết VAMOS CLUB & Review-to-Earn | 9 | 2 | 0 | Các lô điểm có hạn 365 ngày (Migration `006`), trừ điểm theo thứ tự hết hạn sớm nhất (FEFO). |
| 26 | [`point_reward_rules`](#bảng-26-point_reward_rules) | Hệ thống Khách hàng Thân thiết VAMOS CLUB & Review-to-Earn | 16 | 1 | 6 | Danh mục quy tắc đổi quà (`VOUCHER`, `FREE_SHIPPING`, `PHYSICAL_GIFT`) có cấu hình điểm và tồn kho ưu đãi. |
| 27 | [`voucher_redemptions`](#bảng-27-voucher_redemptions) | Hệ thống Khách hàng Thân thiết VAMOS CLUB & Review-to-Earn | 9 | 3 | 0 | Lịch sử khách hàng đổi điểm lấy mã voucher cá nhân (`AVAILABLE`, `USED`, `EXPIRED`, `REVOKED`). |
| 28 | [`schema_migrations`](#bảng-28-schema_migrations) | Quản trị Phiên bản Schema | 5 | 0 | 10 | Nhật ký thực thi migration tuần tự (`001`–`010`) kèm SHA-256 `checksum` 64 ký tự (Migration `008`) chống sai lệch schema. |
| 29 | [`sepay_transactions`](#bảng-29-sepay_transactions) | Giỏ hàng, Yêu thích, Khuyến mãi & Đơn hàng (Thanh toán SePay) | 14 | 1 | 0 | Lưu nhật ký giao dịch Webhook nhận từ SePay (Migration `010`), đảm bảo idempotency (`UNIQUE sepay_transaction_id`) và đối soát giao dịch lệch/đến muộn. |

---

## Nhóm 1 — Tài khoản, Phân quyền & Sổ địa chỉ (3 bảng)

### Bảng 1: `users`

**Mô tả nghiệp vụ:** Lưu trữ thông tin tài khoản khách hàng và quản trị viên (`CUSTOMER`, `ADMIN`) kèm mật khẩu băm Bcrypt.
- **Thống kê:** `9` cột | `2` PK/UQ constraints | `0` FK | `2` CHECK | `2` Indexes | Seed hiện có trong `vamos_store_test_db`: `2` dòng.

| # | Tên cột | Kiểu dữ liệu | Null | Ràng buộc & Khóa | Giá trị mặc định | Mô tả nghiệp vụ |
| :-: | :--- | :--- | :-: | :--- | :--- | :--- |
| 1 | `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | — | Khóa chính tự tăng định danh người dùng. |
| 2 | `full_name` | `NVARCHAR(100)` | NOT NULL | — | — | Họ và tên đầy đủ của người dùng. |
| 3 | `email` | `NVARCHAR(150)` | NOT NULL | **UQ** | — | Địa chỉ email đăng nhập duy nhất. |
| 4 | `password_hash` | `NVARCHAR(255)` | NOT NULL | — | — | Chuỗi băm mật khẩu an toàn bằng Bcrypt (`bcryptjs`). |
| 5 | `phone` | `NVARCHAR(20)` | NULL | — | — | Số điện thoại cá nhân (tùy chọn `NULL`). |
| 6 | `role` | `NVARCHAR(20)` | NOT NULL | — | `'CUSTOMER'` | Vai trò phân quyền hệ thống: `CUSTOMER` hoặc `ADMIN`. |
| 7 | `status` | `NVARCHAR(20)` | NOT NULL | — | `'active'` | Trạng thái tài khoản: `active` hoặc `locked`. |
| 8 | `created_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm đăng ký tài khoản (UTC). |
| 9 | `updated_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm cập nhật hồ sơ cuối cùng (UTC). |

**Chi tiết Ràng buộc & Chỉ mục bổ sung:**
- **CHECK Constraints (2):** `([role]='CUSTOMER' OR [role]='ADMIN')`; `([status]='locked' OR [status]='active')`
- **Index `UQ__users__AB6E616497A21377`:** `UNIQUE NONCLUSTERED` trên (`email`)

### Bảng 2: `addresses`

**Mô tả nghiệp vụ:** Sổ địa chỉ giao hàng của từng khách hàng; có filtered unique index đảm bảo tối đa 1 địa chỉ mặc định.
- **Thống kê:** `11` cột | `1` PK/UQ constraints | `1` FK | `0` CHECK | `2` Indexes | Seed hiện có trong `vamos_store_test_db`: `0` dòng.

| # | Tên cột | Kiểu dữ liệu | Null | Ràng buộc & Khóa | Giá trị mặc định | Mô tả nghiệp vụ |
| :-: | :--- | :--- | :-: | :--- | :--- | :--- |
| 1 | `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | — | Khóa chính tự tăng định danh bản ghi địa chỉ. |
| 2 | `user_id` | `INT` | NOT NULL | **FK** -> `users.id` (`ON DELETE CASCADE`) | — | Khóa ngoại tham chiếu `users.id` (chủ sở hữu địa chỉ). |
| 3 | `recipient_name` | `NVARCHAR(100)` | NOT NULL | — | — | Họ và tên người nhận hàng tại địa chỉ này. |
| 4 | `phone` | `NVARCHAR(20)` | NOT NULL | — | — | Số điện thoại liên hệ khi giao hàng. |
| 5 | `province` | `NVARCHAR(100)` | NOT NULL | — | — | Tỉnh / Thành phố. |
| 6 | `district` | `NVARCHAR(100)` | NOT NULL | — | — | Quận / Huyện. |
| 7 | `ward` | `NVARCHAR(100)` | NOT NULL | — | — | Phường / Xã. |
| 8 | `detail_address` | `NVARCHAR(255)` | NOT NULL | — | — | Số nhà, tên đường hoặc chi tiết địa chỉ cụ thể. |
| 9 | `is_default` | `BIT` | NOT NULL | — | `0` | Cờ đánh dấu địa chỉ mặc định (`1` = mặc định); tối đa 1 bản ghi/user nhờ filtered unique index. |
| 10 | `created_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm tạo bản ghi theo giờ UTC (`SYSUTCDATETIME()`). |
| 11 | `updated_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm cập nhật cuối cùng theo giờ UTC. |

**Chi tiết Ràng buộc & Chỉ mục bổ sung:**
- **Index `uq_user_default_address`:** `UNIQUE NONCLUSTERED` trên (`user_id`) WHERE `([is_default]=(1))`

### Bảng 3: `password_reset_tokens`

**Mô tả nghiệp vụ:** Lưu token đặt lại mật khẩu dạng hash (`SHA-256`), hiện tồn tại trong schema nhưng chưa gắn mã xử lý runtime.
- **Thống kê:** `6` cột | `2` PK/UQ constraints | `1` FK | `0` CHECK | `2` Indexes | Seed hiện có trong `vamos_store_test_db`: `0` dòng.

| # | Tên cột | Kiểu dữ liệu | Null | Ràng buộc & Khóa | Giá trị mặc định | Mô tả nghiệp vụ |
| :-: | :--- | :--- | :-: | :--- | :--- | :--- |
| 1 | `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | — | Khóa chính tự tăng của yêu cầu đặt lại mật khẩu. |
| 2 | `user_id` | `INT` | NOT NULL | **FK** -> `users.id` (`ON DELETE CASCADE`) | — | Khóa ngoại tham chiếu `users.id` (`ON DELETE CASCADE`). |
| 3 | `token_hash` | `NVARCHAR(255)` | NOT NULL | **UQ** | — | Mã token khôi phục đã băm (chỉ lưu hash, không lưu plaintext). |
| 4 | `expires_at` | `DATETIME2` | NOT NULL | — | — | Thời điểm hết hạn token (UTC). |
| 5 | `used_at` | `DATETIME2` | NULL | — | — | Thời điểm token đã được sử dụng (`NULL` nếu chưa dùng). |
| 6 | `created_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm sinh token (UTC). |

**Chi tiết Ràng buộc & Chỉ mục bổ sung:**
- **Index `UQ__password__9F6BDB132C241427`:** `UNIQUE NONCLUSTERED` trên (`token_hash`)

## Nhóm 2 — Danh mục & Sản phẩm Giày dép (7 bảng)

### Bảng 4: `categories`

**Mô tả nghiệp vụ:** Phân loại dòng giày (Sneaker, Running, Boots, Accessories...) phục vụ điều hướng và lọc catalog.
- **Thống kê:** `6` cột | `2` PK/UQ constraints | `0` FK | `0` CHECK | `2` Indexes | Seed hiện có trong `vamos_store_test_db`: `4` dòng.

| # | Tên cột | Kiểu dữ liệu | Null | Ràng buộc & Khóa | Giá trị mặc định | Mô tả nghiệp vụ |
| :-: | :--- | :--- | :-: | :--- | :--- | :--- |
| 1 | `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | — | Khóa chính tự tăng định danh danh mục. |
| 2 | `name` | `NVARCHAR(100)` | NOT NULL | — | — | Tên danh mục giày dép (duy nhất). |
| 3 | `slug` | `NVARCHAR(120)` | NOT NULL | **UQ** | — | Định danh URL duy nhất của danh mục. |
| 4 | `description` | `NVARCHAR(MAX)` | NULL | — | — | Mô tả danh mục sản phẩm. |
| 5 | `is_active` | `BIT` | NOT NULL | — | `1` | Cờ kích hoạt hiển thị danh mục (`1` = hoạt động). |
| 6 | `created_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm tạo danh mục (UTC). |

**Chi tiết Ràng buộc & Chỉ mục bổ sung:**
- **Index `UQ__categori__32DD1E4C2C148FDD`:** `UNIQUE NONCLUSTERED` trên (`slug`)

### Bảng 5: `brands`

**Mô tả nghiệp vụ:** Thương hiệu giày (Nike, Adidas, New Balance...) gán tùy chọn qua khóa ngoại `ON DELETE SET NULL`.
- **Thống kê:** `5` cột | `2` PK/UQ constraints | `0` FK | `0` CHECK | `2` Indexes | Seed hiện có trong `vamos_store_test_db`: `3` dòng.

| # | Tên cột | Kiểu dữ liệu | Null | Ràng buộc & Khóa | Giá trị mặc định | Mô tả nghiệp vụ |
| :-: | :--- | :--- | :-: | :--- | :--- | :--- |
| 1 | `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | — | Khóa chính tự tăng định danh thương hiệu. |
| 2 | `name` | `NVARCHAR(100)` | NOT NULL | — | — | Tên thương hiệu giày (duy nhất). |
| 3 | `slug` | `NVARCHAR(120)` | NOT NULL | **UQ** | — | Chuỗi định danh thân thiện URL của thương hiệu (duy nhất). |
| 4 | `description` | `NVARCHAR(MAX)` | NULL | — | — | Mô tả chi tiết về thương hiệu. |
| 5 | `created_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm tạo bản ghi thương hiệu (UTC). |

**Chi tiết Ràng buộc & Chỉ mục bổ sung:**
- **Index `UQ__brands__32DD1E4CFDE1B05D`:** `UNIQUE NONCLUSTERED` trên (`slug`)

### Bảng 6: `sizes`

**Mô tả nghiệp vụ:** Bảng tra chuẩn kích cỡ giày (`36`–`43`...) kèm `display_order` để sắp xếp thứ tự hiển thị.
- **Thống kê:** `3` cột | `2` PK/UQ constraints | `0` FK | `0` CHECK | `2` Indexes | Seed hiện có trong `vamos_store_test_db`: `7` dòng.

| # | Tên cột | Kiểu dữ liệu | Null | Ràng buộc & Khóa | Giá trị mặc định | Mô tả nghiệp vụ |
| :-: | :--- | :--- | :-: | :--- | :--- | :--- |
| 1 | `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | — | Khóa chính tự tăng định danh kích cỡ giày. |
| 2 | `size_name` | `NVARCHAR(20)` | NOT NULL | **UQ** | — | Tên kích cỡ duy nhất (VD: `38`, `39`, `40`, `41`). |
| 3 | `display_order` | `INT` | NOT NULL | — | `0` | Số thứ tự dùng để sắp xếp kích cỡ tăng dần trên giao diện. |

**Chi tiết Ràng buộc & Chỉ mục bổ sung:**
- **Index `UQ__sizes__75FCE55615E4C572`:** `UNIQUE NONCLUSTERED` trên (`size_name`)

### Bảng 7: `colors`

**Mô tả nghiệp vụ:** Bảng tra màu sắc sản phẩm kèm mã màu `hex_code` phục vụ hiển thị swatch.
- **Thống kê:** `3` cột | `2` PK/UQ constraints | `0` FK | `0` CHECK | `2` Indexes | Seed hiện có trong `vamos_store_test_db`: `5` dòng.

| # | Tên cột | Kiểu dữ liệu | Null | Ràng buộc & Khóa | Giá trị mặc định | Mô tả nghiệp vụ |
| :-: | :--- | :--- | :-: | :--- | :--- | :--- |
| 1 | `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | — | Khóa chính tự tăng định danh màu sắc. |
| 2 | `color_name` | `NVARCHAR(50)` | NOT NULL | **UQ** | — | Tên màu sắc (duy nhất, ví dụ: Trắng, Đen). |
| 3 | `hex_code` | `NVARCHAR(10)` | NULL | — | — | Mã màu HEX phục vụ hiển thị nút chọn màu trên UI. |

**Chi tiết Ràng buộc & Chỉ mục bổ sung:**
- **Index `UQ__colors__2F423AB8871FD8F3`:** `UNIQUE NONCLUSTERED` trên (`color_name`)

### Bảng 8: `products`

**Mô tả nghiệp vụ:** Thông tin gốc sản phẩm giày (SPU), giá niêm yết, giá khuyến mãi (`sale_price < base_price`), giới tính mục tiêu.
- **Thống kê:** `13` cột | `3` PK/UQ constraints | `2` FK | `4` CHECK | `3` Indexes | Seed hiện có trong `vamos_store_test_db`: `40` dòng.

| # | Tên cột | Kiểu dữ liệu | Null | Ràng buộc & Khóa | Giá trị mặc định | Mô tả nghiệp vụ |
| :-: | :--- | :--- | :-: | :--- | :--- | :--- |
| 1 | `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | — | Khóa chính tự tăng của sản phẩm giày. |
| 2 | `category_id` | `INT` | NOT NULL | **FK** -> `categories.id` (`ON DELETE NO_ACTION`) | — | Khóa ngoại bắt buộc trỏ tới `categories.id`. |
| 3 | `brand_id` | `INT` | NULL | **FK** -> `brands.id` (`ON DELETE SET_NULL`) | — | Khóa ngoại tùy chọn trỏ tới `brands.id` (`ON DELETE SET NULL`). |
| 4 | `product_code` | `NVARCHAR(50)` | NOT NULL | **UQ** | — | Mã sản phẩm nội bộ duy nhất (SPU Code). |
| 5 | `name` | `NVARCHAR(200)` | NOT NULL | — | — | Tên sản phẩm hiển thị trên cửa hàng. |
| 6 | `slug` | `NVARCHAR(255)` | NOT NULL | **UQ** | — | Định danh URL SEO duy nhất của sản phẩm. |
| 7 | `description` | `NVARCHAR(MAX)` | NULL | — | — | Nội dung mô tả chi tiết sản phẩm (`NVARCHAR(MAX)`). |
| 8 | `gender_target` | `NVARCHAR(20)` | NOT NULL | — | `'UNISEX'` | Nhóm giới tính mục tiêu (`MEN`, `WOMEN`, `UNISEX`, `KIDS`). |
| 9 | `base_price` | `DECIMAL(12,0)` | NOT NULL | — | — | Giá niêm yết gốc (`DECIMAL(12,0) >= 0`). |
| 10 | `sale_price` | `DECIMAL(12,0)` | NULL | — | — | Giá giảm khuyến mãi (nếu có phải `< base_price` và `>= 0`). |
| 11 | `status` | `NVARCHAR(20)` | NOT NULL | — | `'active'` | Trạng thái xuất bản sản phẩm (`active`, `inactive`, `draft`). |
| 12 | `created_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm tạo sản phẩm (UTC). |
| 13 | `updated_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm cập nhật thông tin sản phẩm gần nhất (UTC). |

**Chi tiết Ràng buộc & Chỉ mục bổ sung:**
- **CHECK Constraints (4):** `([sale_price] IS NULL OR [sale_price]>=(0) AND [sale_price]<[base_price])`; `([base_price]>=(0))`; `([gender_target]='UNISEX' OR [gender_target]='KIDS' OR [gender_target]='WOMEN' OR [gender_target]='MEN')`; `([status]='draft' OR [status]='inactive' OR [status]='active')`
- **Index `UQ__products__32DD1E4C8244190D`:** `UNIQUE NONCLUSTERED` trên (`slug`)
- **Index `UQ__products__AE1A8CC43BCD6409`:** `UNIQUE NONCLUSTERED` trên (`product_code`)

### Bảng 9: `product_images`

**Mô tả nghiệp vụ:** Danh sách ảnh theo sản phẩm; filtered unique index `uq_product_primary_image` đảm bảo 1 ảnh chính (`is_primary = 1`).
- **Thống kê:** `5` cột | `1` PK/UQ constraints | `1` FK | `0` CHECK | `2` Indexes | Seed hiện có trong `vamos_store_test_db`: `43` dòng.

| # | Tên cột | Kiểu dữ liệu | Null | Ràng buộc & Khóa | Giá trị mặc định | Mô tả nghiệp vụ |
| :-: | :--- | :--- | :-: | :--- | :--- | :--- |
| 1 | `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | — | Khóa chính tự tăng của ảnh sản phẩm. |
| 2 | `product_id` | `INT` | NOT NULL | **FK** -> `products.id` (`ON DELETE CASCADE`) | — | Khóa ngoại tham chiếu `products.id` (`ON DELETE CASCADE`). |
| 3 | `image_url` | `NVARCHAR(1000)` | NOT NULL | — | — | Đường dẫn tới tệp ảnh sản phẩm. |
| 4 | `is_primary` | `BIT` | NOT NULL | — | `0` | Đánh dấu ảnh đại diện chính; filtered unique index cho phép tối đa 1 ảnh chính mỗi sản phẩm. |
| 5 | `display_order` | `INT` | NOT NULL | — | `0` | Thứ tự sắp xếp trong thư viện ảnh sản phẩm. |

**Chi tiết Ràng buộc & Chỉ mục bổ sung:**
- **Index `uq_product_primary_image`:** `UNIQUE NONCLUSTERED` trên (`product_id`) WHERE `([is_primary]=(1))`

### Bảng 10: `product_variants`

**Mô tả nghiệp vụ:** Biến thể SKU cụ thể theo `(product_id, size_id, color_id)`, quản lý tồn kho `stock_quantity >= 0`.
- **Thống kê:** `9` cột | `3` PK/UQ constraints | `3` FK | `2` CHECK | `3` Indexes | Seed hiện có trong `vamos_store_test_db`: `150` dòng.

| # | Tên cột | Kiểu dữ liệu | Null | Ràng buộc & Khóa | Giá trị mặc định | Mô tả nghiệp vụ |
| :-: | :--- | :--- | :-: | :--- | :--- | :--- |
| 1 | `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | — | Khóa chính tự tăng của biến thể SKU. |
| 2 | `product_id` | `INT` | NOT NULL | **FK** -> `products.id` (`ON DELETE CASCADE`) | — | Khóa ngoại tham chiếu sản phẩm cha `products.id` (`ON DELETE CASCADE`). |
| 3 | `size_id` | `INT` | NOT NULL | **FK** -> `sizes.id` (`ON DELETE NO_ACTION`) | — | Khóa ngoại tham chiếu kích cỡ `sizes.id`. |
| 4 | `color_id` | `INT` | NOT NULL | **FK** -> `colors.id` (`ON DELETE NO_ACTION`) | — | Khóa ngoại tham chiếu màu sắc `colors.id`. |
| 5 | `sku` | `NVARCHAR(100)` | NOT NULL | **UQ** | — | Mã lưu kho duy nhất toàn hệ thống cho từng tổ hợp sản phẩm-size-màu. |
| 6 | `stock_quantity` | `INT` | NOT NULL | — | `0` | Số lượng tồn kho hiện tại (`CHECK stock_quantity >= 0`). |
| 7 | `status` | `NVARCHAR(20)` | NOT NULL | — | `'active'` | Trạng thái kinh doanh của biến thể (`active` hoặc `inactive`). |
| 8 | `created_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm tạo biến thể (UTC). |
| 9 | `updated_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm cập nhật biến thể gần nhất (UTC). |

**Chi tiết Ràng buộc & Chỉ mục bổ sung:**
- **Unique Constraints tổ hợp:** `uq_variants_combination` (`product_id,size_id,color_id`)
- **CHECK Constraints (2):** `([status]='inactive' OR [status]='active')`; `([stock_quantity]>=(0))`
- **Index `UQ__product___DDDF4BE75ADCEAA9`:** `UNIQUE NONCLUSTERED` trên (`sku`)
- **Index `uq_variants_combination`:** `UNIQUE NONCLUSTERED` trên (`product_id,size_id,color_id`)

## Nhóm 3 — Kho hàng & Nội dung Trang chủ (2 bảng)

### Bảng 11: `inventory_transactions`

**Mô tả nghiệp vụ:** Sổ nhật ký biến động tồn kho từng biến thể (`old_quantity`, `new_quantity`, `change_quantity`, `reason`) phục vụ truy vết kiểm toán.
- **Thống kê:** `8` cột | `1` PK/UQ constraints | `2` FK | `2` CHECK | `1` Indexes | Seed hiện có trong `vamos_store_test_db`: `8` dòng.

| # | Tên cột | Kiểu dữ liệu | Null | Ràng buộc & Khóa | Giá trị mặc định | Mô tả nghiệp vụ |
| :-: | :--- | :--- | :-: | :--- | :--- | :--- |
| 1 | `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | — | Khóa chính tự tăng của bản ghi lịch sử kho. |
| 2 | `variant_id` | `INT` | NOT NULL | **FK** -> `product_variants.id` (`ON DELETE NO_ACTION`) | — | Khóa ngoại trỏ tới biến thể `product_variants.id`. |
| 3 | `user_id` | `INT` | NOT NULL | **FK** -> `users.id` (`ON DELETE NO_ACTION`) | — | Khóa ngoại trỏ tới `users.id` (người mua gây trừ kho hoặc admin nhập/điều chỉnh). |
| 4 | `old_quantity` | `INT` | NOT NULL | — | — | Số lượng tồn kho trước khi giao dịch (`>= 0`). |
| 5 | `new_quantity` | `INT` | NOT NULL | — | — | Số lượng tồn kho sau khi giao dịch (`>= 0`). |
| 6 | `change_quantity` | `INT` | NOT NULL | — | — | Độ biến động tồn kho (âm khi xuất bán, dương khi hoàn kho/nhập kho). |
| 7 | `reason` | `NVARCHAR(255)` | NOT NULL | — | — | Lý do thay đổi tồn kho (mã đơn hàng, hủy đơn, điều chỉnh thủ công). |
| 8 | `created_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm ghi nhận biến động kho (UTC). |

**Chi tiết Ràng buộc & Chỉ mục bổ sung:**
- **CHECK Constraints (2):** `([new_quantity]>=(0))`; `([old_quantity]>=(0))`

### Bảng 12: `banners`

**Mô tả nghiệp vụ:** Dữ liệu slide banner quảng cáo trên trang chủ, sắp xếp theo `display_order`.
- **Thống kê:** `7` cột | `1` PK/UQ constraints | `0` FK | `0` CHECK | `1` Indexes | Seed hiện có trong `vamos_store_test_db`: `1` dòng.

| # | Tên cột | Kiểu dữ liệu | Null | Ràng buộc & Khóa | Giá trị mặc định | Mô tả nghiệp vụ |
| :-: | :--- | :--- | :-: | :--- | :--- | :--- |
| 1 | `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | — | Khóa chính tự tăng của banner trang chủ. |
| 2 | `title` | `NVARCHAR(150)` | NOT NULL | — | — | Tiêu đề hiển thị hoặc mô tả ngắn của banner. |
| 3 | `image_url` | `NVARCHAR(1000)` | NOT NULL | — | — | Đường dẫn ảnh banner (local `/images/...` hoặc URL hợp lệ). |
| 4 | `link_url` | `NVARCHAR(255)` | NULL | — | — | Đường dẫn đích khi người dùng nhấp vào banner (có thể NULL). |
| 5 | `display_order` | `INT` | NOT NULL | — | `0` | Thứ tự sắp xếp hiển thị trên slider trang chủ. |
| 6 | `is_active` | `BIT` | NOT NULL | — | `1` | Trạng thái bật/tắt hiển thị banner (`1` = hiển thị). |
| 7 | `created_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm tạo banner (UTC). |

## Nhóm 4 — Giỏ hàng, Yêu thích, Khuyến mãi, Đơn hàng & SePay (`9` bảng gồm Bảng `13–20` và Bảng `29`)

### Bảng 13: `carts`

**Mô tả nghiệp vụ:** Giỏ hàng lưu bền vững theo từng người dùng (quan hệ `1 : 0..1` với `users` qua `UNIQUE(user_id)`).
- **Thống kê:** `4` cột | `2` PK/UQ constraints | `1` FK | `0` CHECK | `2` Indexes | Seed hiện có trong `vamos_store_test_db`: `2` dòng.

| # | Tên cột | Kiểu dữ liệu | Null | Ràng buộc & Khóa | Giá trị mặc định | Mô tả nghiệp vụ |
| :-: | :--- | :--- | :-: | :--- | :--- | :--- |
| 1 | `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | — | Khóa chính tự tăng của giỏ hàng. |
| 2 | `user_id` | `INT` | NOT NULL | **FK** -> `users.id` (`ON DELETE CASCADE`)<br>**UQ** | — | Khóa ngoại tham chiếu duy nhất tới `users.id` (mỗi user tối đa 1 giỏ). |
| 3 | `created_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm khởi tạo giỏ hàng (UTC). |
| 4 | `updated_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm giỏ hàng có thay đổi gần nhất (UTC). |

**Chi tiết Ràng buộc & Chỉ mục bổ sung:**
- **Index `UQ__carts__B9BE370E1360C6E3`:** `UNIQUE NONCLUSTERED` trên (`user_id`)

### Bảng 14: `cart_items`

**Mô tả nghiệp vụ:** Chi tiết sản phẩm biến thể trong giỏ hàng; chặn trùng biến thể bằng `UQ(cart_id, variant_id)` và `quantity > 0`.
- **Thống kê:** `6` cột | `2` PK/UQ constraints | `2` FK | `1` CHECK | `2` Indexes | Seed hiện có trong `vamos_store_test_db`: `0` dòng.

| # | Tên cột | Kiểu dữ liệu | Null | Ràng buộc & Khóa | Giá trị mặc định | Mô tả nghiệp vụ |
| :-: | :--- | :--- | :-: | :--- | :--- | :--- |
| 1 | `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | — | Khóa chính tự tăng của dòng sản phẩm trong giỏ. |
| 2 | `cart_id` | `INT` | NOT NULL | **FK** -> `carts.id` (`ON DELETE CASCADE`) | — | Khóa ngoại tham chiếu `carts.id` (`ON DELETE CASCADE`). |
| 3 | `variant_id` | `INT` | NOT NULL | **FK** -> `product_variants.id` (`ON DELETE NO_ACTION`) | — | Khóa ngoại tham chiếu `product_variants.id` (`ON DELETE NO ACTION`). |
| 4 | `quantity` | `INT` | NOT NULL | — | `1` | Số lượng sản phẩm chọn mua (`CHECK quantity > 0`). |
| 5 | `created_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm thêm sản phẩm vào giỏ (UTC). |
| 6 | `updated_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm cập nhật số lượng gần nhất (UTC). |

**Chi tiết Ràng buộc & Chỉ mục bổ sung:**
- **Unique Constraints tổ hợp:** `uq_cart_variant` (`cart_id,variant_id`)
- **CHECK Constraints (1):** `([quantity]>(0))`
- **Index `uq_cart_variant`:** `UNIQUE NONCLUSTERED` trên (`cart_id,variant_id`)

### Bảng 15: `wishlist_items`

**Mô tả nghiệp vụ:** Danh sách sản phẩm yêu thích của khách hàng (bổ sung ở Migration `004`), chặn trùng theo `(user_id, product_id)`.
- **Thống kê:** `4` cột | `2` PK/UQ constraints | `2` FK | `0` CHECK | `4` Indexes | Seed hiện có trong `vamos_store_test_db`: `0` dòng.

| # | Tên cột | Kiểu dữ liệu | Null | Ràng buộc & Khóa | Giá trị mặc định | Mô tả nghiệp vụ |
| :-: | :--- | :--- | :-: | :--- | :--- | :--- |
| 1 | `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | — | Khóa chính tự tăng của mục yêu thích. |
| 2 | `user_id` | `INT` | NOT NULL | **FK** -> `users.id` (`ON DELETE CASCADE`) | — | Khóa ngoại tham chiếu `users.id` (`ON DELETE CASCADE`). |
| 3 | `product_id` | `INT` | NOT NULL | **FK** -> `products.id` (`ON DELETE CASCADE`) | — | Khóa ngoại tham chiếu `products.id` (`ON DELETE CASCADE`). |
| 4 | `created_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm nhấn yêu thích sản phẩm (UTC). |

**Chi tiết Ràng buộc & Chỉ mục bổ sung:**
- **Unique Constraints tổ hợp:** `uq_wishlist_user_product` (`user_id,product_id`)
- **Index `ix_wishlist_items_product_id`:** `NONCLUSTERED` trên (`product_id`)
- **Index `ix_wishlist_items_user_id`:** `NONCLUSTERED` trên (`user_id`)
- **Index `uq_wishlist_user_product`:** `UNIQUE NONCLUSTERED` trên (`user_id,product_id`)

### Bảng 16: `vouchers`

**Mô tả nghiệp vụ:** Mã giảm giá hỗ trợ 3 loại: `percentage`, `fixed_amount` và `free_shipping` (Migration `007`).
- **Thống kê:** `13` cột | `2` PK/UQ constraints | `0` FK | `6` CHECK | `2` Indexes | Seed hiện có trong `vamos_store_test_db`: `3` dòng.

| # | Tên cột | Kiểu dữ liệu | Null | Ràng buộc & Khóa | Giá trị mặc định | Mô tả nghiệp vụ |
| :-: | :--- | :--- | :-: | :--- | :--- | :--- |
| 1 | `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | — | Khóa chính tự tăng của mã khuyến mãi. |
| 2 | `code` | `NVARCHAR(50)` | NOT NULL | **UQ** | — | Mã nhập giảm giá duy nhất (VD: `WELCOME10`). |
| 3 | `name` | `NVARCHAR(100)` | NOT NULL | — | — | Tên chương trình khuyến mãi mô tả cho voucher. |
| 4 | `discount_type` | `NVARCHAR(20)` | NOT NULL | — | — | Kiểu giảm: `percentage`, `fixed_amount`, hoặc `free_shipping` (Migration `007`). |
| 5 | `discount_value` | `DECIMAL(12,0)` | NOT NULL | — | — | Giá trị giảm (% hoặc số tiền VNĐ, `> 0`). |
| 6 | `min_order_value` | `DECIMAL(12,0)` | NOT NULL | — | `0` | Giá trị đơn tối thiểu để đủ điều kiện áp dụng (`>= 0`). |
| 7 | `max_discount_amount` | `DECIMAL(12,0)` | NULL | — | — | Số tiền giảm tối đa (dùng cho voucher phần trăm hoặc freeship). |
| 8 | `start_date` | `DATETIME2` | NOT NULL | — | — | Thời điểm bắt đầu hiệu lực mã (UTC). |
| 9 | `end_date` | `DATETIME2` | NOT NULL | — | — | Thời điểm kết thúc hiệu lực mã (`>= start_date`). |
| 10 | `usage_limit` | `INT` | NOT NULL | — | `0` | Tổng lượt sử dụng tối đa cho phép (`>= 0`). |
| 11 | `used_count` | `INT` | NOT NULL | — | `0` | Số lượt đã sử dụng thực tế (`>= 0`). |
| 12 | `is_active` | `BIT` | NOT NULL | — | `1` | Trạng thái bật/tắt hiệu lực mã (`1` = đang kích hoạt). |
| 13 | `created_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm tạo mã khuyến mãi (UTC). |

**Chi tiết Ràng buộc & Chỉ mục bổ sung:**
- **CHECK Constraints (6):** `([end_date]>=[start_date])`; `([discount_type]='free_shipping' OR [discount_type]='fixed_amount' OR [discount_type]='percentage')`; `([discount_value]>(0))`; `([min_order_value]>=(0))`; `([usage_limit]>=(0))`; `([used_count]>=(0))`
- **Index `UQ__vouchers__357D4CF9836A7113`:** `UNIQUE NONCLUSTERED` trên (`code`)

### Bảng 17: `voucher_usages`

**Mô tả nghiệp vụ:** Lịch sử dùng voucher gắn chặt `(voucher_id, user_id)` bằng `UNIQUE` constraint để chống dùng lặp 1 mã (Rule Q8).
- **Thống kê:** `5` cột | `2` PK/UQ constraints | `3` FK | `0` CHECK | `3` Indexes | Seed hiện có trong `vamos_store_test_db`: `0` dòng.

| # | Tên cột | Kiểu dữ liệu | Null | Ràng buộc & Khóa | Giá trị mặc định | Mô tả nghiệp vụ |
| :-: | :--- | :--- | :-: | :--- | :--- | :--- |
| 1 | `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | — | Khóa chính tự tăng của lượt sử dụng voucher. |
| 2 | `voucher_id` | `INT` | NOT NULL | **FK** -> `vouchers.id` (`ON DELETE NO_ACTION`) | — | Khóa ngoại trỏ tới `vouchers.id` (`ON DELETE NO ACTION`). |
| 3 | `user_id` | `INT` | NOT NULL | **FK** -> `users.id` (`ON DELETE NO_ACTION`) | — | Khóa ngoại trỏ tới `users.id` (`ON DELETE NO ACTION`). |
| 4 | `order_id` | `INT` | NOT NULL | **FK** -> `orders.id` (`ON DELETE CASCADE`) | — | Khóa ngoại trỏ tới `orders.id` (`ON DELETE CASCADE`). |
| 5 | `used_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm áp dụng voucher vào đơn hàng (UTC). |

**Chi tiết Ràng buộc & Chỉ mục bổ sung:**
- **Unique Constraints tổ hợp:** `UQ_voucher_user_usage` (`voucher_id,user_id`)
- **Index `IX_voucher_usages_user_id`:** `NONCLUSTERED` trên (`user_id`)
- **Index `UQ_voucher_user_usage`:** `UNIQUE NONCLUSTERED` trên (`voucher_id,user_id`)

### Bảng 18: `orders`

**Mô tả nghiệp vụ:** Đơn hàng hỗ trợ `COD` và `BANK_TRANSFER` (SePay), lưu snapshot thông tin đơn hàng tại thời điểm đặt hàng (người nhận, địa chỉ, voucher, `shipping_discount_amount` Migration `007`, `payment_code` Migration `010`).
- **Thống kê:** `21` cột | `2` PK/UQ constraints | `2` FK | `10` CHECK | `3` Indexes (gồm filtered unique index `uq_orders_payment_code`).

| # | Tên cột | Kiểu dữ liệu | Null | Ràng buộc & Khóa | Giá trị mặc định | Mô tả nghiệp vụ |
| :-: | :--- | :--- | :-: | :--- | :--- | :--- |
| 1 | `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | — | Khóa chính tự tăng của đơn hàng. |
| 2 | `order_code` | `NVARCHAR(50)` | NOT NULL | **UQ** | — | Mã đơn hàng hiển thị duy nhất (VD: `VM2026...`). |
| 3 | `user_id` | `INT` | NOT NULL | **FK** -> `users.id` (`ON DELETE NO_ACTION`) | — | Khóa ngoại trỏ tới khách hàng đặt mua `users.id` (`ON DELETE NO ACTION`). |
| 4 | `recipient_name_snapshot` | `NVARCHAR(100)` | NOT NULL | — | — | Tên người nhận hàng lưu snapshot tại thời điểm đặt. |
| 5 | `recipient_phone_snapshot` | `NVARCHAR(20)` | NOT NULL | — | — | Số điện thoại nhận hàng lưu snapshot. |
| 6 | `delivery_address_snapshot` | `NVARCHAR(255)` | NOT NULL | — | — | Địa chỉ giao hàng đầy đủ lưu snapshot. |
| 7 | `subtotal` | `DECIMAL(12,0)` | NOT NULL | — | — | Tổng tiền hàng trước giảm giá và phí vận chuyển (`>= 0`). |
| 8 | `discount_amount` | `DECIMAL(12,0)` | NOT NULL | — | `0` | Số tiền giảm giá trên giá trị hàng hóa từ voucher (`>= 0`). |
| 9 | `shipping_fee` | `DECIMAL(12,0)` | NOT NULL | — | `0` | Phí vận chuyển gốc trước ưu đãi miễn phí ship (`>= 0`). |
| 10 | `total_amount` | `DECIMAL(12,0)` | NOT NULL | — | — | Tổng thanh toán cuối cùng khách phải trả (`>= 0`). |
| 11 | `voucher_id` | `INT` | NULL | **FK** -> `vouchers.id` (`ON DELETE SET_NULL`) | — | Khóa ngoại tùy chọn trỏ tới `vouchers.id` (`ON DELETE SET NULL`). |
| 12 | `voucher_code_snapshot` | `NVARCHAR(50)` | NULL | — | — | Mã voucher lưu vết ngay cả khi voucher bị xóa hoặc đổi tên về sau. |
| 13 | `payment_method` | `NVARCHAR(20)` | NOT NULL | — | `'COD'` | Phương thức thanh toán: `COD` hoặc `BANK_TRANSFER` (Migration `010`). |
| 14 | `payment_status` | `NVARCHAR(20)` | NOT NULL | — | `'UNPAID'` | Trạng thái thu tiền (`UNPAID`, `PAID`). |
| 15 | `order_status` | `NVARCHAR(20)` | NOT NULL | — | `'PENDING'` | Trạng thái xử lý đơn (`PENDING`, `CONFIRMED`, `PROCESSING`, `SHIPPING`, `COMPLETED`, `CANCELLED`). |
| 16 | `customer_note` | `NVARCHAR(500)` | NULL | — | — | Ghi chú của khách hàng khi đặt hàng. |
| 17 | `admin_note` | `NVARCHAR(500)` | NULL | — | — | Ghi chú nội bộ của quản trị viên. |
| 18 | `created_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm tạo đơn hàng (UTC). |
| 19 | `updated_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm cập nhật đơn hàng cuối cùng (UTC). |
| 20 | `shipping_discount_amount` | `DECIMAL(12,0)` | NOT NULL | — | `0` | Số tiền hỗ trợ phí vận chuyển thực tế (Migration `007`, ràng buộc `<= shipping_fee`). |
| 21 | `payment_code` | `NVARCHAR(32)` | NULL | **Filtered UQ** (`uq_orders_payment_code`) | — | Mã đối soát chuyển khoản SePay duy nhất dạng `VS` + 10 chữ số (bắt buộc `NOT NULL` khi `payment_method = 'BANK_TRANSFER'`, `NULL` với `COD`, Migration `010`). |

**Chi tiết Ràng buộc & Chỉ mục bổ sung:**
- **CHECK Constraints (10):** `([shipping_discount_amount]<=[shipping_fee])`; `([shipping_discount_amount]>=(0))`; `([discount_amount]>=(0))`; `([order_status] IN ('PENDING','CONFIRMED','PROCESSING','SHIPPING','COMPLETED','CANCELLED'))`; `chk_orders_payment_method`: `([payment_method]='BANK_TRANSFER' OR [payment_method]='COD')`; `chk_orders_payment_code_required`: `([payment_method]<>'BANK_TRANSFER' OR [payment_code] IS NOT NULL)`; `([payment_status]='PAID' OR [payment_status]='UNPAID')`; `([shipping_fee]>=(0))`; `([subtotal]>=(0))`; `([total_amount]>=(0))`
- **Index `UQ__orders__order_code`:** `UNIQUE NONCLUSTERED` trên (`order_code`)
- **Index `uq_orders_payment_code`:** `UNIQUE NONCLUSTERED` trên (`payment_code`) `WHERE ([payment_code] IS NOT NULL)`

### Bảng 19: `order_items`

**Mô tả nghiệp vụ:** Chi tiết dòng hàng tại thời điểm đặt mua, lưu snapshot tên, SKU, size, màu, đơn giá để không bị thay đổi theo biến động catalog.
- **Thống kê:** `10` cột | `1` PK/UQ constraints | `2` FK | `3` CHECK | `1` Indexes | Seed hiện có trong `vamos_store_test_db`: `0` dòng.

| # | Tên cột | Kiểu dữ liệu | Null | Ràng buộc & Khóa | Giá trị mặc định | Mô tả nghiệp vụ |
| :-: | :--- | :--- | :-: | :--- | :--- | :--- |
| 1 | `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | — | Khóa chính tự tăng của dòng chi tiết đơn hàng. |
| 2 | `order_id` | `INT` | NOT NULL | **FK** -> `orders.id` (`ON DELETE CASCADE`) | — | Khóa ngoại tham chiếu `orders.id` (`ON DELETE CASCADE`). |
| 3 | `product_variant_id` | `INT` | NOT NULL | **FK** -> `product_variants.id` (`ON DELETE NO_ACTION`) | — | Khóa ngoại tham chiếu `product_variants.id` (`ON DELETE NO ACTION`). |
| 4 | `product_name_snapshot` | `NVARCHAR(200)` | NOT NULL | — | — | Tên sản phẩm được đóng băng tại thời điểm đặt hàng. |
| 5 | `sku_snapshot` | `NVARCHAR(100)` | NOT NULL | — | — | Mã SKU biến thể tại thời điểm đặt hàng. |
| 6 | `size_snapshot` | `NVARCHAR(20)` | NOT NULL | — | — | Tên kích cỡ giày tại thời điểm đặt hàng. |
| 7 | `color_snapshot` | `NVARCHAR(50)` | NOT NULL | — | — | Tên màu sắc tại thời điểm đặt hàng. |
| 8 | `unit_price` | `DECIMAL(12,0)` | NOT NULL | — | — | Đơn giá áp dụng tại thời điểm đặt (`sale_price` nếu có, ngược lại `base_price`). |
| 9 | `quantity` | `INT` | NOT NULL | — | — | Số lượng mua (`CHECK quantity > 0`). |
| 10 | `line_total` | `DECIMAL(12,0)` | NOT NULL | — | — | Thành tiền dòng hàng (`unit_price * quantity >= 0`). |

**Chi tiết Ràng buộc & Chỉ mục bổ sung:**
- **CHECK Constraints (3):** `([line_total]>=(0))`; `([quantity]>(0))`; `([unit_price]>=(0))`

### Bảng 20: `order_status_histories`

**Mô tả nghiệp vụ:** Lịch sử chuyển trạng thái đơn hàng (`PENDING -> CONFIRMED -> PROCESSING -> SHIPPING -> COMPLETED/CANCELLED`).
- **Thống kê:** `7` cột | `1` PK/UQ constraints | `2` FK | `0` CHECK | `1` Indexes | Seed hiện có trong `vamos_store_test_db`: `0` dòng.

| # | Tên cột | Kiểu dữ liệu | Null | Ràng buộc & Khóa | Giá trị mặc định | Mô tả nghiệp vụ |
| :-: | :--- | :--- | :-: | :--- | :--- | :--- |
| 1 | `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | — | Khóa chính tự tăng của nhật ký trạng thái đơn. |
| 2 | `order_id` | `INT` | NOT NULL | **FK** -> `orders.id` (`ON DELETE CASCADE`) | — | Khóa ngoại tham chiếu `orders.id` (`ON DELETE CASCADE`). |
| 3 | `changed_by` | `INT` | NOT NULL | **FK** -> `users.id` (`ON DELETE NO_ACTION`) | — | Khóa ngoại trỏ tới `users.id` người thực hiện chuyển trạng thái. |
| 4 | `previous_status` | `NVARCHAR(50)` | NULL | — | — | Trạng thái trước khi chuyển (`NULL` khi mới tạo đơn). |
| 5 | `new_status` | `NVARCHAR(50)` | NOT NULL | — | — | Trạng thái mới được áp dụng. |
| 6 | `note` | `NVARCHAR(255)` | NULL | — | — | Ghi chú nghiệp vụ kèm theo bước chuyển trạng thái. |
| 7 | `created_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm chuyển trạng thái (UTC). |

## Nhóm 5 — Hệ thống Khách hàng Thân thiết VAMOS CLUB & Review-to-Earn (7 bảng)

### Bảng 21: `reviews`

**Mô tả nghiệp vụ:** Đánh giá sản phẩm đã mua (`COMPLETED`), gắn duy nhất theo `(order_id, product_id)` (`uq_reviews_order_product`), cộng 100–300 điểm.
- **Thống kê:** `11` cột | `2` PK/UQ constraints | `3` FK | `3` CHECK | `4` Indexes | Seed hiện có trong `vamos_store_test_db`: `0` dòng.

| # | Tên cột | Kiểu dữ liệu | Null | Ràng buộc & Khóa | Giá trị mặc định | Mô tả nghiệp vụ |
| :-: | :--- | :--- | :-: | :--- | :--- | :--- |
| 1 | `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | — | Khóa chính tự tăng của đánh giá sản phẩm. |
| 2 | `user_id` | `INT` | NOT NULL | **FK** -> `users.id` (`ON DELETE NO_ACTION`) | — | Khóa ngoại trỏ tới người viết đánh giá `users.id`. |
| 3 | `order_id` | `INT` | NOT NULL | **FK** -> `orders.id` (`ON DELETE NO_ACTION`) | — | Khóa ngoại trỏ tới đơn hàng đã hoàn thành `orders.id`. |
| 4 | `product_id` | `INT` | NOT NULL | **FK** -> `products.id` (`ON DELETE NO_ACTION`) | — | Khóa ngoại trỏ tới sản phẩm được đánh giá `products.id`. |
| 5 | `rating` | `INT` | NOT NULL | — | — | Điểm đánh giá từ 1 đến 5 sao (`CHECK rating BETWEEN 1 AND 5`). |
| 6 | `comment` | `NVARCHAR(2000)` | NULL | — | — | Nội dung nhận xét chi tiết của khách hàng. |
| 7 | `quick_tags` | `NVARCHAR(500)` | NULL | — | — | Các nhãn chọn nhanh dạng JSON/chuỗi phân tách (VD: êm chân, đúng size). |
| 8 | `points_earned` | `INT` | NOT NULL | — | `100` | Số điểm thưởng Review-to-Earn được cấp (`100` chữ, `200` kèm ảnh, `300` kèm ảnh+video). |
| 9 | `status` | `NVARCHAR(20)` | NOT NULL | — | `'APPROVED'` | Trạng thái kiểm duyệt (`PENDING`, `APPROVED`, `REJECTED`, `HIDDEN`). |
| 10 | `created_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm gửi đánh giá (UTC). |
| 11 | `updated_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm cập nhật/kiểm duyệt đánh giá cuối (UTC). |

**Chi tiết Ràng buộc & Chỉ mục bổ sung:**
- **Unique Constraints tổ hợp:** `uq_reviews_order_product` (`order_id,product_id`)
- **CHECK Constraints (3):** `([points_earned]>=(100) AND [points_earned]<=(300))`; `([rating]>=(1) AND [rating]<=(5))`; `([status]='HIDDEN' OR [status]='REJECTED' OR [status]='APPROVED' OR [status]='PENDING')`
- **Index `ix_reviews_product_status`:** `NONCLUSTERED` trên (`product_id,status,rating (INC),created_at (INC),points_earned (INC)`)
- **Index `ix_reviews_user_id`:** `NONCLUSTERED` trên (`user_id`)
- **Index `uq_reviews_order_product`:** `UNIQUE NONCLUSTERED` trên (`order_id,product_id`)

### Bảng 22: `review_media`

**Mô tả nghiệp vụ:** Ảnh/Video đính kèm đánh giá để nhận thưởng điểm cao hơn (`200`–`300` điểm), kiểm soát `file_size > 0`.
- **Thống kê:** `7` cột | `1` PK/UQ constraints | `1` FK | `2` CHECK | `2` Indexes | Seed hiện có trong `vamos_store_test_db`: `0` dòng.

| # | Tên cột | Kiểu dữ liệu | Null | Ràng buộc & Khóa | Giá trị mặc định | Mô tả nghiệp vụ |
| :-: | :--- | :--- | :-: | :--- | :--- | :--- |
| 1 | `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | — | Khóa chính tự tăng của tệp media đính kèm đánh giá. |
| 2 | `review_id` | `INT` | NOT NULL | **FK** -> `reviews.id` (`ON DELETE CASCADE`) | — | Khóa ngoại tham chiếu `reviews.id` (`ON DELETE CASCADE`). |
| 3 | `media_type` | `NVARCHAR(20)` | NOT NULL | — | `'IMAGE'` | Loại tệp (`IMAGE` hoặc `VIDEO`). |
| 4 | `media_url` | `NVARCHAR(500)` | NOT NULL | — | — | Đường dẫn tệp media đã lưu an toàn sau kiểm tra MIME/magic bytes. |
| 5 | `original_filename` | `NVARCHAR(255)` | NULL | — | — | Tên tệp gốc đã chuẩn hóa (không tin cậy trực tiếp trên đường dẫn disk). |
| 6 | `file_size` | `INT` | NOT NULL | — | — | Dung lượng tệp tính theo byte (`> 0`). |
| 7 | `created_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm tải lên media (UTC). |

**Chi tiết Ràng buộc & Chỉ mục bổ sung:**
- **CHECK Constraints (2):** `([file_size]>(0))`; `([media_type]='VIDEO' OR [media_type]='IMAGE')`
- **Index `ix_review_media_review_id`:** `NONCLUSTERED` trên (`review_id`)

### Bảng 23: `user_points_wallets`

**Mô tả nghiệp vụ:** Ví điểm 1-1 (`PK = FK = user_id`), lưu số dư khả dụng, điểm tích lũy trọn đời và chu kỳ xếp hạng 12 tháng (Migration `006`).
- **Thống kê:** `12` cột | `1` PK/UQ constraints | `1` FK | `7` CHECK | `2` Indexes | Seed hiện có trong `vamos_store_test_db`: `0` dòng.

| # | Tên cột | Kiểu dữ liệu | Null | Ràng buộc & Khóa | Giá trị mặc định | Mô tả nghiệp vụ |
| :-: | :--- | :--- | :-: | :--- | :--- | :--- |
| 1 | `user_id` | `INT` | NOT NULL | **PK**<br>**FK** -> `users.id` (`ON DELETE CASCADE`) | — | Khóa chính kiêm khóa ngoại `1-1` trỏ tới `users.id` (`ON DELETE CASCADE`). |
| 2 | `available_points` | `INT` | NOT NULL | — | `0` | Số dư điểm hiện có thể dùng để đổi thưởng (`>= 0`). |
| 3 | `lifetime_earned_points` | `INT` | NOT NULL | — | `0` | Tổng điểm tích lũy trọn đời (`>= 0`). |
| 4 | `lifetime_redeemed_points` | `INT` | NOT NULL | — | `0` | Tổng điểm đã sử dụng để đổi quà (`>= 0`). |
| 5 | `tier_code` | `NVARCHAR(20)` | NOT NULL | — | `'MEMBER'` | Hạng thành viên hiện tại (`MEMBER`, `SILVER`, `GOLD`, `VIP`). |
| 6 | `created_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm mở ví điểm (UTC). |
| 7 | `updated_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm cập nhật ví điểm gần nhất (UTC). |
| 8 | `cycle_anchor_at` | `DATETIME2` | NULL | — | — | Mốc neo bắt đầu chu kỳ xếp hạng 12 tháng đầu tiên (Migration `006`). |
| 9 | `cycle_number` | `INT` | NOT NULL | — | `0` | Số thứ tự chu kỳ xét hạng hiện tại (`0` nếu chưa kích hoạt chu kỳ, `>= 1` nếu đang chạy). |
| 10 | `cycle_start_at` | `DATETIME2` | NULL | — | — | Ngày bắt đầu chu kỳ xét hạng hiện hành (UTC). |
| 11 | `cycle_end_at` | `DATETIME2` | NULL | — | — | Ngày kết thúc chu kỳ xét hạng hiện hành (`> cycle_start_at`). |
| 12 | `qualifying_points_cycle` | `INT` | NOT NULL | — | `0` | Điểm xét hạng tích lũy trong chu kỳ 12 tháng hiện tại (`>= 0`). |

**Chi tiết Ràng buộc & Chỉ mục bổ sung:**
- **CHECK Constraints (7):** `([available_points]>=(0))`; `([cycle_number]=(0) AND [cycle_anchor_at] IS NULL AND [cycle_start_at] IS NULL AND [cycle_end_at] IS NULL AND [qualifying_points_cycle]=(0) OR [cycle_number]>=(1) AND [cycle_anchor_at] IS NOT NULL AND [cycle_start_at] IS NOT NULL AND [cycle_end_at] IS NOT NULL AND [cycle_end_at]>[cycle_start_at])`; `([cycle_number]>=(0))`; `([lifetime_earned_points]>=(0))`; `([lifetime_redeemed_points]>=(0))`; `([qualifying_points_cycle]>=(0))`; `([tier_code]='VIP' OR [tier_code]='GOLD' OR [tier_code]='SILVER' OR [tier_code]='MEMBER')`
- **Index `ix_wallets_cycle_due`:** `NONCLUSTERED` trên (`cycle_end_at,tier_code (INC),cycle_anchor_at (INC),cycle_number (INC),cycle_start_at (INC),qualifying_points_cycle (INC)`) WHERE `([cycle_end_at] IS NOT NULL)`

### Bảng 24: `point_transactions`

**Mô tả nghiệp vụ:** Sổ cái ghi nhận lịch sử giao dịch điểm (`balance_after >= 0`, `amount <> 0`), có `uq_point_tx_idempotency` chống cộng/trừ trùng.
- **Thống kê:** `10` cột | `1` PK/UQ constraints | `1` FK | `3` CHECK | `3` Indexes | Seed hiện có trong `vamos_store_test_db`: `0` dòng.

| # | Tên cột | Kiểu dữ liệu | Null | Ràng buộc & Khóa | Giá trị mặc định | Mô tả nghiệp vụ |
| :-: | :--- | :--- | :-: | :--- | :--- | :--- |
| 1 | `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | — | Khóa chính tự tăng của dòng sổ cái giao dịch điểm. |
| 2 | `user_id` | `INT` | NOT NULL | **FK** -> `users.id` (`ON DELETE NO_ACTION`) | — | Khóa ngoại tham chiếu `users.id` chủ tài khoản. |
| 3 | `transaction_type` | `NVARCHAR(30)` | NOT NULL | — | — | Loại biến động: `REVIEW_REWARD`, `ORDER_PURCHASE`, `VOUCHER_REDEMPTION`, `REWARD_REVERSAL`, `ADMIN_ADJUSTMENT`, `POINT_EXPIRATION`. |
| 4 | `amount` | `INT` | NOT NULL | — | — | Số điểm biến động (dương khi cộng, âm khi trừ; `CHECK amount <> 0`). |
| 5 | `balance_after` | `INT` | NOT NULL | — | — | Số dư khả dụng ngay sau giao dịch này (`>= 0`), dùng để đối soát sổ cái. |
| 6 | `reference_type` | `NVARCHAR(50)` | NULL | — | — | Loại đối tượng phát sinh nghiệp vụ (VD: `ORDER`, `REVIEW`, `REDEMPTION`, `EXPIRATION`). |
| 7 | `reference_id` | `NVARCHAR(100)` | NULL | — | — | Mã định danh bản ghi nghiệp vụ liên kết. |
| 8 | `description` | `NVARCHAR(500)` | NOT NULL | — | — | Diễn giải chi tiết giao dịch điểm cho người dùng và kiểm toán. |
| 9 | `idempotency_key` | `NVARCHAR(100)` | NULL | — | — | Khóa chống xử lý trùng (unique trên giá trị khác `NULL` qua filtered index). |
| 10 | `created_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm phát sinh giao dịch điểm (UTC). |

**Chi tiết Ràng buộc & Chỉ mục bổ sung:**
- **CHECK Constraints (3):** `([amount]<>(0))`; `([balance_after]>=(0))`; `([transaction_type]='POINT_EXPIRATION' OR [transaction_type]='ADMIN_ADJUSTMENT' OR [transaction_type]='REWARD_REVERSAL' OR [transaction_type]='VOUCHER_REDEMPTION' OR [transaction_type]='ORDER_PURCHASE' OR [transaction_type]='REVIEW_REWARD')`
- **Index `ix_point_tx_user_created`:** `NONCLUSTERED` trên (`user_id,created_at`)
- **Index `uq_point_tx_idempotency`:** `UNIQUE NONCLUSTERED` trên (`idempotency_key`) WHERE `([idempotency_key] IS NOT NULL)`

### Bảng 25: `loyalty_point_batches`

**Mô tả nghiệp vụ:** Các lô điểm có hạn 365 ngày (Migration `006`), trừ điểm theo thứ tự hết hạn sớm nhất (FEFO).
- **Thống kê:** `9` cột | `2` PK/UQ constraints | `2` FK | `4` CHECK | `4` Indexes | Seed hiện có trong `vamos_store_test_db`: `0` dòng.

| # | Tên cột | Kiểu dữ liệu | Null | Ràng buộc & Khóa | Giá trị mặc định | Mô tả nghiệp vụ |
| :-: | :--- | :--- | :-: | :--- | :--- | :--- |
| 1 | `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | — | Khóa chính tự tăng của lô điểm VAMOS CLUB. |
| 2 | `user_id` | `INT` | NOT NULL | **FK** -> `users.id` (`ON DELETE NO_ACTION`) | — | Khóa ngoại tham chiếu `users.id` sở hữu lô điểm. |
| 3 | `transaction_id` | `INT` | NOT NULL | **FK** -> `point_transactions.id` (`ON DELETE NO_ACTION`)<br>**UQ** | — | Khóa ngoại trỏ duy nhất tới giao dịch cộng điểm gốc `point_transactions.id`. |
| 4 | `initial_points` | `INT` | NOT NULL | — | — | Tổng số điểm ban đầu của lô (`> 0`). |
| 5 | `remaining_points` | `INT` | NOT NULL | — | — | Số điểm còn lại chưa tiêu/hết hạn (`0 <= remaining_points <= initial_points`). |
| 6 | `expires_at` | `DATETIME2` | NOT NULL | — | — | Thời điểm hết hạn của lô điểm (thường sau `365` ngày từ ngày cộng). |
| 7 | `status` | `NVARCHAR(20)` | NOT NULL | — | `'ACTIVE'` | Trạng thái lô: `ACTIVE`, `EXHAUSTED` (đã dùng hết) hoặc `EXPIRED` (hết hạn). |
| 8 | `created_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm tạo lô điểm (UTC). |
| 9 | `updated_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm khấu trừ/cập nhật trạng thái lô cuối cùng (UTC). |

**Chi tiết Ràng buộc & Chỉ mục bổ sung:**
- **CHECK Constraints (4):** `([initial_points]>(0))`; `([remaining_points]>=(0) AND [remaining_points]<=[initial_points])`; `([status]='EXPIRED' OR [status]='EXHAUSTED' OR [status]='ACTIVE')`; `([status]='ACTIVE' AND [remaining_points]>(0) OR ([status]='EXPIRED' OR [status]='EXHAUSTED') AND [remaining_points]=(0))`
- **Index `ix_point_batches_exp_due`:** `NONCLUSTERED` trên (`expires_at,user_id,id,remaining_points (INC)`) WHERE `([status]='ACTIVE')`
- **Index `ix_point_batches_fefo`:** `NONCLUSTERED` trên (`user_id,expires_at,id,remaining_points (INC)`) WHERE `([status]='ACTIVE')`
- **Index `uq_point_batches_transaction`:** `UNIQUE NONCLUSTERED` trên (`transaction_id`)

### Bảng 26: `point_reward_rules`

**Mô tả nghiệp vụ:** Danh mục quy tắc đổi quà (`VOUCHER`, `FREE_SHIPPING`, `PHYSICAL_GIFT`) có cấu hình điểm và tồn kho ưu đãi.
- **Thống kê:** `16` cột | `1` PK/UQ constraints | `1` FK | `7` CHECK | `1` Indexes | Seed hiện có trong `vamos_store_test_db`: `6` dòng.

| # | Tên cột | Kiểu dữ liệu | Null | Ràng buộc & Khóa | Giá trị mặc định | Mô tả nghiệp vụ |
| :-: | :--- | :--- | :-: | :--- | :--- | :--- |
| 1 | `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | — | Khóa chính tự tăng của quy tắc đổi thưởng VAMOS CLUB. |
| 2 | `title` | `NVARCHAR(200)` | NOT NULL | — | — | Tên gói quà hoặc ưu đãi hiển thị trên trang đổi điểm. |
| 3 | `description` | `NVARCHAR(500)` | NULL | — | — | Mô tả điều kiện và quyền lợi của gói đổi thưởng. |
| 4 | `reward_type` | `NVARCHAR(30)` | NOT NULL | — | `'VOUCHER'` | Loại phần thưởng: `VOUCHER`, `FREE_SHIPPING`, hoặc `PHYSICAL_GIFT`. |
| 5 | `points_required` | `INT` | NOT NULL | — | — | Số điểm cần tiêu để đổi gói thưởng này (`> 0`). |
| 6 | `discount_type` | `NVARCHAR(20)` | NOT NULL | — | `'fixed_amount'` | Kiểu giảm giá khi sinh voucher (`fixed_amount`, `percentage`, `free_shipping`). |
| 7 | `discount_value` | `DECIMAL(12,0)` | NOT NULL | — | `0` | Giá trị giảm của phần thưởng (`>= 0`). |
| 8 | `min_order_amount` | `DECIMAL(12,0)` | NOT NULL | — | `0` | Giá trị đơn hàng tối thiểu để áp dụng ưu đãi (`>= 0`). |
| 9 | `max_discount_amount` | `DECIMAL(12,0)` | NULL | — | — | Trần giảm tối đa cho voucher phần trăm hoặc freeship (có thể `NULL`). |
| 10 | `target_product_id` | `INT` | NULL | **FK** -> `products.id` (`ON DELETE NO_ACTION`) | — | Khóa ngoại tùy chọn tới `products.id` (`ON DELETE NO ACTION`) nếu là quà vật phẩm. |
| 11 | `voucher_valid_days` | `INT` | NOT NULL | — | `30` | Số ngày hiệu lực của mã voucher sinh ra sau khi đổi điểm (`> 0`, mặc định `30`). |
| 12 | `stock_quantity` | `INT` | NOT NULL | — | `0` | Số lượng suất ưu đãi còn lại (`>= 0`). |
| 13 | `is_active` | `BIT` | NOT NULL | — | `1` | Trạng thái cho phép đổi (`1` = đang mở). |
| 14 | `sort_order` | `INT` | NOT NULL | — | `0` | Thứ tự ưu tiên hiển thị trong catalog đổi thưởng. |
| 15 | `created_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm tạo quy tắc (UTC). |
| 16 | `updated_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm cập nhật quy tắc gần nhất (UTC). |

**Chi tiết Ràng buộc & Chỉ mục bổ sung:**
- **CHECK Constraints (7):** `([discount_type]='free_shipping' OR [discount_type]='percentage' OR [discount_type]='fixed_amount')`; `([discount_value]>=(0))`; `([min_order_amount]>=(0))`; `([points_required]>(0))`; `([stock_quantity]>=(0))`; `([reward_type]='FREE_SHIPPING' OR [reward_type]='PHYSICAL_GIFT' OR [reward_type]='VOUCHER')`; `([voucher_valid_days]>(0))`

### Bảng 27: `voucher_redemptions`

**Mô tả nghiệp vụ:** Lịch sử khách hàng đổi điểm lấy mã voucher cá nhân (`AVAILABLE`, `USED`, `EXPIRED`, `REVOKED`).
- **Thống kê:** `9` cột | `1` PK/UQ constraints | `3` FK | `2` CHECK | `3` Indexes | Seed hiện có trong `vamos_store_test_db`: `0` dòng.

| # | Tên cột | Kiểu dữ liệu | Null | Ràng buộc & Khóa | Giá trị mặc định | Mô tả nghiệp vụ |
| :-: | :--- | :--- | :-: | :--- | :--- | :--- |
| 1 | `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | — | Khóa chính tự tăng của lượt đổi điểm lấy voucher. |
| 2 | `user_id` | `INT` | NOT NULL | **FK** -> `users.id` (`ON DELETE NO_ACTION`) | — | Khóa ngoại trỏ tới người dùng thực hiện đổi điểm `users.id`. |
| 3 | `reward_rule_id` | `INT` | NOT NULL | **FK** -> `point_reward_rules.id` (`ON DELETE NO_ACTION`) | — | Khóa ngoại trỏ tới quy tắc đổi thưởng `point_reward_rules.id`. |
| 4 | `voucher_id` | `INT` | NOT NULL | **FK** -> `vouchers.id` (`ON DELETE NO_ACTION`) | — | Khóa ngoại trỏ duy nhất tới mã `vouchers.id` vừa được sinh cho người dùng. |
| 5 | `points_spent` | `INT` | NOT NULL | — | — | Số điểm đã tiêu cho lượt đổi thưởng (`> 0`). |
| 6 | `status` | `NVARCHAR(20)` | NOT NULL | — | `'AVAILABLE'` | Trạng thái phiếu đổi thưởng (`AVAILABLE`, `USED`, `EXPIRED`, `REVOKED`). |
| 7 | `redeemed_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm hoàn tất đổi điểm (UTC). |
| 8 | `used_at` | `DATETIME2` | NULL | — | — | Thời điểm mã voucher sinh ra được dùng trong một đơn hàng. |
| 9 | `created_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm tạo bản ghi đổi thưởng (UTC). |

**Chi tiết Ràng buộc & Chỉ mục bổ sung:**
- **CHECK Constraints (2):** `([points_spent]>(0))`; `([status]='REVOKED' OR [status]='EXPIRED' OR [status]='USED' OR [status]='AVAILABLE')`
- **Index `ix_redemptions_user_status`:** `NONCLUSTERED` trên (`user_id,status`)
- **Index `uq_redemptions_voucher`:** `UNIQUE NONCLUSTERED` trên (`voucher_id`)

## Nhóm 6 — Quản trị Phiên bản Schema (1 bảng)

### Bảng 28: `schema_migrations`

**Mô tả nghiệp vụ:** Nhật ký thực thi migration tuần tự (`001`–`010`) kèm SHA-256 `checksum` 64 ký tự (Migration `008`) chống sai lệch schema.
- **Thống kê:** `5` cột | `2` PK/UQ constraints | `0` FK | `1` CHECK | `2` Indexes | Seed hiện có trong `vamos_store_test_db`: `10` dòng.

| # | Tên cột | Kiểu dữ liệu | Null | Ràng buộc & Khóa | Giá trị mặc định | Mô tả nghiệp vụ |
| :-: | :--- | :--- | :-: | :--- | :--- | :--- |
| 1 | `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | — | Khóa chính tự tăng thứ tự thực thi migration. |
| 2 | `version` | `VARCHAR(50)` | NOT NULL | **UQ** | — | Tên phiên bản migration duy nhất (VD: `001_initial_schema`). |
| 3 | `description` | `NVARCHAR(255)` | NOT NULL | — | — | Mô tả tóm tắt nội dung file SQL đã chạy. |
| 4 | `applied_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm áp dụng migration vào CSDL (UTC). |
| 5 | `checksum` | `VARCHAR(64)` | NULL | — | — | Mã băm SHA-256 (64 ký tự hex) của file `.sql` nhằm phát hiện trôi/sửa trái phép migration (Migration `008`). |

**Chi tiết Ràng buộc & Chỉ mục bổ sung:**
- **CHECK Constraints (1):** `([checksum] IS NULL OR len([checksum])=(64))`
- **Index `UQ__schema_m__79B5C94D1804F623`:** `UNIQUE NONCLUSTERED` trên (`version`)

---

### Nhóm 4 (Bổ sung Migration `010`) — Thanh toán Chuyển khoản SePay & Đối soát (`sepay_transactions`)

### Bảng 29: `sepay_transactions`

**Mô tả nghiệp vụ:** Lưu trữ toàn bộ giao dịch Webhook nhận từ SePay nhằm chống xử lý trùng lặp (idempotency), bảo vệ tính duy nhất của giao dịch thanh toán theo đơn hàng và lưu vết đầy đủ các giao dịch sai tiền, sai tài khoản, hoặc chuyển khoản đến muộn sau khi đơn hết hạn để Admin đối soát thủ công.
- **Thống kê:** `14` cột | `2` PK/UQ constraints (`PK` + `uq_sepay_transactions_txn_id`) | `1` FK | `1` CHECK | `5` Indexes (bao gồm PK & filtered unique index).

| # | Tên cột | Kiểu dữ liệu | Null | Ràng buộc & Khóa | Giá trị mặc định | Mô tả nghiệp vụ |
| :-: | :--- | :--- | :-: | :--- | :--- | :--- |
| 1 | `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | — | Khóa chính tự tăng nội bộ của bản ghi giao dịch SePay. |
| 2 | `sepay_transaction_id` | `BIGINT` | NOT NULL | **UQ** (`uq_sepay_transactions_txn_id`) | — | Mã giao dịch duy nhất từ SePay dùng làm khóa idempotency chống xử lý trùng khi SePay retry webhook. |
| 3 | `order_id` | `INT` | NULL | **FK** -> `orders.id` (`ON DELETE NO_ACTION`) | — | Khóa ngoại tham chiếu `orders.id` nếu tìm thấy đơn khớp `payment_code`; `NULL` nếu giao dịch không khớp đơn nào. |
| 4 | `gateway` | `NVARCHAR(100)` | NULL | — | — | Tên ngân hàng / cổng giao dịch (VD: `MBBank`). |
| 5 | `account_number` | `NVARCHAR(50)` | NULL | — | — | Số tài khoản nhận tiền gửi trong payload webhook. |
| 6 | `payment_code` | `NVARCHAR(64)` | NULL | — | — | Mã thanh toán trích xuất từ webhook để đối chiếu với `orders.payment_code`. |
| 7 | `transfer_type` | `NVARCHAR(10)` | NULL | — | — | Chiều giao dịch (`in` = tiền vào, `out` = tiền ra). |
| 8 | `transfer_amount` | `DECIMAL(15,0)` | NULL | — | — | Số tiền giao dịch ngân hàng (VND) dùng so khớp chính xác với `orders.total_amount`. |
| 9 | `reference_code` | `NVARCHAR(100)` | NULL | — | — | Mã tham chiếu ngân hàng (FT code). |
| 10 | `transaction_date` | `DATETIME2` | NULL | — | — | Thời điểm giao dịch ngân hàng (chuyển đổi từ UTC+7 về UTC). |
| 11 | `raw_payload` | `NVARCHAR(MAX)` | NOT NULL | — | — | Nguyên văn JSON payload nhận từ SePay phục vụ kiểm toán/đối soát. |
| 12 | `processing_status` | `NVARCHAR(20)` | NOT NULL | **CHECK** (`chk_sepay_transactions_status`) | — | Kết quả xử lý: `PROCESSED` (đã xác nhận `PAID`), `REJECTED` (từ chối/đối soát), `IGNORED` (bỏ qua, VD `transfer_type='out'`). |
| 13 | `rejection_reason` | `NVARCHAR(255)` | NULL | — | — | Lý do từ chối/bỏ qua (`ACCOUNT_MISMATCH`, `ORDER_NOT_FOUND`, `AMOUNT_MISMATCH`, `ORDER_CANCELLED`, `ORDER_ALREADY_PAID`, `LATE_PAYMENT_MANUAL_REVIEW`, `TRANSFER_OUT`, ...). |
| 14 | `created_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm hệ thống tiếp nhận webhook (UTC). |

**Chi tiết Ràng buộc & Chỉ mục bổ sung:**
- **CHECK Constraints (1):** `chk_sepay_transactions_status`: `([processing_status]='IGNORED' OR [processing_status]='REJECTED' OR [processing_status]='PROCESSED')`
- **Foreign Key (1):** `fk_sepay_transactions_order` (`order_id` -> `orders.id`, `ON DELETE NO ACTION`)
- **Indexes:**
  - `uq_sepay_transactions_txn_id`: `UNIQUE NONCLUSTERED` trên (`sepay_transaction_id`)
  - `uq_sepay_transactions_order_processed`: `UNIQUE NONCLUSTERED` trên (`order_id`) `WHERE ([processing_status] = 'PROCESSED')` — đảm bảo mỗi đơn hàng tối đa chỉ có 1 giao dịch SePay thành công
  - `ix_sepay_transactions_order`: `NONCLUSTERED` trên (`order_id`)
  - `ix_sepay_transactions_payment_code`: `NONCLUSTERED` trên (`payment_code`)

---

## GIẢI THÍCH THIẾT KẾ THANH TOÁN SEPAY & HẾT HẠN ĐƠN

1. **Sự khác nhau giữa `orders.order_code` và `orders.payment_code`:**
   - `order_code` (VD: `VAM261213-1234`) là mã hiển thị đơn hàng cho mọi phương thức (`COD` & `BANK_TRANSFER`).
   - `payment_code` (VD: `VS1234567890`) là mã đối soát ngân hàng ngắn gọn không dấu gạch ngang, chỉ sinh cho `BANK_TRANSFER` (`NULL` với `COD`), tuân theo tiền tố `SEPAY_PAYMENT_PREFIX` để SePay tự tách chính xác từ nội dung chuyển khoản.
2. **Vai trò của `sepay_transaction_id` và Idempotency:**
   - SePay có thể gửi lại cùng một webhook nhiều lần (retry) hoặc gửi đồng thời. Ràng buộc `UNIQUE (sepay_transaction_id)` giúp transaction đầu tiên chiếm quyền xử lý; mọi bản sao trùng ID sẽ gặp lỗi unique (`2601`/`2627`), được bắt gọn và trả `HTTP 200 {"success": true}` mà không cộng tiền hay ghi lịch sử hai lần.
   - Filtered unique index `uq_sepay_transactions_order_processed` bảo vệ tầng thứ hai: không thể có 2 giao dịch khác nhau cùng đánh dấu `PROCESSED` cho cùng 1 `order_id`.
3. **Quan hệ `orders` (1) : (0..N) `sepay_transactions`:**
   - Một đơn `BANK_TRANSFER` có thể gắn với nhiều bản ghi trong `sepay_transactions` (ví dụ 1 lần chuyển thiếu tiền bị `REJECTED` + 1 lần chuyển đúng tiền được `PROCESSED`, hoặc 1 giao dịch đến muộn bị `LATE_PAYMENT_MANUAL_REVIEW`), và cũng có giao dịch `order_id = NULL` khi khách nhập sai mã thanh toán.
4. **Cơ chế hết hạn đơn & Hoàn kho/Voucher:**
   - Không cần thêm cột `expires_at` mới vào `orders` để tránh thay đổi schema không cần thiết: hạn thanh toán được tính nhất quán bằng `DATEADD(MINUTE, SEPAY_PAYMENT_EXPIRE_MINUTES, orders.created_at)` so với `SYSUTCDATETIME()` của SQL Server.
   - Worker `src/workers/sepayExpirationWorker.js` (gọi job `src/jobs/expireSePayOrders.js`) dùng `sp_getapplock` (`VAMOS_SEPAY_EXPIRATION_WORKER_LOCK`) chống chạy trùng đa tiến trình và khóa từng đơn bằng `WITH (UPDLOCK, ROWLOCK)`, gọi `orderService._executeCancellation()` hoàn tồn kho + ghi `inventory_transactions` + giải phóng `voucher_usages` / `vouchers.used_count` / `voucher_redemptions` đúng 1 lần.
5. **Xử lý giao dịch đến muộn (Late Payment):**
   - Giao dịch tiền thật gửi sau khi đơn hết hạn không bao giờ bị bỏ rơi: được lưu nguyên vẹn vào `sepay_transactions` (`processing_status = 'REJECTED'`, `rejection_reason = 'LATE_PAYMENT_MANUAL_REVIEW'`) kèm note `[SEPAY LATE PAYMENT]` trong `order_status_histories` để Admin đối soát thủ công.
