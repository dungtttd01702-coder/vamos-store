# TÀI LIỆU KIỂM TOÁN BẢO VỆ ĐỒ ÁN — VAMOS STORE
*(Nghiệp vụ thực tế · ERD & CSDL 29 bảng · Dashboard Kinh doanh · Triển khai · Logging & Load Testing · Kiểm thử)*

> **Phạm vi kiểm toán:** Đối chiếu trực tiếp mã nguồn thực tế trong workspace (`src/`, `database/`, `deploy/`, `01-UNIT-TESTING/`, `02-SELENIUM-AUTOMATION/`, `tests/`, `docs/`) theo 3 lớp **Giao diện (`src/views/`) → Controller/Service (`src/controllers/`, `src/services/`, `src/workers/`) → Database (`database/mssql_schema.sql`, `database/migrations/001..010`)**.  
> **Nguyên tắc trung thực:** Mọi kết luận đều bám sát code thực tế. Phần nào chưa triển khai, mới có cấu hình mẫu hoặc chưa có bằng chứng kiểm thử đều được đánh dấu rõ ràng.

---

## MỞ NHANH KHI CÔ HỎI

| Giảng viên hỏi | Mở màn hình/file nào | Đường dẫn | Hàm/bảng cần giải thích |
|---|---|---|---|
| **Tổng quan kiến trúc & thứ tự middleware** | Điểm khởi chạy app Express | `src/app.js` | `createApp()`, thứ tự `/webhook/sepay` trước `express.json()` & `csrfMiddleware` |
| **Giỏ hàng guest vs login, merge giỏ, giới hạn 10 đôi** | Controller giỏ hàng | `src/controllers/cart.controller.js` | `validateCartQuantity()` (`MAX_RETAIL_QUANTITY = 10`), `index()`, `addItem()`, `mergeGuestCart()`, `carts`, `cart_items` |
| **Chống race condition khi đặt hàng & trừ kho** | Service đặt hàng | `src/services/order.service.js` | `createOrder()` với `WITH (UPDLOCK, ROWLOCK)` trên `product_variants` & `WITH (UPDLOCK, HOLDLOCK)` trên `cart_items` |
| **Vòng đời trạng thái đơn & hoàn tồn kho khi hủy** | Service đặt hàng | `src/services/order.service.js` | `VALID_TRANSITIONS`, `cancelOrder()`, `_executeCancellation()`, `updateOrderStatusByAdmin()`, `orders`, `order_items`, `order_status_histories` |
| **Thanh toán SePay QR, webhook lặp, hủy quá hạn** | Service SePay & Worker | `src/services/sepay.service.js`, `src/workers/sepayExpirationWorker.js` | `processIncomingTransaction()`, `_handleDuplicateTransaction()`, `expireOverdueBankTransferOrders()`, `sepay_transactions` |
| **Đơn đã thanh toán có hoàn tiền tự động không?** | Hàm kiểm tra hủy đơn | `src/services/order.service.js` | `_assertNotPaidBankTransfer()` (chặn hủy tự động đơn `BANK_TRANSFER` đã `PAID`, yêu cầu xử lý hoàn tiền thủ công) |
| **Voucher điều kiện, giới hạn lượt & hoàn khi hủy** | Validation & hủy voucher | `src/services/order.service.js` | `_validateAndCalculateVoucher()`, `calculateOrderPricing()`, `vouchers`, `voucher_usages`, `voucher_redemptions` |
| **VAMOS CLUB (hạng, tích điểm 3%, FEFO, hết hạn)** | Service & Cycle Loyalty | `src/services/loyalty.service.js`, `src/utils/loyaltyCycle.js` | `awardOrderPurchasePoints()`, `awardReviewPoints()`, `TIER_THRESHOLDS`, `planFefoDeduction()`, `user_points_wallets`, `point_transactions`, `loyalty_point_batches` |
| **ERD đầy đủ 29 bảng & Data Dictionary** | Nguồn ERD & Data Dict | `report/ASSETS/CSDL/erd/ERD_TOAN_HE_THONG_DAY_DU.puml`, `report/CSDL/SOURCE/DATA_DICTIONARY.md` | 29 bảng, 248 cột, 37 FK, 60 CHECK, 10 migrations (`001`–`010`) |
| **Dashboard kinh doanh & công thức doanh thu** | Màn hình `/admin/dashboard` & Controller | `src/controllers/admin.controller.js`, `src/views/pages/admin/dashboard.pug` | `AdminController.getDashboard()`, query `total_revenue` (`COMPLETED` + `PAID`), phân biệt số liệu live vs chart SVG tĩnh |
| **Bảo mật phân quyền RBAC & chống IDOR/CSRF** | Middleware & Order detail | `src/middlewares/auth.middleware.js`, `src/middlewares/csrf.middleware.js` | `requireCustomer()`, `requireAdmin()`, `csrfMiddleware()`, `AND o.user_id = @userId` |
| **Triển khai thực tế & Health check** | Config, Docker, Health route | `src/config/app.config.js`, `docker-compose.prod.yml`, `src/routes/health.routes.js` | `/health/live`, `/health/ready`, `NODE_ENV=production` fail-closed |
| **Logging & che thông tin nhạy cảm** | Error & Webhook log | `src/middlewares/error.middleware.js`, `src/controllers/sepay.controller.js` | `console.error` redaction, `sepay_webhook_delivery` JSON + `correlationId` |
| **Kiểm thử JUnit 5 & Selenium WebDriver** | 2 project Java test & Excel | `01-UNIT-TESTING/pom.xml`, `02-SELENIUM-AUTOMATION/pom.xml`, `docs/assignment/ASSIGNMENT_TEST_CASES.xlsx` | `InputValidatorTest`, `OrderStateMachineTest`, `PricingAndVoucherServiceTest`; `LoginTest`, `RegisterTest`, `CrudTest` |

---

## 1. TỔNG QUAN VỊ TRÍ CÁC CHỨC NĂNG TRONG SOURCE CODE

### 1.1. Bản đồ kiến trúc 3 lớp
- **Entry point & App:** `server.js` (khởi động HTTP server, test DB, kết nối Redis ở production, graceful shutdown) và `src/app.js` (`createApp()`, cấu hình Express, Pug, session, static, webhook, CSRF, error handler).
- **Routing (`src/routes/index.js`):**
  - `/` (`home.routes.js`), `/products` (`product.routes.js`), `/auth` (`auth.routes.js`), `/cart` (`cart.routes.js`), `/checkout` (`checkout.routes.js`), `/account` (`account.routes.js`), `/admin` (`admin.routes.js`), `/api/wishlist` (`wishlist.routes.js`), `/webhook/sepay` (`webhook.routes.js` mount trước CSRF tại `src/app.js:75`), `/health/*` (`health.routes.js`), trang thông tin `/lookbook`, `/categories`, `/promotions`, `/about`, `/policies/:type` (`info.routes.js`), loyalty (`loyalty.routes.js`).
- **Domain Services & Workers:** `src/services/` (`order.service.js`, `sepay.service.js`, `loyalty.service.js`, `review.service.js`, `product.service.js`, `loyaltyScheduler.service.js`), `src/workers/` (`sepayExpirationWorker.js`, `loyaltyWorker.js`), `src/jobs/` (`expireSePayOrders.js`, `processLoyaltyCycle.js`).
- **Database & Migrations:** `database/mssql_schema.sql`, `database/migrations/001..010`, `database/init_mssql.js`, `src/config/database.js`, `src/config/db-guard.js`.

### 1.2. Phân loại mức độ hoàn thiện thực tế (4 mức)

| Mức độ | Thành phần / Chức năng | Bằng chứng trong mã nguồn |
|---|---|---|
| **1. Đã triển khai và có thể trình diễn** | Luồng mua hàng đầy đủ (Catalog, Search, Cart Guest/Login, Merge Cart, Checkout COD & SePay QR, Lịch sử đơn, Hủy đơn) | `src/controllers/cart.controller.js`, `checkout.controller.js`, `account.controller.js`, `src/services/order.service.js` |
| **1. Đã triển khai và có thể trình diễn** | Quản trị Admin (`/admin/dashboard`, `/admin/orders`, `/admin/products`, `/admin/inventory`, `/admin/categories`, `/admin/vouchers`, `/admin/customers`, `/admin/banners`) | `src/routes/admin.routes.js`, `src/controllers/admin.controller.js`, `src/views/pages/admin/*.pug` |
| **1. Đã triển khai và có thể trình diễn** | VAMOS CLUB (tích điểm 3% khi `COMPLETED`, đánh giá 100–300 điểm kèm ảnh/video, đổi voucher, FEFO, chu kỳ 12 tháng, soft-landing) | `src/services/loyalty.service.js`, `src/utils/loyaltyCycle.js`, `src/services/review.service.js` |
| **1. Đã triển khai và có thể trình diễn** | SePay Webhook + tự động hủy đơn chuyển khoản quá hạn | `src/services/sepay.service.js`, `src/controllers/sepay.controller.js`, `src/workers/sepayExpirationWorker.js` |
| **1. Đã triển khai và có thể trình diễn** | Bảo mật RBAC, CSRF, DB Guard tách dev/test, Anti-BFCache trang Admin | `src/middlewares/auth.middleware.js`, `csrf.middleware.js`, `src/config/db-guard.js`, `src/routes/admin.routes.js:10-15` |
| **2. Có triển khai nhưng chưa kiểm chứng đầy đủ** | Blueprint triển khai Production (Docker Compose prod, Nginx config, Redis session, worker tách tiến trình) | `Dockerfile`, `docker-compose.prod.yml`, `deploy/production/nginx.vamos-store.conf` (mới có cấu hình & CI audit, chưa deploy ra domain thật công khai) |
| **2. Có triển khai nhưng chưa kiểm chứng đầy đủ** | Bộ Selenium Automation (`02-SELENIUM-AUTOMATION/`) trên source hiện tại ngay thời điểm kiểm toán | Đã pass `37/37` ở Phase 7.5 (`docs/assignment/antigravity-test-evidence/retest-current-source/SELENIUM_REPAIR_REPORT.md`), nhưng lần chạy gần nhất (`2026-12-16T14-27`) bị lỗi kết nối do server local chưa bật |
| **3. Mới có giao diện hoặc thiết kế** | Hai biểu đồ trên Admin Dashboard (Area Chart doanh thu 7 ngày & Donut Chart tỷ lệ đơn hàng) | `src/views/pages/admin/dashboard.pug:91-123, 142-153` dùng tọa độ SVG và số liệu ví dụ tĩnh, chưa vẽ từ DB |
| **3. Mới có giao diện hoặc thiết kế** | Bảng `password_reset_tokens` trong schema & thông báo "Quên mật khẩu? (Chưa hỗ trợ)" | `database/mssql_schema.sql` có bảng, `src/views/pages/auth/login.pug` hiển thị thông báo chưa hỗ trợ, 0 truy vấn runtime trong `src/` |
| **4. Chưa triển khai** | Hoàn tiền tự động qua cổng thanh toán khi hủy đơn đã `PAID` | `OrderService._assertNotPaidBankTransfer()` (`src/services/order.service.js:623-627`) chủ động chặn hủy và yêu cầu hoàn tiền thủ công |
| **4. Chưa triển khai** | Kiểm thử tải (Load Testing) cho 100 người dùng đồng thời & hệ thống log tập trung/xoay vòng ở cấp ứng dụng | Không có script `k6`/`artillery`/`jmeter`; `TEST_PLAN.md:23` xếp Load/Stress Testing vào Out of Scope |

---

## 2. BẢN ĐỒ ERD VÀ GIẢI THÍCH BẢNG

### 2.1. Thống kê tổng thể Schema SQL Server hiện hành
Theo `database/mssql_schema.sql` và `report/CSDL/SOURCE/DATA_DICTIONARY.md`:
- **Tổng số bảng:** **29 bảng** (28 bảng nghiệp vụ + 1 bảng hệ thống `schema_migrations`).
- **Tổng số cột:** **248 cột** | **37 khóa ngoại (FK)** | **60 ràng buộc CHECK** | **20 ràng buộc UNIQUE** | **6 unique index độc lập** (5 filtered unique index + 1 unfiltered).

### 2.2. Danh sách đầy đủ 29 bảng theo 8 nhóm nghiệp vụ

#### Nhóm A — Người dùng & Xác thực (3 bảng)
| Bảng | Mục đích | PK | FK | Cột nghiệp vụ quan trọng | Quan hệ | Ví dụ dữ liệu thực tế |
|---|---|---|---|---|---|---|
| `users` | Lưu tài khoản khách hàng & admin | `id` | Không | `full_name`, `email` (UQ), `password_hash`, `phone`, `role` (`CUSTOMER`/`ADMIN`), `status` (`active`/`locked`) | `1-n` với `orders`, `addresses`, `reviews`...; `1-0..1` với `carts`, `user_points_wallets` | `(1, 'Admin', 'admin@vamos.vn', 'ADMIN', 'active')` |
| `addresses` | Sổ địa chỉ giao hàng | `id` | `user_id -> users(id)` | `recipient_name`, `phone`, `province`, `district`, `ward`, `detail_address`, `is_default` | `n-1` với `users` (filtered UQ mỗi user tối đa 1 `is_default=1`) | `(1, user_id=2, 'Nguyễn Văn A', '0901234567', 'Đà Nẵng', is_default=1)` |
| `password_reset_tokens` | Thiết kế sẵn cho quên mật khẩu | `id` | `user_id -> users(id)` | `token_hash` (UQ), `expires_at`, `used_at` | `n-1` với `users` | *(Chưa có dữ liệu runtime)* |

#### Nhóm B — Danh mục, Sản phẩm & Kho (8 bảng)
| Bảng | Mục đích | PK | FK | Cột nghiệp vụ quan trọng | Quan hệ | Ví dụ dữ liệu thực tế |
|---|---|---|---|---|---|---|
| `categories` | Danh mục giày | `id` | Không | `name`, `slug` (UQ), `is_active` | `1-n` với `products` | `(1, 'Sneaker Nam', 'sneaker-nam', 1)` |
| `brands` | Thương hiệu | `id` | Không | `name`, `slug` (UQ) | `1-n` (optional) với `products` | `(1, 'VAMOS Originals', 'vamos-originals')` |
| `sizes` | Bảng kích cỡ | `id` | Không | `size_name` (UQ), `display_order` | `1-n` với `product_variants` | `(3, '41', 3)` |
| `colors` | Bảng màu sắc | `id` | Không | `color_name` (UQ), `hex_code` | `1-n` với `product_variants` | `(1, 'Đen', '#111827')` |
| `products` | Sản phẩm gốc (chưa chia size/màu) | `id` | `category_id -> categories(id)`, `brand_id -> brands(id)` | `product_code` (UQ), `name`, `slug` (UQ), `base_price`, `sale_price` (`< base_price`), `status` | `n-1` với `categories`/`brands`; `1-n` với `product_variants`, `product_images`, `reviews` | `(7, 'VM-SNK-13', 'Giày Sneaker Nam Vamos Hunter X Multi-Layer', 1250000, 989000)` |
| `product_images` | Ảnh sản phẩm | `id` | `product_id -> products(id)` | `image_url`, `is_primary` (filtered UQ `is_primary=1`), `display_order` | `n-1` với `products` | `(7, product_id=7, 'https://...', is_primary=1)` |
| `product_variants` | Biến thể SKU thực tế (cỡ + màu + tồn kho) | `id` | `product_id -> products(id)`, `size_id -> sizes(id)`, `color_id -> colors(id)` | `sku` (UQ), `stock_quantity` (`>=0`), `status`, `UQ(product_id, size_id, color_id)` | Bảng trung gian `n-n` giữa `products`, `sizes`, `colors`; `1-n` với `cart_items`, `order_items`, `inventory_transactions` | `(31, product_id=7, size_id=3, color_id=1, 'VM-SNK-13-41-BLK', stock=20)` |
| `inventory_transactions` | Nhật ký biến động tồn kho | `id` | `variant_id -> product_variants(id)`, `user_id -> users(id)` | `old_quantity`, `new_quantity`, `change_quantity`, `reason`, `created_at` | `n-1` với `product_variants` & `users` | `(101, variant_id=31, old=20, new=19, change=-1, 'ORDER_CREATED: ORD-...')` |

#### Nhóm C — Giỏ hàng & Yêu thích (3 bảng)
| Bảng | Mục đích | PK | FK | Cột nghiệp vụ quan trọng | Quan hệ | Ví dụ dữ liệu thực tế |
|---|---|---|---|---|---|---|
| `carts` | Đầu giỏ hàng của mỗi khách đã đăng nhập | `id` | `user_id -> users(id)` (UQ) | `user_id`, `created_at`, `updated_at` | `1-1` (`0..1`) với `users`; `1-n` với `cart_items` | `(1, user_id=2)` |
| `cart_items` | Chi tiết từng biến thể trong giỏ | `id` | `cart_id -> carts(id)`, `variant_id -> product_variants(id)` | `quantity` (`>0`), `UQ(cart_id, variant_id)` | Bảng nối `n-n` giữa `carts` & `product_variants` | `(5, cart_id=1, variant_id=31, quantity=2)` |
| `wishlist_items` | Danh sách yêu thích *(Mig 004)* | `id` | `user_id -> users(id)`, `product_id -> products(id)` | `created_at`, `UQ(user_id, product_id)` | Bảng nối `n-n` giữa `users` & `products` | `(1, user_id=2, product_id=7)` |

#### Nhóm D — Đơn hàng & Thanh toán (4 bảng)
| Bảng | Mục đích | PK | FK | Cột nghiệp vụ quan trọng | Quan hệ | Ví dụ dữ liệu thực tế |
|---|---|---|---|---|---|---|
| `orders` | Đơn hàng & snapshot giao hàng/tiền | `id` | `user_id -> users(id)`, `voucher_id -> vouchers(id)` | `order_code` (UQ), `*_snapshot`, `subtotal`, `discount_amount`, `shipping_fee`, `shipping_discount_amount`, `total_amount`, `payment_method` (`COD`/`BANK_TRANSFER`), `payment_status` (`UNPAID`/`PAID`), `payment_code` (filtered UQ), `order_status` | `n-1` với `users`, `vouchers`; `1-n` với `order_items`, `order_status_histories`, `sepay_transactions` | `(10, 'ORD-20261216-0010', total=989000, 'BANK_TRANSFER', 'PAID', 'VMS...', 'CONFIRMED')` |
| `order_items` | Chi tiết sản phẩm tại thời điểm mua | `id` | `order_id -> orders(id)`, `product_variant_id -> product_variants(id)` | `product_name_snapshot`, `sku_snapshot`, `size_snapshot`, `color_snapshot`, `unit_price`, `quantity`, `line_total` | `n-1` với `orders` & `product_variants` | `(15, order_id=10, variant_id=31, 'VM-SNK-13-41-BLK', 989000, qty=1)` |
| `order_status_histories` | Lịch sử chuyển trạng thái đơn | `id` | `order_id -> orders(id)`, `changed_by -> users(id)` | `previous_status`, `new_status`, `note`, `created_at` | `n-1` với `orders` & `users` | `(22, order_id=10, 'PENDING', 'CONFIRMED', changed_by=1)` |
| `sepay_transactions` | Nhật ký & đối soát webhook SePay *(Mig 010)* | `id` | `order_id -> orders(id)` (nullable) | `sepay_transaction_id` (UQ), `payment_code`, `transfer_amount`, `raw_payload`, `processing_status` (`PROCESSED`/`REJECTED`/`IGNORED`), `rejection_reason` | `n-0..1` với `orders` (filtered UQ mỗi đơn tối đa 1 dòng `PROCESSED`) | `(4, sepay_tx_id=987654, order_id=10, 989000, 'PROCESSED')` |

#### Nhóm E — Khuyến mãi & Voucher (2 bảng)
| Bảng | Mục đích | PK | FK | Cột nghiệp vụ quan trọng | Quan hệ | Ví dụ dữ liệu thực tế |
|---|---|---|---|---|---|---|
| `vouchers` | Mã giảm giá hệ thống & mã đổi điểm | `id` | Không | `code` (UQ), `discount_type` (`percentage`/`fixed_amount`/`free_shipping`), `discount_value`, `min_order_value`, `max_discount_amount`, `start_date`, `end_date`, `usage_limit`, `used_count`, `is_active` | `1-n` với `orders`, `voucher_usages`; `1-0..1` với `voucher_redemptions` | `(1, 'VAMOS50K', 'fixed_amount', 50000, min=500000, limit=100, used=12)` |
| `voucher_usages` | Lịch sử dùng mã (chống 1 khách dùng 2 lần) *(Mig 003)* | `id` | `voucher_id -> vouchers(id)`, `user_id -> users(id)`, `order_id -> orders(id)` | `used_at`, `UQ(voucher_id, user_id)` | `n-n` giữa `vouchers` & `users`, gắn với `orders` | `(3, voucher_id=1, user_id=2, order_id=10)` |

#### Nhóm F — VAMOS CLUB & Đánh giá (7 bảng — Migrations 005, 006)
| Bảng | Mục đích | PK | FK | Cột nghiệp vụ quan trọng | Quan hệ | Ví dụ dữ liệu thực tế |
|---|---|---|---|---|---|---|
| `reviews` | Đánh giá sản phẩm theo đơn `COMPLETED` | `id` | `user_id`, `order_id`, `product_id` | `rating` (`1..5`), `comment`, `points_earned` (`100..300`), `status`, `UQ(order_id, product_id)` | `n-1` với `users`, `orders`, `products`; `1-n` với `review_media` | `(1, user=2, order=10, product=7, rating=5, points=200, 'APPROVED')` |
| `review_media` | Ảnh/video đính kèm đánh giá | `id` | `review_id -> reviews(id)` | `media_type` (`IMAGE`/`VIDEO`), `media_url`, `file_size` | `n-1` với `reviews` | `(1, review_id=1, 'IMAGE', '/uploads/reviews/...', 245000)` |
| `user_points_wallets` | Ví điểm & hạng thành viên VAMOS CLUB | `user_id` | `user_id -> users(id)` | `available_points`, `lifetime_earned_points`, `tier_code` (`MEMBER`/`SILVER`/`GOLD`/`VIP`), `cycle_start_at`, `cycle_end_at`, `qualifying_points_cycle` | `1-1` (`0..1`) với `users` | `(user_id=2, available=296, tier='MEMBER', cycle_number=1)` |
| `point_transactions` | Sổ cái biến động điểm (ledger) | `id` | `user_id -> users(id)` | `transaction_type`, `amount` (`<>0`), `balance_after`, `reference_type`, `reference_id`, `idempotency_key` (filtered UQ) | `n-1` với `users`; `1-0..1` với `loyalty_point_batches` | `(12, user=2, 'ORDER_PURCHASE', +296, balance_after=296, 'ORDER_PURCHASE_10')` |
| `loyalty_point_batches` | Lô điểm 365 ngày phục vụ trừ FEFO & hết hạn | `id` | `user_id -> users(id)`, `transaction_id -> point_transactions(id)` (UQ) | `initial_points`, `remaining_points`, `expires_at`, `status` (`ACTIVE`/`EXHAUSTED`/`EXPIRED`) | `n-1` với `users`; `1-1` với `point_transactions` | `(8, user=2, tx_id=12, init=296, rem=296, 'ACTIVE')` |
| `point_reward_rules` | Quy tắc đổi điểm lấy voucher/quà | `id` | `target_product_id -> products(id)` (nullable) | `title`, `reward_type`, `points_required`, `discount_type`, `discount_value`, `voucher_valid_days`, `stock_quantity` | `1-n` với `voucher_redemptions` | `(1, 'Voucher 50K', 'VOUCHER', points_required=500, 50000)` |
| `voucher_redemptions` | Lịch sử đổi điểm lấy voucher cá nhân | `id` | `user_id`, `reward_rule_id`, `voucher_id` (UQ) | `points_spent`, `status` (`AVAILABLE`/`USED`/`EXPIRED`/`REVOKED`), `redeemed_at`, `used_at` | `n-1` với `users`, `point_reward_rules`; `1-0..1` với `vouchers` | `(2, user=2, rule=1, voucher_id=4, points=500, 'USED')` |

#### Nhóm G & H — Nội dung & Hệ thống (2 bảng)
| Bảng | Mục đích | PK | FK | Cột nghiệp vụ quan trọng | Quan hệ | Ví dụ dữ liệu thực tế |
|---|---|---|---|---|---|---|
| `banners` | Banner quảng cáo trang chủ | `id` | Không | `title`, `image_url`, `link_url`, `display_order`, `is_active` | Độc lập | `(1, 'MOVE YOUR WAY - BỘ SƯU TẬP 2026', 'https://...', 1, 1)` |
| `schema_migrations` | Theo dõi lịch sử chạy migration | `id` | Không | `version` (UQ), `description`, `applied_at`, `checksum` (SHA-256 64 ký tự) | Độc lập | `(10, '010_add_sepay_bank_transfer.sql', '2026-12-16...', '<sha256>')` |

### 2.3. Giải thích các quan hệ & thiết kế cốt lõi (dạng dễ nói khi bảo vệ)

- **Quan hệ 1-1 (`0..1`):** `users` ↔ `carts` (`carts.user_id` vừa là FK vừa có ràng buộc `UNIQUE`), `users` ↔ `user_points_wallets` (`user_points_wallets.user_id` vừa là PK vừa là FK), `point_transactions` ↔ `loyalty_point_batches` (`transaction_id` là `UNIQUE`).
- **Quan hệ 1-n:** `categories` → `products`, `users` → `orders`, `orders` → `order_items`, `orders` → `order_status_histories`.
- **Quan hệ n-n (tách qua bảng trung gian):**
  - `products` ↔ `sizes` ↔ `colors` tách qua `product_variants` (kèm `sku` và `stock_quantity`).
  - `carts` ↔ `product_variants` tách qua `cart_items` (kèm `quantity`).
  - `users` ↔ `products` (yêu thích) tách qua `wishlist_items`.
  - `orders` ↔ `product_variants` tách qua `order_items`.
  - `vouchers` ↔ `users` tách qua `voucher_usages`.

**Giải đáp nhanh 7 câu hỏi thiết kế ERD:**
1. **Vì sao cần `cart_items` thay vì lưu trực tiếp trong `carts`?**  
   Vì một giỏ hàng có nhiều đôi giày khác nhau và một biến thể SKU có thể nằm trong giỏ của nhiều khách (`n-n`). Tách `cart_items` giúp chuẩn hóa 1NF, đặt ràng buộc `UNIQUE(cart_id, variant_id)` để không bị trùng dòng cùng SKU, dễ khóa dòng (`UPDLOCK, HOLDLOCK`) khi cập nhật số lượng và tái sử dụng bảng `carts` như một đầu mối 1-1 với `users`.
2. **Quan hệ giữa `products`, `product_variants` và SKU/tồn kho:**  
   `products` lưu thông tin chung (tên, mô tả, giá gốc, giá sale). `product_variants` là biến thể vật lý thực sự bán ra (kết hợp `product_id + size_id + color_id`), mỗi biến thể có mã `sku` duy nhất và cột `stock_quantity` riêng. Nhờ vậy size 40 và size 41 của cùng một đôi giày quản lý tồn kho độc lập.
3. **Quan hệ giữa `orders` và `order_items`:**  
   `orders` lưu phần đầu đơn (mã đơn, khách hàng, tổng tiền, trạng thái), còn `order_items` lưu từng dòng sản phẩm đã mua kèm các cột `*_snapshot` (`product_name_snapshot`, `sku_snapshot`, `size_snapshot`, `color_snapshot`, `unit_price`) để sau này Admin có sửa tên hay tăng/giảm giá sản phẩm thì hóa đơn cũ của khách vẫn giữ nguyên sự thật lịch sử.
4. **Quan hệ giữa khách hàng, đơn hàng, thanh toán:**  
   Một khách (`users`) có nhiều đơn (`orders`). Thông tin phương thức/trạng thái thanh toán nằm trên `orders` (`payment_method`, `payment_status`, `payment_code`), còn từng lần SePay gọi webhook được ghi vào `sepay_transactions` (`order_id -> orders(id)`). Ràng buộc filtered unique `uq_sepay_transactions_order_processed` đảm bảo tối đa chỉ 1 giao dịch `PROCESSED` được khớp cho một đơn hàng.
5. **Quan hệ giữa voucher, lịch sử sử dụng voucher và đơn hàng:**  
   `vouchers` lưu định nghĩa mã giảm giá. `orders.voucher_id` lưu mã áp dụng cho đơn đó. `voucher_usages` gắn 3 khóa ngoại (`voucher_id`, `user_id`, `order_id`) với `UNIQUE(voucher_id, user_id)` để khóa cứng quy tắc mỗi khách chỉ dùng một mã hệ thống tối đa 1 lần, và khi hủy đơn có thể truy ngược theo `order_id` để hoàn lượt.
6. **Quan hệ giữa khách hàng, điểm thưởng và lịch sử điểm:**  
   `user_points_wallets` lưu số dư hiện tại và hạng thành viên (truy vấn nhanh), `point_transactions` là sổ cái bất biến ghi từng giao dịch cộng/trừ điểm kèm `idempotency_key`, còn `loyalty_point_batches` chia điểm cộng thành từng lô có hạn 365 ngày để trừ dần theo thứ tự hết hạn trước (FEFO).
7. **Các bảng lưu lịch sử / nhật ký:**  
   Gồm 8 bảng: `order_status_histories` (lịch sử trạng thái đơn), `inventory_transactions` (nhật ký xuất/nhập/hoàn kho), `point_transactions` (sổ cái điểm), `loyalty_point_batches` (lô điểm theo hạn), `voucher_usages` (lịch sử dùng voucher), `voucher_redemptions` (lịch sử đổi điểm lấy voucher), `sepay_transactions` (nhật ký webhook SePay), `schema_migrations` (lịch sử chạy migration).

### 2.4. Đối chiếu ERD với Schema & Tài liệu cũ (Rất quan trọng khi cô hỏi)
- **Bản chính xác nhất (29 bảng, đồng bộ Migrations 001–010):**
  - Nguồn PlantUML: `report/ASSETS/CSDL/erd/ERD_TOAN_HE_THONG_DAY_DU.puml` (29 thực thể, 248 cột, 37 FK).
  - Từ điển dữ liệu: `report/CSDL/SOURCE/DATA_DICTIONARY.md` (khớp 100% với `database/mssql_schema.sql` và migrations `001`–`010`).
  - ERD nhánh đơn hàng/thanh toán mới nhất: `report/ASSETS/CSDL/erd/ERD_GIO_HANG_DON_HANG.puml` (đã có `sepay_transactions`).
- **Các tài liệu/ảnh ERD cũ bị lệch so với schema mới:**
  1. Các ảnh PNG `report/ASSETS/CSDL/reference/H17_ERD_FULL_ALL_TABLES.png`, `H05_ERD_CART_ORDER.png`, `H02_ERD_OVERVIEW.png` và `ERD_TONG_QUAN.puml` vẫn dừng ở mốc **28 bảng** (trước Migration 010 — thiếu `sepay_transactions` và `orders.payment_code`).
  2. Các tài liệu `BAO_CAO_CSDL_VAMOS_STORE.md`, `DATABASE_VERIFICATION.md`, `DOI_CHIEU_ERD_SCHEMA.md` vẫn ghi mốc **28 bảng / 233 cột / 36 FK**.
  3. Header comment trong `database/mssql_schema.sql` (dòng 4, 8, 806) ghi *"28 bảng thực thể sau Migrations 001–008"*, dù phần thân SQL bên dưới đã chứa đầy đủ Migration 009 và 010 (29 bảng).
  4. Thư mục `docs/diagrams/erd/` (`PHYSICAL_ERD.puml`, `vamos_store_erd.puml`, `CONCEPTUAL_ERD.puml`) là các bản cũ 18–26 bảng trước khi thêm VAMOS CLUB và SePay.
- **Các bảng nên mở khi cô hỏi:** Mở `report/ASSETS/CSDL/erd/ERD_TOAN_HE_THONG_DAY_DU.puml` (hoặc `DATA_DICTIONARY.md`) và tập trung vào 6 bảng xương sống: `users` → `products` → `product_variants` → `orders` → `order_items` → `sepay_transactions` (kèm `user_points_wallets` nếu cô hỏi thêm VAMOS CLUB).

**Lời giải thích ERD dễ nói (mẫu 45 giây):**
> *"Thưa cô, cơ sở dữ liệu của em trên SQL Server hiện có 29 bảng, chia theo 4 cụm chính. Cụm sản phẩm tách thông tin chung ở `products` và biến thể size/màu kèm tồn kho ở `product_variants` để mỗi size-màu là một SKU độc lập. Cụm giỏ hàng dùng `carts` và `cart_items` nối với `product_variants`. Cụm đơn hàng gồm `orders` và `order_items` có lưu snapshot tên và giá tại thời điểm mua, đi kèm `order_status_histories` để truy vết trạng thái và `sepay_transactions` để đối soát thanh toán QR chống trùng webhook. Cuối cùng là cụm khuyến mãi và thành viên gồm `vouchers`, `voucher_usages` và ví điểm `user_points_wallets` kết hợp `point_transactions` theo từng lô hạn dùng 365 ngày."*

---

## 3. CÁC TÌNH HUỐNG NGHIỆP VỤ VÀ CÁCH HỆ THỐNG XỬ LÝ

### A. Giỏ hàng và Sản phẩm
- **Khách chưa đăng nhập có được thêm vào giỏ không?** Có. Lưu trong `req.session.guestCart` (`src/controllers/cart.controller.js:43, 234-276`), khi mở `GET /cart` sẽ đồng bộ giá và tồn kho trực tiếp từ DB (`CartController.index`, dòng 46–104). Tài khoản `ADMIN` bị chặn thao tác giỏ hàng (`cart.controller.js:34-39`, `auth.middleware.js:288-296`).
- **Khi đăng nhập, giỏ hàng được xử lý thế nào?** `AuthController.postLogin` (`src/controllers/auth.controller.js:294`) và `postRegister` (dòng 462) gọi `CartController.mergeGuestCart(cartId, guestCart)` (`cart.controller.js:720-795`) để gộp giỏ session vào bảng `carts` + `cart_items` trong transaction, cộng dồn số lượng nhưng vẫn kẹp trần tồn kho và giới hạn tối đa.
- **Phân biệt sản phẩm cùng mẫu nhưng khác size hoặc màu:** Bảng `product_variants` (`database/mssql_schema.sql:266-281`) có `sku UNIQUE` và `UNIQUE(product_id, size_id, color_id)`. `CartController.addItem` (dòng 195–215) tìm chính xác biến thể theo bộ `(product_id, size_name, color_name)`.
- **Một SKU hết hàng có đặt tiếp được không?** Không. `CartController` (dòng 69–76, 226–230, 310–315) chặn khi `stock_quantity <= 0` hoặc `status !== 'active'`. Lúc đặt đơn, `OrderService.createOrder` (`src/services/order.service.js:337-356`) kiểm tra lại tồn kho bên trong transaction.
- **Số lượng tối đa được kiểm soát ở đâu?** `MAX_RETAIL_QUANTITY = 10` kiểm soát chặt trên server tại `validateCartQuantity()` (`src/controllers/cart.controller.js:3-25`), áp dụng ở `addItem`, `buyNow`, `updateItem`, `mergeGuestCart` và kiểm tra lại trong `OrderService.createOrder` (`order.service.js:331-335`). Giao diện `src/views/pages/products/detail.pug:158-210` chỉ hỗ trợ phản hồi tức thì cho người dùng.
- **Hai người cùng mua những sản phẩm cuối cùng:** `OrderService.createOrder` (`src/services/order.service.js:246-254, 343-347`) mở `sql.Transaction`, khóa `cart_items` theo thứ tự `variant_id ASC` (tránh deadlock) với `WITH (UPDLOCK, HOLDLOCK)` và khóa từng dòng `product_variants` bằng `WITH (UPDLOCK, ROWLOCK)`. Người thứ nhất trừ kho xong và commit; người thứ hai vào đọc tồn kho mới, thấy không đủ sẽ bị rollback toàn bộ giao dịch.
- **Số lượng trong giỏ vượt tồn kho:** Khi thêm/cập nhật giỏ sẽ trả lỗi ngay; nếu lúc đặt mới bị giảm tồn kho, `OrderService.createOrder` ném lỗi và giữ nguyên dữ liệu sạch nhờ rollback.
- **Bảng lưu giỏ hàng:** `carts` và `cart_items` (đối với khách đã đăng nhập); `req.session.guestCart` (đối với khách chưa đăng nhập).

### B. Đặt hàng, Thanh toán, Hủy đơn
- **Vòng đời trạng thái đơn hàng (`VALID_TRANSITIONS`, `src/services/order.service.js:11-18`):**
  - `PENDING` → `CONFIRMED` hoặc `CANCELLED`
  - `CONFIRMED` → `PROCESSING` hoặc `CANCELLED`
  - `PROCESSING` → `SHIPPING`
  - `SHIPPING` → `COMPLETED`
  - `COMPLETED` và `CANCELLED` là trạng thái kết thúc (`[]`), không chuyển tiếp hay quay lại được.
  - Đơn `BANK_TRANSFER` bắt buộc phải có `payment_status === 'PAID'` mới được Admin chuyển sang `CONFIRMED`/`PROCESSING`/`SHIPPING`/`COMPLETED` (`order.service.js:906-913`).
- **Thời điểm trừ tồn kho & hoàn tồn kho:**
  - **Trừ kho:** Ngay khi tạo đơn thành công trong `OrderService.createOrder` (`src/services/order.service.js:358-380`) và ghi `inventory_transactions`.
  - **Hoàn kho:** Khi hủy đơn trong `OrderService._executeCancellation` (`src/services/order.service.js:563-597`), cộng lại `stock_quantity` theo thứ tự `product_variant_id ASC` và ghi `inventory_transactions`.
- **Chống hủy 2 lần & chống webhook lặp hoàn kho 2 lần:**
  - `OrderService.cancelOrder` (dòng 644–665) khóa dòng `orders` bằng `WITH (UPDLOCK, ROWLOCK)` và từ chối nếu đã `CANCELLED` hoặc khác `PENDING`. `updateOrderStatusByAdmin` (dòng 875–878) xử lý idempotent nếu `oldStatus === newStatus`.
  - `SepayService.processIncomingTransaction` (`src/services/sepay.service.js:599-652`) ghi vào `sepay_transactions` với khóa duy nhất `sepay_transaction_id`; nếu trùng (`2601`/`2627`) sẽ chuyển sang `_handleDuplicateTransaction` (dòng 548–593) trả `DUPLICATE`, không cập nhật đơn lần 2. Câu lệnh đánh dấu đã trả tiền cũng chặn điều kiện `WHERE id = @orderId AND payment_status = 'UNPAID' AND order_status <> 'CANCELLED'` (dòng 518–525).
- **Đơn đã thanh toán nhưng bị hủy & hoàn tiền:**
  - **Hệ thống KHÔNG có hoàn tiền tự động.** Hàm `OrderService._assertNotPaidBankTransfer` (`src/services/order.service.js:623-627`), được gọi trong cả `cancelOrder` (dòng 655) và `updateOrderStatusByAdmin` (dòng 888), chủ động chặn hủy mọi đơn `BANK_TRANSFER` đã `payment_status === 'PAID'` và yêu cầu xử lý hoàn tiền thủ công ngoài hệ thống.
- **Thanh toán thất bại hoặc hết thời gian thanh toán:**
  - Worker `src/workers/sepayExpirationWorker.js:13-83` chạy định kỳ `runSePayExpirationJob` (`src/jobs/expireSePayOrders.js:82-150`, khóa `sp_getapplock`), gọi `OrderService.expireOverdueBankTransferOrders` (dòng 769–827) → `expireSingleBankTransferOrder` (dòng 694–764) để hủy các đơn `BANK_TRANSFER` + `UNPAID` quá `paymentExpireMinutes` và hoàn tồn kho + voucher qua `_executeCancellation`.
- **Hai yêu cầu cập nhật trạng thái đồng thời:**
  - Tất cả các luồng (`cancelOrder`, `expireSingleBankTransferOrder`, `updateOrderStatusByAdmin`, `_evaluateAndConfirmInTransaction`) đều khóa dòng `orders` với `WITH (UPDLOCK, ROWLOCK)`. Yêu cầu đến sau phải chờ yêu cầu trước commit xong, sau đó đọc trạng thái mới nhất để quyết định (hoặc idempotent, hoặc báo chuyển trạng thái không hợp lệ).
- **Kiểm tra quyền trước khi đổi trạng thái:**
  - Khách hàng chỉ được hủy đơn của chính mình (`requireCustomer` + `WHERE id = @orderId AND user_id = @userId` ở `cancelOrder:645`).
  - Admin phải qua `requireAdmin` (`src/routes/admin.routes.js:7`) và trong `OrderService.updateOrderStatusByAdmin` (dòng 849–856) truy vấn lại DB xác nhận tài khoản `role === 'ADMIN' AND status === 'active'`.

### C. Voucher và VAMOS CLUB
- **Điều kiện, giới hạn lượt & hết hạn voucher (`OrderService._validateAndCalculateVoucher`, `src/services/order.service.js:90-143`):**
  - Kiểm tra `is_active = 1`, thời gian `start_date <= SYSUTCDATETIME() AND end_date > SYSUTCDATETIME()`, `usage_limit = 0 OR used_count < usage_limit`, kiểm tra bảng `voucher_usages` (mỗi khách dùng tối đa 1 lần, dòng 113–122), kiểm tra quyền sở hữu & `status = 'AVAILABLE'` trong `voucher_redemptions` nếu là voucher đổi điểm (dòng 125–139), và điều kiện `min_order_value`.
  - Hỗ trợ 3 loại: `fixed_amount`, `percentage` (có trần `max_discount_amount`), `free_shipping` (`calculateOrderPricing`, dòng 25–85).
- **Hoàn lại voucher khi hủy đơn:** `OrderService._executeCancellation` (`src/services/order.service.js:521-550`) khóa `vouchers` (`UPDLOCK, ROWLOCK`), xóa bản ghi trong `voucher_usages` theo `order_id`, trừ `used_count` đi 1 và đặt lại `voucher_redemptions.status = 'AVAILABLE'`.
- **Khi nào cộng điểm VAMOS CLUB & xử lý khi hủy đơn:**
  - **Điểm mua hàng (3%):** Chỉ cộng **1 lần duy nhất khi Admin chuyển đơn sang `COMPLETED`** (`OrderService.updateOrderStatusByAdmin`, `src/services/order.service.js:916-926` → `LoyaltyService.awardOrderPurchasePoints`, `src/services/loyalty.service.js:347-444`), tính theo `Math.floor((subtotal - discount_amount) * 0.03)`. Vì `COMPLETED` là trạng thái cuối không thể hủy, đơn đã hủy không bao giờ được cộng điểm mua hàng và đơn đã cộng điểm không thể hủy.
  - **Điểm đánh giá (100–300 điểm):** Cộng khi khách gửi review đơn đã `COMPLETED` (`ReviewService.createReview` → `LoyaltyService.calculateReviewPoints` & `awardReviewPoints`, `src/services/loyalty.service.js:149-195, 305-341`).
- **Xác định hạng thành viên:** Trong `src/utils/loyaltyCycle.js:11-18`, hệ thống dùng đúng 4 hạng: **`MEMBER` (0), `SILVER` (1.000), `GOLD` (2.500), `VIP` (5.000)** (chú ý: hạng cao nhất là `VIP`, đúng với tên trong câu hỏi). Chu kỳ xét hạng kéo dài 12 tháng (`addYearsFromAnchor`), kết thúc chu kỳ áp dụng cơ chế hạ tối đa 1 bậc (*Soft Landing*, `evaluateCycleEndTier`, dòng 111–121).
- **Xử lý điểm hết hạn:** Mỗi lần cộng điểm tạo 1 lô trong `loyalty_point_batches` có hạn `EXPIRATION_DAYS = 365` (`src/utils/loyaltyCycle.js:28`, `_awardPointsWithBatch` `loyalty.service.js:246-261`). Khi đổi quà, trừ theo lô sắp hết hạn trước (FEFO, `planFefoDeduction`, `loyaltyCycle.js:286+`). Worker `src/workers/loyaltyWorker.js` (`runLoyaltyCycleWorker` trong `src/jobs/processLoyaltyCycle.js:502+`) quét hết hạn các lô quá `expires_at` và chốt chu kỳ 12 tháng.
- **Tránh cộng điểm 2 lần:** Bảng `point_transactions` có filtered unique index trên `idempotency_key` (`ORDER_PURCHASE_${orderId}`, `REVIEW_${orderId}_${productId}`).

### D. 10 Tình huống đặc biệt dễ bị giảng viên hỏi bất ngờ

| # | Tình huống | 1. Điều kiện xảy ra | 2. Hệ thống xử lý thế nào | 3. Kết quả mong đợi | 4. Trạng thái | 5. Vị trí file/hàm |
|---|---|---|---|---|---|---|
| 1 | **Bấm nút đặt hàng nhiều lần** | Khách click đúp nút Đặt hàng | Client khóa nút submit; Server khóa `carts` & `cart_items` (`UPDLOCK, HOLDLOCK`) và xóa `cart_items` trước khi commit | Chỉ tạo 1 đơn; request thứ 2 thấy giỏ trống và bị từ chối | Đã triển khai | `src/public/js/main.js:161-176, 1781-1808`; `OrderService.createOrder` (`src/services/order.service.js:246-259, 486-488`) |
| 2 | **Mất kết nối khi đang thanh toán QR** | Khách đang ở trang QR thì rớt mạng hoặc tắt tab | Trang thanh toán poll `/checkout/payment/:orderId/status`; Webhook SePay chạy độc lập server-to-server; nếu quá hạn chưa trả sẽ tự hủy | Nếu đã chuyển khoản, webhook vẫn xác nhận `PAID`; nếu chưa, worker tự hủy và hoàn kho | Đã triển khai | `src/views/pages/checkout/payment.pug`; `checkout.controller.js:304-326`; `sepay.service.js:658-680`; `sepayExpirationWorker.js` |
| 3 | **Webhook gửi lặp nhiều lần** | SePay gửi lại cùng một `sepay_transaction_id` | Insert `sepay_transactions` đụng `UNIQUE(sepay_transaction_id)` → `_handleDuplicateTransaction` | Trả HTTP 200 `{success:true}`, không cộng tiền hay đổi trạng thái đơn lần 2 | Đã triển khai | `SepayService.processIncomingTransaction` & `_handleDuplicateTransaction` (`src/services/sepay.service.js:548-652`) |
| 4 | **Đơn đã hủy nhưng vẫn nhận thông báo thanh toán** | Khách chuyển khoản muộn sau khi đơn đã `CANCELLED` | `_evaluateAndConfirmInTransaction` thấy `order_status === 'CANCELLED'` → từ chối cập nhật `PAID`, ghi log `[SEPAY LATE PAYMENT]` vào `order_status_histories` | Đơn vẫn `CANCELLED` & `UNPAID`; giao dịch lưu `REJECTED` (`LATE_PAYMENT_MANUAL_REVIEW`) để Admin đối soát thủ công | Đã triển khai | `SepayService._evaluateAndConfirmInTransaction` (`src/services/sepay.service.js:468-488`) |
| 5 | **Sản phẩm hết hàng lúc đang đặt** | Khách mở trang checkout nhưng người khác mua hết trước khi bấm đặt | `OrderService.createOrder` khóa từng dòng `product_variants` (`UPDLOCK, ROWLOCK`) và kiểm tra `currentStock < item.quantity` | Rollback toàn bộ transaction, không tạo đơn, thông báo hết hàng | Đã triển khai | `OrderService.createOrder` (`src/services/order.service.js:341-356`) |
| 6 | **Khách xem/hủy đơn của người khác (IDOR)** | Khách đổi `:id` trên URL `/account/orders/:id` | Middleware `requireCustomer` + câu SQL luôn lọc `AND o.user_id = @userId` | Trả về không tìm thấy / chặn truy cập, không lộ thông tin đơn người khác | Đã triển khai | `AccountController.getOrderDetail` (`src/controllers/account.controller.js:31`), `OrderService.getOrderDetails` (`src/services/order.service.js:1000-1003`) |
| 7 | **Khách hàng truy cập `/admin/*`** | User `CUSTOMER` gõ trực tiếp `/admin/dashboard` | Router Admin gắn `router.use(requireAdmin)` kiểm tra session & `role === 'ADMIN'` | Trả HTTP `403` (trang lỗi 403) | Đã triển khai | `src/routes/admin.routes.js:7`; `auth.middleware.js:312-335` |
| 8 | **2 Admin cùng thao tác 1 đơn hàng** | Hai Admin mở cùng lúc 1 đơn và bấm đổi trạng thái | `updateOrderStatusByAdmin` khóa dòng `orders` với `WITH (UPDLOCK, ROWLOCK)` | Admin 1 đổi xong; Admin 2 chờ đọc trạng thái mới: nếu trùng trạng thái thì idempotent, nếu sai luồng chuyển thì báo lỗi `VALID_TRANSITIONS` | Đã triển khai | `OrderService.updateOrderStatusByAdmin` (`src/services/order.service.js:861-884`) |
| 9 | **Database bị mất kết nối** | SQL Server ngắt hoặc rớt mạng | Pool reset `activePool` khi lỗi; middleware auth & error handler map lỗi SQL/socket sang HTTP `503` kèm `Retry-After: 30` | Hiển thị trang bảo trì `503` an toàn, không lộ stack trace hay connection string | Đã triển khai | `src/config/database.js:45-50`; `auth.middleware.js:102-119`; `error.middleware.js:109-117` |
| 10 | **Nhập dữ liệu sai / thiếu CSRF token** | Gửi form thiếu `_csrf`, âm số lượng, email/SĐT sai định dạng | `csrfMiddleware` kiểm tra token bằng `crypto.timingSafeEqual`; controller & `validator.js` kiểm tra lại toàn bộ đầu vào trên server | Chặn request (`403` CSRF hoặc báo lỗi validation), không tin dữ liệu client | Đã triển khai | `src/middlewares/csrf.middleware.js:16-58`; `src/utils/validator.js`; `cart.controller.js:9-25` |

---

## 4. DASHBOARD KINH DOANH

### 4.1. Vị trí mã nguồn & cơ chế truy vấn
- **Route:** `GET /admin/dashboard` (và `GET /admin/` redirect sang `/admin/dashboard`) trong `src/routes/admin.routes.js:18-19`, bảo vệ bởi `requireAdmin` + header chống cache nút Back (`no-store`).
- **Controller:** `AdminController.getDashboard` (`src/controllers/admin.controller.js:9-93`) truy vấn trực tiếp SQL Server qua `query()`.
- **View:** `src/views/pages/admin/dashboard.pug`.

### 4.2. Chi tiết các chỉ số hiển thị & đối chiếu dữ liệu thật vs tĩnh
1. **Dữ liệu lấy trực tiếp từ Database thật (`admin.controller.js:12-87`):**
   - **Tổng doanh thu (`totalRevenue`):**  
     `SELECT COALESCE(SUM(total_amount), 0) AS total_revenue FROM orders WHERE order_status = 'COMPLETED' AND payment_status = 'PAID'`  
     → **Đơn `CANCELLED` và đơn chưa thanh toán (`UNPAID`), đơn đang chờ/đang giao đều KHÔNG được tính vào doanh thu.**
   - **Tổng số đơn hàng (`totalOrders`):** `COUNT(*) FROM orders`.
   - **Đơn chờ duyệt (`pendingOrders`):** `COUNT(*) FROM orders WHERE order_status = 'PENDING'`.
   - **Sản phẩm & SKU đang bán:** `COUNT(*) FROM products WHERE status = 'active'` và `COUNT(*) FROM product_variants WHERE status = 'active'`.
   - **Sản phẩm sắp hết hàng (`lowStockItems`):** `TOP 8` biến thể có `stock_quantity <= 5` sắp xếp tăng dần (lưu ý: số hiển thị ở ô KPI dùng `.length` nên bị trần tối đa `8` nếu có hơn 8 SKU sắp hết).
   - **Top 4 sản phẩm bán chạy:** `TOP 4` từ `order_items` ghép `orders` lọc `WHERE o.order_status = 'COMPLETED'` nhóm theo `product_name_snapshot`, sắp xếp theo `SUM(oi.quantity) DESC` *(lưu ý nhỏ: câu query Top 4 lọc `order_status = 'COMPLETED'` nhưng không lọc kèm `payment_status = 'PAID'` như câu Tổng doanh thu)*.
   - **Tỷ lệ hoàn thành đơn (`codSuccessRate`) & bảng thống kê số lượng theo trạng thái:** Tính từ số đếm thực tế (`PENDING`, `CONFIRMED`, `PROCESSING`, `SHIPPING`, `COMPLETED`, `CANCELLED`).
   - **Danh sách đơn cần xử lý gấp (`urgentOrders`):** `TOP 5` đơn `PENDING` mới nhất (nếu không có đơn `PENDING` thì lấy 3 đơn gần nhất).
2. **Các phần CHƯA lấy từ Database / đang để tĩnh trên giao diện:**
   - **Số lượng khách hàng:** Không truy vấn và không hiển thị trên `/admin/dashboard` (Admin xem ở trang `/admin/customers`).
   - **Bộ lọc ngày/tháng/năm:** Chưa có (`getDashboard` không đọc `req.query`).
   - **Hai biểu đồ SVG (`dashboard.pug:91-123` và `142-153`):** Biểu đồ doanh thu 7 ngày (`Thứ 2 (11.2M)` .. `CN (24.9M)`) và vòng cung Donut Chart (`stroke-dasharray`) hiện đang là SVG tĩnh minh họa bố cục, trong khi các con số text bên cạnh (`completedPct`, số lượng từng trạng thái) là số thật từ DB. *(Cần nói thẳng điểm này nếu cô hỏi về 2 biểu đồ).*

### 4.3. Ý nghĩa kinh doanh & Kịch bản demo ngắn
- **Ý nghĩa ra quyết định:**
  - *Tổng doanh thu (`COMPLETED` + `PAID`)* phản ánh đúng tiền thực thu, tránh ảo giác doanh thu từ đơn hủy hoặc đơn chưa chuyển khoản.
  - *Đơn `PENDING`* giúp nhân viên ưu tiên gọi xác nhận/đóng gói ngay.
  - *Cảnh báo tồn kho `<= 5`* giúp chủ shop lên kế hoạch nhập hàng cho đúng size/màu sắp đứt gãy.
  - *Top 4 bán chạy* giúp nhận diện mẫu chủ lực để đẩy quảng cáo hoặc làm banner.
- **Kịch bản demo 5 bước:**
  1. Đăng nhập tài khoản `ADMIN` tại `/auth/login` → tự động vào `/admin/dashboard`.
  2. Chỉ 4 thẻ KPI trên cùng (Doanh thu thực thu, Đơn chờ xử lý, Sản phẩm/SKU active, Cảnh báo tồn kho `<= 5`).
  3. Giải thích công thức doanh thu trong `admin.controller.js:12` (chỉ tính `COMPLETED` + `PAID`, loại bỏ `CANCELLED` và `UNPAID`).
  4. Chỉ bảng **Đơn cần xử lý gấp** và chuyển sang `/admin/orders` để minh họa việc duyệt 1 đơn hàng làm thay đổi chỉ số trên Dashboard.
  5. Chuyển sang `/admin/inventory` (hoặc `/admin/products`) để đối chiếu các SKU tồn kho thấp.

---

## 5. DEPLOYMENT VÀ MÔI TRƯỜNG CHẠY

- **Trạng thái thực tế hiện tại:** **Chỉ đang chạy trên máy cá nhân (`localhost:3000`). Chưa triển khai công khai ra môi trường online cho người dùng bên ngoài truy cập.**
- **Hạ tầng & cấu hình đã chuẩn bị sẵn (chưa chạy trên server thật):**
  - **Containerization:** `Dockerfile` (multi-stage `node:24-alpine`, build Tailwind CSS, `USER node` non-root, tạo thư mục upload ảnh review, `HEALTHCHECK` `/health/live`).
  - **Production Blueprint:** `docker-compose.prod.yml` tách 4 dịch vụ (`app` bind `127.0.0.1:3000`, `redis:7-alpine` lưu session AOF, `sepay-expiration-worker`, `loyalty-worker`) kết nối Production SQL Server bên ngoài với `DB_ENCRYPT=true`, `DB_TRUST_SERVER_CERTIFICATE=false`.
  - **Reverse Proxy mẫu:** `deploy/production/nginx.vamos-store.conf` dùng domain giữ chỗ `store.example.com`.
  - **Cấu hình bảo vệ (`src/config/app.config.js:12-53, 125-187`):** Ở chế độ `NODE_ENV=production`, hệ thống áp dụng nguyên tắc fail-closed — bắt buộc có `SESSION_SECRET` mạnh, `TRUST_PROXY` tường minh (cấm `true` chung chung), `REDIS_URL`, và tách biệt cấu hình SePay `TEST`/`LIVE`.
- **Cách khởi động & kiểm tra hoạt động:**
  - Chạy local dev: `node server.js` (hoặc `npm run dev`).
  - Chạy local test an toàn: `NODE_ENV=test`, `DB_TEST_NAME=vamos_store_test_db`, `node server.js`.
  - **Health Check & Readiness Check (`src/routes/health.routes.js`):**
    - `GET /health/live`: kiểm tra tiến trình Node.js còn sống (`uptime`).
    - `GET /health/ready`: kiểm tra thực sự `SELECT 1` xuống SQL Server và `PING` Redis (khi bật Redis) với timeout `2000ms`, trả `200` hoặc `503`.
- **Quản lý Migration:** Chạy qua `database/init_mssql.js` (sử dụng `db-guard.js` chống chạy nhầm DB, khóa phân tán `sp_getapplock`, transaction từng file với `SET XACT_ABORT ON`, kiểm tra checksum SHA-256 lưu trong `schema_migrations`).
- **Xử lý khi server/DB gặp lỗi:** `server.js:50-93` xử lý graceful shutdown khi nhận `SIGTERM`/`SIGINT` (đóng HTTP server và pool DB, có timer cưỡng bức sau 15 giây). Khi DB mất kết nối, `src/config/database.js:45-50` hủy `activePool` để lần gọi sau tạo kết nối mới, đồng thời trả trang `503` thân thiện.
- **Backup Database:** **Chưa có script tự động backup DB** trong mã nguồn. Thư mục `backups/` hiện chứa 16 bản sao lưu mã nguồn/báo cáo kiểm toán nội bộ, không phải file `.bak` của SQL Server. Quy trình backup/restore định kỳ (Full hàng ngày + Transaction Log 15–30 phút + kiểm thử restore hàng tháng) mới được mô tả dưới dạng tài liệu vận hành trong `deploy/production/DEPLOYMENT_AND_OPERATIONS_RUNBOOK.md` (Mục 4.1).

---

## 6. LOGS VÀ KIỂM CHỨNG 100 NGƯỜI DÙNG

### 6.1. Cơ chế Logging hiện tại
- **HTTP Request Logger:** `src/app.js:61-63` dùng `morgan('dev')`, nhưng **chỉ bật khi `NODE_ENV === 'development'`**, tắt ở `test` và `production`.
- **Custom Logger (Winston/Pino):** **Chưa cài đặt** (`package.json` không có thư viện logger chuyên dụng).
- **Log lỗi hệ thống (`src/middlewares/error.middleware.js:32-44`):** Dùng `console.error`, tự động loại bỏ ký tự xuống dòng (chống log injection) và che thông tin nhạy cảm (`[REDACTED_EMAIL]`, `password/secret/token=...`, `Bearer ...`).
- **Log nghiệp vụ & thanh toán có cấu trúc (Structured JSON):**
  - `src/controllers/sepay.controller.js:11-31`: Mỗi webhook sinh một `correlationId` (`crypto.randomUUID()`), log JSON sự kiện `sepay_webhook_delivery` gồm `receivedAt`, `durationMs`, `httpStatus`, `hmacValid`, `outcome`, `reason` — chủ động **không log** raw body, API key, chữ ký HMAC hay thông tin tài khoản/người gửi.
  - Các worker/job (`sepayExpirationWorker.js`, `loyaltyWorker.js`, `expireSePayOrders.js`, `processLoyaltyCycle.js`, `redis-session.js`) đều log JSON ra `stdout`/`stderr` và tóm tắt lỗi qua hàm làm sạch.
- **Theo dõi `requestId` / `userId`:** Chưa có middleware gắn `requestId` hoặc `userId` cho toàn bộ request HTTP (mới có `correlationId` tại endpoint webhook SePay).
- **Nơi lưu & Log Rotation:** Toàn bộ log ghi ra `stdout`/`stderr` (chưa ghi file log riêng trong app). Việc xoay vòng log (rotation) khi chạy container được cấu hình ở tầng Docker `json-file` (`max-size: "20m"`, `max-file: "5"`) và `/etc/logrotate.d/nginx` theo `deploy/production/DEPLOYMENT_AND_OPERATIONS_RUNBOOK.md:104-106`.
- **Khả năng truy vết giao dịch:** Có thể truy vết một giao dịch mua hàng từ đơn hàng đến kho và thanh toán thông qua các bảng DB (`orders` + `order_status_histories` + `inventory_transactions` + `sepay_transactions` + `point_transactions`), còn ở tầng HTTP request thông thường chưa có `requestId` xuyên suốt.

### 6.2. Phân biệt Logging vs Load Testing (100 người dùng)
- **Logging** chỉ ghi nhận hoạt động và lỗi; **không thể dùng việc có logger để kết luận hệ thống chịu được 100 người dùng đồng thời**.
- **Thực trạng kiểm thử tải trong dự án:**
  - Không có script kiểm thử tải (`k6`, `Artillery`, `JMeter`, `Autocannon`, `Locust`) nào trong repo.
  - Không có số liệu đo `response time`, `throughput` (req/s), `error rate` hay mức sử dụng `CPU/RAM` dưới tải 100 CCU.
  - `docs/assignment/TEST_PLAN.md:23` ghi rõ Load/Stress Testing nằm ngoài phạm vi (Out of Scope), và `report/CSDL/SOURCE/DATABASE_VERIFICATION.md:89` cũng xác nhận chưa chạy kiểm thử tải đồng thời.

**Câu trả lời mẫu khi cô hỏi: *"Hệ thống của em có thể phục vụ 100 người dùng đồng thời không?"***
> *"Thưa cô, em xin trả lời trung thực là hiện tại dự án chưa thực hiện kiểm thử tải (Load Testing) bằng các công cụ như k6 hay JMeter, nên em chưa có số liệu đo lường thực tế về thời gian phản hồi hay tỷ lệ lỗi để khẳng định hệ thống chịu được 100 người dùng đồng thời. Tuy nhiên, về mặt thiết kế để sẵn sàng mở rộng, em đã xử lý các điểm nghẽn dễ gặp khi nhiều người vào cùng lúc: dùng Connection Pool cho SQL Server, khóa dòng `UPDLOCK/ROWLOCK` khi trừ tồn kho để tránh bán âm, tách session sang Redis và tách các job chạy nền sang worker riêng ở cấu hình production. Nếu triển khai thực tế, bước tiếp theo bắt buộc của em là chạy kịch bản kiểm thử tải 100 CCU trước khi đưa vào vận hành."*

---

## 7. DANH SÁCH MỤC KIỂM THỬ ĐỂ TRÌNH DIỄN

| Hạng mục | Đường dẫn chính xác | Tệp cần mở | Cách chạy (khi cần demo) | Kết quả đã xác minh |
|---|---|---|---|---|
| **1. Unit Test (Java Reference Module)** | `01-UNIT-TESTING/` | `pom.xml`, `InputValidatorTest.java`, `OrderStateMachineTest.java`, `PricingAndVoucherServiceTest.java` | `cd 01-UNIT-TESTING; mvn test` *(không cần bật web hay SQL Server)* | **79/79 invocations PASS** (`0` fail, `0` error) — xác minh tại `01-UNIT-TESTING/target/surefire-reports/` |
| **2. Selenium Automation (Chrome thật)** | `02-SELENIUM-AUTOMATION/` | `pom.xml`, `BaseTest.java`, `LoginTest.java`, `RegisterTest.java`, `CrudTest.java` | Bật web chế độ `test` trên port `3000`, rồi chạy `cd 02-SELENIUM-AUTOMATION; mvn test` | **37/37 PASS** ở Phase 7.5 (`SELENIUM_REPAIR_REPORT.md`, chạy trên port `3001`). *(Lưu ý: file XML mới nhất lúc `2026-12-16T14-27` ghi 37 lỗi do lúc đó server local chưa bật)* |
| **3. Integration & Unit Tests (Node.js)** | `tests/`, `package.json` | `tests/test_db_guard.js`, `test_sepay_integration.js`, `test_loyalty_cycle_integration.js`, `regression_suite.js` | `npm run test:validator`, `npm run test:sepay`, hoặc `npm run test:all` (47 tệp `.js`) | Có sẵn bộ test tích hợp kiểm chứng DB Guard, SePay, Loyalty, Free Shipping, Voucher Stock |
| **4. Bảng Test Case (84 TC)** | `docs/assignment/` | `ASSIGNMENT_TEST_CASES.xlsx` (7 sheet) | Mở bằng Microsoft Excel | **84/84 TC** (`83 PASS`, `0 FAIL`, `1 BLOCKED` — `TC_LOGIN_019` thiết kế sẵn chưa có tính năng quên mật khẩu) |
| **5. Kế hoạch & Báo cáo kiểm thử** | `docs/assignment/` | `TEST_PLAN.md`, `FINAL_ASSIGNMENT_REPORT.md`, `Bao_cao_ASM_SOF309_Tran_Trung_Dung.pdf` | Mở bằng VS Code / PDF Reader | Đầy đủ phạm vi, báo cáo tổng hợp và 50 ảnh chụp baseline + 50 ảnh retest tại `antigravity-test-evidence/` |
| **6. CI/CD Workflows** | `.github/workflows/` | `ci.yml`, `automation-tests.yml`, `production-readiness.yml` | Mở trực tiếp trong VS Code | Định nghĩa 3 pipeline kiểm thử tự động Node.js + MSSQL 2022 + Redis 7 + Java Maven + Docker smoke test |

---

## 8. KỊCH BẢN BẢO VỆ THỰC TẾ (10–15 PHÚT)

1. **Giới thiệu nhanh dự án (1 phút):** VAMOS STORE — website thương mại điện tử bán giày Sneaker/Thể thao/Sandal, stack Node.js + Express + Pug + Tailwind CSS + SQL Server (29 bảng), tích hợp thanh toán SePay QR và hệ thống tích điểm VAMOS CLUB.
2. **Kiến trúc & Database (1.5 phút):** Mở `src/app.js` và `database/migrations/` để chỉ rõ kiến trúc 3 lớp, 10 file migration có checksum SHA-256 và `db-guard.js` chống test ghi nhầm sang DB phát triển.
3. **Giải thích ERD (2 phút):** Mở `ERD_TOAN_HE_THONG_DAY_DU.puml` (hoặc `DATA_DICTIONARY.md`), trình bày 4 cụm bảng chính, giải thích vì sao tách `product_variants`, `cart_items`, `order_items` (snapshot) và `sepay_transactions`.
4. **Demo luồng Khách hàng mua hàng (2.5 phút):** Truy cập `http://localhost:3000`, chọn sản phẩm → chọn size/màu → thêm giỏ hàng (thử tăng quá 10 đôi để thấy chặn số lượng) → đăng nhập tài khoản test (thấy tự merge giỏ) → vào `/checkout`, áp thử mã `VAMOS50K` → đặt đơn COD hoặc chuyển khoản QR → vào `/account/orders` xem chi tiết đơn và thử hủy đơn `PENDING` để thấy tồn kho & voucher được hoàn lại.
5. **Demo luồng Admin xử lý đơn hàng (2 phút):** Đăng nhập Admin → vào `/admin/orders` → chọn đơn vừa tạo → chuyển trạng thái `PENDING` → `CONFIRMED` → `COMPLETED` (nếu là đơn chuyển khoản `UNPAID` thì chỉ ra hệ thống chặn không cho duyệt nếu chưa `PAID`).
6. **Demo Dashboard kinh doanh (1.5 phút):** Mở `/admin/dashboard`, chỉ 4 thẻ KPI, giải thích công thức doanh thu chỉ tính `COMPLETED` + `PAID`, giải thích ý nghĩa cảnh báo tồn kho `<= 5` và minh họa đối chiếu sang `/admin/inventory`. (Chủ động nói rõ 2 biểu đồ SVG hiện là giao diện mẫu tĩnh).
7. **Giải thích Logging & Deployment (1.5 phút):** Mở `sepay.controller.js`, `error.middleware.js` để chứng minh che thông tin nhạy cảm & `correlationId`; mở `docker-compose.prod.yml` và `/health/ready` để giải thích mô hình triển khai sẵn sàng và thừa nhận trung thực hiện mới chạy local, chưa load test 100 người dùng.
8. **Mở mục kiểm thử (1.5 phút):** Chạy nhanh `mvn test -Dtest=OrderStateMachineTest` trong `01-UNIT-TESTING/` (~3–5 giây) và mở `ASSIGNMENT_TEST_CASES.xlsx` + `LoginTest.java` (nếu cô yêu cầu xem Selenium).
9. **Kết thúc — Điểm nổi bật & Giới hạn (30 giây):** Nhấn mạnh điểm mạnh là kiểm soát giao dịch ACID (`UPDLOCK/ROWLOCK`), idempotency webhook & tích điểm, và nêu trung thực giới hạn: chưa làm hoàn tiền tự động, chưa làm quên mật khẩu và chưa load test 100 CCU.

---

## 9. BỘ CÂU HỎI VÀ TRẢ LỜI MẪU (25 CÂU VẤN ĐÁP)

1. **Khách chưa đăng nhập thêm giỏ hàng lưu ở đâu, đăng nhập xong có mất không?**  
   *Trả lời:* Lưu ở `req.session.guestCart`. Khi đăng nhập hoặc đăng ký, `CartController.mergeGuestCart()` (`src/controllers/cart.controller.js:720`) tự động gộp toàn bộ vào bảng `carts` và `cart_items` trong DB nên không bị mất.
2. **Tại sao phải tách bảng `product_variants` khỏi `products`?**  
   *Trả lời:* Một mẫu giày có nhiều size và màu khác nhau. Tách `product_variants` với ràng buộc `UNIQUE(product_id, size_id, color_id)` giúp mỗi cặp size-màu có mã `sku` và `stock_quantity` riêng, tránh bán nhầm size còn/hết.
3. **Tại sao cần `cart_items` mà không lưu danh sách sản phẩm thành 1 chuỗi JSON trong `carts`?**  
   *Trả lời:* Vì quan hệ giữa giỏ hàng và biến thể sản phẩm là `n-n`. Tách `cart_items` giúp ràng buộc khóa ngoại toàn vẹn tới `product_variants`, tránh trùng dòng nhờ `UNIQUE(cart_id, variant_id)` và cho phép khóa từng dòng (`UPDLOCK`) khi cập nhật hoặc đặt hàng.
4. **Hệ thống giới hạn tối đa bao nhiêu sản phẩm mỗi lần mua, kiểm soát ở đâu?**  
   *Trả lời:* Tối đa `10` đôi/biến thể (`MAX_RETAIL_QUANTITY = 10`), kiểm tra trên server tại `validateCartQuantity()` trong `cart.controller.js:3-25` và kiểm tra lại trong `OrderService.createOrder()` (`order.service.js:331-335`).
5. **Nếu 2 khách cùng bấm mua đôi giày cuối cùng cùng lúc thì sao?**  
   *Trả lời:* `OrderService.createOrder()` (`order.service.js:343-347`) mở SQL transaction và dùng `WITH (UPDLOCK, ROWLOCK)` trên `product_variants` theo thứ tự `variant_id ASC`. Người thứ nhất trừ kho thành công; người thứ hai chờ xong đọc lại thấy kho bằng 0 nên giao dịch bị rollback, không bị bán âm kho.
6. **Vì sao `order_items` lại có các cột `*_snapshot`?**  
   *Trả lời:* Để lưu cố định tên sản phẩm, SKU, size, màu và đơn giá tại đúng thời điểm khách mua. Sau này Admin có đổi giá hay sửa tên sản phẩm thì hóa đơn và doanh thu lịch sử trong `orders`/`order_items` không bị sai lệch.
7. **Đơn hàng đi qua những trạng thái nào?**  
   *Trả lời:* Theo `VALID_TRANSITIONS` (`order.service.js:11-18`): `PENDING` → `CONFIRMED` → `PROCESSING` → `SHIPPING` → `COMPLETED`. Chỉ cho phép `CANCELLED` khi đơn đang ở `PENDING` hoặc `CONFIRMED`.
8. **Tồn kho bị trừ lúc nào? Khi hủy đơn có hoàn lại không?**  
   *Trả lời:* Trừ ngay khi tạo đơn trong `createOrder()` và hoàn lại trong `_executeCancellation()` (`order.service.js:563-597`), cả hai đều ghi vết vào bảng `inventory_transactions`.
9. **Đơn chuyển khoản `BANK_TRANSFER` chưa trả tiền mà Admin bấm xác nhận thì sao?**  
   *Trả lời:* Hệ thống chặn lại tại `order.service.js:906-913`: đơn `BANK_TRANSFER` bắt buộc `payment_status === 'PAID'` mới được chuyển sang `CONFIRMED`, `PROCESSING`, `SHIPPING` hay `COMPLETED`.
10. **Nếu khách hàng cố hủy đơn đã thanh toán `PAID` thì có tự hoàn tiền về ngân hàng không?**  
    *Trả lời:* Hiện tại **chưa hỗ trợ hoàn tiền tự động**. Hàm `_assertNotPaidBankTransfer()` (`order.service.js:623-627`) chặn việc hủy tự động đơn `BANK_TRANSFER` đã `PAID` để yêu cầu nhân viên đối soát và hoàn tiền thủ công.
11. **Khách tạo đơn chuyển khoản QR xong bỏ đi không trả tiền thì đơn giữ mãi hay sao?**  
    *Trả lời:* Worker `sepayExpirationWorker.js` chạy định kỳ job `expireOverdueBankTransferOrders()` (`order.service.js:769-827`), tự động hủy các đơn quá hạn chưa thanh toán và hoàn lại tồn kho lẫn voucher.
12. **Làm sao chống SePay gửi webhook trùng làm cộng tiền 2 lần?**  
    *Trả lời:* Mỗi giao dịch webhook lưu vào `sepay_transactions` với `sepay_transaction_id` là `UNIQUE`. Nếu gửi lặp, lỗi trùng khóa chuyển sang `_handleDuplicateTransaction()` (`sepay.service.js:548-593`) bỏ qua không cập nhật đơn, và bản thân câu `UPDATE orders` cũng kiểm tra `WHERE payment_status = 'UNPAID' AND order_status <> 'CANCELLED'`.
13. **Khách chuyển khoản muộn sau khi đơn đã bị hủy quá hạn thì xử lý sao?**  
    *Trả lời:* `_evaluateAndConfirmInTransaction()` (`sepay.service.js:468-488`) phát hiện đơn đã `CANCELLED`, đánh dấu giao dịch là `REJECTED` (`LATE_PAYMENT_MANUAL_REVIEW`) và ghi thêm ghi chú `[SEPAY LATE PAYMENT]` vào `order_status_histories` để Admin xử lý thủ công.
14. **Làm sao đảm bảo một khách không dùng 1 mã voucher hệ thống nhiều lần?**  
    *Trả lời:* Nhờ bảng `voucher_usages` có ràng buộc `UNIQUE(voucher_id, user_id)` kết hợp kiểm tra trong `_validateAndCalculateVoucher()` (`order.service.js:113-122`). Khi hủy đơn, bản ghi này được xóa để khách dùng lại được mã.
15. **Điểm VAMOS CLUB được cộng khi nào? Hủy đơn có bị trừ điểm không?**  
    *Trả lời:* Điểm mua hàng (3%) chỉ cộng **khi đơn chuyển sang `COMPLETED`** (`order.service.js:916-926`). Vì `COMPLETED` không thể hủy nữa nên đơn hủy sẽ không bao giờ được cộng điểm.
16. **Hệ thống có mấy hạng thành viên và cơ chế tụt hạng thế nào?**  
    *Trả lời:* Có 4 hạng trong `src/utils/loyaltyCycle.js:11-18`: `MEMBER` (0), `SILVER` (1.000), `GOLD` (2.500), `VIP` (5.000). Sau chu kỳ 12 tháng, hệ thống dùng cơ chế Soft Landing (`evaluateCycleEndTier`) hạ tối đa 1 hạng thay vì tụt thẳng xuống đáy.
17. **Điểm thưởng có hết hạn không và trừ điểm theo thứ tự nào?**  
    *Trả lời:* Có, mỗi lần cộng tạo 1 lô trong `loyalty_point_batches` hạn `365 ngày`. Khi đổi voucher sẽ trừ từ lô sắp hết hạn trước (FEFO — `planFefoDeduction`).
18. **Làm sao tránh cộng điểm 2 lần cho cùng một đơn hàng?**  
    *Trả lời:* Bảng `point_transactions` có khóa duy nhất lọc `idempotency_key` với định dạng `ORDER_PURCHASE_<orderId>` (`loyalty.service.js:394`).
19. **Doanh thu trên Dashboard tính theo công thức nào?**  
    *Trả lời:* `SUM(total_amount)` của bảng `orders` với điều kiện `order_status = 'COMPLETED' AND payment_status = 'PAID'` (`admin.controller.js:12`). Đơn hủy và đơn chưa thanh toán không được tính.
20. **Hai biểu đồ trên Dashboard có lấy số liệu từ DB không?**  
    *Trả lời:* Em xin trả lời thẳng là hai hình SVG biểu đồ (doanh thu 7 ngày và vòng tròn tỷ lệ) hiện đang là dữ liệu mẫu tĩnh trên `dashboard.pug`, còn toàn bộ 4 thẻ KPI, tỷ lệ % bằng chữ, bảng đơn khẩn và Top 4 bán chạy là dữ liệu truy vấn trực tiếp từ SQL Server.
21. **Khách hàng tự sửa URL để xem đơn của người khác hoặc vào `/admin` được không?**  
    *Trả lời:* Không. Mọi route `/admin/*` bị chặn bởi `requireAdmin` (trả `403`). Mọi truy vấn xem/hủy đơn của khách đều qua `requireCustomer` và ép điều kiện `AND o.user_id = @userId` (`order.service.js:1000-1003`).
22. **Khi Admin đăng xuất rồi bấm nút Back trình duyệt có thấy lại trang quản trị không?**  
    *Trả lời:* Không, vì `src/routes/admin.routes.js:10-15` gắn header `Cache-Control: no-store, no-cache, must-revalidate, private` để chặn BFCache của trình duyệt.
23. **Vì sao trong repo có nhiều bản ERD ghi 26 hoặc 28 bảng?**  
    *Trả lời:* Hệ thống phát triển qua 10 migration. Các file cũ ở `docs/diagrams/erd/` (26 bảng) hoặc ảnh PNG cũ (28 bảng) được tạo trước Migration 010 (`sepay_transactions`). Bản đúng nhất khớp 100% với SQL Server hiện tại là `ERD_TOAN_HE_THONG_DAY_DU.puml` và `DATA_DICTIONARY.md` (29 bảng, 248 cột, 37 FK).
24. **Hệ thống đã deploy lên mạng thật chưa?**  
    *Trả lời:* Chưa. Hiện hệ thống mới chạy trên môi trường máy cá nhân (`localhost:3000`). Nhóm đã chuẩn bị sẵn `Dockerfile`, `docker-compose.prod.yml`, cấu hình Nginx mẫu và endpoint `/health/live`, `/health/ready` cho giai đoạn triển khai sau.
25. **Tại sao lại có 2 project kiểm thử Java (`01-UNIT-TESTING` và `02-SELENIUM-AUTOMATION`) trong dự án Node.js?**  
    *Trả lời:* `02-SELENIUM-AUTOMATION` là kiểm thử giao diện E2E trực tiếp trên trình duyệt Chrome chạy vào web Node.js (`LoginTest`, `RegisterTest`, `CrudTest`). Còn `01-UNIT-TESTING` là module tham chiếu bằng Java (JUnit 5 + Mockito) dùng để kiểm thử cô lập các quy tắc nghiệp vụ cốt lõi (`InputValidator`, `OrderStateMachine`, `PricingAndVoucherService`) phục vụ yêu cầu môn kiểm thử phần mềm.

---

## 10. NHỮNG NỘI DUNG CHƯA TRIỂN KHAI HOẶC CHƯA ĐỦ BẰNG CHỨNG

1. **Chưa triển khai hoàn tiền tự động:** Đơn `BANK_TRANSFER` đã `PAID` bị chặn hủy tự động (`OrderService._assertNotPaidBankTransfer`), cần xử lý hoàn tiền thủ công.
2. **Chưa triển khai tính năng Quên mật khẩu:** Bảng `password_reset_tokens` đã có trong schema nhưng chưa có route/service xử lý; UI hiển thị thông báo chưa hỗ trợ (`TC_LOGIN_019` ở trạng thái `BLOCKED`).
3. **Biểu đồ & Bộ lọc ngày trên Admin Dashboard:** 2 biểu đồ SVG trên `dashboard.pug` dùng số liệu mẫu tĩnh; chưa có bộ lọc doanh thu theo khoảng ngày/tháng/năm.
4. **Chưa triển khai công khai (Public Deployment):** Mới chạy trên `localhost`; `deploy/production/` là mẫu cấu hình với domain giữ chỗ `store.example.com`.
5. **Chưa có bằng chứng Load Testing 100 người dùng đồng thời:** Không có script `k6`/`Artillery`/`JMeter` hay báo cáo throughput/latency.
6. **Chưa có tự động Backup SQL Server & App-level Log Rotation:** Mới có hướng dẫn quy trình thủ công trong runbook; log ứng dụng hiện xuất ra `stdout`/`stderr`.
7. **Lệch phiên bản ảnh ERD PNG cũ (28 bảng) so với mã nguồn SQL & `.puml` (29 bảng):** Cần mở file `.puml` (`ERD_TOAN_HE_THONG_DAY_DU.puml`) hoặc `DATA_DICTIONARY.md` khi trình bày trước giảng viên.
8. **Kết quả Selenium XML mới nhất trên đĩa (`2026-12-16T14-27`):** Báo lỗi `ERR_CONNECTION_REFUSED` do lúc chạy server local chưa bật; kết quả pass `37/37` gần nhất được xác minh ở Phase 7.5 (`SELENIUM_REPAIR_REPORT.md`), cần chạy lại `mvn test` khi server đang bật nếu muốn lấy file XML mới nhất.
