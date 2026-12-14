# VAMOS STORE — PRODUCTION DEPLOYMENT & OPERATIONS RUNBOOK

> **Phạm vi:** Hướng dẫn trung lập theo nhà cung cấp (Linux VPS / Cloud VM + Docker Compose + Reverse Proxy + SQL Server Production).  
> **Cập nhật:** 14/12/2026

---

## 1. Kiến trúc triển khai chuẩn

```text
Internet (HTTPS 443)
   │
   ▼
Nginx / Caddy Reverse Proxy (TLS 1.2/1.3, X-Forwarded-Proto: https)
   │  (HTTP nội bộ 127.0.0.1:3000)
   ▼
Docker Compose (docker-compose.prod.yml)
   ├── vamos_store_prod_app         (Node 24 Alpine, TRUST_PROXY=1, SEPAY_IN_PROCESS_EXPIRATION=false)
   ├── vamos_store_prod_redis       (Redis 7 Alpine, chỉ mạng nội bộ vamos_internal, AOF everysec, requirepass)
   ├── vamos_store_prod_sepay_worker (npm run sepay:expire:worker, sp_getapplock)
   └── vamos_store_prod_loyalty_worker (npm run loyalty:worker, health 127.0.0.1:3100)
          │
          ▼  (TLS DB_ENCRYPT=true, DB_TRUST_SERVER_CERTIFICATE=false)
Production Microsoft SQL Server (vamos_store_prod_db — riêng biệt, không dùng Developer edition)
```

---

## 2. Chuẩn bị HTTPS / SSL & Reverse Proxy

1. Trỏ bản ghi DNS `A` / `AAAA` của domain Production về IP máy chủ Reverse Proxy.
2. Cài đặt Nginx và Certbot (hoặc Caddy với Auto-HTTPS):
   - Copy mẫu `deploy/production/nginx.vamos-store.conf` vào `/etc/nginx/sites-available/vamos-store.conf`.
   - Thay `store.example.com` bằng domain chính thức.
   - Cấp chứng chỉ TLS bằng Certbot (`certbot --nginx -d <domain>`) và kiểm tra gia hạn tự động (`certbot renew --dry-run`).
3. Xác minh `nginx -t && systemctl reload nginx`.
4. Kiểm tra firewall (UFW/Security Group): chỉ mở cổng `80`, `443` (và SSH quản trị); **đóng hoàn toàn** cổng `3000`, `6379` (Redis) và `1433` (SQL Server) từ Internet.

---

## 3. SQL Server Production & Quy trình Migration (`001`–`010`)

### 3.1 Thiết lập Database & Quyền tối thiểu
1. Tạo database mới `vamos_store_prod_db` trên SQL Server Production (bản Express/Standard/Web/Managed hợp lệ).
2. Tạo SQL Login & User riêng cho ứng dụng, chỉ cấp quyền `db_datareader`, `db_datawriter` và quyền chạy `sp_getapplock`/`sp_releaseapplock` (tài khoản chạy migration tách riêng có quyền DDL).
3. Cấu hình chứng chỉ TLS trên SQL Server để chạy được `DB_ENCRYPT=true` và `DB_TRUST_SERVER_CERTIFICATE=false`.

### 3.2 Migration Runbook
1. **Bắt buộc tạo Full Backup trước khi chạy bất kỳ migration nào** (xem Mục 4).
2. Chạy tuần tự toàn bộ migration `database/migrations/001_*.sql` đến `010_add_sepay_bank_transfer.sql` bằng công cụ migration chính thức của dự án (nhắm đúng `vamos_store_prod_db`).
3. Xác minh hậu kiểm:
   - Bảng `schema_migrations` có đủ 10 bản ghi (`001`–`010`).
   - Có 29 bảng vật lý; tồn tại `dbo.orders.payment_code`, `UX_orders_payment_code`, `dbo.sepay_transactions` và unique index `sepay_transaction_id`.
   - Không chạy migration tự động trong container ứng dụng khi boot để tránh race condition và rủi ro DDL.

---

## 4. Backup & Restore Runbook (SQL Server + Redis)

### 4.1 SQL Server Backup & Restore
- **Lịch backup khuyến nghị:**
  - Full Backup: hàng ngày lúc 02:00 giờ địa phương (`COMPRESSION, CHECKSUM`).
  - Transaction Log Backup (nếu recovery model = FULL): mỗi 15–30 phút.
  - Lưu bản sao ngoài máy chủ (off-site object storage mã hóa), giữ tối thiểu 14–30 ngày.
- **Kiểm tra Restore định kỳ (hàng tháng):**
  - Restore bản backup gần nhất vào database tạm `vamos_store_restore_drill`, chạy `DBCC CHECKDB` và đối chiếu số dòng `orders`, `sepay_transactions`.

### 4.2 Redis Persistence & Backup
- `docker-compose.prod.yml` đã bật AOF (`--appendonly yes --appendfsync everysec`) lưu vào volume `redis_data`.
- Vì Redis chỉ lưu session đăng nhập (không lưu dữ liệu đơn hàng/thanh toán), khi sự cố mất Redis chỉ cần khởi động lại service Redis; người dùng đăng nhập lại bình thường, dữ liệu nghiệp vụ trên SQL Server không bị ảnh hưởng.
- Có thể sao lưu định kỳ volume `redis_data` nếu cần giữ phiên đăng nhập sau sự cố đĩa.

---

## 5. Quy trình Triển khai (Deployment Checklist)

1. Chuẩn bị file `.env.production` từ `.env.production.example` (chmod `600`, không đặt trong repo Git, không có `SEPAY_TEST_*`).
2. Kiểm tra cấu hình Compose:
   ```bash
   docker compose -f docker-compose.prod.yml --env-file .env.production config > /dev/null
   ```
3. Build image sạch và khởi chạy:
   ```bash
   docker compose -f docker-compose.prod.yml --env-file .env.production build --no-cache
   docker compose -f docker-compose.prod.yml --env-file .env.production up -d
   ```
4. Xác minh sức khỏe dịch vụ:
   ```bash
   curl -fsS http://127.0.0.1:3000/health/live
   curl -fsS http://127.0.0.1:3000/health/ready
   ```
   Cả hai phải trả `HTTP 200` (`sql: ok`, `redis: ok`).
5. Xác minh từ bên ngoài qua HTTPS:
   - Trang `/auth/login` trả về cookie `vamos_sid` có `HttpOnly; Secure; SameSite=Lax` và header `Strict-Transport-Security`.
   - Thử đăng nhập → restart container `app` → tải lại trang vẫn giữ phiên đăng nhập (xác minh Redis persistence).
6. Cấu hình SePay LIVE Dashboard:
   - Webhook URL: `https://<domain>/webhook/sepay`, xác thực `HMAC-SHA256`, sự kiện tiền vào (`in`).
   - Thực hiện 1 đơn thử giá trị nhỏ (ví dụ `10.000 VND`) trên môi trường LIVE đã tách riêng, xác minh webhook `200 OK`, `hmacValid: true`, `sepay_transactions` lưu đúng và đơn chuyển `PAID`.

---

## 6. Log Rotation & Giám sát (Monitoring Checklist)

### 6.1 Log Rotation
- Cấu hình Docker daemon `json-file` driver giới hạn dung lượng (`max-size: "20m"`, `max-file: "5"`) để tránh đầy đĩa.
- Với Nginx, xác nhận `/etc/logrotate.d/nginx` xoay log hàng ngày và nén log cũ.

### 6.2 Giám sát bắt buộc
- **Uptime & Readiness:** Kiểm tra `/health/live` (mỗi 30s) và `/health/ready` (mỗi 60s); cảnh báo ngay khi trả `503`.
- **Webhook SePay:** Cảnh báo khi xuất hiện tỷ lệ bất thường các log `hmacValid: false`, `outcome: REJECTED`, `LATE_PAYMENT` hoặc HTTP `5xx` trên `/webhook/sepay`.
- **Expiration Worker:** Theo dõi log worker định kỳ để đảm bảo không lỗi kết nối SQL Server hoặc kẹt `sp_getapplock`.
- **Tài nguyên hệ thống:** Cảnh báo khi dung lượng đĩa > 80%, RAM Redis > 80% (`256mb`), hoặc SQL connection pool timeout.

---

## 7. Kế hoạch Rollback & Disaster Recovery (DR)

### 7.1 Rollback nhanh ứng dụng (không đụng dữ liệu)
1. Giữ tag image bản phát hành trước đó (`vamos-store:prod-<prev-tag>`).
2. Nếu bản mới lỗi: chuyển tag/compose về bản cũ và `docker compose -f docker-compose.prod.yml up -d --no-build`.
3. Xác minh `/health/ready` trả `200 OK`.
4. **Không tự động xóa hoặc hạ cấp bảng `sepay_transactions`** khi rollback để tránh mất dấu giao dịch tiền thật đã nhận.

### 7.2 Disaster Recovery (Sự cố nghiêm trọng)
1. **RTO mục tiêu:** < 60 phút (dựng lại Docker stack + Nginx từ repo + `.env.production` từ Secret Manager).
2. **RPO mục tiêu:** Theo chu kỳ Transaction Log Backup SQL Server (15–30 phút).
3. **Đối soát sau phục hồi:** Đối chiếu danh sách giao dịch tiền vào trên SePay Dashboard trong khoảng thời gian gián đoạn với bảng `sepay_transactions` và `orders`; xử lý các đơn lệch theo quy trình đối soát thủ công của Admin.
