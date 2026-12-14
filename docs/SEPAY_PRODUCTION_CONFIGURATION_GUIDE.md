# VAMOS STORE — PHASE 6A: PRODUCTION CONFIGURATION GUIDE (SECURITY, DATABASE, SEPAY & WORKER)

> **Áp dụng cho:** VAMOS STORE (`NODE_ENV=production`)  
> **Ngày cập nhật:** 14/12/2026  
> **Nguyên tắc:** Không chứa bất kỳ secret thật, API key, HMAC secret, mật khẩu DB/Redis hay số tài khoản ngân hàng thật nào. Mọi ví dụ đều dùng placeholder.

---

## 1. Cấu hình Bảo mật (Security Pillar)

### 1.1 Reverse Proxy & `TRUST_PROXY`
- **Bắt buộc** đặt ứng dụng sau Reverse Proxy chấm dứt TLS/HTTPS (Nginx, Caddy hoặc Cloud Load Balancer) và chỉ bind ứng dụng tại `127.0.0.1:3000`.
- Cấu hình biến môi trường `TRUST_PROXY`:
  - `TRUST_PROXY=1` nếu có đúng 1 Reverse Proxy ngay trước Express (phổ biến nhất: Nginx/Caddy trên cùng VPS).
  - `TRUST_PROXY=loopback` nếu chỉ tin cậy proxy trên loopback (`127.0.0.1`, `::1`).
  - **CẤM** đặt `TRUST_PROXY=true` — hệ thống sẽ **fail-closed** (từ chối khởi động) trong `NODE_ENV=production` để chặn tấn công giả mạo header `X-Forwarded-Proto` / `X-Forwarded-For`.
- Reverse Proxy **phải ghi đè (overwrite)** thay vì nối thêm `X-Forwarded-Proto` từ client.

### 1.2 HTTPS, HSTS & Cookie Session
- `APP_URL` bắt buộc dùng `https://` (không dùng `http://`, không dùng `trycloudflare.com`, không dùng `localhost`).
- **HSTS (`Strict-Transport-Security`):** Tự động bật khi `NODE_ENV=production` và request đi qua HTTPS (`max-age=15552000` — 180 ngày). Chưa bật `includeSubDomains` hoặc `preload` cho đến khi xác minh toàn bộ subdomain đều hỗ trợ HTTPS.
- **Session Cookie (`vamos_sid`):**
  - `httpOnly: true` (chặn XSS đọc cookie)
  - `sameSite: 'lax'` (bảo vệ CSRF cơ bản đồng thời cho phép điều hướng hợp lệ)
  - `secure: true` trong Production (chỉ truyền qua HTTPS)
  - `maxAge: 604800000` (7 ngày, đồng bộ TTL với Redis)

### 1.3 Redis Persistent Session Store (Bắt buộc ở Production)
- `NODE_ENV=production` **tuyệt đối không fallback sang `MemoryStore`**.
- Thiếu `REDIS_URL` hoặc kết nối Redis ban đầu thất bại → server **fail-closed** ngay khi khởi động (`hasConnectedOnce = false`).
- Prefix chuẩn: `vamos:sess:`, TTL: `604800` giây (7 ngày).
- Redis phải bật mật khẩu (`--requirepass`), tắt publish port ra ngoài host, chỉ chạy trên mạng nội bộ (`vamos_internal`), bật AOF (`--appendonly yes --appendfsync everysec`) và giới hạn bộ nhớ (`--maxmemory 256mb --maxmemory-policy volatile-lru`).
- Không log `REDIS_URL`, mật khẩu Redis hoặc nội dung session.

### 1.4 CSRF, Security Headers & Rate Limiting
- **CSRF:** Áp dụng cho toàn bộ route HTML/Form (bao gồm `multipart/form-data`). Route `/webhook/sepay` được miễn CSRF và bảo vệ bằng xác thực chữ ký HMAC-SHA256.
- **Security Headers:** Giữ nguyên `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, cùng HSTS (`max-age=15552000`) ở Production HTTPS.
- **Rate Limiting:** Bật giới hạn tốc độ ở lớp Reverse Proxy (Nginx `limit_req_zone`) cho `/auth/login`, `/auth/register`, `/auth/forgot-password` và `/webhook/sepay` (với burst hợp lý cho retry của SePay).

### 1.5 Quản lý Secrets & Structured Logging
- Tạo `SESSION_SECRET` tối thiểu 32–64 ký tự ngẫu nhiên (`openssl rand -hex 32`).
- Lưu biến môi trường trong secret manager hoặc file `.env.production` ngoài thư mục source, phân quyền `chmod 600`, không commit vào Git.
- Log ứng dụng chỉ ghi metadata an toàn (`correlationId`, `sepayTransactionId`, `orderId`, `outcome`, `reason`, `hmacValid`); tuyệt đối không ghi raw secret, chữ ký HMAC, header Authorization hay số tài khoản ngân hàng đầy đủ.

---

## 2. Cấu hình Cơ sở dữ liệu (Database Pillar)

### 2.1 Cách ly Database & Quyền tối thiểu (Least Privilege)
- Đặt tên database Production riêng: `DB_NAME=vamos_store_prod_db` (tách biệt hoàn toàn khỏi `vamos_store_db` và `vamos_store_test_db`).
- Tạo SQL Server login/user riêng cho ứng dụng chỉ có quyền `db_datareader`, `db_datawriter`, và quyền thực thi `sp_getapplock`/`sp_releaseapplock` (không dùng tài khoản `sa` trong runtime).
- Bật mã hóa kết nối: `DB_ENCRYPT=true`, `DB_TRUST_SERVER_CERTIFICATE=false` (dùng chứng chỉ TLS hợp lệ trên SQL Server Production).

### 2.2 Schema & Migrations (`001`–`010`)
- Áp dụng tuần tự đầy đủ 10 migration trong `database/migrations/` từ `001` đến `010_add_sepay_bank_transfer.sql`.
- Xác minh sau migration:
  - 29 bảng vật lý (28 bảng nghiệp vụ + `schema_migrations`).
  - Cột `orders.payment_code` (`NVARCHAR(32) NULL`) và unique filtered index `uq_orders_payment_code`.
  - Bảng `sepay_transactions` với unique index trên `sepay_transaction_id` để bảo đảm idempotency ở tầng DB.
  - Ràng buộc `CHECK` của `orders.payment_method` gồm `('COD', 'BANK_TRANSFER')`.

### 2.3 Tính toàn vẹn Giao dịch (ACID & Locking)
- Webhook SePay và Payment Expiration đều dùng SQL Transaction kết hợp `WITH (UPDLOCK, ROWLOCK)` trên bản ghi `orders` để tránh race condition giữa:
  - Webhook xác nhận `PAID` đến cùng lúc với Expiration Worker hủy đơn.
  - Hai request webhook trùng gửi đồng thời (chặn bởi unique index `sepay_transaction_id` + transaction lock).
- Expiration Worker dùng `sp_getapplock` ở cấp database để bảo đảm chỉ 1 tiến trình xử lý batch hết hạn tại một thời điểm kể cả khi chạy nhiều container.

### 2.4 Backup & Restore
- Bật Full Backup hàng ngày + Transaction Log Backup định kỳ (15–60 phút) trước khi đưa vào vận hành.
- Bắt buộc tạo Full Backup và kiểm tra khả năng restore thử nghiệm trước mỗi lần chạy migration mới.

---

## 3. Cấu hình SePay & Cách ly TEST/LIVE (SePay Pillar)

### 3.1 Cách ly tuyệt đối TEST và LIVE
- Trong `NODE_ENV=production`:
  - Ứng dụng **chỉ** đọc bộ biến LIVE: `SEPAY_BANK_CODE`, `SEPAY_BANK_ACCOUNT`, `SEPAY_ACCOUNT_NAME`, `SEPAY_PAYMENT_PREFIX`, `SEPAY_WEBHOOK_SECRET`, `SEPAY_WEBHOOK_AUTH=hmac`, `SEPAY_PAYMENT_EXPIRE_MINUTES=15`.
  - **Không khai báo** bất kỳ biến `SEPAY_TEST_*` nào trên môi trường Production.
  - Hệ thống không có cơ chế fallback giữa TEST và LIVE.
- Tuyệt đối không dùng `*.trycloudflare.com` cho webhook Production — chỉ dùng domain HTTPS chính thức (`https://<your-domain>/webhook/sepay`).

### 3.2 Bảo mật Webhook `/webhook/sepay`
- **Raw Body Preservation:** Route `/webhook/sepay` giữ nguyên raw body trước khi parse JSON để tính HMAC-SHA256 chính xác từng byte.
- **HMAC-SHA256 & Timestamp Window:** Bắt buộc `SEPAY_WEBHOOK_AUTH=hmac`, xác thực chữ ký theo thời gian hằng (`crypto.timingSafeEqual`) và từ chối request lệch thời gian ngoài cửa sổ `±300s` (anti-replay).
- **Trích xuất `payment_code` & Đối chiếu:**
  - Ưu tiên `payload.code`, fallback trích xuất theo `SEPAY_PAYMENT_PREFIX` từ `payload.content` (xử lý chuẩn payload phẳng từ ngân hàng như MBBank/Vietcombank khi `code = null`).
  - Chỉ chấp nhận `transferType === 'in'`.
  - Đối chiếu khớp chính xác `transferAmount === order.total_amount`.
  - Kiểm tra `transactionDate` nằm trong thời hạn thanh toán của đơn hàng.
- **Xử lý ngoại lệ an toàn:**
  - Giao dịch trùng `sepay_transaction_id` → ghi nhận `DUPLICATE`, trả `HTTP 200`, không cộng tiền/cập nhật lại.
  - Giao dịch sai tiền / không khớp mã / đến sau khi đơn đã hết hạn → lưu bản ghi vào `sepay_transactions` với trạng thái `REJECTED` + lý do rõ ràng để Admin đối soát thủ công, tuyệt đối không làm mất dấu giao dịch tiền thật và không tự động đánh dấu `PAID`.

### 3.3 Kiểm tra trước khi bật SePay LIVE Dashboard
- Cấu hình Webhook URL: `https://<your-domain>/webhook/sepay`.
- Phương thức xác thực: **HMAC-SHA256** khớp `SEPAY_WEBHOOK_SECRET`.
- Phạm vi ngân hàng: Chọn đúng tài khoản nhận tiền LIVE (lưu ý cấu hình `bank_account_ids` / `bank_mode` theo hướng dẫn SePay đối với HMAC).
- Sự kiện: Chỉ bật sự kiện **Tiền vào (`in`)**.

---

## 4. Cấu hình Expiration Worker & Health Checks (Worker Pillar)

### 4.1 Tách Worker khỏi Web Process ở Production
- Trên Web container (`app`): đặt `SEPAY_IN_PROCESS_EXPIRATION=false`.
- Chạy container/tiến trình riêng `sepay-expiration-worker` với lệnh `npm run sepay:expire:worker` (và `loyalty-worker` với `npm run loyalty:worker`).
- Cơ chế khóa phân tán `sp_getapplock` bảo vệ an toàn nếu tạm thời có nhiều instance worker cùng chạy.

### 4.2 Hành vi Hết hạn Thanh toán (Payment Expiration)
- Mặc định `SEPAY_PAYMENT_EXPIRE_MINUTES=15` (cấu hình tập trung qua `src/config/app.config.js`).
- Chỉ hủy đơn `payment_method = 'BANK_TRANSFER'`, `payment_status = 'UNPAID'`, `order_status = 'PENDING'` đã quá `expires_at` theo thời gian database.
- **Không bao giờ** hủy đơn `COD`, đơn đã `PAID`, hoặc đơn đã `CANCELLED`.
- Khi hủy: chuyển `order_status = 'CANCELLED'`, khôi phục tồn kho đúng 1 lần (ghi `inventory_transactions`), hoàn lượt voucher, ghi `order_status_histories` với `changed_by = NULL` (hệ thống tự động).
- Khách chuyển khoản muộn sau khi đơn đã hủy → lưu `sepay_transactions` ở trạng thái cần Admin đối soát thủ công (`LATE_PAYMENT` / `REJECTED`), không tự đổi `PAID`, không tự tạo đơn mới.

### 4.3 Health Endpoints cho Giám sát & Orchestrator
- `GET /health/live`: Kiểm tra tiến trình Node.js còn sống (`200 OK`, không query DB/Redis, không yêu cầu đăng nhập).
- `GET /health/ready`: Kiểm tra đồng thời kết nối SQL Server và Redis (trong Production) với timeout `HEALTH_READY_TIMEOUT_MS` (mặc định `2000ms`). Trả `200 OK` khi sẵn sàng hoặc `503 Service Unavailable` nếu SQL Server hoặc Redis lỗi/timeout. Không lộ connection string hay secret.
