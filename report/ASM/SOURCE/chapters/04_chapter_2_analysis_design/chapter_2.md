<!-- PAGEBREAK -->

# CHƯƠNG II: PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG

## 1. PHÂN TÍCH NGHIỆP VỤ

Hệ thống VAMOS STORE phân tách rõ nghiệp vụ theo 3 tác nhân chính (`Guest`, `Customer`, `Admin`) phù hợp với hệ thống định tuyến và middleware phân quyền trong mã nguồn.

### 1.1. Nghiệp vụ của Khách vãng lai (Guest)

- **Duyệt trang chủ và sản phẩm:** Xem banner sự kiện, sản phẩm nổi bật, sản phẩm mới nhất và danh mục giày.
- **Tìm kiếm và lọc đa tiêu chí:** Tìm theo từ khóa (`q` / live-search), lọc theo danh mục (`cat`), đối tượng (`gender`), kích cỡ (`size`), màu sắc (`color`), khoảng giá (`minPrice`, `maxPrice`) và sắp xếp.
- **Xem chi tiết sản phẩm:** Xem thư viện ảnh, bảng quy đổi size, tình trạng tồn kho từng biến thể Size × Màu sắc và các đánh giá đã được duyệt.
- **Đăng ký và đăng nhập:** Đăng ký tài khoản mới (tự động tạo giỏ hàng 1:1 và ví điểm VAMOS CLUB) hoặc đăng nhập bằng email và mật khẩu. *(Chức năng quên mật khẩu hiện mới có thiết kế bảng `password_reset_tokens` và liên kết giao diện, chưa triển khai luồng gửi email runtime).*

### 1.2. Nghiệp vụ của Khách hàng thành viên (Customer)

- **Kế thừa quyền Guest:** Xem, tìm kiếm, lọc và xem chi tiết sản phẩm.
- **Quản lý hồ sơ và sổ địa chỉ:** Cập nhật thông tin cá nhân, đổi mật khẩu, thêm/sửa/xóa địa chỉ nhận hàng và đặt địa chỉ mặc định.
- **Quản lý giỏ hàng và yêu thích:** Thêm biến thể SKU vào giỏ hàng cá nhân (`carts`/`cart_items`), cập nhật số lượng (tối đa 10 đôi/mặt hàng bán lẻ), xóa sản phẩm; thêm/bỏ sản phẩm yêu thích (`wishlist_items`).
- **Đặt hàng thanh toán COD:** Chọn địa chỉ giao hàng, áp dụng voucher (giảm %, giảm tiền hoặc miễn phí vận chuyển), kiểm tra tổng tiền và xác nhận đặt hàng.
- **Theo dõi và hủy đơn hàng:** Xem lịch sử đơn hàng, chi tiết snapshot đơn hàng và tự hủy đơn khi trạng thái còn `PENDING` (hệ thống tự động hoàn tồn kho và lượt dùng voucher).
- **VAMOS CLUB và Review-to-Earn:** Xem số dư điểm, hạng thành viên theo chu kỳ 12 tháng, lô điểm hết hạn FEFO 365 ngày; đổi điểm lấy voucher (`point_reward_rules`, `voucher_redemptions`); viết đánh giá sản phẩm kèm ảnh/video sau khi đơn đạt `COMPLETED` để nhận thưởng 100–300 điểm.

### 1.3. Nghiệp vụ của Quản trị viên (Admin)

- **Bảng điều khiển (Dashboard):** Theo dõi doanh thu thực tế (đơn `COMPLETED` và `PAID`), số lượng đơn theo trạng thái, Top sản phẩm bán chạy và cảnh báo biến thể sắp hết hàng (`stock_quantity <= 5`).
- **Quản lý danh mục, thương hiệu và banner:** Thêm, sửa, bật/tắt hiển thị danh mục, thương hiệu và banner trang chủ.
- **Quản lý sản phẩm và biến thể SKU:** Tạo/sửa sản phẩm cha, quản lý ảnh sản phẩm (`is_primary = 1`), cấu hình ma trận biến thể `Size × Color × SKU`.
- **Quản lý tồn kho (Thẻ kho):** Điều chỉnh tăng/giảm số lượng tồn theo từng SKU kèm lý do bắt buộc và ghi nhận vào `inventory_transactions`.
- **Vận hành đơn hàng:** Chuyển đổi trạng thái đơn hàng theo máy trạng thái (`PENDING -> CONFIRMED -> PROCESSING -> SHIPPING -> COMPLETED` hoặc `CANCELLED` kèm hoàn kho tự động).
- **Quản lý voucher và khách hàng:** Tạo/cập nhật mã giảm giá, theo dõi lượt sử dụng; xem danh sách khách hàng và khóa/mở khóa tài khoản `CUSTOMER` (chặn khóa tài khoản `ADMIN`).

### 1.4. Ma trận phân quyền các tác nhân

| Phân hệ / Nghiệp vụ | Khách vãng lai (Guest) | Khách hàng (Customer) | Quản trị viên (Admin) |
| :--- | :---: | :---: | :---: |
| Xem trang chủ, tìm kiếm, lọc sản phẩm | Cho phép | Cho phép | Cho phép |
| Xem chi tiết sản phẩm, kiểm tra tồn kho SKU | Cho phép | Cho phép | Cho phép |
| Đăng ký / Đăng nhập tài khoản | Cho phép | Cho phép | Cho phép |
| Quản lý giỏ hàng & Danh sách yêu thích | Không | Toàn quyền | Không |
| Quản lý hồ sơ cá nhân & Sổ địa chỉ | Không | Toàn quyền (Cá nhân) | Không |
| Đặt hàng COD & Áp dụng Voucher | Không | Toàn quyền | Không |
| Theo dõi & Hủy đơn hàng ở trạng thái `PENDING` | Không | Đơn cá nhân | Toàn bộ đơn hàng |
| VAMOS CLUB (Ví điểm, Đổi quà, Review-to-Earn) | Không | Toàn quyền (Cá nhân) | Xem/Cấu hình |
| Quản lý Danh mục, Thương hiệu, Banner, Sản phẩm, SKU | Không | Không | Toàn quyền |
| Quản lý Tồn kho, Xử lý đơn hàng, Voucher, Khách hàng | Không | Không | Toàn quyền |

*Bảng 4: Ma trận phân quyền các tác nhân trong VAMOS STORE*

## 2. THIẾT KẾ HỆ THỐNG

### 2.1. Use Case

Hệ thống VAMOS STORE gồm **14 Use Case nghiệp vụ cốt lõi (`UC01`–`UC14`)** cùng phân hệ mở rộng **VAMOS CLUB (`UC-LOY-01`, `UC-LOY-02`)**:

![Hình 5: Sơ đồ Use Case tổng quát VAMOS STORE](images/hinh_05_use_case_tong_quat.png)

*Hình 5: Sơ đồ Use Case tổng quát VAMOS STORE*

![Hình 6: Sơ đồ Use Case chi tiết Đặt hàng COD](images/hinh_06_use_case_mua_hang.png)

*Hình 6: Sơ đồ Use Case chi tiết Đặt hàng COD*

![Hình 7: Sơ đồ Use Case chi tiết Quản trị Admin](report/HO_SO_BAO_CAO_PHAN_TICH_THIET_KE_VAMOS_STORE/02_HINH_ANH_BAO_CAO/01_USE_CASE/03_USE_CASE_QUAN_TRI_ADMIN.png)

*Hình 7: Sơ đồ Use Case chi tiết Quản trị Admin*

#### Đặc tả các Use Case trọng tâm và đối chiếu mã nguồn

- **UC01 & UC02 – Đăng ký và Đăng nhập (`auth.routes.js` $ightarrow$ `AuthController`):**
  - *Actor:* `Guest`.
  - *Tiền điều kiện:* Người dùng chưa đăng nhập; tài khoản không ở trạng thái `locked` (đối với đăng nhập).
  - *Luồng chính:* Nhập họ tên, email, mật khẩu $ightarrow$ Kiểm tra hợp lệ (`validator.js`) $ightarrow$ Băm mật khẩu (`bcryptjs`) / Đối chiếu hash $ightarrow$ Tạo/tái sinh Session (`req.session.regenerate`) và khởi tạo giỏ hàng + ví điểm nếu đăng ký mới.
  - *Luồng thay thế / Ngoại lệ:* Email đã tồn tại (HTTP 400); sai mật khẩu hoặc tài khoản bị khóa (tăng `failed_login_attempts`, khóa tạm thời nếu vượt ngưỡng); trả về trang đăng nhập kèm thông báo lỗi.
  - *Hậu điều kiện:* Phiên làm việc hợp lệ được lưu trên máy chủ, điều hướng về trang chủ hoặc `/admin`.
- **UC05 & UC06 – Tìm kiếm, Lọc sản phẩm và Quản lý giỏ hàng (`product.routes.js`, `cart.routes.js` $ightarrow$ `ProductController`, `CartController`):**
  - *Actor:* `Guest` (UC05), `Customer` (UC06).
  - *Tiền điều kiện:* Với UC06, người dùng đã đăng nhập với vai trò `CUSTOMER` và biến thể còn tồn kho (`stock_quantity > 0`).
  - *Luồng chính:* Lọc sản phẩm qua `ProductService`/`ProductRepository` $ightarrow$ Chọn Size/Màu $ightarrow$ Thêm vào giỏ (`cart_items`), kiểm tra không vượt tồn kho và giới hạn bán lẻ.
  - *Ngoại lệ:* Biến thể hết hàng hoặc vượt tồn kho $ightarrow$ từ chối thêm và hiển thị cảnh báo.
  - *Hậu điều kiện:* Dòng sản phẩm được cập nhật vào `cart_items`.
- **UC07 – Đặt hàng COD (`checkout.routes.js` $ightarrow$ `CheckoutController` + `OrderService`):**
  - *Actor:* `Customer`.
  - *Tiền điều kiện:* Đã đăng nhập `CUSTOMER`, giỏ hàng có ít nhất 1 sản phẩm hợp lệ, có địa chỉ nhận hàng.
  - *Luồng chính:* Chọn địa chỉ $ightarrow$ Áp mã voucher (tùy chọn) $ightarrow$ Mở Transaction SQL Server $ightarrow$ Khóa dòng biến thể (`WITH (UPDLOCK, ROWLOCK)`) $ightarrow$ Kiểm tra tồn kho và trừ kho $ightarrow$ Tạo bản ghi `orders`, `order_items` (lưu snapshot), `order_status_histories`, `inventory_transactions`, `voucher_usages` $ightarrow$ Xóa `cart_items` $ightarrow$ Commit.
  - *Ngoại lệ:* Hết hàng đồng thời hoặc voucher hết lượt $ightarrow$ Rollback toàn bộ Transaction, thông báo lỗi.
  - *Hậu điều kiện:* Đơn hàng mới ở trạng thái `PENDING`, tồn kho đã trừ chính xác.
- **UC08 & UC09 – Theo dõi và Hủy đơn hàng (`account.routes.js` $ightarrow$ `AccountController` + `OrderService`):**
  - *Actor:* `Customer`.
  - *Luồng chính:* Xem danh sách/chi tiết đơn hàng $ightarrow$ Nếu `order_status = 'PENDING'`, khách có thể nhấn Hủy đơn $ightarrow$ Transaction cập nhật `CANCELLED`, hoàn trả `stock_quantity` và lượt dùng voucher.
  - *Ngoại lệ:* Đơn đã chuyển sang `CONFIRMED` trở đi $ightarrow$ từ chối hủy (HTTP 400).
- **UC10–UC14 – Quản trị vận hành Admin (`admin.routes.js` $ightarrow$ `AdminController` + `OrderService`):**
  - *Actor:* `Admin` (`requireAdmin`).
  - *Luồng chính:* Quản lý sản phẩm/SKU (`UC10`), điều chỉnh tồn kho kèm lý do kiểm toán (`UC11`), chuyển trạng thái đơn hàng theo máy trạng thái chuẩn hoặc hủy hoàn kho (`UC12`), quản lý voucher (`UC13`), quản lý tài khoản và banner (`UC14`).
- **UC-LOY-01 & UC-LOY-02 – VAMOS CLUB và Review-to-Earn (`loyalty.routes.js` $ightarrow$ `LoyaltyController` + `LoyaltyService` + `ReviewService`):**
  - *Actor:* `Customer`.
  - *Luồng chính:* Đổi điểm lấy voucher theo nguyên tắc trừ lô điểm hết hạn sớm nhất (FEFO 365 ngày) trong Transaction; gửi đánh giá kèm tối đa 5 ảnh cho đơn `COMPLETED` để nhận thưởng điểm vào `user_points_wallets`.

| Mã UC | Tên Use Case | Tác nhân | Route thực tế | Controller / Service |
| :---: | :--- | :--- | :--- | :--- |
| UC01 | Đăng ký tài khoản | Guest | `GET/POST /auth/register` | `AuthController` |
| UC02 | Đăng nhập / Đăng xuất | Guest, Customer, Admin | `GET/POST /auth/login`, `POST /auth/logout` | `AuthController` |
| UC03 | Khôi phục mật khẩu | Guest | *Chỉ mới thiết kế DDL* | *Chưa triển khai runtime* |
| UC04 | Quản lý hồ sơ & Địa chỉ | Customer | `/account/profile`, `/account/addresses` | `AccountController` |
| UC05 | Xem, tìm kiếm & lọc sản phẩm | Guest, Customer | `GET /`, `GET /products`, `/products/:slug` | `HomeController`, `ProductController`, `ProductService` |
| UC06 | Quản lý giỏ hàng & Yêu thích | Customer | `/cart/*`, `/wishlist/*` | `CartController`, `WishlistController` |
| UC07 | Đặt hàng COD & Áp voucher | Customer | `GET/POST /checkout`, `/checkout/success/:id` | `CheckoutController`, `OrderService` |
| UC08 | Tra cứu & Theo dõi đơn hàng | Customer | `GET /account/orders`, `/account/orders/:id` | `AccountController` |
| UC09 | Hủy đơn hàng (`PENDING`) | Customer | `POST /account/orders/:id/cancel` | `AccountController`, `OrderService` |
| UC10–UC14 | Quản trị Sản phẩm, Kho, Đơn, Voucher, User, Banner | Admin | `/admin/*` (30 endpoints) | `AdminController`, `OrderService` |
| UC-LOY | Ví điểm VAMOS CLUB & Đánh giá nhận điểm | Customer | `/account/rewards`, `/account/orders/:id/reviews` | `LoyaltyController`, `LoyaltyService`, `ReviewService` |

*Bảng 5: Đối chiếu Use Case với Route và Controller thực tế*

### 2.2. Sitemap

Sơ đồ điều hướng màn hình của VAMOS STORE được phân tách theo 3 phân khu truy cập rõ ràng:

![Hình 8: Sơ đồ điều hướng màn hình (Sitemap) VAMOS STORE](images/hinh_08_sitemap.png)

*Hình 8: Sơ đồ điều hướng màn hình (Sitemap) VAMOS STORE*

- **Phân khu Guest (Công khai):** Gồm Trang chủ (`/`), Cửa hàng sản phẩm (`/products`), Chi tiết sản phẩm (`/products/:slug`), Trang thông tin (`/about`, `/categories`, `/promotions`, `/policy`), Đăng nhập (`/auth/login`) và Đăng ký (`/auth/register`).
- **Phân khu Customer (Bảo vệ bởi `requireCustomer`):** Gồm Giỏ hàng (`/cart`), Đặt hàng COD (`/checkout`, `/checkout/success/:orderCode`), Hồ sơ cá nhân (`/account/profile`), Sổ địa chỉ (`/account/addresses`), Danh sách yêu thích (`/account/wishlist`), Lịch sử & chi tiết đơn hàng (`/account/orders`, `/account/orders/:id`) và Trung tâm VAMOS CLUB (`/account/rewards`).
- **Phân khu Admin (Bảo vệ bởi `requireAdmin`):** Gồm Dashboard (`/admin`), Quản lý sản phẩm & SKU (`/admin/products`), Danh mục & Thương hiệu (`/admin/categories`), Tồn kho & Lịch sử thẻ kho (`/admin/inventory`, `/admin/inventory/history`), Đơn hàng (`/admin/orders`, `/admin/orders/:id`), Voucher (`/admin/vouchers`), Khách hàng (`/admin/customers`, `/admin/customers/:id`) và Banner (`/admin/banners`).

### 2.3. Mô hình thực thể quan hệ (ERD)

Cơ sở dữ liệu VAMOS STORE được thiết kế trên Microsoft SQL Server gồm **20 bảng thương mại điện tử lõi** ở giai đoạn phân tích ban đầu và mở rộng hoàn chỉnh lên **28 bảng vật lý (233 cột, 36 khóa ngoại, 58 ràng buộc CHECK, 62 chỉ mục)** sau khi tích hợp phân hệ VAMOS CLUB, Review-to-Earn và bảng quản trị migration (`schema_migrations`).

![Hình 9: Mô hình thực thể quan hệ tổng thể (28 bảng vật lý) - VAMOS STORE](docs/BAO_CAO_CSDL/images/H17_ERD_FULL_ALL_TABLES.png)

*Hình 9: Mô hình thực thể quan hệ tổng thể (28 bảng vật lý) - VAMOS STORE*

![Hình 10: Sơ đồ ERD phân hệ Tài khoản, Sản phẩm - Kho hàng và Đơn hàng](docs/BAO_CAO_CSDL/images/H04_ERD_PRODUCT_INVENTORY.png)

*Hình 10: Sơ đồ ERD phân hệ Sản phẩm và Kho hàng*

![Hình 11: Sơ đồ ERD phân hệ Giỏ hàng, Đơn hàng và Khuyến mãi](docs/BAO_CAO_CSDL/images/H05_ERD_CART_ORDER.png)

*Hình 11: Sơ đồ ERD phân hệ Giỏ hàng, Đơn hàng và Khuyến mãi*

![Hình 12: Sơ đồ ERD phân hệ VAMOS CLUB và Review-to-Earn](docs/BAO_CAO_CSDL/images/H11_ERD_VAMOS_CLUB.png)

*Hình 12: Sơ đồ ERD phân hệ VAMOS CLUB và Review-to-Earn*

**Giải thích quan hệ và ràng buộc toàn vẹn:**
- **Quan hệ 1 : 1 (`users` – `carts`, `users` – `user_points_wallets`):** Mỗi khách hàng có tối đa 1 giỏ hàng (`UNIQUE(user_id)`) và 1 ví điểm (`PK = FK = user_id`).
- **Quan hệ 1 : N:** Một sản phẩm có nhiều ảnh (`product_images`) và nhiều biến thể (`product_variants`); một đơn hàng có nhiều dòng chi tiết (`order_items`) và lịch sử trạng thái (`order_status_histories`); một ví điểm có nhiều giao dịch (`point_transactions`) và lô điểm (`loyalty_point_batches`).
- **Quan hệ N : N:** Thể hiện thông qua các bảng trung gian như `product_variants` (liên kết `products` × `sizes` × `colors` kèm `UQ(product_id, size_id, color_id)`), `wishlist_items` (`users` × `products`), `voucher_usages` (`vouchers` × `users`).
- **Toàn vẹn dữ liệu:** Sử dụng 36 khóa ngoại (`13 CASCADE`, `21 NO ACTION`, `2 SET NULL`), 58 ràng buộc `CHECK` (giá bán `sale_price < base_price`, `stock_quantity >= 0`, `quantity > 0`, enum trạng thái) và 6 `Filtered Unique Index` (chỉ 1 địa chỉ mặc định/user, chỉ 1 ảnh chính/sản phẩm).

Dưới đây là đặc tả chi tiết **đầy đủ 28 bảng vật lý** trích từ từ điển dữ liệu thực tế (`DATA_DICTIONARY.md`):

#### 2.3.1. Nhóm Tài khoản, Phân quyền và Sổ địa chỉ (3 bảng)

**Thực thể `users`:** Lưu trữ thông tin tài khoản khách hàng và quản trị viên (`CUSTOMER`, `ADMIN`) kèm mật khẩu băm Bcrypt.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng định danh người dùng. |
| `full_name` | `NVARCHAR(100)` | NOT NULL |  | Họ và tên đầy đủ của người dùng. |
| `email` | `NVARCHAR(150)` | NOT NULL | **UQ** | Địa chỉ email đăng nhập duy nhất. |
| `password_hash` | `NVARCHAR(255)` | NOT NULL |  | Chuỗi băm mật khẩu an toàn bằng Bcrypt (`bcryptjs`). |
| `phone` | `NVARCHAR(20)` | NULL |  | Số điện thoại cá nhân (tùy chọn `NULL`). |
| `role` | `NVARCHAR(20)` | NOT NULL |  | Vai trò phân quyền hệ thống: `CUSTOMER` hoặc `ADMIN`. (Mặc định: `'CUSTOMER'`) |
| `status` | `NVARCHAR(20)` | NOT NULL |  | Trạng thái tài khoản: `active` hoặc `locked`. (Mặc định: `'active'`) |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm đăng ký tài khoản (UTC). (Mặc định: `sysutcdatetime()`) |
| `updated_at` | `DATETIME2` | NOT NULL |  | Thời điểm cập nhật hồ sơ cuối cùng (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 6: Thực thể `users`*

**Thực thể `addresses`:** Sổ địa chỉ giao hàng của từng khách hàng; có filtered unique index đảm bảo tối đa 1 địa chỉ mặc định.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng định danh bản ghi địa chỉ. |
| `user_id` | `INT` | NOT NULL | **FK** -> `users.id` (`ON DELETE CASCADE`) | Khóa ngoại tham chiếu `users.id` (chủ sở hữu địa chỉ). |
| `recipient_name` | `NVARCHAR(100)` | NOT NULL |  | Họ và tên người nhận hàng tại địa chỉ này. |
| `phone` | `NVARCHAR(20)` | NOT NULL |  | Số điện thoại liên hệ khi giao hàng. |
| `province` | `NVARCHAR(100)` | NOT NULL |  | Tỉnh / Thành phố. |
| `district` | `NVARCHAR(100)` | NOT NULL |  | Quận / Huyện. |
| `ward` | `NVARCHAR(100)` | NOT NULL |  | Phường / Xã. |
| `detail_address` | `NVARCHAR(255)` | NOT NULL |  | Số nhà, tên đường hoặc chi tiết địa chỉ cụ thể. |
| `is_default` | `BIT` | NOT NULL |  | Cờ đánh dấu địa chỉ mặc định (`1` = mặc định); tối đa 1 bản ghi/user nhờ filtered unique index. (Mặc định: `0`) |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm tạo bản ghi theo giờ UTC (`SYSUTCDATETIME()`). (Mặc định: `sysutcdatetime()`) |
| `updated_at` | `DATETIME2` | NOT NULL |  | Thời điểm cập nhật cuối cùng theo giờ UTC. (Mặc định: `sysutcdatetime()`) |

*Bảng 7: Thực thể `addresses`*

**Thực thể `password_reset_tokens`:** Lưu token đặt lại mật khẩu dạng hash (`SHA-256`), hiện tồn tại trong schema nhưng chưa gắn mã xử lý runtime.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của yêu cầu đặt lại mật khẩu. |
| `user_id` | `INT` | NOT NULL | **FK** -> `users.id` (`ON DELETE CASCADE`) | Khóa ngoại tham chiếu `users.id` (`ON DELETE CASCADE`). |
| `token_hash` | `NVARCHAR(255)` | NOT NULL | **UQ** | Mã token khôi phục đã băm (chỉ lưu hash, không lưu plaintext). |
| `expires_at` | `DATETIME2` | NOT NULL |  | Thời điểm hết hạn token (UTC). |
| `used_at` | `DATETIME2` | NULL |  | Thời điểm token đã được sử dụng (`NULL` nếu chưa dùng). |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm sinh token (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 8: Thực thể `password_reset_tokens`*

#### 2.3.2. Nhóm Danh mục và Sản phẩm Giày dép (7 bảng)

**Thực thể `categories`:** Phân loại dòng giày (Sneaker, Running, Boots, Accessories...) phục vụ điều hướng và lọc catalog.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng định danh danh mục. |
| `name` | `NVARCHAR(100)` | NOT NULL |  | Tên danh mục giày dép (duy nhất). |
| `slug` | `NVARCHAR(120)` | NOT NULL | **UQ** | Định danh URL duy nhất của danh mục. |
| `description` | `NVARCHAR(MAX)` | NULL |  | Mô tả danh mục sản phẩm. |
| `is_active` | `BIT` | NOT NULL |  | Cờ kích hoạt hiển thị danh mục (`1` = hoạt động). (Mặc định: `1`) |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm tạo danh mục (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 9: Thực thể `categories`*

**Thực thể `brands`:** Thương hiệu giày (Nike, Adidas, New Balance...) gán tùy chọn qua khóa ngoại `ON DELETE SET NULL`.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng định danh thương hiệu. |
| `name` | `NVARCHAR(100)` | NOT NULL |  | Tên thương hiệu giày (duy nhất). |
| `slug` | `NVARCHAR(120)` | NOT NULL | **UQ** | Chuỗi định danh thân thiện URL của thương hiệu (duy nhất). |
| `description` | `NVARCHAR(MAX)` | NULL |  | Mô tả chi tiết về thương hiệu. |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm tạo bản ghi thương hiệu (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 10: Thực thể `brands`*

**Thực thể `sizes`:** Bảng tra chuẩn kích cỡ giày (`36`–`43`...) kèm `display_order` để sắp xếp thứ tự hiển thị.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng định danh kích cỡ giày. |
| `size_name` | `NVARCHAR(20)` | NOT NULL | **UQ** | Tên kích cỡ duy nhất (VD: `38`, `39`, `40`, `41`). |
| `display_order` | `INT` | NOT NULL |  | Số thứ tự dùng để sắp xếp kích cỡ tăng dần trên giao diện. (Mặc định: `0`) |

*Bảng 11: Thực thể `sizes`*

**Thực thể `colors`:** Bảng tra màu sắc sản phẩm kèm mã màu `hex_code` phục vụ hiển thị swatch.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng định danh màu sắc. |
| `color_name` | `NVARCHAR(50)` | NOT NULL | **UQ** | Tên màu sắc (duy nhất, ví dụ: Trắng, Đen). |
| `hex_code` | `NVARCHAR(10)` | NULL |  | Mã màu HEX phục vụ hiển thị nút chọn màu trên UI. |

*Bảng 12: Thực thể `colors`*

**Thực thể `products`:** Thông tin gốc sản phẩm giày (SPU), giá niêm yết, giá khuyến mãi (`sale_price < base_price`), giới tính mục tiêu.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của sản phẩm giày. |
| `category_id` | `INT` | NOT NULL | **FK** -> `categories.id` (`ON DELETE NO_ACTION`) | Khóa ngoại bắt buộc trỏ tới `categories.id`. |
| `brand_id` | `INT` | NULL | **FK** -> `brands.id` (`ON DELETE SET_NULL`) | Khóa ngoại tùy chọn trỏ tới `brands.id` (`ON DELETE SET NULL`). |
| `product_code` | `NVARCHAR(50)` | NOT NULL | **UQ** | Mã sản phẩm nội bộ duy nhất (SPU Code). |
| `name` | `NVARCHAR(200)` | NOT NULL |  | Tên sản phẩm hiển thị trên cửa hàng. |
| `slug` | `NVARCHAR(255)` | NOT NULL | **UQ** | Định danh URL SEO duy nhất của sản phẩm. |
| `description` | `NVARCHAR(MAX)` | NULL |  | Nội dung mô tả chi tiết sản phẩm (`NVARCHAR(MAX)`). |
| `gender_target` | `NVARCHAR(20)` | NOT NULL |  | Nhóm giới tính mục tiêu (`MEN`, `WOMEN`, `UNISEX`, `KIDS`). (Mặc định: `'UNISEX'`) |
| `base_price` | `DECIMAL(12,0)` | NOT NULL |  | Giá niêm yết gốc (`DECIMAL(12,0) >= 0`). |
| `sale_price` | `DECIMAL(12,0)` | NULL |  | Giá giảm khuyến mãi (nếu có phải `< base_price` và `>= 0`). |
| `status` | `NVARCHAR(20)` | NOT NULL |  | Trạng thái xuất bản sản phẩm (`active`, `inactive`, `draft`). (Mặc định: `'active'`) |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm tạo sản phẩm (UTC). (Mặc định: `sysutcdatetime()`) |
| `updated_at` | `DATETIME2` | NOT NULL |  | Thời điểm cập nhật thông tin sản phẩm gần nhất (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 13: Thực thể `products`*

**Thực thể `product_images`:** Danh sách ảnh theo sản phẩm; filtered unique index `uq_product_primary_image` đảm bảo 1 ảnh chính (`is_primary = 1`).

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của ảnh sản phẩm. |
| `product_id` | `INT` | NOT NULL | **FK** -> `products.id` (`ON DELETE CASCADE`) | Khóa ngoại tham chiếu `products.id` (`ON DELETE CASCADE`). |
| `image_url` | `NVARCHAR(1000)` | NOT NULL |  | Đường dẫn tới tệp ảnh sản phẩm. |
| `is_primary` | `BIT` | NOT NULL |  | Đánh dấu ảnh đại diện chính; filtered unique index cho phép tối đa 1 ảnh chính mỗi sản phẩm. (Mặc định: `0`) |
| `display_order` | `INT` | NOT NULL |  | Thứ tự sắp xếp trong thư viện ảnh sản phẩm. (Mặc định: `0`) |

*Bảng 14: Thực thể `product_images`*

**Thực thể `product_variants`:** Biến thể SKU cụ thể theo `(product_id, size_id, color_id)`, quản lý tồn kho `stock_quantity >= 0`.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của biến thể SKU. |
| `product_id` | `INT` | NOT NULL | **FK** -> `products.id` (`ON DELETE CASCADE`) | Khóa ngoại tham chiếu sản phẩm cha `products.id` (`ON DELETE CASCADE`). |
| `size_id` | `INT` | NOT NULL | **FK** -> `sizes.id` (`ON DELETE NO_ACTION`) | Khóa ngoại tham chiếu kích cỡ `sizes.id`. |
| `color_id` | `INT` | NOT NULL | **FK** -> `colors.id` (`ON DELETE NO_ACTION`) | Khóa ngoại tham chiếu màu sắc `colors.id`. |
| `sku` | `NVARCHAR(100)` | NOT NULL | **UQ** | Mã lưu kho duy nhất toàn hệ thống cho từng tổ hợp sản phẩm-size-màu. |
| `stock_quantity` | `INT` | NOT NULL |  | Số lượng tồn kho hiện tại (`CHECK stock_quantity >= 0`). (Mặc định: `0`) |
| `status` | `NVARCHAR(20)` | NOT NULL |  | Trạng thái kinh doanh của biến thể (`active` hoặc `inactive`). (Mặc định: `'active'`) |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm tạo biến thể (UTC). (Mặc định: `sysutcdatetime()`) |
| `updated_at` | `DATETIME2` | NOT NULL |  | Thời điểm cập nhật biến thể gần nhất (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 15: Thực thể `product_variants`*

#### 2.3.3. Nhóm Kho hàng và Nội dung Trang chủ (2 bảng)

**Thực thể `inventory_transactions`:** Sổ nhật ký biến động tồn kho từng biến thể (`old_quantity`, `new_quantity`, `change_quantity`, `reason`) phục vụ truy vết kiểm toán.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của bản ghi lịch sử kho. |
| `variant_id` | `INT` | NOT NULL | **FK** -> `product_variants.id` (`ON DELETE NO_ACTION`) | Khóa ngoại trỏ tới biến thể `product_variants.id`. |
| `user_id` | `INT` | NOT NULL | **FK** -> `users.id` (`ON DELETE NO_ACTION`) | Khóa ngoại trỏ tới `users.id` (người mua gây trừ kho hoặc admin nhập/điều chỉnh). |
| `old_quantity` | `INT` | NOT NULL |  | Số lượng tồn kho trước khi giao dịch (`>= 0`). |
| `new_quantity` | `INT` | NOT NULL |  | Số lượng tồn kho sau khi giao dịch (`>= 0`). |
| `change_quantity` | `INT` | NOT NULL |  | Độ biến động tồn kho (âm khi xuất bán, dương khi hoàn kho/nhập kho). |
| `reason` | `NVARCHAR(255)` | NOT NULL |  | Lý do thay đổi tồn kho (mã đơn hàng, hủy đơn, điều chỉnh thủ công). |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm ghi nhận biến động kho (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 16: Thực thể `inventory_transactions`*

**Thực thể `banners`:** Dữ liệu slide banner quảng cáo trên trang chủ, sắp xếp theo `display_order`.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của banner trang chủ. |
| `title` | `NVARCHAR(150)` | NOT NULL |  | Tiêu đề hiển thị hoặc mô tả ngắn của banner. |
| `image_url` | `NVARCHAR(1000)` | NOT NULL |  | Đường dẫn ảnh banner (local `/images/...` hoặc URL hợp lệ). |
| `link_url` | `NVARCHAR(255)` | NULL |  | Đường dẫn đích khi người dùng nhấp vào banner (có thể NULL). |
| `display_order` | `INT` | NOT NULL |  | Thứ tự sắp xếp hiển thị trên slider trang chủ. (Mặc định: `0`) |
| `is_active` | `BIT` | NOT NULL |  | Trạng thái bật/tắt hiển thị banner (`1` = hiển thị). (Mặc định: `1`) |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm tạo banner (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 17: Thực thể `banners`*

#### 2.3.4. Nhóm Giỏ hàng, Yêu thích, Khuyến mãi và Đơn hàng COD (8 bảng)

**Thực thể `carts`:** Giỏ hàng lưu bền vững theo từng người dùng (quan hệ `1 : 0..1` với `users` qua `UNIQUE(user_id)`).

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của giỏ hàng. |
| `user_id` | `INT` | NOT NULL | **FK** -> `users.id` (`ON DELETE CASCADE`), **UQ** | Khóa ngoại tham chiếu duy nhất tới `users.id` (mỗi user tối đa 1 giỏ). |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm khởi tạo giỏ hàng (UTC). (Mặc định: `sysutcdatetime()`) |
| `updated_at` | `DATETIME2` | NOT NULL |  | Thời điểm giỏ hàng có thay đổi gần nhất (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 18: Thực thể `carts`*

**Thực thể `cart_items`:** Chi tiết sản phẩm biến thể trong giỏ hàng; chặn trùng biến thể bằng `UQ(cart_id, variant_id)` và `quantity > 0`.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của dòng sản phẩm trong giỏ. |
| `cart_id` | `INT` | NOT NULL | **FK** -> `carts.id` (`ON DELETE CASCADE`) | Khóa ngoại tham chiếu `carts.id` (`ON DELETE CASCADE`). |
| `variant_id` | `INT` | NOT NULL | **FK** -> `product_variants.id` (`ON DELETE NO_ACTION`) | Khóa ngoại tham chiếu `product_variants.id` (`ON DELETE NO ACTION`). |
| `quantity` | `INT` | NOT NULL |  | Số lượng sản phẩm chọn mua (`CHECK quantity > 0`). (Mặc định: `1`) |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm thêm sản phẩm vào giỏ (UTC). (Mặc định: `sysutcdatetime()`) |
| `updated_at` | `DATETIME2` | NOT NULL |  | Thời điểm cập nhật số lượng gần nhất (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 19: Thực thể `cart_items`*

**Thực thể `wishlist_items`:** Danh sách sản phẩm yêu thích của khách hàng (bổ sung ở Migration `004`), chặn trùng theo `(user_id, product_id)`.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của mục yêu thích. |
| `user_id` | `INT` | NOT NULL | **FK** -> `users.id` (`ON DELETE CASCADE`) | Khóa ngoại tham chiếu `users.id` (`ON DELETE CASCADE`). |
| `product_id` | `INT` | NOT NULL | **FK** -> `products.id` (`ON DELETE CASCADE`) | Khóa ngoại tham chiếu `products.id` (`ON DELETE CASCADE`). |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm nhấn yêu thích sản phẩm (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 20: Thực thể `wishlist_items`*

**Thực thể `vouchers`:** Mã giảm giá hỗ trợ 3 loại: `percentage`, `fixed_amount` và `free_shipping` (Migration `007`).

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của mã khuyến mãi. |
| `code` | `NVARCHAR(50)` | NOT NULL | **UQ** | Mã nhập giảm giá duy nhất (VD: `WELCOME10`). |
| `name` | `NVARCHAR(100)` | NOT NULL |  | Tên chương trình khuyến mãi mô tả cho voucher. |
| `discount_type` | `NVARCHAR(20)` | NOT NULL |  | Kiểu giảm: `percentage`, `fixed_amount`, hoặc `free_shipping` (Migration `007`). |
| `discount_value` | `DECIMAL(12,0)` | NOT NULL |  | Giá trị giảm (% hoặc số tiền VNĐ, `> 0`). |
| `min_order_value` | `DECIMAL(12,0)` | NOT NULL |  | Giá trị đơn tối thiểu để đủ điều kiện áp dụng (`>= 0`). (Mặc định: `0`) |
| `max_discount_amount` | `DECIMAL(12,0)` | NULL |  | Số tiền giảm tối đa (dùng cho voucher phần trăm hoặc freeship). |
| `start_date` | `DATETIME2` | NOT NULL |  | Thời điểm bắt đầu hiệu lực mã (UTC). |
| `end_date` | `DATETIME2` | NOT NULL |  | Thời điểm kết thúc hiệu lực mã (`>= start_date`). |
| `usage_limit` | `INT` | NOT NULL |  | Tổng lượt sử dụng tối đa cho phép (`>= 0`). (Mặc định: `0`) |
| `used_count` | `INT` | NOT NULL |  | Số lượt đã sử dụng thực tế (`>= 0`). (Mặc định: `0`) |
| `is_active` | `BIT` | NOT NULL |  | Trạng thái bật/tắt hiệu lực mã (`1` = đang kích hoạt). (Mặc định: `1`) |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm tạo mã khuyến mãi (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 21: Thực thể `vouchers`*

**Thực thể `voucher_usages`:** Lịch sử dùng voucher gắn chặt `(voucher_id, user_id)` bằng `UNIQUE` constraint để chống dùng lặp 1 mã (Rule Q8).

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của lượt sử dụng voucher. |
| `voucher_id` | `INT` | NOT NULL | **FK** -> `vouchers.id` (`ON DELETE NO_ACTION`) | Khóa ngoại trỏ tới `vouchers.id` (`ON DELETE NO ACTION`). |
| `user_id` | `INT` | NOT NULL | **FK** -> `users.id` (`ON DELETE NO_ACTION`) | Khóa ngoại trỏ tới `users.id` (`ON DELETE NO ACTION`). |
| `order_id` | `INT` | NOT NULL | **FK** -> `orders.id` (`ON DELETE CASCADE`) | Khóa ngoại trỏ tới `orders.id` (`ON DELETE CASCADE`). |
| `used_at` | `DATETIME2` | NOT NULL |  | Thời điểm áp dụng voucher vào đơn hàng (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 22: Thực thể `voucher_usages`*

**Thực thể `orders`:** Đơn hàng COD và các cột lưu snapshot thông tin đơn hàng tại thời điểm đặt hàng (người nhận, địa chỉ, voucher, `shipping_discount_amount` Migration `007`).

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của đơn hàng. |
| `order_code` | `NVARCHAR(50)` | NOT NULL | **UQ** | Mã đơn hàng hiển thị duy nhất (VD: `VM2026...`). |
| `user_id` | `INT` | NOT NULL | **FK** -> `users.id` (`ON DELETE NO_ACTION`) | Khóa ngoại trỏ tới khách hàng đặt mua `users.id` (`ON DELETE NO ACTION`). |
| `recipient_name_snapshot` | `NVARCHAR(100)` | NOT NULL |  | Tên người nhận hàng lưu snapshot tại thời điểm đặt. |
| `recipient_phone_snapshot` | `NVARCHAR(20)` | NOT NULL |  | Số điện thoại nhận hàng lưu snapshot. |
| `delivery_address_snapshot` | `NVARCHAR(255)` | NOT NULL |  | Địa chỉ giao hàng đầy đủ lưu snapshot. |
| `subtotal` | `DECIMAL(12,0)` | NOT NULL |  | Tổng tiền hàng trước giảm giá và phí vận chuyển (`>= 0`). |
| `discount_amount` | `DECIMAL(12,0)` | NOT NULL |  | Số tiền giảm giá trên giá trị hàng hóa từ voucher (`>= 0`). (Mặc định: `0`) |
| `shipping_fee` | `DECIMAL(12,0)` | NOT NULL |  | Phí vận chuyển gốc trước ưu đãi miễn phí ship (`>= 0`). (Mặc định: `0`) |
| `total_amount` | `DECIMAL(12,0)` | NOT NULL |  | Tổng thanh toán cuối cùng khách phải trả (`>= 0`). |
| `voucher_id` | `INT` | NULL | **FK** -> `vouchers.id` (`ON DELETE SET_NULL`) | Khóa ngoại tùy chọn trỏ tới `vouchers.id` (`ON DELETE SET NULL`). |
| `voucher_code_snapshot` | `NVARCHAR(50)` | NULL |  | Mã voucher lưu vết ngay cả khi voucher bị xóa hoặc đổi tên về sau. |
| `payment_method` | `NVARCHAR(20)` | NOT NULL |  | Phương thức thanh toán, hiện hệ thống ràng buộc cố định `COD`. (Mặc định: `'COD'`) |
| `payment_status` | `NVARCHAR(20)` | NOT NULL |  | Trạng thái thu tiền (`UNPAID`, `PAID`). (Mặc định: `'UNPAID'`) |
| `order_status` | `NVARCHAR(20)` | NOT NULL |  | Trạng thái xử lý đơn (`PENDING`, `CONFIRMED`, `PROCESSING`, `SHIPPING`, `COMPLETED`, `CANCELLED`). (Mặc định: `'PENDING'`) |
| `customer_note` | `NVARCHAR(500)` | NULL |  | Ghi chú của khách hàng khi đặt hàng. |
| `admin_note` | `NVARCHAR(500)` | NULL |  | Ghi chú nội bộ của quản trị viên. |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm tạo đơn hàng (UTC). (Mặc định: `sysutcdatetime()`) |
| `updated_at` | `DATETIME2` | NOT NULL |  | Thời điểm cập nhật đơn hàng cuối cùng (UTC). (Mặc định: `sysutcdatetime()`) |
| `shipping_discount_amount` | `DECIMAL(12,0)` | NOT NULL |  | Số tiền hỗ trợ phí vận chuyển thực tế (Migration `007`, ràng buộc `<= shipping_fee`). (Mặc định: `0`) |

*Bảng 23: Thực thể `orders`*

**Thực thể `order_items`:** Chi tiết dòng hàng tại thời điểm đặt mua, lưu snapshot tên, SKU, size, màu, đơn giá để không bị thay đổi theo biến động catalog.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của dòng chi tiết đơn hàng. |
| `order_id` | `INT` | NOT NULL | **FK** -> `orders.id` (`ON DELETE CASCADE`) | Khóa ngoại tham chiếu `orders.id` (`ON DELETE CASCADE`). |
| `product_variant_id` | `INT` | NOT NULL | **FK** -> `product_variants.id` (`ON DELETE NO_ACTION`) | Khóa ngoại tham chiếu `product_variants.id` (`ON DELETE NO ACTION`). |
| `product_name_snapshot` | `NVARCHAR(200)` | NOT NULL |  | Tên sản phẩm được đóng băng tại thời điểm đặt hàng. |
| `sku_snapshot` | `NVARCHAR(100)` | NOT NULL |  | Mã SKU biến thể tại thời điểm đặt hàng. |
| `size_snapshot` | `NVARCHAR(20)` | NOT NULL |  | Tên kích cỡ giày tại thời điểm đặt hàng. |
| `color_snapshot` | `NVARCHAR(50)` | NOT NULL |  | Tên màu sắc tại thời điểm đặt hàng. |
| `unit_price` | `DECIMAL(12,0)` | NOT NULL |  | Đơn giá áp dụng tại thời điểm đặt (`sale_price` nếu có, ngược lại `base_price`). |
| `quantity` | `INT` | NOT NULL |  | Số lượng mua (`CHECK quantity > 0`). |
| `line_total` | `DECIMAL(12,0)` | NOT NULL |  | Thành tiền dòng hàng (`unit_price * quantity >= 0`). |

*Bảng 24: Thực thể `order_items`*

**Thực thể `order_status_histories`:** Lịch sử chuyển trạng thái đơn hàng (`PENDING -> CONFIRMED -> PROCESSING -> SHIPPING -> COMPLETED/CANCELLED`).

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của nhật ký trạng thái đơn. |
| `order_id` | `INT` | NOT NULL | **FK** -> `orders.id` (`ON DELETE CASCADE`) | Khóa ngoại tham chiếu `orders.id` (`ON DELETE CASCADE`). |
| `changed_by` | `INT` | NOT NULL | **FK** -> `users.id` (`ON DELETE NO_ACTION`) | Khóa ngoại trỏ tới `users.id` người thực hiện chuyển trạng thái. |
| `previous_status` | `NVARCHAR(50)` | NULL |  | Trạng thái trước khi chuyển (`NULL` khi mới tạo đơn). |
| `new_status` | `NVARCHAR(50)` | NOT NULL |  | Trạng thái mới được áp dụng. |
| `note` | `NVARCHAR(255)` | NULL |  | Ghi chú nghiệp vụ kèm theo bước chuyển trạng thái. |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm chuyển trạng thái (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 25: Thực thể `order_status_histories`*

#### 2.3.5. Nhóm Hệ thống VAMOS CLUB và Review-to-Earn (7 bảng)

**Thực thể `reviews`:** Đánh giá sản phẩm đã mua (`COMPLETED`), gắn duy nhất theo `(order_id, product_id)` (`uq_reviews_order_product`), cộng 100–300 điểm.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của đánh giá sản phẩm. |
| `user_id` | `INT` | NOT NULL | **FK** -> `users.id` (`ON DELETE NO_ACTION`) | Khóa ngoại trỏ tới người viết đánh giá `users.id`. |
| `order_id` | `INT` | NOT NULL | **FK** -> `orders.id` (`ON DELETE NO_ACTION`) | Khóa ngoại trỏ tới đơn hàng đã hoàn thành `orders.id`. |
| `product_id` | `INT` | NOT NULL | **FK** -> `products.id` (`ON DELETE NO_ACTION`) | Khóa ngoại trỏ tới sản phẩm được đánh giá `products.id`. |
| `rating` | `INT` | NOT NULL |  | Điểm đánh giá từ 1 đến 5 sao (`CHECK rating BETWEEN 1 AND 5`). |
| `comment` | `NVARCHAR(2000)` | NULL |  | Nội dung nhận xét chi tiết của khách hàng. |
| `quick_tags` | `NVARCHAR(500)` | NULL |  | Các nhãn chọn nhanh dạng JSON/chuỗi phân tách (VD: êm chân, đúng size). |
| `points_earned` | `INT` | NOT NULL |  | Số điểm thưởng Review-to-Earn được cấp (`100` chữ, `200` kèm ảnh, `300` kèm ảnh+video). (Mặc định: `100`) |
| `status` | `NVARCHAR(20)` | NOT NULL |  | Trạng thái kiểm duyệt (`PENDING`, `APPROVED`, `REJECTED`, `HIDDEN`). (Mặc định: `'APPROVED'`) |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm gửi đánh giá (UTC). (Mặc định: `sysutcdatetime()`) |
| `updated_at` | `DATETIME2` | NOT NULL |  | Thời điểm cập nhật/kiểm duyệt đánh giá cuối (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 26: Thực thể `reviews`*

**Thực thể `review_media`:** Ảnh/Video đính kèm đánh giá để nhận thưởng điểm cao hơn (`200`–`300` điểm), kiểm soát `file_size > 0`.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của tệp media đính kèm đánh giá. |
| `review_id` | `INT` | NOT NULL | **FK** -> `reviews.id` (`ON DELETE CASCADE`) | Khóa ngoại tham chiếu `reviews.id` (`ON DELETE CASCADE`). |
| `media_type` | `NVARCHAR(20)` | NOT NULL |  | Loại tệp (`IMAGE` hoặc `VIDEO`). (Mặc định: `'IMAGE'`) |
| `media_url` | `NVARCHAR(500)` | NOT NULL |  | Đường dẫn tệp media đã lưu an toàn sau kiểm tra MIME/magic bytes. |
| `original_filename` | `NVARCHAR(255)` | NULL |  | Tên tệp gốc đã chuẩn hóa (không tin cậy trực tiếp trên đường dẫn disk). |
| `file_size` | `INT` | NOT NULL |  | Dung lượng tệp tính theo byte (`> 0`). |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm tải lên media (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 27: Thực thể `review_media`*

**Thực thể `user_points_wallets`:** Ví điểm 1-1 (`PK = FK = user_id`), lưu số dư khả dụng, điểm tích lũy trọn đời và chu kỳ xếp hạng 12 tháng (Migration `006`).

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `user_id` | `INT` | NOT NULL | **PK**, **FK** -> `users.id` (`ON DELETE CASCADE`) | Khóa chính kiêm khóa ngoại `1-1` trỏ tới `users.id` (`ON DELETE CASCADE`). |
| `available_points` | `INT` | NOT NULL |  | Số dư điểm hiện có thể dùng để đổi thưởng (`>= 0`). (Mặc định: `0`) |
| `lifetime_earned_points` | `INT` | NOT NULL |  | Tổng điểm tích lũy trọn đời (`>= 0`). (Mặc định: `0`) |
| `lifetime_redeemed_points` | `INT` | NOT NULL |  | Tổng điểm đã sử dụng để đổi quà (`>= 0`). (Mặc định: `0`) |
| `tier_code` | `NVARCHAR(20)` | NOT NULL |  | Hạng thành viên hiện tại (`MEMBER`, `SILVER`, `GOLD`, `VIP`). (Mặc định: `'MEMBER'`) |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm mở ví điểm (UTC). (Mặc định: `sysutcdatetime()`) |
| `updated_at` | `DATETIME2` | NOT NULL |  | Thời điểm cập nhật ví điểm gần nhất (UTC). (Mặc định: `sysutcdatetime()`) |
| `cycle_anchor_at` | `DATETIME2` | NULL |  | Mốc neo bắt đầu chu kỳ xếp hạng 12 tháng đầu tiên (Migration `006`). |
| `cycle_number` | `INT` | NOT NULL |  | Số thứ tự chu kỳ xét hạng hiện tại (`0` nếu chưa kích hoạt chu kỳ, `>= 1` nếu đang chạy). (Mặc định: `0`) |
| `cycle_start_at` | `DATETIME2` | NULL |  | Ngày bắt đầu chu kỳ xét hạng hiện hành (UTC). |
| `cycle_end_at` | `DATETIME2` | NULL |  | Ngày kết thúc chu kỳ xét hạng hiện hành (`> cycle_start_at`). |
| `qualifying_points_cycle` | `INT` | NOT NULL |  | Điểm xét hạng tích lũy trong chu kỳ 12 tháng hiện tại (`>= 0`). (Mặc định: `0`) |

*Bảng 28: Thực thể `user_points_wallets`*

**Thực thể `point_transactions`:** Sổ cái ghi nhận lịch sử giao dịch điểm (`balance_after >= 0`, `amount <> 0`), có `uq_point_tx_idempotency` chống cộng/trừ trùng.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của dòng sổ cái giao dịch điểm. |
| `user_id` | `INT` | NOT NULL | **FK** -> `users.id` (`ON DELETE NO_ACTION`) | Khóa ngoại tham chiếu `users.id` chủ tài khoản. |
| `transaction_type` | `NVARCHAR(30)` | NOT NULL |  | Loại biến động: `REVIEW_REWARD`, `ORDER_PURCHASE`, `VOUCHER_REDEMPTION`, `REWARD_REVERSAL`, `ADMIN_ADJUSTMENT`, `POINT_EXPIRATION`. |
| `amount` | `INT` | NOT NULL |  | Số điểm biến động (dương khi cộng, âm khi trừ; `CHECK amount <> 0`). |
| `balance_after` | `INT` | NOT NULL |  | Số dư khả dụng ngay sau giao dịch này (`>= 0`), dùng để đối soát sổ cái. |
| `reference_type` | `NVARCHAR(50)` | NULL |  | Loại đối tượng phát sinh nghiệp vụ (VD: `ORDER`, `REVIEW`, `REDEMPTION`, `EXPIRATION`). |
| `reference_id` | `NVARCHAR(100)` | NULL |  | Mã định danh bản ghi nghiệp vụ liên kết. |
| `description` | `NVARCHAR(500)` | NOT NULL |  | Diễn giải chi tiết giao dịch điểm cho người dùng và kiểm toán. |
| `idempotency_key` | `NVARCHAR(100)` | NULL |  | Khóa chống xử lý trùng (unique trên giá trị khác `NULL` qua filtered index). |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm phát sinh giao dịch điểm (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 29: Thực thể `point_transactions`*

**Thực thể `loyalty_point_batches`:** Các lô điểm có hạn 365 ngày (Migration `006`), trừ điểm theo thứ tự hết hạn sớm nhất (FEFO).

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của lô điểm VAMOS CLUB. |
| `user_id` | `INT` | NOT NULL | **FK** -> `users.id` (`ON DELETE NO_ACTION`) | Khóa ngoại tham chiếu `users.id` sở hữu lô điểm. |
| `transaction_id` | `INT` | NOT NULL | **FK** -> `point_transactions.id` (`ON DELETE NO_ACTION`), **UQ** | Khóa ngoại trỏ duy nhất tới giao dịch cộng điểm gốc `point_transactions.id`. |
| `initial_points` | `INT` | NOT NULL |  | Tổng số điểm ban đầu của lô (`> 0`). |
| `remaining_points` | `INT` | NOT NULL |  | Số điểm còn lại chưa tiêu/hết hạn (`0 <= remaining_points <= initial_points`). |
| `expires_at` | `DATETIME2` | NOT NULL |  | Thời điểm hết hạn của lô điểm (thường sau `365` ngày từ ngày cộng). |
| `status` | `NVARCHAR(20)` | NOT NULL |  | Trạng thái lô: `ACTIVE`, `EXHAUSTED` (đã dùng hết) hoặc `EXPIRED` (hết hạn). (Mặc định: `'ACTIVE'`) |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm tạo lô điểm (UTC). (Mặc định: `sysutcdatetime()`) |
| `updated_at` | `DATETIME2` | NOT NULL |  | Thời điểm khấu trừ/cập nhật trạng thái lô cuối cùng (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 30: Thực thể `loyalty_point_batches`*

**Thực thể `point_reward_rules`:** Danh mục quy tắc đổi quà (`VOUCHER`, `FREE_SHIPPING`, `PHYSICAL_GIFT`) có cấu hình điểm và tồn kho ưu đãi.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của quy tắc đổi thưởng VAMOS CLUB. |
| `title` | `NVARCHAR(200)` | NOT NULL |  | Tên gói quà hoặc ưu đãi hiển thị trên trang đổi điểm. |
| `description` | `NVARCHAR(500)` | NULL |  | Mô tả điều kiện và quyền lợi của gói đổi thưởng. |
| `reward_type` | `NVARCHAR(30)` | NOT NULL |  | Loại phần thưởng: `VOUCHER`, `FREE_SHIPPING`, hoặc `PHYSICAL_GIFT`. (Mặc định: `'VOUCHER'`) |
| `points_required` | `INT` | NOT NULL |  | Số điểm cần tiêu để đổi gói thưởng này (`> 0`). |
| `discount_type` | `NVARCHAR(20)` | NOT NULL |  | Kiểu giảm giá khi sinh voucher (`fixed_amount`, `percentage`, `free_shipping`). (Mặc định: `'fixed_amount'`) |
| `discount_value` | `DECIMAL(12,0)` | NOT NULL |  | Giá trị giảm của phần thưởng (`>= 0`). (Mặc định: `0`) |
| `min_order_amount` | `DECIMAL(12,0)` | NOT NULL |  | Giá trị đơn hàng tối thiểu để áp dụng ưu đãi (`>= 0`). (Mặc định: `0`) |
| `max_discount_amount` | `DECIMAL(12,0)` | NULL |  | Trần giảm tối đa cho voucher phần trăm hoặc freeship (có thể `NULL`). |
| `target_product_id` | `INT` | NULL | **FK** -> `products.id` (`ON DELETE NO_ACTION`) | Khóa ngoại tùy chọn tới `products.id` (`ON DELETE NO ACTION`) nếu là quà vật phẩm. |
| `voucher_valid_days` | `INT` | NOT NULL |  | Số ngày hiệu lực của mã voucher sinh ra sau khi đổi điểm (`> 0`, mặc định `30`). (Mặc định: `30`) |
| `stock_quantity` | `INT` | NOT NULL |  | Số lượng suất ưu đãi còn lại (`>= 0`). (Mặc định: `0`) |
| `is_active` | `BIT` | NOT NULL |  | Trạng thái cho phép đổi (`1` = đang mở). (Mặc định: `1`) |
| `sort_order` | `INT` | NOT NULL |  | Thứ tự ưu tiên hiển thị trong catalog đổi thưởng. (Mặc định: `0`) |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm tạo quy tắc (UTC). (Mặc định: `sysutcdatetime()`) |
| `updated_at` | `DATETIME2` | NOT NULL |  | Thời điểm cập nhật quy tắc gần nhất (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 31: Thực thể `point_reward_rules`*

**Thực thể `voucher_redemptions`:** Lịch sử khách hàng đổi điểm lấy mã voucher cá nhân (`AVAILABLE`, `USED`, `EXPIRED`, `REVOKED`).

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của lượt đổi điểm lấy voucher. |
| `user_id` | `INT` | NOT NULL | **FK** -> `users.id` (`ON DELETE NO_ACTION`) | Khóa ngoại trỏ tới người dùng thực hiện đổi điểm `users.id`. |
| `reward_rule_id` | `INT` | NOT NULL | **FK** -> `point_reward_rules.id` (`ON DELETE NO_ACTION`) | Khóa ngoại trỏ tới quy tắc đổi thưởng `point_reward_rules.id`. |
| `voucher_id` | `INT` | NOT NULL | **FK** -> `vouchers.id` (`ON DELETE NO_ACTION`) | Khóa ngoại trỏ duy nhất tới mã `vouchers.id` vừa được sinh cho người dùng. |
| `points_spent` | `INT` | NOT NULL |  | Số điểm đã tiêu cho lượt đổi thưởng (`> 0`). |
| `status` | `NVARCHAR(20)` | NOT NULL |  | Trạng thái phiếu đổi thưởng (`AVAILABLE`, `USED`, `EXPIRED`, `REVOKED`). (Mặc định: `'AVAILABLE'`) |
| `redeemed_at` | `DATETIME2` | NOT NULL |  | Thời điểm hoàn tất đổi điểm (UTC). (Mặc định: `sysutcdatetime()`) |
| `used_at` | `DATETIME2` | NULL |  | Thời điểm mã voucher sinh ra được dùng trong một đơn hàng. |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm tạo bản ghi đổi thưởng (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 32: Thực thể `voucher_redemptions`*

#### 2.3.6. Nhóm Quản trị phiên bản CSDL (1 bảng)

**Thực thể `schema_migrations`:** Nhật ký thực thi migration tuần tự (`001`–`009`) kèm SHA-256 `checksum` 64 ký tự (Migration `008`) chống sai lệch schema.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng thứ tự thực thi migration. |
| `version` | `VARCHAR(50)` | NOT NULL | **UQ** | Tên phiên bản migration duy nhất (VD: `001_initial_schema`). |
| `description` | `NVARCHAR(255)` | NOT NULL |  | Mô tả tóm tắt nội dung file SQL đã chạy. |
| `applied_at` | `DATETIME2` | NOT NULL |  | Thời điểm áp dụng migration vào CSDL (UTC). (Mặc định: `sysutcdatetime()`) |
| `checksum` | `VARCHAR(64)` | NULL |  | Mã băm SHA-256 (64 ký tự hex) của file `.sql` nhằm phát hiện trôi/sửa trái phép migration (Migration `008`). |

*Bảng 33: Thực thể `schema_migrations`*

### 2.4. Activity Diagram

Các sơ đồ hoạt động dưới đây mô tả chi tiết luồng xử lý nghiệp vụ giữa Người dùng và Hệ thống:

![Hình 13: Sơ đồ hoạt động - Đăng ký và Đăng nhập](report/HO_SO_BAO_CAO_PHAN_TICH_THIET_KE_VAMOS_STORE/02_HINH_ANH_BAO_CAO/03_ACTIVITY_DIAGRAM/AD02_DANG_NHAP.png)

*Hình 13: Sơ đồ hoạt động - Đăng ký và Đăng nhập*

- **Giải thích luồng Đăng ký / Đăng nhập:** Người dùng nhập thông tin $ightarrow$ Hệ thống kiểm tra định dạng hợp lệ và đối chiếu email trong CSDL $ightarrow$ Nếu đăng ký thành công, băm mật khẩu bằng `bcryptjs`, tạo bản ghi `users`, `carts`, `user_points_wallets` $ightarrow$ Nếu đăng nhập thành công, tái sinh session và phân hướng theo vai trò `CUSTOMER` hoặc `ADMIN`.

![Hình 14: Sơ đồ hoạt động - Quản lý giỏ hàng](docs/diagrams/activity/AD06_CART_MANAGEMENT.png)

*Hình 14: Sơ đồ hoạt động - Quản lý giỏ hàng*

- **Giải thích luồng Quản lý giỏ hàng:** Khách hàng chọn Size/Màu $ightarrow$ Kiểm tra đăng nhập $ightarrow$ Hệ thống kiểm tra tồn kho biến thể (`stock_quantity`) và giới hạn số lượng $ightarrow$ Thêm mới hoặc cộng dồn vào `cart_items`.

![Hình 15: Sơ đồ hoạt động - Đặt hàng COD](report/HO_SO_BAO_CAO_PHAN_TICH_THIET_KE_VAMOS_STORE/02_HINH_ANH_BAO_CAO/03_ACTIVITY_DIAGRAM/AD08_DAT_HANG_COD.png)

*Hình 15: Sơ đồ hoạt động - Đặt hàng COD*

- **Giải thích luồng Đặt hàng COD:** Khách hàng chọn địa chỉ nhận hàng và nhập voucher (tùy chọn) $ightarrow$ Hệ thống mở Transaction SQL Server, khóa dòng biến thể bằng `UPDLOCK, ROWLOCK`, kiểm tra lại tồn kho và điều kiện voucher, trừ kho, lưu snapshot vào `orders` / `order_items`, xóa giỏ hàng và Commit.

![Hình 16: Sơ đồ hoạt động - Xử lý đơn hàng Admin](report/HO_SO_BAO_CAO_PHAN_TICH_THIET_KE_VAMOS_STORE/02_HINH_ANH_BAO_CAO/03_ACTIVITY_DIAGRAM/AD11_XU_LY_DON_HANG_ADMIN.png)

*Hình 16: Sơ đồ hoạt động - Xử lý đơn hàng Admin*

![Hình 17: Sơ đồ hoạt động - Hủy đơn hàng và Hoàn kho tự động](report/HO_SO_BAO_CAO_PHAN_TICH_THIET_KE_VAMOS_STORE/02_HINH_ANH_BAO_CAO/03_ACTIVITY_DIAGRAM/AD10_HUY_DON_HANG_KHACH_HANG.png)

*Hình 17: Sơ đồ hoạt động - Hủy đơn hàng và Hoàn kho tự động*

![Hình 18: Sơ đồ hoạt động - Điều chỉnh tồn kho Admin](report/HO_SO_BAO_CAO_PHAN_TICH_THIET_KE_VAMOS_STORE/02_HINH_ANH_BAO_CAO/03_ACTIVITY_DIAGRAM/AD12_QUAN_LY_TON_KHO.png)

*Hình 18: Sơ đồ hoạt động - Điều chỉnh tồn kho Admin*

- **Giải thích luồng Vận hành đơn & Tồn kho:** Admin chỉ được chuyển trạng thái đơn hàng theo các bước hợp lệ trong máy trạng thái (`OrderService`). Khi đơn bị hủy (`PENDING` bởi Customer hoặc `PENDING`/`CONFIRMED`/`PROCESSING` bởi Admin), hệ thống hoàn trả `stock_quantity` và ghi nhật ký vào `inventory_transactions`. Khi Admin kiểm kê kho thủ công, hệ thống bắt buộc nhập lý do trước khi lưu thẻ kho.

## 3. THIẾT KẾ GIAO DIỆN VÀ ĐẶC TẢ

Toàn bộ giao diện dưới đây là **ảnh chụp màn hình thực tế** từ ứng dụng VAMOS STORE đang vận hành trên server Node.js/Pug/Tailwind CSS.

### 3.1. Trang chủ

![Hình 19: Giao diện Trang chủ VAMOS STORE](docs/qa/screenshots/desktop-01-home.png)

*Hình 19: Giao diện Trang chủ VAMOS STORE*

| Giao diện | Trang chủ (`/`) |
| :--- | :--- |
| **Mô tả** | Màn hình chính giới thiệu thương hiệu, slider banner chiến dịch, danh mục giày và sản phẩm nổi bật/mới nhất. |
| **Truy cập** | Guest, Customer, Admin |

| Mục | Loại component | Mô tả |
| :--- | :--- | :--- |
| Thanh điều hướng & Tìm kiếm | Header / Search Input | Điều hướng tới Cửa hàng, Giới thiệu, Khuyến mãi, Giỏ hàng, Tài khoản và ô tìm kiếm nhanh (`live-search`). |
| Banner Slider | Image Carousel | Hiển thị các banner đang bật (`banners.is_active = 1`) sắp xếp theo `display_order`. |
| Lưới sản phẩm nổi bật | Product Card Grid | Hiển thị ảnh chính, tên giày, giá niêm yết/giá khuyến mãi và liên kết tới chi tiết sản phẩm. |

*Bảng 34: Đặc tả giao diện Trang chủ* (Liên hệ: `UC05`)

### 3.2. Cửa hàng sản phẩm

![Hình 20: Giao diện Cửa hàng sản phẩm](docs/qa/screenshots/desktop-02-catalog.png)

*Hình 20: Giao diện Cửa hàng sản phẩm*

| Giao diện | Cửa hàng sản phẩm (`/products`) |
| :--- | :--- |
| **Mô tả** | Danh mục toàn bộ sản phẩm giày kèm thanh lọc đa tiêu chí và phân trang. |
| **Truy cập** | Guest, Customer, Admin |

| Mục | Loại component | Mô tả |
| :--- | :--- | :--- |
| Bộ lọc bên trái | Filter Sidebar | Lọc theo danh mục (`cat`), đối tượng (`gender`), size (`size`), màu (`color`) và khoảng giá. |
| Thanh sắp xếp | Select Dropdown | Sắp xếp theo mới nhất, giá tăng dần, giá giảm dần hoặc tên A–Z. |
| Danh sách sản phẩm | Product Grid & Pagination | Hiển thị lưới sản phẩm phù hợp điều kiện lọc kèm phân trang. |

*Bảng 35: Đặc tả giao diện Cửa hàng sản phẩm* (Liên hệ: `UC05`)

### 3.3. Chi tiết sản phẩm

![Hình 21: Giao diện Chi tiết sản phẩm](docs/qa/screenshots/desktop-03-detail.png)

*Hình 21: Giao diện Chi tiết sản phẩm*

| Giao diện | Chi tiết sản phẩm (`/products/:slug`) |
| :--- | :--- |
| **Mô tả** | Hiển thị thông tin chi tiết đôi giày, thư viện ảnh, chọn Size × Màu sắc, tồn kho SKU và đánh giá từ khách hàng. |
| **Truy cập** | Guest, Customer, Admin |

| Mục | Loại component | Mô tả |
| :--- | :--- | :--- |
| Bộ sưu tập ảnh | Image Gallery | Chuyển đổi ảnh góc chụp chi tiết của sản phẩm (`product_images`). |
| Chọn Màu sắc & Size | Variant Selector | Cập nhật tức thời mã SKU, giá bán và số lượng tồn kho còn lại của biến thể tương ứng. |
| Thêm vào giỏ / Yêu thích | Action Buttons | Gửi yêu cầu `POST /cart/add` hoặc `POST /wishlist/toggle`. |
| Đánh giá khách hàng | Review List | Hiển thị điểm sao trung bình và các đánh giá đã duyệt kèm ảnh (`reviews`, `review_media`). |

*Bảng 36: Đặc tả giao diện Chi tiết sản phẩm* (Liên hệ: `UC05`, `UC06`, `UC-LOY-02`)

### 3.4. Tìm kiếm và lọc sản phẩm

![Hình 22: Giao diện Tìm kiếm và lọc sản phẩm theo từ khóa](report/ASM/EVIDENCE/ui_screenshots/ui_04_search_filter.png)

*Hình 22: Giao diện Tìm kiếm và lọc sản phẩm theo từ khóa*

| Giao diện | Tìm kiếm và lọc sản phẩm (`/products?q=...`) |
| :--- | :--- |
| **Mô tả** | Hiển thị kết quả tìm kiếm theo từ khóa kết hợp giữ trạng thái bộ lọc hiện hành. |
| **Truy cập** | Guest, Customer, Admin |

| Mục | Loại component | Mô tả |
| :--- | :--- | :--- |
| Ô tìm kiếm từ khóa | Search Input + Live Search | Gợi ý nhanh qua `/products/live-search` và lọc toàn trang khi nhấn Enter. |
| Nhãn tiêu chí đang lọc | Active Filter Tags | Hiển thị từ khóa hoặc điều kiện lọc đang áp dụng kèm nút xóa nhanh bộ lọc. |

*Bảng 37: Đặc tả giao diện Tìm kiếm và lọc sản phẩm* (Liên hệ: `UC05`)

### 3.5. Giỏ hàng

![Hình 23: Giao diện Giỏ hàng trực tuyến](docs/qa/screenshots/desktop-06-cart.png)

*Hình 23: Giao diện Giỏ hàng trực tuyến*

| Giao diện | Giỏ hàng (`/cart`) |
| :--- | :--- |
| **Mô tả** | Danh sách các biến thể giày khách hàng đã chọn kèm điều chỉnh số lượng và tạm tính. |
| **Truy cập** | Customer (đã đăng nhập) |

| Mục | Loại component | Mô tả |
| :--- | :--- | :--- |
| Danh sách dòng hàng | Cart Item Table | Hiển thị ảnh, tên, Size, Màu, đơn giá và tồn kho hiện có của từng SKU. |
| Tăng/Giảm số lượng & Xóa | Quantity Control / Button | Cập nhật `cart_items.quantity` (tối đa 10 đôi/SKU bán lẻ) hoặc xóa dòng hàng. |
| Nút Tiến hành đặt hàng | Primary Button | Điều hướng sang trang thanh toán COD (`/checkout`). |

*Bảng 38: Đặc tả giao diện Giỏ hàng* (Liên hệ: `UC06`)

### 3.6. Đặt hàng COD

![Hình 24: Giao diện Đặt hàng COD](docs/qa/screenshots/desktop-09-checkout.png)

*Hình 24: Giao diện Đặt hàng COD*

| Giao diện | Đặt hàng COD (`/checkout`) |
| :--- | :--- |
| **Mô tả** | Màn hình xác nhận địa chỉ nhận hàng, áp dụng mã giảm giá và hoàn tất đơn hàng COD. |
| **Truy cập** | Customer |

| Mục | Loại component | Mô tả |
| :--- | :--- | :--- |
| Sổ địa chỉ nhận hàng | Address Radio / Form | Chọn từ địa chỉ đã lưu (`addresses`) hoặc nhập thông tin giao hàng mới. |
| Ô nhập Voucher | Text Input + Apply Button | Kiểm tra mã giảm giá qua `/checkout/apply-voucher` và cập nhật số tiền giảm. |
| Tóm tắt đơn hàng & Đặt hàng | Summary Panel + Submit | Hiển thị tạm tính, giảm giá, phí vận chuyển, tổng thanh toán và gửi `POST /checkout`. |

*Bảng 39: Đặc tả giao diện Đặt hàng COD* (Liên hệ: `UC07`)

### 3.7. Lịch sử đơn hàng

![Hình 25: Giao diện Lịch sử đơn hàng của khách hàng](docs/qa/screenshots/desktop-10-account-orders.png)

*Hình 25: Giao diện Lịch sử đơn hàng của khách hàng*

| Giao diện | Lịch sử đơn hàng (`/account/orders`) |
| :--- | :--- |
| **Mô tả** | Danh sách các đơn hàng đã đặt của khách hàng kèm mã đơn, ngày đặt, tổng tiền và trạng thái hiện tại. |
| **Truy cập** | Customer |

| Mục | Loại component | Mô tả |
| :--- | :--- | :--- |
| Bảng đơn hàng | Order Table + Status Badge | Hiển thị trạng thái (`PENDING`, `CONFIRMED`, `PROCESSING`, `SHIPPING`, `COMPLETED`, `CANCELLED`). |
| Xem chi tiết / Hủy đơn | Action Links / Button | Mở trang chi tiết snapshot đơn hàng; cho phép hủy đơn khi trạng thái còn `PENDING`. |

*Bảng 40: Đặc tả giao diện Lịch sử đơn hàng* (Liên hệ: `UC08`, `UC09`)

### 3.8. Đăng nhập và Đăng ký

![Hình 26: Giao diện Đăng nhập tài khoản](docs/qa/screenshots/desktop-04-login.png)

*Hình 26: Giao diện Đăng nhập tài khoản*

![Hình 27: Giao diện Đăng ký tài khoản](docs/qa/screenshots/desktop-05-register.png)

*Hình 27: Giao diện Đăng ký tài khoản*

| Giao diện | Đăng nhập (`/auth/login`) & Đăng ký (`/auth/register`) |
| :--- | :--- |
| **Mô tả** | Biểu mẫu xác thực tài khoản và tạo tài khoản khách hàng mới. |
| **Truy cập** | Guest |

| Mục | Loại component | Mô tả |
| :--- | :--- | :--- |
| Form Đăng nhập | Email + Password + CSRF Token | Gửi `POST /auth/login`; có liên kết `/auth/forgot-password` (chưa kích hoạt runtime). |
| Form Đăng ký | Full Name + Email + Password + Confirm | Gửi `POST /auth/register`, băm mật khẩu bằng Bcrypt và khởi tạo giỏ hàng + ví điểm. |

*Bảng 41: Đặc tả giao diện Đăng nhập và Đăng ký* (Liên hệ: `UC01`, `UC02`)

### 3.9. Trang quản lý tài khoản

![Hình 28: Giao diện Quản lý hồ sơ tài khoản khách hàng](report/ASM/EVIDENCE/ui_screenshots/ui_09_account_profile.png)

*Hình 28: Giao diện Quản lý hồ sơ tài khoản khách hàng*

| Giao diện | Quản lý tài khoản (`/account/profile`) |
| :--- | :--- |
| **Mô tả** | Cho phép khách hàng cập nhật họ tên, số điện thoại và điều hướng tới Sổ địa chỉ, Yêu thích, Đơn hàng, VAMOS CLUB. |
| **Truy cập** | Customer |

| Mục | Loại component | Mô tả |
| :--- | :--- | :--- |
| Menu tài khoản | Account Sidebar | Liên kết nhanh tới Hồ sơ, Sổ địa chỉ, Đơn hàng, Yêu thích và VAMOS CLUB. |
| Form cập nhật thông tin | Profile Form | Gửi `POST /account/profile` cập nhật họ tên và số điện thoại đã kiểm tra hợp lệ. |

*Bảng 42: Đặc tả giao diện Quản lý tài khoản* (Liên hệ: `UC04`)

### 3.10. Admin Dashboard

![Hình 29: Giao diện Admin Dashboard tổng quan](docs/qa/screenshots/desktop-11-admin-dashboard.png)

*Hình 29: Giao diện Admin Dashboard tổng quan*

| Giao diện | Admin Dashboard (`/admin`) |
| :--- | :--- |
| **Mô tả** | Bảng điều khiển tổng quan hiển thị doanh thu thực tế, đơn hàng theo trạng thái và cảnh báo tồn kho thấp. |
| **Truy cập** | Admin |

| Mục | Loại component | Mô tả |
| :--- | :--- | :--- |
| Thẻ thống kê KPI | Metric Cards | Tổng doanh thu (`COMPLETED` + `PAID`), tổng đơn hàng, sản phẩm đang bán, khách hàng. |
| Cảnh báo tồn kho thấp | Alert Table | Liệt kê các biến thể SKU có `stock_quantity <= 5` cần nhập bổ sung. |

*Bảng 43: Đặc tả giao diện Admin Dashboard* (Liên hệ: `UC10`–`UC14`)

### 3.11. Quản lý sản phẩm và biến thể

![Hình 30: Giao diện Quản lý sản phẩm và biến thể SKU](docs/qa/screenshots/desktop-12-admin-products.png)

*Hình 30: Giao diện Quản lý sản phẩm và biến thể SKU*

| Giao diện | Quản lý sản phẩm và biến thể (`/admin/products`) |
| :--- | :--- |
| **Mô tả** | Danh sách sản phẩm giày kèm thao tác tạo mới, chỉnh sửa thông tin, quản lý ảnh và biến thể SKU. |
| **Truy cập** | Admin |

| Mục | Loại component | Mô tả |
| :--- | :--- | :--- |
| Bảng sản phẩm | Admin Product Table | Hiển thị tên, mã SP, danh mục, giá niêm yết/giá sale, tổng tồn kho và trạng thái. |
| Nút Thêm / Sửa / Bật-tắt | Action Controls | Điều hướng tới biểu mẫu cấu hình sản phẩm và ma trận Size × Màu × SKU. |

*Bảng 44: Đặc tả giao diện Quản lý sản phẩm và biến thể* (Liên hệ: `UC10`)

### 3.12. Quản lý đơn hàng

![Hình 31: Giao diện Admin Quản lý đơn hàng](docs/qa/screenshots/desktop-13-admin-orders.png)

*Hình 31: Giao diện Admin Quản lý đơn hàng*

| Giao diện | Quản lý đơn hàng (`/admin/orders`) |
| :--- | :--- |
| **Mô tả** | Trung tâm vận hành đơn hàng, lọc theo trạng thái và chuyển bước xử lý theo máy trạng thái. |
| **Truy cập** | Admin |

| Mục | Loại component | Mô tả |
| :--- | :--- | :--- |
| Bộ lọc trạng thái | Status Tabs / Filter | Lọc nhanh đơn `PENDING`, `CONFIRMED`, `PROCESSING`, `SHIPPING`, `COMPLETED`, `CANCELLED`. |
| Bảng đơn hàng & Chi tiết | Order List + Action Link | Xem snapshot sản phẩm và thực hiện chuyển trạng thái hoặc hủy đơn kèm hoàn kho. |

*Bảng 45: Đặc tả giao diện Quản lý đơn hàng* (Liên hệ: `UC12`)

### 3.13. Quản lý kho

![Hình 32: Giao diện Quản lý tồn kho và Thẻ kho](report/HO_SO_BAO_CAO_PHAN_TICH_THIET_KE_VAMOS_STORE/02_HINH_ANH_BAO_CAO/06_UI_ADMIN/05_TON_KHO_THE_KHO.png)

*Hình 32: Giao diện Quản lý tồn kho và Thẻ kho*

| Giao diện | Quản lý kho (`/admin/inventory`) |
| :--- | :--- |
| **Mô tả** | Tra cứu tồn kho chi tiết theo từng mã SKU và điều chỉnh số lượng tồn có ghi nhận lịch sử kiểm toán. |
| **Truy cập** | Admin |

| Mục | Loại component | Mô tả |
| :--- | :--- | :--- |
| Bảng tồn kho SKU | Inventory Table | Hiển thị SKU, sản phẩm, Size, Màu sắc và số lượng tồn hiện tại. |
| Form điều chỉnh kho | Stock Adjust Modal/Form | Nhập số lượng mới và lý do bắt buộc để ghi vào `inventory_transactions`. |

*Bảng 46: Đặc tả giao diện Quản lý kho* (Liên hệ: `UC11`)

### 3.14. Quản lý voucher

![Hình 33: Giao diện Quản lý mã giảm giá (Voucher)](report/HO_SO_BAO_CAO_PHAN_TICH_THIET_KE_VAMOS_STORE/02_HINH_ANH_BAO_CAO/06_UI_ADMIN/06_VOUCHER.png)

*Hình 33: Giao diện Quản lý mã giảm giá (Voucher)*

| Giao diện | Quản lý voucher (`/admin/vouchers`) |
| :--- | :--- |
| **Mô tả** | Tạo mới, chỉnh sửa và theo dõi lượt sử dụng của các mã giảm giá. |
| **Truy cập** | Admin |

| Mục | Loại component | Mô tả |
| :--- | :--- | :--- |
| Danh sách Voucher | Voucher Table | Hiển thị mã code, loại giảm (`percentage`, `fixed_amount`, `free_shipping`), hạn mức và trạng thái. |
| Form tạo / sửa Voucher | Voucher Form | Cấu hình thời gian hiệu lực, đơn tối thiểu, giảm tối đa và giới hạn lượt dùng. |

*Bảng 47: Đặc tả giao diện Quản lý voucher* (Liên hệ: `UC13`)

### 3.15. Giao diện VAMOS CLUB, ví điểm, đổi thưởng và đánh giá sản phẩm

![Hình 34: Giao diện VAMOS CLUB — Ví điểm và Đổi Voucher](report/ASM/EVIDENCE/ui_screenshots/ui_15_vamos_club_rewards.png)

*Hình 34: Giao diện VAMOS CLUB — Ví điểm và Đổi Voucher*

| Giao diện | VAMOS CLUB Rewards (`/account/rewards`) |
| :--- | :--- |
| **Mô tả** | Trung tâm khách hàng thân thiết hiển thị hạng thành viên, số dư điểm khả dụng, lô điểm sắp hết hạn, danh mục đổi voucher và lịch sử giao dịch điểm. Ngoài ra, nút đánh giá sản phẩm để nhận điểm thưởng (Review-to-Earn) được tích hợp trực tiếp tại trang chi tiết đơn hàng đã hoàn tất (`/account/orders/:id`). |
| **Truy cập** | Customer |

| Mục | Loại component | Mô tả |
| :--- | :--- | :--- |
| Thẻ Ví điểm & Hạng | Loyalty Wallet Card | Hiển thị `available_points`, `lifetime_points`, hạng hiện tại và ngày kết thúc chu kỳ 12 tháng. |
| Danh sách quy tắc đổi quà | Reward Rules Grid | Liệt kê các voucher/ưu đãi từ `point_reward_rules` kèm nút Đổi điểm (`POST /account/rewards/redeem`). |
| Lịch sử giao dịch & Đánh giá | Ledger Table & Review Modal | Theo dõi biến động điểm (`point_transactions`) và gửi đánh giá kèm ảnh khi đơn `COMPLETED`. |

*Bảng 48: Đặc tả giao diện VAMOS CLUB và Review-to-Earn* (Liên hệ: `UC-LOY-01`, `UC-LOY-02`)
