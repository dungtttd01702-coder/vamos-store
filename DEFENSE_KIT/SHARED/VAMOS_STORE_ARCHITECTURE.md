# KIẾN TRÚC TỔNG THỂ HỆ THỐNG — VAMOS STORE

Tài liệu dùng chung cho cả **JAV102 (Dự án Java)** và **SOF309 (Kiểm thử nâng cao)** nhằm giải thích nhanh cách mã nguồn VAMOS STORE được tổ chức và vận hành.

---

## 1. Mô hình kiến trúc: Hybrid MVC + Service Layer + Background Workers

VAMOS STORE không dồn toàn bộ logic vào Controller mà tách rõ trách nhiệm theo từng tầng:

```text
Browser / Client
   │
   ├─► /health/live, /health/ready          (đăng ký TRƯỚC session để tránh tạo session rác)
   ├─► /webhook/sepay                       (đăng ký TRƯỚC express.json & CSRF với express.raw để xác thực HMAC-SHA256)
   │
   └─► Security & App Middlewares
         (express-session [MemoryStore dev/test | RedisStore prod], CSRF, rateLimit, i18n, auth/role)
         │
         ▼
       Routes (13 tệp trong src/routes/)
         │
         ▼
       Controllers (10 tệp trong src/controllers/)   ──► Render Views (Pug SSR trong src/views/)
         │
         ▼
       Services (7 tệp trong src/services/) & Repositories (2 tệp trong src/models/repositories/)
         │
         ▼
       Database Layer (src/config/database.js + src/config/db-guard.js)
         │
         ▼
       Microsoft SQL Server (29 bảng · 10 Migrations · UPDLOCK/ROWLOCK · sp_getapplock)

Background Workers (tách riêng tiến trình):
  - src/workers/sepayExpirationWorker.js  ──► src/jobs/expireSePayOrders.js (hủy đơn quá hạn 15 phút + hoàn kho + trả voucher)
  - src/workers/loyaltyWorker.js          ──► src/jobs/processLoyaltyCycle.js (xử lý chu kỳ hạng 12 tháng + hết hạn điểm FEFO)
```

---

## 2. Ánh xạ tầng xử lý tới mã nguồn thực tế

| Tầng | Đường dẫn trong workspace | Thành phần chính |
| :--- | :--- | :--- |
| Điểm khởi chạy | `server.js`, `src/app.js` | Khởi tạo Express, kết nối SQL Server, khởi tạo Redis Store (Production), cấu hình trust proxy, graceful shutdown |
| Cấu hình & DB Guard | `src/config/app.config.js`, `src/config/database.js`, `src/config/db-guard.js` | Quản lý cấu hình theo `NODE_ENV`, pool kết nối `mssql`, chống ghi nhầm DB giữa `development` / `test` / `production` |
| Middlewares (6) | `src/middlewares/` | `auth.middleware.js`, `csrf.middleware.js`, `rateLimit.middleware.js`, `error.middleware.js`, `i18n.middleware.js`, `upload.middleware.js` |
| Routes (13) | `src/routes/` | `index.js`, `home`, `product`, `auth`, `account`, `cart`, `checkout`, `wishlist`, `loyalty`, `admin`, `info`, `health`, `webhook` |
| Controllers (10) | `src/controllers/` | `home`, `product`, `auth`, `account`, `cart`, `checkout`, `wishlist`, `loyalty`, `admin`, `sepay` |
| Services (7) | `src/services/` | `order.service.js`, `sepay.service.js`, `loyalty.service.js`, `loyaltyScheduler.service.js`, `product.service.js`, `review.service.js`, `wishlist.service.js` |
| Repositories (2) | `src/models/repositories/` | `product.repository.js`, `wishlist.repository.js` |
| Views (Pug SSR) | `src/views/` | `layouts/`, `pages/` (guest/customer/admin), `partials/` + Tailwind CSS (`src/public/css/input.css` → `style.css`) |
| Workers & Jobs | `src/workers/`, `src/jobs/` | `sepayExpirationWorker.js`, `loyaltyWorker.js`, `expireSePayOrders.js`, `processLoyaltyCycle.js` |

---

## 3. Các điểm nhấn bảo mật & toàn vẹn dữ liệu cần nhấn mạnh khi bảo vệ

1. **Tách biệt quyền chặt chẽ phía server:** Guest / Customer / Admin được kiểm tra bằng `requireAuth` và `requireAdmin` trong `src/middlewares/auth.middleware.js`; Admin không dùng giỏ hàng mua sắm và khu vực `/admin` đặt header `Cache-Control: no-store` để tránh bấm Back sau khi đăng xuất vẫn thấy trang cũ.
2. **Chống overselling & deadlock:** `src/services/order.service.js` chạy trong SQL Transaction, khóa dòng `UPDLOCK, ROWLOCK` theo thứ tự ID tăng dần, kiểm tra tồn kho và voucher trong cùng giao dịch, lưu snapshot giá bất biến vào `order_items`.
3. **SePay Webhook fail-closed & cách ly TEST/LIVE:** Khi `NODE_ENV=test`, chỉ dùng `SEPAY_TEST_WEBHOOK_SECRET` và `SEPAY_TEST_WEBHOOK_AUTH`, tuyệt đối không fallback sang cấu hình LIVE; xác thực HMAC-SHA256 trên raw body và đảm bảo idempotency theo `sepay_transaction_id`.
4. **Phân tách môi trường DB:** `src/config/db-guard.js` kiểm tra tên database theo `NODE_ENV` để môi trường test không bao giờ kết nối nhầm vào database development/production.
