<!-- PAGEBREAK -->

# CHƯƠNG III: TRIỂN KHAI MÃ NGUỒN

## 1. CẤU TRÚC MÃ NGUỒN

Mã nguồn dự án VAMOS STORE được tổ chức theo mô hình **Hybrid MVC** với giao diện kết xuất phía máy chủ (Pug + Tailwind CSS) và tầng xử lý Node.js/Express tách bạch theo các thư mục chức năng:

- **Frontend (Views & Static Assets):**
```text
src/
├── public/
│   ├── css/ (input.css, style.css)
│   ├── images/ (logos, banners, placeholders)
│   └── js/ (main.js - xử lý tương tác UI, live-search, variant selector)
└── views/
    ├── layouts/ (main.pug, admin.pug)
    ├── partials/ (header.pug, footer.pug, product-card.pug)
    └── pages/ (home.pug, auth/, products/, cart/, checkout/, account/, admin/, info/, errors/)
```

- **Backend (Routes, Middlewares, Controllers, Services, Repositories, Database):**
```text
src/
├── app.js (Khởi tạo Express, Helmet, Session, CSRF, gắn 11 route modules)
├── config/ (app.config.js, database.js, db-guard.js)
├── middlewares/ (auth.middleware.js, csrf.middleware.js, error.middleware.js, upload.middleware.js)
├── routes/ (home, auth, product, cart, checkout, account, wishlist, loyalty, admin, info, index)
├── controllers/ (auth, home, product, cart, checkout, account, wishlist, loyalty, admin)
├── services/ (product.service.js, order.service.js, wishlist.service.js, loyalty.service.js, review.service.js, loyaltyScheduler.service.js)
├── repositories/ (product.repository.js, wishlist.repository.js)
├── jobs/ & workers/ (loyalty.worker.js - xử lý tác vụ nền VAMOS CLUB)
└── utils/ (validator.js, dateTime.js)
database/
├── mssql_schema.sql (Schema nền tảng)
└── migrations/ (001_initial_schema.sql ... 009_standardize_utc_timestamp_defaults.sql)
```

## 2. KẾT NỐI CƠ SỞ DỮ LIỆU

- **Cấu hình SQL Server & Connection Pool:** Hệ thống sử dụng thư viện `mssql` (driver Tedious) kết hợp `db-guard.js` để kiểm tra môi trường CSDL trước khi khởi tạo Pool kết nối, ngăn chặn tuyệt đối việc kịch bản test ghi nhầm vào CSDL phát triển.
- **Biến môi trường:** Thông tin kết nối (`DB_SERVER`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`) được nạp từ `.env` thông qua `src/config/app.config.js`.
- **Truy vấn tham số hóa & Quản lý Transaction:** Mọi truy vấn sử dụng `.input('param', sql.Type, value)` để chống SQL Injection; các nghiệp vụ ghi đồng thời (đặt hàng, hủy đơn, đổi điểm) bọc trong `new sql.Transaction(pool)` kèm `begin()`, `commit()`, `rollback()` và cơ chế kiểm tra lỗi kết nối.

```javascript
// src/config/database.js — Khởi tạo MSSQL Connection Pool kèm Database Guard
async function getPool() {
  if (isClosing) {
    throw new Error('[MSSQL Pool]: Cannot acquire connection, pool is closing.');
  }
  if (!pool) {
    validateDatabaseConnection(config.db, process.env.NODE_ENV);
    pool = await sql.connect(config.db);

    const dbCheck = await pool.request().query('SELECT DB_NAME() AS current_db');
    const actualDb = dbCheck.recordset[0]?.current_db?.toLowerCase();
    const expectedDb = config.db.database?.toLowerCase();
    if (actualDb && expectedDb && actualDb !== expectedDb) {
      await pool.close();
      pool = null;
      throw new Error(`[DATABASE GUARD BLOCKED]: Runtime database mismatch.`);
    }
  }
  return pool;
}
```

## 3. TRIỂN KHAI CÁC CHỨC NĂNG CHÍNH

### 3.1. Đăng ký và Đăng nhập

- **Mô tả nghiệp vụ:** Kiểm tra tính hợp lệ của họ tên, email, mật khẩu; băm mật khẩu bằng `bcryptjs` (`salt = 10`) khi đăng ký và tự động tạo giỏ hàng (`carts`) + ví điểm (`user_points_wallets`); tái sinh Session khi đăng nhập thành công; khóa tạm thời nếu đăng nhập sai liên tiếp nhiều lần.
- **Đường dẫn file thực tế:** `src/routes/auth.routes.js`, `src/controllers/auth.controller.js`, `src/middlewares/auth.middleware.js`, `src/utils/validator.js`.

```javascript
// src/controllers/auth.controller.js — Xác thực và tái sinh Session chống Session Fixation
const isMatch = await bcrypt.compare(password, user.password_hash);
if (!isMatch) {
  await recordFailedLoginAttempt(user.id);
  return res.status(401).render('pages/auth/login', { error: 'Email hoặc mật khẩu không chính xác.' });
}
await resetFailedLoginAttempts(user.id);
req.session.regenerate((err) => {
  if (err) return next(err);
  req.session.user = { id: user.id, full_name: user.full_name, email: user.email, role: user.role };
  return res.redirect(user.role === 'ADMIN' ? '/admin' : '/');
});
```

- **Giải thích & Kết quả:** Hàm kiểm tra mật khẩu băm bằng `bcrypt.compare`, đặt lại bộ đếm sai mật khẩu nếu hợp lệ, gọi `req.session.regenerate` để đổi `Session ID` mới và điều hướng đúng phân khu Admin hoặc Storefront.

### 3.2. Tìm kiếm, Lọc sản phẩm và Quản lý biến thể SKU

- **Mô tả nghiệp vụ:** Hỗ trợ lọc đa tiêu chí (`cat`, `gender`, `size`, `color`, `minPrice`, `maxPrice`, `q`, `sort`) kèm phân trang và gợi ý tìm kiếm trực tiếp (`live-search`). Ở trang chi tiết sản phẩm, mỗi biến thể tương ứng một mã SKU duy nhất `(product_id, size_id, color_id)` kèm số lượng tồn thực tế.
- **Đường dẫn file thực tế:** `src/routes/product.routes.js`, `src/controllers/product.controller.js`, `src/services/product.service.js`, `src/repositories/product.repository.js`.

```javascript
// src/controllers/product.controller.js — Chuẩn hóa tham số lọc giá an toàn trước khi gọi Service
let cleanMinPrice = minPrice !== undefined && minPrice !== '' ? Number.parseFloat(minPrice) : null;
let cleanMaxPrice = maxPrice !== undefined && maxPrice !== '' ? Number.parseFloat(maxPrice) : null;
if (cleanMinPrice !== null && (Number.isNaN(cleanMinPrice) || cleanMinPrice < 0)) cleanMinPrice = 0;
if (cleanMinPrice !== null && cleanMaxPrice !== null && cleanMinPrice > cleanMaxPrice) {
  [cleanMinPrice, cleanMaxPrice] = [cleanMaxPrice, cleanMinPrice];
}
const [catalogData, categories] = await Promise.all([
  productService.getCatalog({ cat, gender: normalizedGender, size, sale, minPrice: cleanMinPrice, maxPrice: cleanMaxPrice, q, sort, page }),
  productService.getActiveCategories(),
]);
```

- **Giải thích & Kết quả:** Controller chuẩn hóa tham số lọc đầu vào, gọi song song `ProductService` và `ProductRepository` để truy xuất danh sách sản phẩm và danh mục hoạt động, đảm bảo phản hồi nhanh trên `/products`.

### 3.3. Giỏ hàng

- **Mô tả nghiệp vụ:** Lưu giỏ hàng bền vững theo từng tài khoản `CUSTOMER` trong `carts` và `cart_items`, kiểm tra tồn kho thực tế của biến thể trước khi thêm hoặc cập nhật số lượng (tối đa 10 đôi/mặt hàng bán lẻ).
- **Đường dẫn file thực tế:** `src/routes/cart.routes.js`, `src/controllers/cart.controller.js`.
- **Kết quả:** Khách hàng thêm/sửa/xóa sản phẩm trong giỏ chính xác, badge số lượng trên Header cập nhật đồng bộ với `cart_items`.

### 3.4. Đặt hàng COD và Tính toán Voucher

- **Mô tả nghiệp vụ:** Toàn bộ luồng đặt hàng COD được thực thi trong một SQL Server Transaction nguyên tử: khóa dòng tồn kho bằng `WITH (UPDLOCK, ROWLOCK)` chống bán vượt tồn kho, tính toán giá và voucher bằng số nguyên VND (`calculateOrderPricing`), tạo `orders` + `order_items` (lưu snapshot), trừ kho, ghi `inventory_transactions` và làm rỗng giỏ hàng.
- **Đường dẫn file thực tế:** `src/routes/checkout.routes.js`, `src/controllers/checkout.controller.js`, `src/services/order.service.js`.

```javascript
// src/services/order.service.js — Tính tiền và chiết khấu Voucher (VND nguyên)
if (voucher.discount_type === 'free_shipping') {
  const capSource = voucher.max_discount_amount ?? voucher.discount_value ?? 0;
  shippingDiscountAmount = Math.min(cleanShippingFee, Math.max(0, Math.round(Number(capSource))));
} else if (voucher.discount_type === 'fixed_amount') {
  discountAmount = Math.min(Math.max(0, Math.round(Number(voucher.discount_value || 0))), cleanSubtotal);
} else if (voucher.discount_type === 'percentage') {
  const calc = Math.round((cleanSubtotal * Number(voucher.discount_value || 0)) / 100);
  const capped = voucher.max_discount_amount ? Math.min(calc, Math.round(Number(voucher.max_discount_amount))) : calc;
  discountAmount = Math.min(Math.max(0, capped), cleanSubtotal);
}
```

- **Giải thích & Kết quả:** Đảm bảo không phát sinh sai số dấu phẩy động và hỗ trợ đủ 3 loại voucher (`percentage`, `fixed_amount`, `free_shipping`).

### 3.5. Hủy đơn và Hoàn kho tự động

- **Mô tả nghiệp vụ:** Chỉ cho phép chuyển sang trạng thái `CANCELLED` khi đơn ở trạng thái hợp lệ (`PENDING` đối với Customer; `PENDING` hoặc `CONFIRMED` đối với Admin theo `VALID_TRANSITIONS`). Khi hủy, Transaction tự động cộng trả `stock_quantity`, ghi `inventory_transactions` (`ORDER_CANCELLED_RESTOCK`), ghi `order_status_histories` và hoàn lượt voucher nếu có.
- **Đường dẫn file thực tế:** `src/services/order.service.js`, `src/controllers/account.controller.js`, `src/controllers/admin.controller.js`.

### 3.6. Admin quản lý Đơn hàng, Sản phẩm và Tồn kho

- **Mô tả nghiệp vụ:** Bộ 30 endpoints quản trị trong `src/routes/admin.routes.js` cho phép Admin theo dõi Dashboard, CRUD sản phẩm/biến thể/danh mục/voucher/banner, điều chỉnh tồn kho kèm lý do kiểm toán và chuyển trạng thái đơn hàng theo `VALID_TRANSITIONS`.
- **Đường dẫn file thực tế:** `src/routes/admin.routes.js`, `src/controllers/admin.controller.js`, `src/services/order.service.js`.

### 3.7. Voucher và Hệ thống VAMOS CLUB (Loyalty & Review-to-Earn)

- **Mô tả nghiệp vụ:** Khách hàng có đơn hàng `COMPLETED` được viết đánh giá (tối đa 5 ảnh qua `reviewUploadMiddleware`) để nhận 100–300 điểm vào `user_points_wallets` và tạo lô điểm `loyalty_point_batches` có hạn 365 ngày. Khi đổi điểm lấy voucher (`POST /account/rewards/redeem`), `LoyaltyService` khóa ví và trừ điểm theo thứ tự lô hết hạn sớm nhất (FEFO), đồng thời ghi sổ cái `point_transactions` chống trùng lặp (`uq_point_tx_idempotency`).
- **Đường dẫn file thực tế:** `src/routes/loyalty.routes.js`, `src/controllers/loyalty.controller.js`, `src/services/loyalty.service.js`, `src/services/review.service.js`, `src/workers/loyalty.worker.js`.
