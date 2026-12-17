# VAMOS STORE — Website Thương Mại Điện Tử Giày Dép

> **VAMOS STORE** (`MOVE YOUR WAY.`) — Nền tảng thương mại điện tử bán lẻ giày thể thao & phụ kiện xây dựng trên **Node.js (CommonJS)**, **Express 4**, **Pug 3 (SSR)**, **Tailwind CSS**, và **Microsoft SQL Server (`mssql`)** theo kiến trúc **Hybrid MVC + Service Layer**.

---

## Mục Lục

- [1. Tổng Quan Dự Án](#1-tổng-quan-dự-án)
- [2. Tính Năng Chính](#2-tính-năng-chính)
- [3. Công Nghệ Sử Dụng](#3-công-nghệ-sử-dụng)
- [4. Kiến Trúc Hệ Thống](#4-kiến-trúc-hệ-thống)
- [5. Cài Đặt & Cấu Hình Môi Trường](#5-cài-đặt--cấu-hình-môi-trường)
- [6. Thiết Lập Cơ Sở Dữ Liệu & Migration](#6-thiết-lập-cơ-sở-dữ-liệu--migration)
- [7. Khởi Chạy Ứng Dụng & Background Workers](#7-khởi-chạy-ứng-dụng--background-workers)
- [8. Kiểm Thử Tự Động](#8-kiểm-thử-tự-động)
- [9. Triển Khai (Deployment)](#9-triển-khai-deployment)
- [10. Tài Liệu Dự Án](#10-tài-liệu-dự-án)

---

## 1. Tổng Quan Dự Án

VAMOS STORE phục vụ đầy đủ 3 nhóm tác nhân (**Guest**, **Customer**, **Admin**) với các nguyên tắc kỹ thuật cốt lõi:

- **Thanh toán đa phương thức:** Hỗ trợ cả **COD** (Thanh toán khi nhận hàng — đồng kiểm 100%) và **BANK_TRANSFER (SePay VietQR)** với xác nhận thanh toán tự động qua Webhook, tự động hết hạn đơn chưa thanh toán sau thời gian cấu hình (`SEPAY_PAYMENT_EXPIRE_MINUTES`, mặc định 15 phút), và đối soát giao dịch đến muộn.
- **Toàn vẹn tồn kho & chống overselling:** Trừ kho và hoàn kho trong SQL Transaction với gợi ý khóa dòng `WITH (UPDLOCK, ROWLOCK)` và bảng kiểm toán `inventory_transactions`.
- **Snapshot đơn hàng bất biến:** Lưu snapshot sản phẩm, giá, màu, size, SKU và địa chỉ giao nhận tại thời điểm đặt hàng.
- **VAMOS CLUB (Loyalty & Review-to-Earn):** Tích điểm khi đơn `COMPLETED + PAID`, thưởng đánh giá sản phẩm, chu kỳ nâng/duy trì hạng 12 tháng (Soft Landing), hết hạn lô điểm sau 365 ngày, đổi điểm lấy voucher giảm tiền hoặc `free_shipping`.
- **Bảo mật theo OWASP Top 10:** Parameterized queries 100%, `bcryptjs`, session regeneration chống Session Fixation, anti-CSRF token (hỗ trợ cả multipart upload), rate limiting, cô lập phân quyền Customer/Admin, và xác thực Webhook bằng HMAC-SHA256 (`crypto.timingSafeEqual` + chống replay ±300s) hoặc API Key (fail-closed).

---

## 2. Tính Năng Chính

### Khách vãng lai (Guest) & Khách hàng (Customer)
- **Trang chủ & Danh mục (`/`, `/products`, `/products/:slug`):** Lọc đa tiêu chí, tìm kiếm realtime (`/api/search`), chọn biến thể Size/Màu, xem đánh giá sản phẩm.
- **Giỏ hàng (`/cart`):** Hỗ trợ giỏ hàng Guest trong session và tự động gộp vào DB khi đăng nhập, giới hạn bán lẻ tối đa 10 đôi/sản phẩm, thanh tiến độ miễn phí vận chuyển từ 500.000đ.
- **Thanh toán (`/checkout`):** Hỗ trợ áp dụng voucher (preview AJAX read-only + xác thực nguyên tử khi đặt hàng) và 2 phương thức thanh toán:
  - **COD:** Tạo đơn `PENDING` + `UNPAID`, chuyển tới `/checkout/success/:orderId`.
  - **BANK_TRANSFER (SePay):** Tạo đơn `PENDING` + `UNPAID` kèm `payment_code` duy nhất (`VS` + 10 chữ số), chuyển tới trang VietQR `/checkout/payment/:orderId` có đồng hồ đếm ngược, nút sao chép, nút kiểm tra trạng thái thủ công và auto-polling `GET /checkout/payment/:orderId/status`.
- **Đơn hàng & Tài khoản (`/account/orders`, `/account/profile`, `/account/addresses`, `/account/wishlist`):** Theo dõi tiến trình 5 bước, hủy đơn khi còn `PENDING` (chặn hủy đơn `BANK_TRANSFER` đã `PAID` nếu chưa có quy trình hoàn tiền), tự động hoàn kho và giải phóng voucher.
- **VAMOS CLUB (`/account/rewards`, `/account/reviews`):** Ví điểm, lịch sử điểm, đổi điểm lấy voucher, đánh giá sản phẩm nhận điểm thưởng.

### Quản trị viên (Admin Portal — `/admin/*`)
- **Dashboard (`/admin/dashboard`):** Thống kê đơn hàng và doanh thu thực tế (chỉ tính `order_status = 'COMPLETED' AND payment_status = 'PAID'`).
- **Quản lý đơn hàng (`/admin/orders`):** Chuyển trạng thái theo State Machine (`PENDING → CONFIRMED → PROCESSING → SHIPPING → COMPLETED` hoặc `CANCELLED`). Chặn đánh dấu `COMPLETED` với đơn `BANK_TRANSFER` còn `UNPAID` và chặn hủy đơn `BANK_TRANSFER` đã `PAID`.
- **Quản lý sản phẩm, biến thể SKU, tồn kho & thẻ kho (`/admin/products`, `/admin/inventory`):** Điều chỉnh tồn kho có nhật ký kiểm toán.
- **Quản lý Voucher, Danh mục, Thương hiệu, Khách hàng, Banner, Đánh giá.**

---

## 3. Công Nghệ Sử Dụng

| Thành phần | Công nghệ | Phiên bản |
| :--- | :--- | :--- |
| Runtime | Node.js (CommonJS) | `>= 22.0.0` |
| Web Framework | Express.js | `4.21.x` |
| View Engine | Pug (SSR) | `3.0.x` (44 templates) |
| Styling | Tailwind CSS | `3.4.x` (Kinetic Modern) |
| Database | Microsoft SQL Server | SQL Server 2022 / 2025 (**29 bảng**, **248 cột**, **10 migrations**) |
| SQL Driver | `mssql` | `12.7.x` |
| Auth & Security | `bcryptjs`, `express-session`, custom CSRF & rate limiter | — |
| Payment Gateway | SePay (VietQR + Webhook HMAC-SHA256 / API Key) | — |
| E2E Testing | Playwright (`@playwright/test`) | `1.65.x` |

---

## 4. Kiến Trúc Hệ Thống

Hệ thống vận hành theo mô hình **Hybrid MVC + Service Layer** kèm các **Background Workers** độc lập:

```text
Client (Browser / Mobile)                  SePay Webhook Server
        │                                           │
        ▼                                           ▼
  src/app.js ──► POST /webhook/sepay (express.raw, trước JSON/Session/CSRF)
        │                                           │
        ▼                                           ▼
  Middlewares (CORS, JSON, Session, CSRF, Auth)  sepay.controller.js
        │                                           │
        ▼                                           ▼
  Routes (src/routes/) ──► Controllers (src/controllers/)
                                  │
                                  ▼
                  Services (src/services/ — order, sepay, loyalty, ...)
                                  │
                                  ▼
             Microsoft SQL Server (29 bảng, UPDLOCK/ROWLOCK, sp_getapplock)
                                  ▲
                                  │
         Background Workers (src/workers/ & src/jobs/: loyaltyWorker, sepayExpirationWorker)
```

---

## 5. Cài Đặt & Cấu Hình Môi Trường

### Yêu cầu
- Node.js `>= 22.0.0` và npm.
- Microsoft SQL Server (local hoặc Docker).

### Bước 1: Cài đặt dependencies
```bash
npm install
```

### Bước 2: Tạo file `.env`
Sao chép từ [.env.example](.env.example) và điền giá trị thực tế (tuyệt đối không commit `.env`):
```bash
cp .env.example .env
```

Các nhóm biến môi trường chính:
- **Ứng dụng & Session:** `PORT`, `NODE_ENV`, `APP_NAME`, `APP_URL`, `SESSION_SECRET`
- **SQL Server:** `DB_SERVER`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_ENCRYPT`, `DB_TRUST_SERVER_CERTIFICATE`
- **Admin bootstrap:** `ADMIN_DEFAULT_PASSWORD`
- **SePay Bank Transfer:** `SEPAY_BANK_CODE`, `SEPAY_BANK_ACCOUNT`, `SEPAY_ACCOUNT_NAME` *(hoặc `SEPAY_BANK_ACCOUNT_NAME`)*, `SEPAY_PAYMENT_PREFIX`, `SEPAY_WEBHOOK_SECRET`, `SEPAY_WEBHOOK_API_KEY`, `SEPAY_WEBHOOK_AUTH` (`hmac` | `apikey` | `either`), `SEPAY_PAYMENT_EXPIRE_MINUTES` (mặc định `15`)
- **Workers (tùy chọn):** `SEPAY_IN_PROCESS_EXPIRATION` (`false` nếu chạy worker riêng), `SEPAY_EXPIRATION_POLL_MS` (mặc định `60000`)

---

## 6. Thiết Lập Cơ Sở Dữ Liệu & Migration

Hệ thống sử dụng migration runner phi hủy diệt (`database/init_mssql.js`) có khóa phân tán `sp_getapplock` và kiểm tra checksum SHA-256 (`schema_migrations`, từ `001` đến `010`):

```bash
# 1. Tạo database (nếu chưa có), chạy migrations 001..010 và seed dữ liệu nền
node database/init_mssql.js

# 2. Nạp sản phẩm & voucher mẫu (tùy chọn cho môi trường dev)
node database/seed_products.js
node database/seed_vouchers.js
```

Khởi tạo database kiểm thử cô lập (`vamos_store_test_db`):
```bash
node tests/setup_test_db.js
```

---

## 7. Khởi Chạy Ứng Dụng & Background Workers

### Biên dịch CSS & chạy Web Server
```bash
npm run build:css
npm start          # hoặc: npm run dev
```

Mặc định khi chạy `node server.js` ở môi trường không phải `test`, worker hết hạn đơn SePay sẽ tự chạy nhẹ in-process (đồng bộ an toàn nhiều tiến trình bằng `sp_getapplock`).

### Chạy Background Jobs / Workers độc lập (khuyến nghị cho Production)
```bash
# Chạy 1 lượt quét hết hạn đơn BANK_TRANSFER (CLI / Cron)
npm run sepay:expire

# Chạy worker thường trực quét hết hạn đơn BANK_TRANSFER (đặt SEPAY_IN_PROCESS_EXPIRATION=false trên web)
npm run sepay:expire:worker

# Chạy 1 lượt xử lý chu kỳ điểm VAMOS CLUB
npm run loyalty:process

# Chạy worker thường trực VAMOS CLUB
npm run loyalty:worker
```

---

## 8. Kiểm Thử Tự Động

Tất cả integration test tự động chạy cô lập trên `vamos_store_test_db` nhờ `tests/test_bootstrap.js` và `src/config/db-guard.js` (tuyệt đối không chạm database dev/production):

```bash
# Kiểm tra cú pháp 44 Pug templates
npm run test:pug

# Kiểm thử SePay (Unit, Integration, Payment Expiration 14 cases, Playwright E2E)
npm run test:sepay:unit
npm run test:sepay
npm run test:sepay:expiration
npm run test:sepay:e2e

# Kiểm thử Migration Runner & Schema Parity (001..010 vs mssql_schema.sql)
npm run test:migrations:unit
npm run test:migrations:parity

# Kiểm thử Voucher/Stock, Free Shipping, Regression & Browser Matrix
npm run test:voucher-stock
npm run test:free-shipping
npm test
npm run test:browser
```

---

## 9. Triển Khai (Deployment)

1. Sao lưu database production trước khi triển khai.
2. Cấu hình biến môi trường production (`NODE_ENV=production`, `SESSION_SECRET` tối thiểu 32 ký tự, thông tin SQL Server, biến `SEPAY_*`).
3. Chạy `npm run build:css` và `node database/init_mssql.js` để áp dụng migration `001`–`010`.
4. Khởi chạy web server (`node server.js`) sau reverse proxy HTTPS và cấu hình Webhook URL `https://<domain>/webhook/sepay` trên SePay Dashboard.
5. Xem hướng dẫn chi tiết & checklist trước production tại [docs/SEPAY_PAYMENT_AND_EXPIRATION_GUIDE.md](docs/SEPAY_PAYMENT_AND_EXPIRATION_GUIDE.md) và [docs/SEPAY_FINAL_ACCEPTANCE_REPORT.md](docs/SEPAY_FINAL_ACCEPTANCE_REPORT.md).

---

## 10. Tài Liệu Dự Án

- **Trung tâm báo cáo & hình ảnh (`report/`):** [report/README.md](report/README.md) • [report/ASSETS/ASSET_INDEX.md](report/ASSETS/ASSET_INDEX.md)
- **Chỉ mục cầu nối tài liệu (`docs/` ↔ `report/`):** [docs/PROJECT_DOCUMENTATION_INDEX.md](docs/PROJECT_DOCUMENTATION_INDEX.md)
- **Chỉ mục toàn bộ tài liệu:** [docs/DOCUMENTATION_INDEX.md](docs/DOCUMENTATION_INDEX.md)
- **Tổng quan thư mục tài liệu:** [docs/README.md](docs/README.md)
- **Hướng dẫn kỹ thuật SePay & Payment Expiration:** [docs/SEPAY_PAYMENT_AND_EXPIRATION_GUIDE.md](docs/SEPAY_PAYMENT_AND_EXPIRATION_GUIDE.md)
- **Báo cáo nghiệm thu SePay:** [docs/SEPAY_FINAL_ACCEPTANCE_REPORT.md](docs/SEPAY_FINAL_ACCEPTANCE_REPORT.md)
- **Từ điển dữ liệu (29 bảng / 248 cột):** [report/CSDL/SOURCE/DATA_DICTIONARY.md](report/CSDL/SOURCE/DATA_DICTIONARY.md)
- **Báo cáo kiểm toán đồng bộ tài liệu:** [docs/DOCUMENTATION_AUDIT_REPORT.md](docs/DOCUMENTATION_AUDIT_REPORT.md)
