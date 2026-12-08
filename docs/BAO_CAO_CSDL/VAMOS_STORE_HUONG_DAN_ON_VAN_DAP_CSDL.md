# TÀI LIỆU ÔN VẤN ĐÁP CƠ SỞ DỮ LIỆU — VAMOS STORE

> **Mục tiêu:** Giúp sinh viên hiểu ERD VAMOS STORE để có thể giải thích bảng, thuộc tính, khóa chính, khóa ngoại, quan hệ giữa các bảng và luồng dữ liệu khi giáo viên hỏi trực tiếp.
>
> **Phạm vi:** Tài liệu được xây dựng từ ERD `H17_ERD_FULL_ALL_TABLES.png` và `DATA_DICTIONARY.md` do sinh viên cung cấp. Từ điển dữ liệu ghi nhận cấu trúc trên `vamos_store_test_db`, Microsoft SQL Server 2025 RTM, đối chiếu với `database/mssql_schema.sql` và migrations `001`–`009`. Phần cuối đính kèm nguyên từ điển dữ liệu để tra cứu đầy đủ 233 thuộc tính.

---

## CÁCH HỌC TÀI LIỆU NÀY

Không nên học thuộc 28 cái tên một cách rời rạc. Với mỗi bảng, hãy trả lời được 4 câu:

1. **Bảng này lưu cái gì?** Nói bằng ngôn ngữ nghiệp vụ, không đọc lại tên bảng.
2. **Mỗi cột quan trọng để làm gì?** Đặc biệt là `id`, các cột `..._id`, số lượng, giá tiền, trạng thái và thời gian.
3. **Bảng liên hệ với bảng nào?** Chỉ ra cột FK và bảng được tham chiếu.
4. **Tại sao phải tách bảng?** Nêu được dữ liệu nào sẽ bị lặp hoặc khó quản lý nếu gộp.

Khi trả lời giáo viên, có thể dùng cấu trúc: “Bảng X dùng để…, nó liên kết với bảng Y thông qua cột…, quan hệ là…, tách riêng để…”.

# PHẦN I — NẮM TỔNG QUAN ERD

## 1. Cơ sở dữ liệu có những gì?

Theo số liệu trong từ điển dữ liệu được cung cấp:

| Nội dung | Số lượng | Giải thích |
|---|---:|---|
| Bảng vật lý | **28** | 27 bảng nghiệp vụ và 1 bảng lưu lịch sử migration |
| Cột | **233** | Toàn bộ thuộc tính của 28 bảng |
| Khóa chính | **28** | Mỗi bảng có một PK theo thống kê |
| Ràng buộc UNIQUE | **19** | Ngăn trùng email, mã, tổ hợp hoặc các giá trị cần duy nhất |
| Khóa ngoại | **36** | Thể hiện các liên kết giữa bảng |
| CHECK constraint | **58** | Giới hạn dữ liệu hợp lệ, ví dụ số lượng không âm, trạng thái thuộc danh sách cho phép |
| Index | **62** | Hỗ trợ truy vấn; index không đồng nghĩa với khóa ngoại |
| Migration | **9** | Từ `001` đến `009` đã được ghi nhận trong test database |

### Sáu nhóm nghiệp vụ

1. **Tài khoản, phân quyền và địa chỉ:** `users`, `addresses`, `password_reset_tokens`.
2. **Danh mục và sản phẩm:** `categories`, `brands`, `sizes`, `colors`, `products`, `product_images`, `product_variants`.
3. **Kho hàng và nội dung trang chủ:** `inventory_transactions`, `banners`.
4. **Giỏ hàng, yêu thích, voucher và đơn COD:** `carts`, `cart_items`, `wishlist_items`, `vouchers`, `voucher_usages`, `orders`, `order_items`, `order_status_histories`.
5. **VAMOS CLUB và đánh giá:** `reviews`, `review_media`, `user_points_wallets`, `point_transactions`, `loyalty_point_batches`, `point_reward_rules`, `voucher_redemptions`.
6. **Quản lý phiên bản cấu trúc:** `schema_migrations`.

## 2. Cách đọc ký hiệu trên ERD

| Ký hiệu/khái niệm | Hiểu đơn giản | Cách trả lời giáo viên |
|---|---|---|
| **PK (Primary Key)** | Khóa chính, định danh duy nhất một dòng trong bảng. | “PK dùng để phân biệt duy nhất từng bản ghi; giá trị PK không được trùng và không được NULL.” |
| **FK (Foreign Key)** | Khóa ngoại, một cột tham chiếu khóa được định danh ở bảng khác. | “FK tạo liên kết giữa bản ghi con và bản ghi được tham chiếu, đồng thời giúp bảo đảm toàn vẹn tham chiếu.” |
| **UQ / UNIQUE** | Ràng buộc duy nhất, ngăn giá trị hoặc tổ hợp giá trị bị trùng. | “Ví dụ email phải duy nhất; một biến thể không được lặp cùng tổ hợp sản phẩm-size-màu.” |
| **CHECK** | Điều kiện kiểm tra dữ liệu trước khi được lưu. | “Ví dụ `stock_quantity >= 0` để không cho tồn kho âm.” |
| **NOT NULL** | Cột bắt buộc phải có giá trị khác NULL. | “Không được bỏ trống theo nghĩa NULL; điều này không tự động thay thế kiểm tra chuỗi rỗng ở giao diện.” |
| **NULL** | Chưa có hoặc không áp dụng giá trị. | “Ví dụ `brand_id` có thể NULL khi sản phẩm không gắn thương hiệu.” |
| **DEFAULT** | Giá trị mặc định nếu câu lệnh INSERT không truyền giá trị cho cột đó. | “Ví dụ `quantity` trong `cart_items` mặc định là 1.” |
| **IDENTITY(1,1)** | SQL Server tự tăng số định danh, bắt đầu 1 và tăng 1. | “Dùng để tự sinh ID cho bản ghi mới.” |
| **1–N** | Một bản ghi ở bảng cha có thể liên quan nhiều bản ghi ở bảng con. | “Một đơn hàng có thể có nhiều dòng hàng trong `order_items`.” |
| **1–0..1** | Một bản ghi có thể có tối đa một bản ghi liên quan; có thể chưa có bản ghi con. | “Một người dùng có tối đa một giỏ hàng do `carts.user_id` có UNIQUE.” |
| **Bảng trung gian** | Bảng đứng giữa để biểu diễn quan hệ N–N và có thể chứa dữ liệu bổ sung. | “`wishlist_items` nối người dùng với sản phẩm; mỗi dòng là một sản phẩm được một người dùng yêu thích.” |

### Phân biệt PK và FK cho đúng

- PK xác định **một dòng/bản ghi**, không phải “xác định một bảng”.
- FK không phải khóa chính của bảng con; một FK có thể lặp lại ở nhiều dòng. Ví dụ nhiều `cart_items` có cùng `cart_id` vì chúng cùng thuộc một giỏ hàng.
- Bảng có FK thường được gọi là bảng con trong quan hệ đó; bảng được tham chiếu thường được gọi là bảng cha.
- Một bảng có thể vừa là con trong quan hệ này vừa là cha trong quan hệ khác. Ví dụ `orders` tham chiếu `users`, nhưng lại là bảng cha của `order_items` và `order_status_histories`.

### Các kiểu dữ liệu xuất hiện thường xuyên

| Kiểu | Ý nghĩa và ví dụ trong dự án |
|---|---|
| `INT` | Số nguyên, thường dùng cho ID, số lượng, số điểm. |
| `NVARCHAR(n)` | Chuỗi Unicode, phù hợp dữ liệu tiếng Việt như tên, địa chỉ, mô tả. |
| `VARCHAR(n)` | Chuỗi không Unicode; ví dụ `schema_migrations.version`, `checksum`. |
| `NVARCHAR(MAX)` | Nội dung Unicode dài, ví dụ mô tả sản phẩm/danh mục. |
| `DECIMAL(12,0)` | Số thập phân chính xác, ở schema này không có chữ số thập phân; phù hợp số tiền VND. |
| `BIT` | Giá trị cờ 0/1, ví dụ `is_active`, `is_default`. |
| `DATETIME2` | Lưu ngày và thời gian; các mặc định trong từ điển dùng `SYSUTCDATETIME()` (UTC). |

### Ba cách xử lý khi xóa bản ghi cha

- **`ON DELETE CASCADE`:** Xóa bản ghi cha thì các bản ghi con liên quan bị xóa theo. Ví dụ xóa giỏ hàng thì các dòng `cart_items` thuộc giỏ đó bị xóa theo.
- **`ON DELETE NO ACTION`:** Không cho xóa bản ghi cha khi vẫn còn bản ghi con tham chiếu. Cần xử lý quan hệ con trước.
- **`ON DELETE SET NULL`:** Khi xóa bản ghi cha, FK ở bản ghi con được đặt thành NULL; bản ghi con vẫn còn. Ví dụ xóa thương hiệu thì `products.brand_id` có thể thành NULL.

**Lưu ý:** FK mô tả quan hệ và bảo vệ tính hợp lệ của liên kết; không phải mọi cột có tên `..._id` đều là FK. Ví dụ `point_transactions.reference_id` là cột tham chiếu nghiệp vụ dạng linh hoạt, từ điển dữ liệu không khai báo nó là FK.

# PHẦN II — GIẢI THÍCH 28 BẢNG VÀ CÁCH CHÚNG LIÊN HỆ

## NHÓM 1 — TÀI KHOẢN, PHÂN QUYỀN VÀ ĐỊA CHỈ (3 BẢNG)

### 1. `users` — Tài khoản người dùng

**Dùng để làm gì?** Đây là bảng trung tâm chứa tài khoản khách hàng (`CUSTOMER`) và quản trị viên (`ADMIN`). Những bảng như địa chỉ, giỏ hàng, đơn hàng, đánh giá và ví điểm đều có thể liên kết về người dùng.

**Các thuộc tính cần hiểu:**
- `id`: PK, mã định danh của người dùng. Các bảng khác dùng `user_id` để tham chiếu.
- `full_name`: họ tên người dùng.
- `email`: email đăng nhập; UNIQUE để hai tài khoản không dùng cùng email.
- `password_hash`: chuỗi băm mật khẩu Bcrypt, không phải mật khẩu gốc dạng đọc được.
- `phone`: số điện thoại; cho phép NULL.
- `role`: phân biệt `CUSTOMER` và `ADMIN` để hệ thống áp dụng quyền khác nhau.
- `status`: tài khoản đang `active` hay `locked`.
- `created_at`, `updated_at`: thời điểm tạo và cập nhật bản ghi, mặc định UTC.

**Liên hệ:** `users.id` được tham chiếu bởi `addresses.user_id`, `password_reset_tokens.user_id`, `carts.user_id`, `wishlist_items.user_id`, `orders.user_id`, `reviews.user_id`, các bảng điểm và một số bảng nhật ký. Một người dùng có thể có nhiều địa chỉ, đơn hàng, đánh giá và giao dịch điểm. Với `carts`, do `carts.user_id` UNIQUE nên mỗi user có tối đa một cart.

**Có thể bị hỏi:** “Tại sao không tạo riêng bảng khách hàng và admin?” — Theo schema hiện tại, hai vai trò được lưu chung trong `users`, phân biệt qua `role`. Điều này cho phép các bảng nghiệp vụ tham chiếu thống nhất bằng `user_id`.

### 2. `addresses` — Sổ địa chỉ giao hàng

**Dùng để làm gì?** Lưu những địa chỉ giao hàng thuộc một người dùng; một người có thể lưu nhiều địa chỉ để chọn khi mua hàng.

**Thuộc tính:**
- `id`: PK của bản ghi địa chỉ.
- `user_id`: FK → `users.id`, xác định địa chỉ thuộc người nào.
- `recipient_name`, `phone`: người nhận và số liên hệ tại địa chỉ đó; có thể khác hồ sơ tài khoản.
- `province`, `district`, `ward`, `detail_address`: các phần của địa chỉ giao hàng.
- `is_default`: 1 nghĩa là địa chỉ mặc định, 0 là không mặc định. Filtered unique index chỉ cho tối đa một địa chỉ mặc định trên mỗi user.
- `created_at`, `updated_at`: thời điểm tạo/cập nhật địa chỉ.

**Quan hệ:** `users` 1–N `addresses`. FK `addresses.user_id` tham chiếu `users.id`; khi xóa user, địa chỉ của user bị xóa theo (`CASCADE`).

**Khác với địa chỉ trong `orders`:** `addresses` là sổ địa chỉ có thể chỉnh sửa; `orders.delivery_address_snapshot` là bản chụp địa chỉ tại thời điểm đặt hàng để đơn cũ không đổi theo sổ địa chỉ hiện tại.

### 3. `password_reset_tokens` — Token đặt lại mật khẩu

**Dùng để làm gì?** Lưu token khôi phục mật khẩu ở dạng hash, liên kết với tài khoản được yêu cầu đặt lại mật khẩu.

**Thuộc tính:** `id` là PK; `user_id` là FK → `users.id`; `token_hash` là token đã băm và UNIQUE; `expires_at` là thời điểm hết hạn; `used_at` ghi thời điểm đã dùng (NULL khi chưa dùng); `created_at` là thời điểm tạo.

**Quan hệ:** Một user có thể có nhiều bản ghi token trong lịch sử. Xóa user thì token của user bị xóa theo (`CASCADE`).

**Lưu ý quan trọng khi vấn đáp:** Từ điển dữ liệu ghi rõ bảng này tồn tại trong schema nhưng **chưa gắn mã xử lý runtime**. Không nên khẳng định chức năng reset password đã hoạt động hoàn chỉnh chỉ dựa vào việc bảng tồn tại.

## NHÓM 2 — DANH MỤC VÀ SẢN PHẨM GIÀY DÉP (7 BẢNG)

### 4. `categories` — Danh mục sản phẩm

Lưu nhóm sản phẩm như Sneaker, Running, Boots, Accessories để phân loại, lọc và điều hướng trang cửa hàng.

- `id`: PK danh mục.
- `name`: tên danh mục.
- `slug`: chuỗi định danh URL; UNIQUE để không trùng đường dẫn.
- `description`: mô tả; cho phép NULL.
- `is_active`: bật/tắt danh mục, mặc định 1.
- `created_at`: thời điểm tạo.

**Quan hệ:** `categories.id` được `products.category_id` tham chiếu. Một danh mục có thể có nhiều sản phẩm; mỗi sản phẩm trong schema phải có một category (`category_id NOT NULL`). Quan hệ xóa là NO ACTION, nên không thể xóa danh mục khi sản phẩm vẫn đang tham chiếu.

### 5. `brands` — Thương hiệu

Lưu danh sách thương hiệu giày.

- `id`: PK thương hiệu.
- `name`: tên thương hiệu.
- `slug`: định danh URL duy nhất.
- `description`: mô tả thương hiệu, có thể NULL.
- `created_at`: thời điểm tạo.

**Quan hệ:** `products.brand_id` FK → `brands.id`, nhưng `brand_id` được phép NULL. Một thương hiệu có thể gắn với nhiều sản phẩm. Nếu xóa brand, `brand_id` ở sản phẩm liên quan được SET NULL; sản phẩm không bị xóa theo.

### 6. `sizes` — Bảng kích cỡ

Lưu danh mục kích cỡ dùng chung để không phải nhập lại chữ “39”, “40” ở từng biến thể.

- `id`: PK size.
- `size_name`: tên size, UNIQUE.
- `display_order`: thứ tự hiển thị tăng dần.

**Quan hệ:** `product_variants.size_id` FK → `sizes.id`. Một size có thể xuất hiện ở nhiều biến thể. FK dùng NO ACTION để không xóa size đang được biến thể sử dụng.

### 7. `colors` — Bảng màu sắc

Lưu danh sách màu và mã màu hiển thị.

- `id`: PK màu.
- `color_name`: tên màu, UNIQUE.
- `hex_code`: mã màu HEX để giao diện hiển thị ô màu; có thể NULL.

**Quan hệ:** `product_variants.color_id` FK → `colors.id`. Một màu có thể dùng cho nhiều biến thể.

### 8. `products` — Sản phẩm gốc

**Dùng để làm gì?** Lưu thông tin chung của một mẫu giày, không đại diện cho từng size-màu cụ thể. Trong từ điển gọi là thông tin gốc sản phẩm/SPU.

**Thuộc tính:**
- `id`: PK sản phẩm.
- `category_id`: FK bắt buộc → `categories.id`; sản phẩm thuộc danh mục nào.
- `brand_id`: FK tùy chọn → `brands.id`; có thể NULL nếu không gắn thương hiệu.
- `product_code`: mã sản phẩm gốc/SPU, UNIQUE.
- `name`: tên hiển thị.
- `slug`: định danh URL SEO, UNIQUE.
- `description`: mô tả chi tiết, có thể NULL.
- `gender_target`: nhóm khách hàng mục tiêu (`MEN`, `WOMEN`, `UNISEX`, `KIDS`).
- `base_price`: giá gốc, không âm.
- `sale_price`: giá khuyến mãi; có thể NULL, nếu có phải không âm và nhỏ hơn `base_price`.
- `status`: trạng thái xuất bản `active`, `inactive`, `draft`.
- `created_at`, `updated_at`: thời gian tạo/cập nhật.

**Quan hệ:** Một product có nhiều `product_images` và nhiều `product_variants`. `category_id` và `brand_id` kết nối đến hai bảng phân loại/thương hiệu.

### 9. `product_images` — Hình ảnh sản phẩm

Lưu nhiều hình ảnh cho một sản phẩm.

- `id`: PK ảnh.
- `product_id`: FK → `products.id`, xác định ảnh thuộc sản phẩm nào.
- `image_url`: đường dẫn ảnh.
- `is_primary`: đánh dấu ảnh chính (1) hay ảnh phụ (0).
- `display_order`: thứ tự hiển thị thư viện ảnh.

**Quan hệ:** `products` 1–N `product_images`. Khi xóa product, ảnh của sản phẩm bị xóa theo (`CASCADE`). Filtered unique index bảo đảm tối đa một ảnh chính cho mỗi sản phẩm.

**Tại sao tách bảng ảnh?** Một sản phẩm có thể có nhiều ảnh; nếu đặt nhiều cột `image1`, `image2`, `image3` trong `products` sẽ khó mở rộng và quản lý số ảnh linh hoạt.

### 10. `product_variants` — Biến thể sản phẩm / SKU

**Dùng để làm gì?** Lưu từng phiên bản cụ thể có thể chọn mua và quản lý tồn kho. Một mẫu giày có thể có size 39 màu trắng, size 40 màu trắng, size 40 màu đen… Mỗi tổ hợp đó là một variant.

**Thuộc tính:**
- `id`: PK biến thể.
- `product_id`: FK → `products.id`, biến thể thuộc sản phẩm gốc nào.
- `size_id`: FK → `sizes.id`, kích cỡ.
- `color_id`: FK → `colors.id`, màu sắc.
- `sku`: mã lưu kho riêng của biến thể, UNIQUE toàn hệ thống.
- `stock_quantity`: tồn kho của đúng biến thể này, mặc định 0 và không được âm.
- `status`: `active` hoặc `inactive`.
- `created_at`, `updated_at`: thời gian tạo/cập nhật.

**Quan hệ:** Một product có nhiều variants; một size và một color có thể được dùng bởi nhiều variants. Ba cột `product_id`, `size_id`, `color_id` kết hợp để xác định cấu hình biến thể. UNIQUE tổ hợp `(product_id, size_id, color_id)` ngăn tạo hai biến thể giống hệt cùng sản phẩm, cùng size và cùng màu.

**Phân biệt `product_code` và `sku`:** `product_code` định danh mẫu sản phẩm gốc; `sku` định danh một biến thể cụ thể để giỏ hàng, đơn hàng và kho biết khách mua đúng size/màu nào.

**Vì sao tồn kho ở `product_variants`, không chỉ ở `products`?** Vì size/màu khác nhau có số lượng tồn khác nhau. Nếu chỉ lưu một con số ở product thì không thể biết còn size 39 màu trắng hay chỉ còn size 42 màu đen.

## NHÓM 3 — KHO HÀNG VÀ NỘI DUNG TRANG CHỦ (2 BẢNG)

### 11. `inventory_transactions` — Nhật ký biến động kho

**Dùng để làm gì?** Ghi lịch sử mỗi lần thay đổi số lượng tồn kho, phục vụ kiểm tra và truy vết; số tồn hiện tại nằm ở `product_variants.stock_quantity`.

- `id`: PK nhật ký.
- `variant_id`: FK → `product_variants.id`, biến thể nào bị thay đổi kho.
- `user_id`: FK → `users.id`, người dùng/admin liên quan đến thao tác.
- `old_quantity`: tồn trước thay đổi.
- `new_quantity`: tồn sau thay đổi.
- `change_quantity`: lượng biến động; âm khi xuất kho, dương khi nhập/hoàn kho.
- `reason`: lý do thay đổi, ví dụ mã đơn, hủy đơn, điều chỉnh.
- `created_at`: thời điểm ghi log.

**Quan hệ:** Một variant có nhiều dòng lịch sử kho; một user có thể tạo nhiều dòng nhật ký. Bảng này khác `product_variants`: variant lưu số tồn hiện tại, transaction lưu lịch sử biến động.

### 12. `banners` — Banner trang chủ

Lưu nội dung trình chiếu/quảng cáo trên trang chủ. `id` là PK; `title` là tiêu đề; `image_url` là ảnh; `link_url` là đường dẫn khi bấm banner (có thể NULL); `display_order` là thứ tự; `is_active` bật/tắt; `created_at` là thời điểm tạo.

**Quan hệ:** Từ điển dữ liệu không khai báo FK cho bảng này. Banner hoạt động độc lập ở mức quan hệ CSDL trong ERD hiện tại.

## NHÓM 4 — GIỎ HÀNG, YÊU THÍCH, VOUCHER VÀ ĐƠN HÀNG COD (8 BẢNG)

### 13. `carts` — Giỏ hàng (bảng cha/đầu giỏ)

**Dùng để làm gì?** Đại diện cho giỏ hàng của một người dùng. Bảng này xác định giỏ hàng thuộc về ai; nó không lưu từng sản phẩm trong giỏ.

- `id`: PK của giỏ hàng, được các dòng `cart_items` tham chiếu.
- `user_id`: FK → `users.id`, xác định chủ giỏ. Cột này đồng thời UNIQUE nên mỗi user có tối đa một cart trong schema.
- `created_at`: thời điểm tạo giỏ.
- `updated_at`: thời điểm giỏ được cập nhật gần nhất.

### 14. `cart_items` — Các dòng sản phẩm trong giỏ (bảng con/chi tiết)

**Dùng để làm gì?** Mỗi dòng đại diện cho một biến thể sản phẩm được thêm vào giỏ và số lượng của biến thể đó.

- `id`: PK của dòng giỏ hàng.
- `cart_id`: FK → `carts.id`, dòng này thuộc giỏ nào.
- `variant_id`: FK → `product_variants.id`, khách chọn đúng biến thể nào (SKU/size/màu).
- `quantity`: số lượng mua, mặc định 1 và CHECK `> 0`.
- `created_at`, `updated_at`: thời điểm thêm/cập nhật dòng.

### GIẢI THÍCH KỸ: `carts` KHÁC `cart_items` NHƯ THẾ NÀO?

| Tiêu chí | `carts` | `cart_items` |
|---|---|---|
| Vai trò | Bảng đầu giỏ / bảng cha | Bảng chi tiết / bảng con |
| Lưu thông tin gì? | Giỏ hàng thuộc về user nào | Sản phẩm biến thể nào nằm trong giỏ và số lượng |
| Khóa chính | `carts.id` | `cart_items.id` |
| Khóa ngoại | `user_id` → `users.id` | `cart_id` → `carts.id`; `variant_id` → `product_variants.id` |
| Một bản ghi đại diện cho | Một giỏ hàng | Một dòng sản phẩm trong giỏ |
| Ví dụ | Giỏ của khách hàng có ID 15 | Giỏ 15 có variant 101 số lượng 2, variant 205 số lượng 1 |

**Quan hệ chính:** `carts` 1–N `cart_items`. Một giỏ có thể có nhiều dòng chi tiết; mỗi `cart_items` thuộc về một cart duy nhất. `cart_items.variant_id` còn nối tới `product_variants`, nên biết được khách chọn đúng SKU nào.

**Ví dụ dễ hiểu:** Khách A có một giỏ hàng `carts.id = 15`. Trong giỏ có hai loại giày:

- Dòng 1: `cart_id = 15`, `variant_id = 101`, `quantity = 2`.
- Dòng 2: `cart_id = 15`, `variant_id = 205`, `quantity = 1`.

Chỉ có **một dòng đầu giỏ** trong `carts`, nhưng có **hai dòng chi tiết** trong `cart_items`.

**Ràng buộc quan trọng:** UNIQUE `(cart_id, variant_id)` ngăn một biến thể bị tạo thành hai dòng trùng trong cùng một giỏ. Nếu khách tăng số lượng của cùng variant, về mặt dữ liệu nên cập nhật `quantity` của dòng hiện có. Ràng buộc CHECK `quantity > 0` không cho số lượng bằng 0 hoặc âm.

**Câu trả lời nói với giáo viên:** “`carts` là bảng lưu thông tin tổng quát của giỏ hàng và chủ sở hữu giỏ. `cart_items` là bảng chi tiết, lưu từng biến thể sản phẩm được thêm vào cùng số lượng. Hai bảng quan hệ một-nhiều qua `cart_items.cart_id` tham chiếu `carts.id`, vì một giỏ có thể chứa nhiều sản phẩm.”

### 15. `wishlist_items` — Sản phẩm yêu thích

Lưu việc một user đánh dấu một product là yêu thích.

- `id`: PK dòng yêu thích.
- `user_id`: FK → `users.id`, ai yêu thích.
- `product_id`: FK → `products.id`, sản phẩm nào được yêu thích.
- `created_at`: lúc thêm vào yêu thích.

**Quan hệ:** `users` 1–N `wishlist_items` và `products` 1–N `wishlist_items`. Đây là bảng trung gian biểu diễn quan hệ N–N giữa users và products: một user yêu thích nhiều sản phẩm; một sản phẩm được nhiều user yêu thích. UNIQUE `(user_id, product_id)` ngăn một user thêm cùng sản phẩm nhiều lần.

**Khác `cart_items`:** Wishlist chỉ đánh dấu thích sản phẩm; cart_items là sản phẩm có ý định mua và có số lượng. `wishlist_items` tham chiếu `products`, còn `cart_items` tham chiếu `product_variants` để xác định size/màu cụ thể.

### 16. `vouchers` — Danh mục mã khuyến mãi

Lưu cấu hình mã giảm giá có thể được áp dụng khi mua hàng hoặc được sinh ra từ đổi điểm.

- `id`: PK mã voucher.
- `code`: mã khách nhập, UNIQUE.
- `name`: tên chương trình.
- `discount_type`: kiểu giảm `percentage`, `fixed_amount`, `free_shipping`.
- `discount_value`: mức giảm theo phần trăm hoặc số tiền tùy kiểu.
- `min_order_value`: giá trị đơn tối thiểu.
- `max_discount_amount`: mức giảm tối đa; NULL nếu không cấu hình.
- `start_date`, `end_date`: khoảng thời gian hiệu lực.
- `usage_limit`: tổng lượt sử dụng tối đa theo cấu hình.
- `used_count`: số lượt đã sử dụng.
- `is_active`: bật/tắt voucher.
- `created_at`: thời điểm tạo.

**Quan hệ:** Bảng `vouchers` được tham chiếu bởi `orders.voucher_id`, `voucher_usages.voucher_id`, `voucher_redemptions.voucher_id`. `orders.voucher_id` là tùy chọn; khi voucher bị xóa, FK đơn hàng được SET NULL, trong khi `voucher_code_snapshot` lưu lại mã tại thời điểm đặt.

### 17. `voucher_usages` — Nhật ký sử dụng voucher trong đơn hàng

Lưu việc một người dùng sử dụng voucher nào cho đơn hàng nào.

- `id`: PK lượt sử dụng.
- `voucher_id`: FK → `vouchers.id`, voucher nào được dùng.
- `user_id`: FK → `users.id`, ai dùng.
- `order_id`: FK → `orders.id`, dùng cho đơn nào.
- `used_at`: thời điểm áp dụng.

**Quan hệ:** Mỗi dòng usage gắn với một voucher, một user và một order. UNIQUE `(voucher_id, user_id)` theo từ điển dữ liệu dùng để chống một user sử dụng lặp cùng voucher.

### 18. `orders` — Đơn hàng COD (bảng đầu đơn)

**Dùng để làm gì?** Lưu thông tin tổng quát và trạng thái của đơn hàng: chủ đơn, người nhận, địa chỉ, các khoản tiền, voucher và phương thức thanh toán.

- `id`: PK đơn hàng.
- `order_code`: mã đơn hiển thị, UNIQUE.
- `user_id`: FK → `users.id`, khách đặt hàng.
- `recipient_name_snapshot`, `recipient_phone_snapshot`, `delivery_address_snapshot`: bản chụp thông tin nhận hàng khi đặt.
- `subtotal`: tổng tiền hàng trước giảm giá và phí vận chuyển.
- `discount_amount`: tiền giảm trên hàng hóa.
- `shipping_fee`: phí vận chuyển gốc.
- `total_amount`: tổng tiền khách cần thanh toán cuối cùng.
- `voucher_id`: FK tùy chọn → `vouchers.id`.
- `voucher_code_snapshot`: mã voucher đã áp dụng được lưu lại tại thời điểm tạo đơn.
- `payment_method`: phương thức thanh toán; schema ràng buộc `COD`.
- `payment_status`: trạng thái thu tiền `UNPAID` hoặc `PAID`.
- `order_status`: trạng thái xử lý đơn: `PENDING`, `CONFIRMED`, `PROCESSING`, `SHIPPING`, `COMPLETED`, `CANCELLED`.
- `customer_note`: ghi chú khách hàng.
- `admin_note`: ghi chú nội bộ quản trị viên.
- `created_at`, `updated_at`: thời điểm tạo/cập nhật đơn.
- `shipping_discount_amount`: số tiền được hỗ trợ phí vận chuyển, không âm và không vượt phí vận chuyển.

**Quan hệ:** `orders.user_id` → `users.id`; `orders.voucher_id` → `vouchers.id` (tùy chọn). Một order có nhiều `order_items`, nhiều `order_status_histories`, và có thể có bản ghi `voucher_usages`.

**Tại sao có snapshot?** Nếu khách sửa địa chỉ hoặc tên sản phẩm/giá thay đổi sau này, đơn cũ vẫn cần giữ đúng thông tin tại thời điểm mua. Vì vậy order lưu snapshot người nhận/địa chỉ/voucher; order_items lưu snapshot sản phẩm/size/màu/SKU/giá.

### 19. `order_items` — Chi tiết sản phẩm trong đơn

Mỗi dòng là một loại biến thể được mua trong một đơn hàng.

- `id`: PK dòng hàng.
- `order_id`: FK → `orders.id`, dòng này thuộc đơn nào.
- `product_variant_id`: FK → `product_variants.id`, biến thể gốc để tham chiếu.
- `product_name_snapshot`: tên sản phẩm tại thời điểm mua.
- `sku_snapshot`: SKU tại thời điểm mua.
- `size_snapshot`, `color_snapshot`: size và màu tại thời điểm mua.
- `unit_price`: đơn giá tại thời điểm đặt.
- `quantity`: số lượng mua, phải lớn hơn 0.
- `line_total`: thành tiền của dòng (`unit_price × quantity` theo ý nghĩa nghiệp vụ).

**Quan hệ:** `orders` 1–N `order_items`; `product_variants` 1–N `order_items` theo các đơn hàng khác nhau. Khi xóa order, dòng order_items bị xóa theo (`CASCADE`); variant đang được order item tham chiếu dùng NO ACTION.

**Khác `cart_items`:** `cart_items` là dữ liệu giỏ trước khi đặt hàng và có thể thay đổi; `order_items` là chi tiết của đơn đã tạo, lưu snapshot để giữ lịch sử mua hàng. `cart_items` có `cart_id`; `order_items` có `order_id`.

### 20. `order_status_histories` — Lịch sử trạng thái đơn

Lưu từng lần thay đổi trạng thái đơn hàng để biết trạng thái cũ, trạng thái mới và ai thực hiện.

- `id`: PK nhật ký.
- `order_id`: FK → `orders.id`, đơn nào được cập nhật.
- `changed_by`: FK → `users.id`, user/admin nào thực hiện.
- `previous_status`: trạng thái trước đó; NULL ở lần ghi đầu nếu chưa có trạng thái cũ.
- `new_status`: trạng thái mới.
- `note`: ghi chú cho lần chuyển trạng thái.
- `created_at`: thời điểm chuyển trạng thái.

**Quan hệ:** Một order có nhiều dòng lịch sử. Một user có thể thực hiện nhiều lần cập nhật trạng thái. Khác `orders.order_status`: orders lưu trạng thái hiện tại, histories lưu các lần thay đổi.

## NHÓM 5 — VAMOS CLUB VÀ REVIEW-TO-EARN (7 BẢNG)

### 21. `reviews` — Đánh giá sản phẩm

Lưu đánh giá của người dùng cho sản phẩm đã mua trong đơn hoàn thành theo mô tả của từ điển dữ liệu.

- `id`: PK đánh giá.
- `user_id`: FK → `users.id`, người viết.
- `order_id`: FK → `orders.id`, đơn làm căn cứ đánh giá.
- `product_id`: FK → `products.id`, sản phẩm được đánh giá.
- `rating`: số sao 1–5.
- `comment`: nội dung đánh giá, có thể NULL.
- `quick_tags`: nhãn nhận xét nhanh, ví dụ êm chân/đúng size; có thể NULL.
- `points_earned`: số điểm thưởng đánh giá; từ điển nêu 100–300 tùy nội dung/media.
- `status`: trạng thái kiểm duyệt `PENDING`, `APPROVED`, `REJECTED`, `HIDDEN`.
- `created_at`, `updated_at`: lúc gửi và cập nhật/kiểm duyệt.

**Quan hệ:** Review thuộc về một user, một order và một product. UNIQUE `(order_id, product_id)` giới hạn mỗi sản phẩm chỉ có một review trong cùng một đơn hàng. Một review có thể có nhiều media ở `review_media`.

### 22. `review_media` — Ảnh/video trong đánh giá

- `id`: PK tệp đính kèm.
- `review_id`: FK → `reviews.id`, media thuộc review nào.
- `media_type`: `IMAGE` hoặc `VIDEO`.
- `media_url`: đường dẫn tệp đã lưu.
- `original_filename`: tên tệp gốc đã chuẩn hóa, có thể NULL.
- `file_size`: dung lượng byte, phải > 0.
- `created_at`: thời điểm tải lên.

**Quan hệ:** `reviews` 1–N `review_media`. Một review có thể chỉ có chữ hoặc có một/nhiều tệp đính kèm. Xóa review thì media liên quan bị xóa theo (`CASCADE`).

### 23. `user_points_wallets` — Ví điểm và hạng thành viên

**Dùng để làm gì?** Lưu số dư điểm hiện tại và thông tin xét hạng VAMOS CLUB của từng người dùng.

- `user_id`: vừa là PK vừa là FK → `users.id`. Đây là thiết kế 1–1; không cần một ID ví riêng.
- `available_points`: số điểm hiện có thể sử dụng.
- `lifetime_earned_points`: tổng điểm đã tích lũy trong suốt thời gian tham gia.
- `lifetime_redeemed_points`: tổng điểm đã dùng đổi thưởng.
- `tier_code`: hạng `MEMBER`, `SILVER`, `GOLD`, `VIP`.
- `created_at`, `updated_at`: thời điểm tạo/cập nhật ví.
- `cycle_anchor_at`: mốc neo chu kỳ xét hạng.
- `cycle_number`: số thứ tự chu kỳ xét hạng.
- `cycle_start_at`, `cycle_end_at`: thời điểm bắt đầu/kết thúc chu kỳ hiện tại.
- `qualifying_points_cycle`: điểm xét hạng được tích lũy trong chu kỳ 12 tháng hiện tại.

**Quan hệ:** Một user có tối đa một ví; mỗi ví chắc chắn thuộc về đúng một user. `user_id` đồng thời là PK và FK tạo ra quan hệ 1–1 (có thể user chưa có dòng ví). Wallet là số dư/tổng quan; không phải bảng ghi từng lần cộng trừ.

### 24. `point_transactions` — Sổ cái giao dịch điểm

Ghi từng sự kiện làm tăng/giảm điểm của người dùng.

- `id`: PK giao dịch.
- `user_id`: FK → `users.id`, chủ sở hữu giao dịch.
- `transaction_type`: loại biến động như `REVIEW_REWARD`, `ORDER_PURCHASE`, `VOUCHER_REDEMPTION`, `REWARD_REVERSAL`, `ADMIN_ADJUSTMENT`, `POINT_EXPIRATION`.
- `amount`: số điểm thay đổi; dương là cộng, âm là trừ; không được bằng 0.
- `balance_after`: số dư sau giao dịch; không âm.
- `reference_type`: loại đối tượng phát sinh (ORDER, REVIEW, REDEMPTION, EXPIRATION…), có thể NULL.
- `reference_id`: mã bản ghi nghiệp vụ liên quan, có thể NULL.
- `description`: mô tả giao dịch.
- `idempotency_key`: khóa chống ghi nhận trùng; có thể NULL.
- `created_at`: thời điểm giao dịch.

**Quan hệ:** Một user có nhiều giao dịch điểm. `reference_type` và `reference_id` có ý nghĩa tham chiếu nghiệp vụ nhưng **không được khai báo thành FK trong từ điển dữ liệu**. UNIQUE filtered index trên `idempotency_key` (khi không NULL) giúp chống xử lý lặp theo khóa này.

### 25. `loyalty_point_batches` — Các lô điểm có hạn sử dụng

**Dùng để làm gì?** Theo dõi từng lô điểm được cấp, số điểm ban đầu, số còn lại và thời hạn hết hạn. Theo từ điển dữ liệu, điểm có hạn 365 ngày và được tiêu theo FEFO (lô hết hạn sớm được sử dụng trước).

- `id`: PK lô điểm.
- `user_id`: FK → `users.id`, chủ lô điểm.
- `transaction_id`: FK → `point_transactions.id`, giao dịch cộng điểm tạo ra lô; UNIQUE nên một giao dịch chỉ gắn tối đa một batch.
- `initial_points`: số điểm ban đầu của lô, > 0.
- `remaining_points`: số điểm còn lại; từ 0 đến initial_points.
- `expires_at`: thời điểm hết hạn.
- `status`: `ACTIVE`, `EXHAUSTED` hoặc `EXPIRED`.
- `created_at`, `updated_at`: thời điểm tạo/cập nhật lô.

**Quan hệ:** Batch thuộc về một user và gắn với một point transaction gốc. Bảng này phục vụ quản lý hạn dùng từng nhóm điểm; `point_transactions` mới là sổ sự kiện cộng/trừ.

### 26. `point_reward_rules` — Danh mục quy tắc đổi thưởng

**Cực kỳ quan trọng:** Trong schema VAMOS STORE, bảng này lưu **các phần thưởng mà khách có thể đổi bằng điểm**, không phải quy tắc tính điểm khi mua hàng.

- `id`: PK quy tắc đổi thưởng.
- `title`: tên gói quà/ưu đãi.
- `description`: mô tả điều kiện và quyền lợi, có thể NULL.
- `reward_type`: loại phần thưởng `VOUCHER`, `FREE_SHIPPING`, `PHYSICAL_GIFT`.
- `points_required`: số điểm cần để đổi, > 0.
- `discount_type`: kiểu giảm giá voucher được sinh ra (`fixed_amount`, `percentage`, `free_shipping`).
- `discount_value`: giá trị giảm.
- `min_order_amount`: đơn tối thiểu áp dụng.
- `max_discount_amount`: trần giảm tối đa, có thể NULL.
- `target_product_id`: FK tùy chọn → `products.id`, dùng khi phần thưởng nhắm tới một sản phẩm vật lý cụ thể.
- `voucher_valid_days`: số ngày hiệu lực của voucher sau đổi.
- `stock_quantity`: số suất ưu đãi còn lại, không âm.
- `is_active`: có cho phép đổi hay không.
- `sort_order`: thứ tự hiển thị.
- `created_at`, `updated_at`: thời gian tạo/cập nhật.

**Quan hệ:** Một rule có thể được nhiều bản ghi `voucher_redemptions` tham chiếu. Rule có thể tham chiếu product tùy chọn qua `target_product_id`.

### 27. `voucher_redemptions` — Lịch sử đổi điểm lấy voucher

Lưu từng lần khách dùng điểm để nhận một voucher cá nhân.

- `id`: PK lần đổi.
- `user_id`: FK → `users.id`, người đổi điểm.
- `reward_rule_id`: FK → `point_reward_rules.id`, đổi theo quy tắc/phần thưởng nào.
- `voucher_id`: FK → `vouchers.id`, voucher được tạo/cấp cho lần đổi đó; UNIQUE theo từ điển dữ liệu.
- `points_spent`: số điểm đã tiêu, > 0.
- `status`: `AVAILABLE`, `USED`, `EXPIRED`, `REVOKED`.
- `redeemed_at`: thời điểm đổi điểm.
- `used_at`: thời điểm voucher được sử dụng; NULL nếu chưa dùng.
- `created_at`: thời điểm tạo bản ghi.

**Quan hệ:** Một redemption gắn với một user, một reward rule và một voucher. `voucher_id` UNIQUE khiến một voucher chỉ gắn với tối đa một redemption. Bảng này khác `voucher_usages`: redemption ghi việc đổi điểm nhận voucher; usage ghi việc voucher được áp dụng cho đơn hàng.

## NHÓM 6 — QUẢN TRỊ PHIÊN BẢN CSDL (1 BẢNG)

### 28. `schema_migrations` — Lịch sử migration

Lưu những migration đã chạy để hệ thống biết phiên bản cấu trúc CSDL đã được áp dụng.

- `id`: PK thứ tự bản ghi.
- `version`: tên migration, UNIQUE, ví dụ `001_initial_schema`.
- `description`: mô tả migration.
- `applied_at`: thời điểm chạy migration.
- `checksum`: SHA-256 của file SQL, có thể NULL; nếu có phải có độ dài 64 ký tự.

**Quan hệ:** Từ điển dữ liệu không khai báo FK nghiệp vụ cho bảng này. Đây là bảng quản trị schema, không phải bảng lưu dữ liệu mua bán.

# PHẦN III — BẢN ĐỒ QUAN HỆ GIỮA CÁC BẢNG

Dưới đây là danh sách 36 khóa ngoại theo hướng **bảng con.cột FK → bảng cha.cột được tham chiếu**. Đọc theo hướng này sẽ dễ lần quan hệ trên ERD.

## 1. Nhóm tài khoản

- `addresses.user_id` → `users.id` (CASCADE).
- `password_reset_tokens.user_id` → `users.id` (CASCADE).
- `carts.user_id` → `users.id` (CASCADE, đồng thời UNIQUE nên tối đa 1 giỏ/user).
- `wishlist_items.user_id` → `users.id` (CASCADE).
- `inventory_transactions.user_id` → `users.id` (NO ACTION).
- `orders.user_id` → `users.id` (NO ACTION).
- `order_status_histories.changed_by` → `users.id` (NO ACTION).
- `reviews.user_id` → `users.id` (NO ACTION).
- `user_points_wallets.user_id` → `users.id` (CASCADE; đồng thời là PK của wallet).
- `point_transactions.user_id` → `users.id` (NO ACTION).
- `loyalty_point_batches.user_id` → `users.id` (NO ACTION).
- `voucher_redemptions.user_id` → `users.id` (NO ACTION).

## 2. Nhóm danh mục và sản phẩm

- `products.category_id` → `categories.id` (NO ACTION).
- `products.brand_id` → `brands.id` (SET NULL).
- `product_images.product_id` → `products.id` (CASCADE).
- `product_variants.product_id` → `products.id` (CASCADE).
- `product_variants.size_id` → `sizes.id` (NO ACTION).
- `product_variants.color_id` → `colors.id` (NO ACTION).
- `inventory_transactions.variant_id` → `product_variants.id` (NO ACTION).
- `cart_items.variant_id` → `product_variants.id` (NO ACTION).
- `order_items.product_variant_id` → `product_variants.id` (NO ACTION).
- `wishlist_items.product_id` → `products.id` (CASCADE).
- `reviews.product_id` → `products.id` (NO ACTION).
- `point_reward_rules.target_product_id` → `products.id` (NO ACTION; FK tùy chọn).

## 3. Nhóm giỏ hàng, voucher và đơn hàng

- `cart_items.cart_id` → `carts.id` (CASCADE).
- `voucher_usages.voucher_id` → `vouchers.id` (NO ACTION).
- `voucher_usages.user_id` → `users.id` (NO ACTION).
- `voucher_usages.order_id` → `orders.id` (CASCADE).
- `orders.voucher_id` → `vouchers.id` (SET NULL; FK tùy chọn).
- `order_items.order_id` → `orders.id` (CASCADE).
- `order_status_histories.order_id` → `orders.id` (CASCADE).
- `reviews.order_id` → `orders.id` (NO ACTION).

## 4. Nhóm đánh giá và VAMOS CLUB

- `review_media.review_id` → `reviews.id` (CASCADE).
- `loyalty_point_batches.transaction_id` → `point_transactions.id` (NO ACTION và UNIQUE).
- `voucher_redemptions.reward_rule_id` → `point_reward_rules.id` (NO ACTION).
- `voucher_redemptions.voucher_id` → `vouchers.id` (NO ACTION và UNIQUE).

**Lưu ý đếm:** Danh sách trên thể hiện FK theo từ điển dữ liệu; tổng số là 36. Các cột `point_transactions.reference_type` và `reference_id` không nằm trong danh sách vì không phải FK được khai báo trong schema.

# PHẦN IV — NHỮNG CẶP BẢNG GIÁO VIÊN RẤT DỄ HỎI

## 1. `carts` và `cart_items`

- `carts` trả lời: **Giỏ này của ai?**
- `cart_items` trả lời: **Trong giỏ có những biến thể nào, mỗi biến thể bao nhiêu cái?**
- Nối bằng `cart_items.cart_id` → `carts.id`.
- Quan hệ 1–N: một cart có nhiều cart_items.

## 2. `products` và `product_variants`

- `products`: thông tin chung của mẫu giày (tên, mô tả, category, brand, giá gốc/giá sale).
- `product_variants`: phiên bản có thể bán cụ thể theo size và màu, có SKU và tồn kho riêng.
- Nối bằng `product_variants.product_id` → `products.id`.
- Một product có nhiều variants. SKU ở variant cụ thể hơn product_code ở product.

## 3. `product_variants` và `inventory_transactions`

- `product_variants.stock_quantity`: con số tồn kho hiện tại của biến thể.
- `inventory_transactions`: nhật ký mỗi lần thay đổi, có tồn trước/tồn sau/lý do.
- Một variant có thể có nhiều bản ghi lịch sử kho.

## 4. `carts`/`cart_items` và `orders`/`order_items`

- Cart là giỏ trước khi đặt; order là đơn hàng sau khi khách xác nhận đặt.
- `cart_items` lưu lựa chọn hiện tại, có thể thay đổi hoặc bị xóa khi cập nhật giỏ.
- `order_items` lưu các dòng hàng thuộc đơn đã tạo và lưu snapshot để bảo toàn lịch sử.
- Cặp tương ứng: `carts` gần với `orders` ở vai trò đầu/cha; `cart_items` gần với `order_items` ở vai trò chi tiết/con. Tuy nhiên chúng phục vụ hai giai đoạn nghiệp vụ khác nhau.

## 5. `orders` và `order_status_histories`

- `orders.order_status`: trạng thái hiện tại của đơn.
- `order_status_histories`: các lần chuyển trạng thái, ghi `previous_status`, `new_status`, `changed_by`, `note`, `created_at`.
- Một order có nhiều history.

## 6. `orders` và `order_items`

- `orders`: thông tin tổng đơn, người nhận, địa chỉ, tổng tiền, thanh toán, trạng thái.
- `order_items`: từng dòng sản phẩm và số lượng/giá tại thời điểm mua.
- Nối bằng `order_items.order_id` → `orders.id`, quan hệ 1–N.

## 7. `vouchers`, `voucher_usages` và `voucher_redemptions`

- `vouchers`: định nghĩa mã voucher và điều kiện giảm giá.
- `voucher_usages`: ghi việc một user dùng voucher cho một order.
- `voucher_redemptions`: ghi việc một user dùng điểm đổi lấy một voucher theo một `point_reward_rules`.
- Nói cách khác: **voucher** là mã/ưu đãi; **redemption** là hành động đổi điểm nhận voucher; **usage** là hành động áp dụng voucher vào đơn.

## 8. `user_points_wallets`, `point_transactions` và `loyalty_point_batches`

- `user_points_wallets`: trạng thái tổng quan/số dư ví và hạng hiện tại.
- `point_transactions`: sổ sự kiện cộng hoặc trừ điểm.
- `loyalty_point_batches`: theo dõi điểm theo từng lô và ngày hết hạn.
- Ví dụ: khách nhận 100 điểm thì có giao dịch cộng điểm; lô điểm ghi 100 điểm ban đầu và ngày hết hạn; ví phản ánh số dư khả dụng.

## 9. `point_reward_rules` và `voucher_redemptions`

- `point_reward_rules`: danh mục cấu hình phần thưởng có thể đổi và số điểm cần.
- `voucher_redemptions`: từng lần khách thực sự đổi điểm theo một rule cụ thể.
- Một rule có thể được nhiều user đổi nhiều lần; mỗi redemption là một lần đổi cụ thể.

## 10. `reviews` và `review_media`

- `reviews`: nội dung đánh giá, số sao, người đánh giá, sản phẩm, đơn hàng.
- `review_media`: tệp ảnh/video đính kèm vào một đánh giá.
- Một review có thể có nhiều tệp media.

## 11. `addresses` và snapshot địa chỉ trong `orders`

- `addresses` là địa chỉ lưu trong hồ sơ và có thể được chỉnh sửa.
- `orders.delivery_address_snapshot` là địa chỉ được chụp tại thời điểm đặt hàng.
- Snapshot giúp đơn cũ giữ nguyên nơi giao tại thời điểm mua, không bị thay đổi nếu người dùng sửa địa chỉ trong hồ sơ sau đó.

## 12. `product_images` và `review_media`

- `product_images` là ảnh trưng bày/catalog của sản phẩm, liên kết đến `products`.
- `review_media` là ảnh/video bằng chứng/nội dung do khách đính kèm đánh giá, liên kết đến `reviews`.

# PHẦN V — MỘT LUỒNG NGHIỆP VỤ ĐỂ HIỂU CÁCH CÁC BẢNG PHỐI HỢP

Ví dụ một khách hàng mua một đôi giày:

1. Tài khoản khách nằm trong `users`; thông tin nhận hàng có thể nằm trong `addresses`.
2. Sản phẩm được tìm theo `categories`/`brands`; thông tin mẫu giày nằm ở `products`.
3. Ảnh được đọc từ `product_images`; các lựa chọn size/màu và tồn kho được xác định bởi `product_variants`, `sizes`, `colors`.
4. Khi thêm vào giỏ, giỏ được xác định trong `carts`; dòng hàng và số lượng nằm ở `cart_items`.
5. Khi đặt COD, thông tin tổng đơn được lưu ở `orders`; từng mặt hàng lưu ở `order_items`; voucher nếu có liên hệ tới `vouchers` và lịch sử sử dụng ở `voucher_usages`.
6. Trạng thái đơn được cập nhật ở `orders.order_status`; từng lần thay đổi có thể được ghi trong `order_status_histories`.
7. Biến động kho được phản ánh ở `product_variants.stock_quantity` và nhật ký `inventory_transactions`.
8. Sau khi đủ điều kiện, khách có thể tạo `reviews`; ảnh/video đính kèm lưu ở `review_media`.
9. Các giao dịch cộng/trừ điểm được ghi ở `point_transactions`; tổng số dư/hạng ở `user_points_wallets`; các lô điểm và hạn dùng ở `loyalty_point_batches`.
10. Nếu dùng điểm đổi ưu đãi, hệ thống tra cấu hình `point_reward_rules`, ghi nhận lần đổi ở `voucher_redemptions` và voucher tương ứng trong `vouchers`.

Đây là **luồng nghiệp vụ khái quát để đọc ERD**, không thay thế việc kiểm tra trình tự thực thi cụ thể trong controller/service của mã nguồn.

# PHẦN VI — CÂU HỎI GIÁO VIÊN CÓ THỂ HỎI VÀ CÂU TRẢ LỜI MẪU

### 1. Cơ sở dữ liệu của em có bao nhiêu bảng? Chia thành những nhóm nào?

“CSDL VAMOS STORE có 28 bảng, 233 cột và 36 khóa ngoại theo từ điển dữ liệu trên test database. Các bảng được chia thành 6 nhóm: tài khoản/địa chỉ; danh mục/sản phẩm; kho/banner; giỏ hàng/voucher/đơn COD; VAMOS CLUB/đánh giá; và quản lý migration.”

### 2. PK là gì? Dùng để làm gì?

“PK là khóa chính, dùng để định danh duy nhất từng bản ghi trong bảng. Một bảng không được có hai dòng cùng giá trị PK và PK không được NULL. Ví dụ `users.id` định danh từng tài khoản.”

### 3. FK là gì? Dùng để làm gì?

“FK là khóa ngoại, tham chiếu khóa chính hoặc khóa UNIQUE ở bảng khác. FK tạo liên kết giữa các bảng và giúp ngăn bản ghi con tham chiếu tới một bản ghi cha không tồn tại. Ví dụ `cart_items.cart_id` tham chiếu `carts.id`.”

### 4. Quan hệ giữa `carts` và `cart_items` là gì?

“Quan hệ một-nhiều. Một cart có thể chứa nhiều cart_items; mỗi cart_item thuộc một cart. `cart_items.cart_id` là FK trỏ tới `carts.id`.”

### 5. Vì sao cần hai bảng `carts` và `cart_items`?

“Vì một bảng lưu thông tin chung của giỏ và chủ giỏ, bảng còn lại lưu từng sản phẩm biến thể cùng số lượng. Nếu chỉ có một bảng sẽ khó biểu diễn một giỏ có nhiều sản phẩm mà không lặp thông tin giỏ hàng.”

### 6. `cart_items.variant_id` có ý nghĩa gì?

“Nó là FK tới `product_variants.id`, xác định chính xác biến thể khách chọn, gồm sản phẩm, size và màu. Không chỉ xác định mẫu giày chung.”

### 7. Một user có thể có nhiều cart không?

“Theo schema này, `carts.user_id` là FK và UNIQUE, nên mỗi user có tối đa một cart. Trong thực tế một user có thể chưa có cart, nên cách diễn đạt chính xác là tối đa một.”

### 8. Tại sao `cart_items` có UNIQUE `(cart_id, variant_id)`?

“Để một biến thể không xuất hiện thành nhiều dòng trùng trong cùng một giỏ. Nếu khách chọn thêm cùng variant thì cập nhật quantity của dòng hiện tại.”

### 9. Phân biệt `products` và `product_variants`?

“`products` lưu thông tin chung của mẫu giày. `product_variants` lưu từng phiên bản size-màu có SKU và tồn kho riêng. Một product có nhiều variants.”

### 10. Phân biệt `product_code` và `sku`?

“`product_code` định danh sản phẩm gốc; `sku` định danh biến thể cụ thể theo sản phẩm, size và màu.”

### 11. Vì sao tồn kho nằm ở `product_variants`?

“Vì mỗi size/màu có tồn kho khác nhau. Lưu ở variant mới biết chính xác còn bao nhiêu đôi của phiên bản được chọn.”

### 12. `inventory_transactions` khác `product_variants` thế nào?

“`product_variants.stock_quantity` là tồn kho hiện tại; `inventory_transactions` là lịch sử các lần tồn kho thay đổi, có số trước/sau và lý do.”

### 13. Vì sao tách `product_images` khỏi `products`?

“Vì một sản phẩm có thể có nhiều ảnh. Tách ra giúp lưu số lượng ảnh linh hoạt, có thứ tự và đánh dấu ảnh chính.”

### 14. `categories` và `brands` khác nhau thế nào?

“Category là loại/dòng sản phẩm, ví dụ Sneaker hoặc Running. Brand là thương hiệu sản phẩm, ví dụ Nike hoặc Adidas.”

### 15. `wishlist_items` khác `cart_items` thế nào?

“Wishlist lưu sản phẩm khách yêu thích để theo dõi; cart_items lưu biến thể khách đưa vào giỏ để chuẩn bị mua và kèm số lượng. Wishlist nối user với product; cart_items nối cart với product_variant.”

### 16. Phân biệt `orders` và `order_items`?

“`orders` lưu thông tin tổng của đơn như khách, địa chỉ, tổng tiền và trạng thái. `order_items` lưu từng dòng sản phẩm/biến thể và số lượng, giá của dòng đó. Một order có nhiều order_items.”

### 17. Phân biệt `cart_items` và `order_items`?

“Cart_items thuộc giỏ hàng trước khi đặt, có thể chỉnh sửa. Order_items thuộc đơn hàng đã tạo và lưu snapshot thông tin sản phẩm tại thời điểm đặt để giữ lịch sử.”

### 18. Vì sao `order_items` có các cột snapshot?

“Để giữ lại tên, SKU, size, màu và đơn giá tại thời điểm khách mua. Nếu catalog thay đổi sau đó thì lịch sử đơn vẫn chính xác.”

### 19. `orders.order_status` khác `order_status_histories` thế nào?

“`orders.order_status` lưu trạng thái hiện tại. `order_status_histories` lưu các lần chuyển trạng thái trước/sau, người thực hiện, ghi chú và thời gian.”

### 20. `payment_status` khác `order_status` thế nào?

“`payment_status` nói về tình trạng thu tiền, ví dụ UNPAID hoặc PAID. `order_status` nói về tiến trình xử lý đơn như PENDING, PROCESSING, SHIPPING, COMPLETED hoặc CANCELLED.”

### 21. Vì sao `orders` có `voucher_id` và `voucher_code_snapshot`?

“`voucher_id` liên kết tới bản ghi voucher nếu còn tham chiếu được. `voucher_code_snapshot` lưu lại mã đã áp dụng tại thời điểm đặt hàng để giữ thông tin lịch sử.”

### 22. `voucher_usages` khác `voucher_redemptions`?

“`voucher_usages` ghi voucher được dùng cho đơn hàng nào. `voucher_redemptions` ghi khách đã tiêu điểm để đổi lấy voucher cá nhân theo quy tắc đổi thưởng nào.”

### 23. `point_reward_rules` là bảng gì?

“Đây là danh mục quy tắc đổi thưởng. Nó quy định phần thưởng nào có thể đổi, loại quà, số điểm yêu cầu, điều kiện voucher và tồn kho ưu đãi. Nó không phải bảng lịch sử cộng điểm.”

### 24. `point_transactions` khác `user_points_wallets`?

“Wallet lưu số dư và hạng tổng quan của user; point_transactions lưu từng giao dịch cộng hoặc trừ điểm tạo nên sự thay đổi số dư.”

### 25. `loyalty_point_batches` dùng để làm gì?

“Quản lý điểm theo từng lô được cấp, theo dõi điểm ban đầu, điểm còn lại và ngày hết hạn. Nhờ vậy hệ thống biết lô nào phải hết hạn hoặc được sử dụng trước.”

### 26. Tại sao `user_points_wallets.user_id` vừa là PK vừa là FK?

“Để mỗi user có tối đa một wallet, và wallet không thể tồn tại nếu không thuộc về một user. Không cần tạo ID ví riêng vì chính user_id định danh ví.”

### 27. `reviews` và `review_media` liên hệ thế nào?

“Một review có thể có nhiều ảnh/video đính kèm. `review_media.review_id` là FK tham chiếu `reviews.id`, quan hệ một-nhiều.”

### 28. `addresses` có giống `orders.delivery_address_snapshot` không?

“Không. Addresses là sổ địa chỉ có thể thay đổi; snapshot trong orders là bản chụp địa chỉ lúc đặt hàng để đơn cũ không bị thay đổi theo hồ sơ sau này.”

### 29. `CASCADE`, `NO ACTION`, `SET NULL` khác nhau thế nào?

“CASCADE xóa bản ghi con theo bản ghi cha; NO ACTION ngăn xóa cha khi còn con tham chiếu; SET NULL giữ bản ghi con nhưng đặt FK thành NULL khi xóa cha.”

### 30. UNIQUE khác PK như thế nào?

“PK là khóa chính định danh bản ghi và không được NULL. UNIQUE cũng ngăn trùng giá trị nhưng có thể áp dụng cho các cột ngoài PK hoặc tổ hợp nhiều cột. Một bảng có thể có nhiều ràng buộc UNIQUE nhưng chỉ có một PK.”

### 31. CHECK constraint là gì? Nêu ví dụ.

“CHECK là điều kiện để dữ liệu được phép lưu. Ví dụ `product_variants.stock_quantity >= 0`, `cart_items.quantity > 0`, hoặc rating từ 1 đến 5.”

### 32. NULL có giống 0 hoặc chuỗi rỗng không?

“Không. NULL nghĩa là chưa có hoặc không áp dụng giá trị; 0 là một giá trị số; chuỗi rỗng là một chuỗi có độ dài bằng 0.”

### 33. `created_at` và `updated_at` có ý nghĩa gì?

“`created_at` lưu thời điểm bản ghi được tạo; `updated_at` lưu thời điểm bản ghi được cập nhật gần nhất. Trong schema này các mặc định thời gian dùng UTC.”

### 34. `schema_migrations` có phải bảng nghiệp vụ không?

“Không. Nó lưu lịch sử các migration đã áp dụng và checksum để theo dõi phiên bản cấu trúc CSDL.”

### 35. Có bảng nào tồn tại nhưng chưa chắc chức năng runtime đã hoạt động không?

“Có. Từ điển dữ liệu ghi `password_reset_tokens` đã có trong schema nhưng chưa gắn mã xử lý runtime. Vì vậy có bảng không đồng nghĩa chức năng đã được tích hợp hoàn chỉnh.”

# PHẦN VII — CÁCH TỰ KIỂM TRA KHI ĐỨNG TRƯỚC ERD

Khi giáo viên chỉ vào một bảng, hãy lần lượt nhìn:

1. **Tên bảng:** nghiệp vụ gì?
2. **Cột `id`:** PK định danh dòng nào?
3. **Các cột `_id`:** có FK không, tham chiếu tới bảng nào?
4. **Cột dữ liệu chính:** lưu thông tin gì (số lượng, giá, trạng thái, ngày)?
5. **UNIQUE/CHECK/NULL/DEFAULT:** dữ liệu bị giới hạn như thế nào?
6. **Bảng cha/con:** một bản ghi có thể có bao nhiêu bản ghi liên quan?
7. **Lý do tách bảng:** tránh lặp dữ liệu, biểu diễn 1–N/N–N, lưu lịch sử hoặc snapshot.

### Mẹo giải thích FK bằng một câu

Không nói chung chung “hai bảng liên kết với nhau”. Hãy chỉ rõ cột:

- “`cart_items.cart_id` tham chiếu `carts.id`, nên mỗi dòng chi tiết biết nó thuộc giỏ nào.”
- “`orders.user_id` tham chiếu `users.id`, nên mỗi đơn hàng biết khách hàng nào đã đặt.”
- “`product_variants.product_id` tham chiếu `products.id`, nên mỗi biến thể biết nó thuộc mẫu sản phẩm nào.”

### Những điều không nên trả lời quá mức tài liệu

- Không khẳng định `password_reset_tokens` đã chạy được chỉ vì có bảng; từ điển ghi chưa gắn runtime.
- Không gọi `point_reward_rules` là bảng tính điểm thưởng; nó là danh mục đổi thưởng.
- Không nói `reference_id` trong `point_transactions` là FK; từ điển không khai báo FK cho cột đó.
- Không nói một user chắc chắn có cart hoặc wallet; schema đặt giới hạn tối đa một, nhưng không bắt buộc phải có bản ghi liên quan ngay từ đầu.
- Không nhầm `orders.order_status` (trạng thái xử lý) với `orders.payment_status` (trạng thái thanh toán).
- Không nhầm bảng ghi số hiện tại (`product_variants`, `user_points_wallets`) với bảng nhật ký (`inventory_transactions`, `point_transactions`).

---

# PHẦN VIII — TỪ ĐIỂN DỮ LIỆU GỐC: ĐẦY ĐỦ 28 BẢNG / 233 THUỘC TÍNH

Phần dưới đây giữ nguyên bảng cột, kiểu dữ liệu, NULL/NOT NULL, PK/FK/UQ, DEFAULT, mô tả nghiệp vụ và các CHECK/index ghi trong file `DATA_DICTIONARY.md` gốc. Dùng phần này khi giáo viên hỏi đến một thuộc tính cụ thể.

---

# TỪ ĐIỂN DỮ LIỆU CHI TIẾT — CƠ SỞ DỮ LIỆU VAMOS STORE (28 BẢNG / 233 CỘT)

> **Nguồn xác minh thực tế:** Truy xuất Read-Only trực tiếp từ catalog hệ thống `sys.tables`, `sys.columns`, `sys.key_constraints`, `sys.foreign_keys`, `sys.check_constraints`, `sys.indexes` trên **`vamos_store_test_db`** (**Microsoft SQL Server 2025 RTM 17.0.1000.7**, Collation `SQL_Latin1_General_CP1_CI_AS`) và đối chiếu 1:1 với `database/mssql_schema.sql` cùng Migrations `001`–`009`.

## TỔNG QUAN THỐNG KÊ METADATA

| Hạng mục | Giá trị đo thực tế (`vamos_store_test_db`) | Ghi chú kiểm toán |
| :--- | :---: | :--- |
| Tổng số bảng vật lý | **28** | Gồm 27 bảng nghiệp vụ + 1 bảng `schema_migrations` |
| Tổng số cột | **233** | Chuẩn hóa Unicode `NVARCHAR` + thời gian UTC `DATETIME2` |
| Khóa chính & Ràng buộc duy nhất (`PK` / `UQ`) | **47** | 28 `PRIMARY KEY` + 19 `UNIQUE CONSTRAINT` |
| Khóa ngoại (`FOREIGN KEY`) | **36** | `13 CASCADE`, `21 NO ACTION`, `2 SET NULL`; `ON UPDATE`: `36/36 NO ACTION` |
| Ràng buộc miền & logic (`CHECK`) | **58** | Kiểm soát trạng thái enum, giá bán, tồn kho, chu kỳ ví điểm |
| Tổng số chỉ mục (`sys.indexes`) | **62** | 28 PK Clustered + 19 UQ Nonclustered + 6 Filtered + 9 Secondary/Unique |
| Số Migration đã áp dụng | **9** | Từ `001_initial_schema` đến `009_standardize_utc_timestamp_defaults` (SHA-256 verified) |

## DANH MỤC 28 BẢNG THEO NHÓM NGHIỆP VỤ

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
| 18 | [`orders`](#bảng-18-orders) | Giỏ hàng, Yêu thích, Khuyến mãi & Đơn hàng COD | 20 | 2 | 0 | Đơn hàng COD và các cột lưu snapshot thông tin đơn hàng tại thời điểm đặt hàng (người nhận, địa chỉ, voucher, `shipping_discount_amount` Migration `007`). |
| 19 | [`order_items`](#bảng-19-order_items) | Giỏ hàng, Yêu thích, Khuyến mãi & Đơn hàng COD | 10 | 2 | 0 | Chi tiết dòng hàng tại thời điểm đặt mua, lưu snapshot tên, SKU, size, màu, đơn giá để không bị thay đổi theo biến động catalog. |
| 20 | [`order_status_histories`](#bảng-20-order_status_histories) | Giỏ hàng, Yêu thích, Khuyến mãi & Đơn hàng COD | 7 | 2 | 0 | Lịch sử chuyển trạng thái đơn hàng (`PENDING -> CONFIRMED -> PROCESSING -> SHIPPING -> COMPLETED/CANCELLED`). |
| 21 | [`reviews`](#bảng-21-reviews) | Hệ thống Khách hàng Thân thiết VAMOS CLUB & Review-to-Earn | 11 | 3 | 0 | Đánh giá sản phẩm đã mua (`COMPLETED`), gắn duy nhất theo `(order_id, product_id)` (`uq_reviews_order_product`), cộng 100–300 điểm. |
| 22 | [`review_media`](#bảng-22-review_media) | Hệ thống Khách hàng Thân thiết VAMOS CLUB & Review-to-Earn | 7 | 1 | 0 | Ảnh/Video đính kèm đánh giá để nhận thưởng điểm cao hơn (`200`–`300` điểm), kiểm soát `file_size > 0`. |
| 23 | [`user_points_wallets`](#bảng-23-user_points_wallets) | Hệ thống Khách hàng Thân thiết VAMOS CLUB & Review-to-Earn | 12 | 1 | 0 | Ví điểm 1-1 (`PK = FK = user_id`), lưu số dư khả dụng, điểm tích lũy trọn đời và chu kỳ xếp hạng 12 tháng (Migration `006`). |
| 24 | [`point_transactions`](#bảng-24-point_transactions) | Hệ thống Khách hàng Thân thiết VAMOS CLUB & Review-to-Earn | 10 | 1 | 0 | Sổ cái ghi nhận lịch sử giao dịch điểm (`balance_after >= 0`, `amount <> 0`), có `uq_point_tx_idempotency` chống cộng/trừ trùng. |
| 25 | [`loyalty_point_batches`](#bảng-25-loyalty_point_batches) | Hệ thống Khách hàng Thân thiết VAMOS CLUB & Review-to-Earn | 9 | 2 | 0 | Các lô điểm có hạn 365 ngày (Migration `006`), trừ điểm theo thứ tự hết hạn sớm nhất (FEFO). |
| 26 | [`point_reward_rules`](#bảng-26-point_reward_rules) | Hệ thống Khách hàng Thân thiết VAMOS CLUB & Review-to-Earn | 16 | 1 | 6 | Danh mục quy tắc đổi quà (`VOUCHER`, `FREE_SHIPPING`, `PHYSICAL_GIFT`) có cấu hình điểm và tồn kho ưu đãi. |
| 27 | [`voucher_redemptions`](#bảng-27-voucher_redemptions) | Hệ thống Khách hàng Thân thiết VAMOS CLUB & Review-to-Earn | 9 | 3 | 0 | Lịch sử khách hàng đổi điểm lấy mã voucher cá nhân (`AVAILABLE`, `USED`, `EXPIRED`, `REVOKED`). |
| 28 | [`schema_migrations`](#bảng-28-schema_migrations) | Quản trị Phiên bản Schema | 5 | 0 | 9 | Nhật ký thực thi migration tuần tự (`001`–`009`) kèm SHA-256 `checksum` 64 ký tự (Migration `008`) chống sai lệch schema. |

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

## Nhóm 4 — Giỏ hàng, Yêu thích, Khuyến mãi & Đơn hàng COD (8 bảng)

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

**Mô tả nghiệp vụ:** Đơn hàng COD và các cột lưu snapshot thông tin đơn hàng tại thời điểm đặt hàng (người nhận, địa chỉ, voucher, `shipping_discount_amount` Migration `007`).
- **Thống kê:** `20` cột | `2` PK/UQ constraints | `2` FK | `9` CHECK | `2` Indexes | Seed hiện có trong `vamos_store_test_db`: `0` dòng.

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
| 13 | `payment_method` | `NVARCHAR(20)` | NOT NULL | — | `'COD'` | Phương thức thanh toán, hiện hệ thống ràng buộc cố định `COD`. |
| 14 | `payment_status` | `NVARCHAR(20)` | NOT NULL | — | `'UNPAID'` | Trạng thái thu tiền (`UNPAID`, `PAID`). |
| 15 | `order_status` | `NVARCHAR(20)` | NOT NULL | — | `'PENDING'` | Trạng thái xử lý đơn (`PENDING`, `CONFIRMED`, `PROCESSING`, `SHIPPING`, `COMPLETED`, `CANCELLED`). |
| 16 | `customer_note` | `NVARCHAR(500)` | NULL | — | — | Ghi chú của khách hàng khi đặt hàng. |
| 17 | `admin_note` | `NVARCHAR(500)` | NULL | — | — | Ghi chú nội bộ của quản trị viên. |
| 18 | `created_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm tạo đơn hàng (UTC). |
| 19 | `updated_at` | `DATETIME2` | NOT NULL | — | `sysutcdatetime()` | Thời điểm cập nhật đơn hàng cuối cùng (UTC). |
| 20 | `shipping_discount_amount` | `DECIMAL(12,0)` | NOT NULL | — | `0` | Số tiền hỗ trợ phí vận chuyển thực tế (Migration `007`, ràng buộc `<= shipping_fee`). |

**Chi tiết Ràng buộc & Chỉ mục bổ sung:**
- **CHECK Constraints (9):** `([shipping_discount_amount]<=[shipping_fee])`; `([shipping_discount_amount]>=(0))`; `([discount_amount]>=(0))`; `([order_status]='CANCELLED' OR [order_status]='COMPLETED' OR [order_status]='SHIPPING' OR [order_status]='PROCESSING' OR [order_status]='CONFIRMED' OR [order_status]='PENDING')`; `([payment_method]='COD')`; `([payment_status]='PAID' OR [payment_status]='UNPAID')`; `([shipping_fee]>=(0))`; `([subtotal]>=(0))`; `([total_amount]>=(0))`
- **Index `UQ__orders__99D12D3F0562CD27`:** `UNIQUE NONCLUSTERED` trên (`order_code`)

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

**Mô tả nghiệp vụ:** Nhật ký thực thi migration tuần tự (`001`–`009`) kèm SHA-256 `checksum` 64 ký tự (Migration `008`) chống sai lệch schema.
- **Thống kê:** `5` cột | `2` PK/UQ constraints | `0` FK | `1` CHECK | `2` Indexes | Seed hiện có trong `vamos_store_test_db`: `9` dòng.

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

