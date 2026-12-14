# BÁO CÁO ĐÁNH GIÁ MỨC ĐỘ SẴN SÀNG PRODUCTION — SEPAY PAYMENT GATEWAY (VAMOS STORE)

> **Dự án:** VAMOS STORE  
> **Giai đoạn:** Phase 4 — SePay Production Readiness Audit (READ-ONLY)  
> **Ngày đánh giá:** 14/12/2026  
> **Phạm vi kiểm tra:** Kiến trúc ứng dụng, cấu hình TEST/LIVE, bảo mật Webhook, Database & Migration, Expiration Worker, Hạ tầng Production, và đối chiếu trạng thái TEST vs LIVE.  
> **Kết luận tổng quan:** **NO-GO (Chưa đủ điều kiện bật SePay LIVE ngay)** — Logic nghiệp vụ & bảo mật SePay cốt lõi đã **SẴN SÀNG** và đã kiểm chứng End-to-End trên **SePay Test Mode** (`transaction 61424`), nhưng còn **5 điểm chặn bắt buộc** ở tầng Express/Reverse Proxy, Session Store, Docker/Runtime và Hạ tầng Production.

---

## 1. Kiến trúc hiện tại của VAMOS STORE

- **Stack ứng dụng:** Node.js (CommonJS, `package.json` khai báo `engines.node >= 22.0.0`), Express `4.21.2`, Pug `3.0.3`, Tailwind CSS `3.4.17`, Microsoft SQL Server (`mssql 12.7.14`), `bcryptjs`, `express-session`, `multer`, `cors`, `morgan`.
- **Luồng xử lý request:** `server.js` → `src/app.js` → `src/routes/webhook.routes.js` (gắn **trước** `express.json()`, `session`, `csrf`) → `src/routes/index.js` → Middlewares (`auth`, `i18n`, `csrf`, `rateLimit`, `error`) → Controllers → Services (`order.service.js`, `sepay.service.js`, `loyalty.service.js`, `review.service.js`) → Database (`src/config/database.js` + `src/config/db-guard.js`).
- **Thanh toán SePay & Hết hạn đơn:**
  - Webhook: `POST /webhook/sepay` (`express.raw({ type: ['application/json', 'application/*+json'], limit: '100kb' })`) → `sepay.controller.js` → `sepay.service.js`.
  - Expiration Worker: chạy nhúng trong `server.js` (khi `NODE_ENV !== 'test'`) hoặc độc lập qua `npm run sepay:expire:worker`, điều phối đa tiến trình bằng SQL Server `sp_getapplock`.
- **Đóng gói hiện có:** `Dockerfile` (multi-stage `node:20-alpine`) và `docker-compose.yml` (`app`, `loyalty-worker`, `mssql` 2022 Developer) — mang tính môi trường dev cục bộ, chưa phải cấu hình Production hoàn chỉnh. Không giả định dự án đã có sẵn VPS hay hosting.

---

## 2. Những phần đã sẵn sàng cho Production (`READY`)

| Nhóm | Hạng mục đã xác minh | Bằng chứng mã nguồn / kiểm thử |
|---|---|---|
| **Cách ly TEST / LIVE** | `NODE_ENV=test` chỉ đọc `SEPAY_TEST_*`, khóa cứng VietQR & tài khoản LIVE; `NODE_ENV=production` / `development` chỉ đọc `SEPAY_*` (0 fallback chéo). | `src/config/app.config.js:59-107`, `src/services/sepay.service.js:110-185`, `UNIT-12..16` PASS, `TC25` PASS. |
| **Bảo mật Webhook** | Raw body giữ nguyên trước `express.json()`/`session`/`csrf`; xác thực `HMAC-SHA256(timestamp + "." + rawBody, secret)` dùng `crypto.timingSafeEqual()`; chặn replay ngoài cửa sổ `±300s`; fail-closed `401`/`503` khi thiếu hoặc sai cấu hình. | `src/app.js:40`, `src/routes/webhook.routes.js:6-10`, `src/services/sepay.service.js:190-260`, SePay Test Mode thật `#97411` (`hmacValid: true`). |
| **Đối soát nghiệp vụ & Idempotency** | Flat JSON `code=null` trích `payment_code` nghiêm ngặt từ `content` (`(?<![A-Z0-9])<PREFIX>\d{10}(?![A-Z0-9])`); từ chối mơ hồ & mâu thuẫn `code` vs `content`; đối chiếu tuyệt đối `accountNumber`, `transferType='in'`, `total_amount`; kiểm tra `transactionDate` (UTC+7→UTC); chống trùng ở tầng DB bằng `UNIQUE(sepay_transaction_id)` và `uq_sepay_transactions_order_processed`; audit log JSON có `correlationId` không lộ secret/PII. | `src/controllers/sepay.controller.js`, `src/services/sepay.service.js:262-560`, `UNIT-09..11`, `TC01..TC24`, giao dịch Test Mode `61424` (`PAID`, `PROCESSED`). |
| **Database Schema & Guard** | 10 migrations tuần tự (`001`–`010`, có SHA-256 checksum); `orders.payment_code` có filtered unique index; `sepay_transactions` 14 cột có FK & unique index; `db-guard.js` buộc `NODE_ENV=production` chỉ được nối `vamos_store_prod_db` / `vamos_store_prod` / `vamos_store_production` (fail-closed). | `database/migrations/001..010`, `src/config/db-guard.js:44-48`, `test_migration_schema_parity.js` `4/4` PASS. |
| **Expiration Worker** | Tắt tự động ở `NODE_ENV=test`; dùng `sp_getapplock` (`VAMOS_SEPAY_EXPIRATION_WORKER_LOCK`) chống chạy trùng đa process; dùng SQL transaction + `UPDLOCK, ROWLOCK` tránh hủy nhầm đơn `PAID` hoặc hoàn kho/voucher 2 lần; tự quét bù khi khởi động (`startup` catch-up); thanh toán đến muộn được lưu `LATE_PAYMENT_MANUAL_REVIEW` cho Admin đối soát thủ công. | `src/jobs/expireSePayOrders.js`, `src/workers/sepayExpirationWorker.js`, `test_sepay_expiration.js` `10/10` (14 cases) PASS. |
| **Session Secret Guard** | Chặn khởi động nếu `NODE_ENV=production` mà `SESSION_SECRET` rỗng hoặc chứa giá trị mẫu (`fallback`/`replace_with`). | `src/config/app.config.js:5-7`. |

---

## 3. Những phần chưa sẵn sàng (`NOT READY / NOT VERIFIED`)

1. **Hạ tầng Production:** Chưa có VPS/hosting, chưa có domain HTTPS cố định, chưa có chứng chỉ SSL/TLS, chưa có Reverse Proxy (Nginx/Caddy), chưa có SQL Server Production (`vamos_store_prod_db`). Hiện `APP_URL` vẫn đang là `http://localhost:3000`.
2. **Trạng thái biến môi trường hiện tại (chỉ báo trạng thái, không in giá trị):**
   - `NODE_ENV`: đang cấu hình `development` (chưa chạy thực tế dưới `production`).
   - `SEPAY_BANK_CODE`, `SEPAY_BANK_ACCOUNT`, `SEPAY_BANK_ACCOUNT_NAME`, `SEPAY_WEBHOOK_SECRET`, `SEPAY_PAYMENT_EXPIRE_MINUTES`, `APP_URL`: `CONFIGURED` (cục bộ).
   - `SEPAY_WEBHOOK_AUTH`: `NOT_CONFIGURED` trong `.env` (đang tự suy diễn thành `hmac`; lên Production nên khai báo tường minh `SEPAY_WEBHOOK_AUTH=hmac`).
   - `SEPAY_PAYMENT_PREFIX`: `NOT_CONFIGURED` (đang lấy mặc định `VS`; lên Production nên khai báo tường minh `SEPAY_PAYMENT_PREFIX=VS`).
   - `SEPAY_TEST_WEBHOOK_SECRET`, `SEPAY_TEST_WEBHOOK_AUTH`: `CONFIGURED` (tách riêng, **không** đưa sang môi trường Production).
3. **Chưa xác minh Live & Duplicate từ Dashboard:**
   - Đối chiếu [SEPAY_AND_REGRESSION_TEST_REPORT.md](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/docs/qa/SEPAY_AND_REGRESSION_TEST_REPORT.md) và [SEPAY_LIVE_WEBHOOK_ROOT_CAUSE_AND_REPAIR_REPORT.md](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/docs/SEPAY_LIVE_WEBHOOK_ROOT_CAUSE_AND_REPAIR_REPORT.md):
     - **SePay Test Mode End-to-End (`61424`):** `PASS`.
     - **Application-level idempotency:** `PASS` (`TC14`, synthetic tunnel E2E).
     - **SePay Dashboard duplicate delivery:** `NOT VERIFIED` (chỉ có 1 delivery `#97411`).
     - **SePay Live Webhook & Real Bank Transaction:** `NOT VERIFIED`.
   - **Sự cố cũ giao dịch thật `107354914` (`350,000 VND`, đơn `#345` trên `vamos_store_test_db`):** vẫn là hạng mục đối soát/hoàn tiền thủ công riêng biệt, không liên quan và không tự sửa vào database.

---

## 4. Lỗ hổng & rủi ro kỹ thuật cần khắc phục trước khi Go-Live

| Mức độ | Vấn đề phát hiện trong mã nguồn | Vị trí | Tác động nếu đưa thẳng lên Production |
|---|---|---|---|
| **BLOCKER (P0)** | **Thiếu `app.set('trust proxy', 1)`** trong `src/app.js` trong khi `app.config.js:31` đặt `session.cookie.secure = isProduction` (`true`). | `src/app.js:15`, `src/config/app.config.js:31` | Khi chạy sau Reverse Proxy HTTPS (Nginx/Caddy/Cloudflare), Express thấy kết nối nội bộ là HTTP nên **không gửi cookie `vamos_sid`** → toàn bộ đăng nhập, giỏ hàng, CSRF và trang thanh toán sẽ hỏng trên Production. |
| **HIGH (P1)** | **`express-session` dùng `MemoryStore` mặc định** (chưa cấu hình store bền vững như Redis/SQL). | `src/app.js:57` | Rò rỉ bộ nhớ dần theo thời gian, mất toàn bộ phiên đăng nhập/giỏ hàng mỗi khi restart app, không thể chạy > 1 instance Node.js. |
| **HIGH (P1)** | **Lệch phiên bản Node.js & thiếu biến SePay trong Docker:** `Dockerfile` dùng `node:20-alpine` nhưng `package.json:66` yêu cầu `node >= 22.0.0`; `docker-compose.yml` không truyền biến `SEPAY_*`, mount volume dev (`./src:/app/src`), đặt `DB_ENCRYPT=false` và `MSSQL_PID=Developer`. | `Dockerfile:2,19`, `package.json:66`, `docker-compose.yml:12-30,70` | Nếu triển khai bằng Docker hiện tại, SePay sẽ lỗi thiếu cấu hình (`503`/`500`) và vi phạm điều khoản bản quyền `Developer` edition của SQL Server. |
| **MEDIUM (P2)** | **Thiếu header `Strict-Transport-Security` (HSTS)** khi `NODE_ENV=production` và chưa có healthcheck endpoint chuẩn (`/health`) cho Reverse Proxy / Process Manager. | `src/app.js:21-27` | Giảm phòng thủ downgrade HTTPS và thiếu điểm giám sát tự động (liveness/readiness) cho Nginx/PM2/systemd. |
| **MEDIUM (P2)** | **Chưa có quy trình backup/restore SQL Server tự động định kỳ** và diễn tập phục hồi trước khi chạy migration trên Production. | `database/` | Nguy cơ mất dữ liệu đơn hàng/đối soát thanh toán nếu xảy ra sự cố ổ đĩa hoặc lỗi vận hành. |
| **LOW (P3)** | **Không có file `.env` riêng cho Production** (dễ copy nhầm `SEPAY_TEST_*` hoặc `ENABLE_TEST_LOGIN_FILLER` lên server thật, dù code đã chặn `testLoginFiller` ở `production`). | `.env.example` | Rủi ro vận hành nhầm cấu hình khi deploy thủ công. |

---

## 5. Danh sách hạ tầng Production cần chuẩn bị

1. **Máy chủ (VPS / Cloud VM):** Linux (Ubuntu 22.04/24.04 LTS) tối thiểu 2 vCPU, 4 GB RAM (đặc biệt nếu chạy cùng SQL Server; khuyến nghị tách SQL Server hoặc dùng Managed SQL / container giới hạn RAM).
2. **Tên miền cố định (Domain):** VD `vamosstore.vn` (tuyệt đối **không** dùng `trycloudflare.com` Quick Tunnel cho Production).
3. **HTTPS & SSL/TLS:** Chứng chỉ hợp lệ (Let's Encrypt tự gia hạn qua Certbot/Caddy hoặc Cloudflare Full Strict).
4. **Reverse Proxy:** Nginx hoặc Caddy lắng nghe `80/443`, ép redirect `HTTP → HTTPS`, chuyển tiếp `X-Forwarded-Proto` & `X-Forwarded-For` về `127.0.0.1:3000`, giữ nguyên raw body và timeout `>= 30s` cho `/webhook/sepay`.
5. **Runtime & Process Manager:** Node.js `>= 22 LTS` (khớp `package.json`), quản lý bằng **PM2** hoặc **systemd** (tự khởi động lại khi crash, log rotation).
6. **SQL Server Production:** Phiên bản bản quyền hợp lệ cho Production (SQL Server Express ≤ 10 GB DB hoặc Standard/Web/Managed Cloud), tên database nằm trong allowlist của `db-guard.js` (`vamos_store_prod_db`), bật `DB_ENCRYPT=true`, tài khoản DB quyền tối thiểu (không dùng `sa` cho app runtime).
7. **Firewall & Network:** Chỉ mở cổng `80/443` công khai (và SSH giới hạn IP/key); **chặn hoàn toàn cổng `1433` (SQL Server) và `3000` (Node.js) từ Internet**.
8. **Monitoring, Logging & Backup:** Tập trung hóa log JSON (`sepay_webhook_delivery`, `sepay_expiration_*`), cảnh báo khi `httpStatus >= 500` hoặc `AUTH_FAILED` tăng đột biến; sao lưu full DB hằng ngày + lưu ngoài máy chủ (offsite) + kiểm thử restore định kỳ.

---

## 6. Đề xuất kiến trúc Production phù hợp với VAMOS STORE

```text
[Khách hàng / SePay Cloud]
          │ HTTPS (443, TLS 1.2/1.3)
          ▼
[Nginx / Caddy Reverse Proxy]  (HSTS, X-Forwarded-Proto, raw body intact)
          │ HTTP nội bộ (127.0.0.1:3000)
          ▼
[Node.js 22 + Express (PM2/systemd)]  (NODE_ENV=production, trust proxy = 1)
   ├── Web SSR (Pug) + Session Store bền vững (Redis / MSSQL Session Store)
   ├── POST /webhook/sepay (express.raw -> HMAC-SHA256 -> ACID SQL)
   └── Background Workers (tách process riêng qua PM2/systemd, SEPAY_IN_PROCESS_EXPIRATION=false):
          ├── npm run sepay:expire:worker (sp_getapplock)
          └── npm run loyalty:worker (sp_getapplock)
          │ TCP nội bộ (127.0.0.1:1433 / Private VLAN, DB_ENCRYPT=true)
          ▼
[Microsoft SQL Server Production: vamos_store_prod_db]
   └── Backup hằng ngày (.bak) -> Lưu trữ ngoài máy chủ
```

---

## 7. Checklist bắt buộc trước khi bật SePay Live

- [ ] Vá mã nguồn: thêm `app.set('trust proxy', 1)` khi `NODE_ENV=production` và thêm header HSTS.
- [ ] Thay `MemoryStore` của `express-session` bằng session store bền vững (Redis hoặc SQL).
- [ ] Đồng bộ `Dockerfile` lên `node:22-alpine` (nếu triển khai bằng Docker) và tạo compose Production riêng (bỏ volume dev, bỏ `MSSQL_PID=Developer`).
- [ ] Tạo database `vamos_store_prod_db`, sao lưu trước, chạy tuần tự Migration `001`–`010` và xác nhận checksum `10/10`.
- [ ] Cấu hình `.env` Production sạch (tuyệt đối **không** copy `SEPAY_TEST_*`):
  - `NODE_ENV=production`, `APP_URL=https://<domain-that>`, `DB_NAME=vamos_store_prod_db`, `DB_ENCRYPT=true`
  - `SESSION_SECRET` ngẫu nhiên ≥ 32 ký tự
  - `SEPAY_BANK_CODE`, `SEPAY_BANK_ACCOUNT`, `SEPAY_ACCOUNT_NAME` (tài khoản nhận tiền LIVE hợp lệ)
  - `SEPAY_PAYMENT_PREFIX=VS`, `SEPAY_PAYMENT_EXPIRE_MINUTES=15`
  - `SEPAY_WEBHOOK_SECRET` (khớp Secret Live trên SePay Dashboard), `SEPAY_WEBHOOK_AUTH=hmac`
- [ ] Cấu hình **SePay Live Dashboard**:
  - `Cấu trúc mã thanh toán`: Active, Prefix = `VS`, Suffix min = `10`, max = `10`, chỉ chữ số.
  - `Webhook Live`: Active, URL = `https://<domain-that>/webhook/sepay`, Event = `In_only`, JSON, `HMAC-SHA256`, Secret khớp Production, kiểm tra đúng tài khoản nhận (`bank_account_ids`/`bank_mode`).
- [ ] Kiểm thử khói (Smoke Test) trên Production: đăng nhập giữ session qua HTTPS, tạo đơn COD, kiểm tra QR VietQR hiển thị `HTTP 200 image/png` đúng tên ngân hàng + tài khoản + countdown `15:00`, xác nhận `POST /webhook/sepay` không chữ ký trả `401`.
- [ ] Kiểm thử 1 giao dịch Live giá trị nhỏ có chủ đích (hoặc xác minh SePay Live Delivery Log) + kiểm thử gửi lại để xác nhận `PAID` & `DUPLICATE` trước khi mở công khai cho khách hàng.

---

## 8. Kế hoạch triển khai theo từng giai đoạn

| Giai đoạn | Mục tiêu | Đầu ra xác nhận |
|---|---|---|
| **Giai đoạn 1 — Vá lỗi Production-Readiness trong mã nguồn** | Thêm `trust proxy`, HSTS, `/health`, session store bền vững, đồng bộ `Dockerfile` Node 22. | Toàn bộ bộ test tự động PASS 100% (không ảnh hưởng COD/SePay/VAMOS CLUB). |
| **Giai đoạn 2 — Chuẩn bị hạ tầng & DB Production** | Cấp VPS/domain/SSL/Reverse Proxy/Firewall; tạo `vamos_store_prod_db`; chạy Migration `001`–`010`; thiết lập backup tự động & test restore. | `https://<domain>/health` trả `200`, DB có đủ 29 bảng & 10 migrations, restore backup thành công. |
| **Giai đoạn 3 — Triển khai Staging/Pre-Live & Cấu hình SePay** | Deploy app + worker dưới PM2/systemd; cấu hình `.env` Production & SePay Live Dashboard; kiểm tra session HTTPS, VietQR, `401` cho webhook không chữ ký. | Mọi luồng Web/COD/QR/Worker vận hành ổn định, `0` lỗi log. |
| **Giai đoạn 4 — Controlled Go-Live & Giám sát** | Chạy 1 đơn thật giá trị nhỏ xác minh Live Webhook → `PAID` + duplicate replay; bật giám sát log `sepay_webhook_delivery` & `sepay_expiration_*` 24–72h đầu. | Có bằng chứng Live `PROCESSED` + `PAID` thực tế, sẵn sàng mở bán công khai. |

---

## 9. Kết luận: **NO-GO (Chưa bật LIVE tại thời điểm hiện tại)**

- **Lý do NO-GO rõ ràng:**
  1. **Lỗi chặn P0 trong mã nguồn:** Thiếu `app.set('trust proxy', 1)` sẽ làm hỏng cookie session `Secure` ngay khi chạy sau Reverse Proxy HTTPS ở `NODE_ENV=production`.
  2. **Rủi ro P1 vận hành:** `express-session` đang dùng `MemoryStore`, chưa có hạ tầng VPS/Domain HTTPS cố định/SQL Server Production (`APP_URL` vẫn là `localhost:3000`).
  3. **Chưa xác minh Live:** SePay Live Webhook, giao dịch ngân hàng thật và SePay Dashboard duplicate delivery vẫn ở trạng thái `NOT VERIFIED`.
- **Điều kiện chuyển sang GO:** Hoàn tất Giai đoạn 1 (vá P0/P1 mã nguồn) + Giai đoạn 2 (hạ tầng HTTPS & `vamos_store_prod_db` + backup) + Giai đoạn 3 (smoke test & cấu hình SePay Live Dashboard) trước khi mở Live.
