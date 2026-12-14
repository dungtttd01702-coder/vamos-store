# BÁO CÁO PHASE 5A – PRODUCTION HARDENING (VAMOS STORE)

> **Dự án:** VAMOS STORE  
> **Giai đoạn:** Phase 5A — Xử lý Blocker P0/P1 Production Hardening  
> **Ngày thực hiện:** 14/12/2026  
> **Trạng thái cổng đang chạy:** Cổng `3000` (`vamos_store_db`) và cổng `3001` (`vamos_store_test_db`) **không bị restart**, `.env` **không bị sửa**, **0** dependency mới được cài đặt, **0** migration mới được chạy, **0** commit/push/merge.

---

## 1. Các file đã chỉnh sửa / tạo mới

| File | Mục đích & Thay đổi |
|---|---|
| `src/config/app.config.js` | Thêm `resolveTrustProxy(rawValue, isProd)` (cấm tuyệt đối `"true"`, fail-closed trong `production` nếu thiếu hoặc sai định dạng, hỗ trợ `"false"`, hop `1..5`, preset `loopback/linklocal/uniquelocal`, hoặc danh sách IP/CIDR); thêm `config.app.trustProxy` và `config.app.healthReadyTimeoutMs` (mặc định `2000ms`). |
| `src/routes/health.routes.js` *(mới)* | Tạo 2 endpoint không cần đăng nhập, không cấp session, không lộ secret/DB details: `GET /health/live` (`200`) và `GET /health/ready` (`200` khi `SELECT 1` thành công trong timeout, `503` khi DB lỗi hoặc quá timeout). |
| `src/app.js` | Tái cấu trúc gọn sang `createApp(options)` (giữ nguyên default singleton export); gắn `app.set('trust proxy', trustProxy)`, gắn `/health` trước session & CSRF, thêm header `Strict-Transport-Security: max-age=15552000` **chỉ khi `isProduction && req.secure`** (không `preload`, không `includeSubDomains`), đặt `session.proxy` theo `trustProxy`, và **fail-closed nếu `NODE_ENV=production` dùng `MemoryStore`**. |
| `Dockerfile` | Nâng base image từ `node:20-alpine` lên **`node:24-alpine`** (Node.js 24 Active LTS, khớp runtime cục bộ `v24.21.0` và `package.json >= 22.0.0`), bổ sung `HEALTHCHECK` gọi `/health/live`. |
| `.dockerignore` | Bổ sung chặn `.env.*` (giữ `!.env.example`), `backups`, `tests`, `*.bak` khỏi build context. |
| `docker-compose.prod.yml` *(mới)* | Cấu hình Production Compose tách biệt (không phá `docker-compose.yml` dev): không mount `./src`, không dùng `MSSQL_PID=Developer`, không hardcode secret, không copy `.env`, dùng `DB_NAME=vamos_store_prod_db`, `DB_ENCRYPT=true`, healthcheck `/health/ready`, tách `sepay-expiration-worker` và `loyalty-worker`. |
| `.env.example` | Bổ sung tài liệu biến `TRUST_PROXY=false` và `HEALTH_READY_TIMEOUT_MS=2000`. |
| `tests/test_production_hardening.js` *(mới)* | 7 ca kiểm thử chuyên biệt (`HARDEN-01..07`) cho Trust Proxy, Secure Cookie, Spoofed Header, `/health/live`, `/health/ready` (200 & 503/timeout), HSTS và MemoryStore fail-closed guard. |
| `tests/regression_suite.js` | Sửa đúng phạm vi `ADMIN-09` (`WHERE payment_method = 'COD' AND order_status != 'COMPLETED' AND payment_status = 'PAID'`) để không xung đột với đơn `BANK_TRANSFER` đã thanh toán trước (`#417`) trong `vamos_store_test_db`. |

---

## 2. Nguyên nhân từng Blocker & Cách khắc phục

1. **P0 — Trust Proxy & Secure Session Cookie:**
   - *Nguyên nhân:* `cookie.secure` bật `true` ở `production` nhưng `src/app.js` chưa đặt `trust proxy` → sau Reverse Proxy HTTPS, `req.secure = false` làm mất cookie `vamos_sid`.
   - *Khắc phục:* `resolveTrustProxy()` buộc cấu hình tường minh `TRUST_PROXY` ở `production`, cấm `"true"` ở mọi môi trường để chống giả mạo `X-Forwarded-Proto`/`X-Forwarded-For`, đồng thời đặt `session.proxy = true` chỉ khi `trustProxy !== false`. `development` và `test` mặc định `false`, không bị ảnh hưởng.
2. **Health Endpoints (`/health/live`, `/health/ready`):**
   - *Khắc phục:* Gắn trước `session` và `csrfMiddleware`; `/health/ready` dùng `SELECT 1 AS ok` kèm `Promise.race` timeout (`2000ms`), trả `503 {"status":"not_ready","db":"down"}` khi lỗi/timeout mà không rò rỉ connection string hay stack trace.
3. **Security Headers (HSTS):**
   - *Khắc phục:* Giữ nguyên 4 OWASP headers sẵn có trong `src/app.js` (không cần cài thêm Helmet); chỉ phát `Strict-Transport-Security: max-age=15552000` khi `isProduction && req.secure === true` (không bật `includeSubDomains` hay `preload`).
4. **P1 — Production MemoryStore Fail-Closed:**
   - *Khắc phục:* Trong `createApp()`, nếu `isProduction` mà không truyền persistent `sessionStore` (hoặc truyền `session.MemoryStore`) sẽ ném lỗi `[SECURITY CRITICAL]` ngay lúc khởi động. `development` và `test` giữ nguyên hoạt động bình thường.
5. **Node.js & Docker:**
   - *Đánh giá Node.js LTS:* Máy hiện chạy **Node.js `v24.21.0`** (Node 24 Active LTS, toàn bộ dependencies trong `package-lock.json` tương thích 100%). **Node 26 LTS** chưa có sẵn trên máy và chưa thể kiểm thử chạy thực tế nên chọn **`node:24-alpine`** làm chuẩn đồng bộ cho `Dockerfile` (khớp `engines.node >= 22.0.0`).

---

## 3. Đánh giá Session Store (Phương án A vs B — Chờ phê duyệt trước khi cài package)

| Tiêu chí | Phương án A: **Redis (`connect-redis` + `redis`)** | Phương án B: **SQL Server (`connect-mssql-v2`)** |
|---|---|---|
| **Mức độ bảo trì** | Rất cao (chuẩn hệ sinh thái Express/Node.js, cập nhật liên tục). | Trung bình – thấp hơn Redis; phụ thuộc trực tiếp phiên bản driver `mssql` (`v12`). |
| **Tương thích Node.js 24** | Rất tốt (`connect-redis` v8/v9 + `redis` v4/v5 hỗ trợ đầy đủ Node 22/24). | Cần kiểm thử kỹ tương thích `mssql` v12 (`package.json` đang dùng `mssql ^12.7.14`). |
| **TTL & Tự xóa hết hạn** | Tự động ở mức key (`EXPIRE`) không tốn tải quét bảng. | Phải chạy định kỳ `DELETE FROM sessions WHERE expires < ...` trên SQL Server. |
| **Phục hồi sau restart & Đa process** | Phục hồi tức thì (AOF/RDB), chia sẻ phiên mượt giữa nhiều worker/PM2 cluster. | Phục hồi tốt cùng SQL Server, hỗ trợ đa process nhưng tăng ghi/đọc IOPS vào DB đơn hàng. |
| **Backup & Vận hành** | Tách biệt khỏi SQL Server (mất Redis chỉ mất phiên đăng nhập, không ảnh hưởng dữ liệu đơn hàng); cần thêm 1 service Redis nhẹ (~30–50 MB RAM). | Không cần thêm service mới, backup gộp cùng SQL Server; cần thêm 1 bảng/migration `sessions`. |
| **Độ phức tạp triển khai** | Thấp nếu dùng Docker Compose / VPS Linux (`redis:7-alpine`). | Thấp về hạ tầng (tận dụng SQL Server sẵn có), trung bình về migration & dọn dẹp TTL. |

- **Khuyến nghị kỹ thuật cho VAMOS STORE:**
  - **Khuyến nghị chính: Phương án A — Redis (`connect-redis` + `redis`)** nếu triển khai trên VPS Linux / Docker (hiệu năng cao, TTL tự động, bảo trì tốt, không tạo thêm tải ghi lên SQL Server xử lý giao dịch SePay/tồn kho).
  - **Phương án dự phòng: Phương án B — SQL Server (`connect-mssql-v2`)** nếu hạ tầng Production bị giới hạn không thể chạy thêm Redis service.
- **Trạng thái hiện tại:** **CHƯA CÀI PACKAGE & CHƯA CHẠY MIGRATION — ĐANG CHỜ QUYẾT ĐỊNH CỦA BẠN** trước khi tích hợp ở Phase 5B.

---

## 4. Dependency mới

- **Không có (`0` dependency mới được cài đặt trong Phase 5A).**

---

## 5. Kết quả kiểm thử thực tế (7/7 bộ PASS)

| # | Bộ kiểm thử | Lệnh chạy | Kết quả thực tế |
|---|---|---|---|
| 1 | Phase 5A Production Hardening | `node tests/test_production_hardening.js` | **7/7 PASS** (`HARDEN-01..07`) |
| 2 | CSS Build | `npm.cmd run build:css` | **PASS** (`1216ms`) |
| 3 | Pug Validation | `node tests/validate_pug.js` | **44/44 PASS** |
| 4 | SePay Unit | `node tests/test_sepay_unit.js` | **16/16 PASS** |
| 5 | SePay Integration | `node tests/test_sepay_integration.js` | **19/19 PASS** |
| 6 | Regression Suite | `node tests/regression_suite.js` | **118/118 PASS** |
| 7 | SePay Playwright E2E | `node tests/test_sepay_e2e_playwright.js` | **3/3 PASS** |

---

## 6. Những phần còn `NOT VERIFIED`

1. **Docker Build & Container Smoke Test (`Dockerfile` `node:24-alpine` & `docker-compose.prod.yml`):** `NOT VERIFIED` — máy Windows hiện tại chưa cài Docker CLI (`DOCKER_CLI_NOT_INSTALLED`).
2. **Node.js 26 LTS Compatibility:** `NOT VERIFIED` — máy hiện cài `Node v24.21.0` (Active LTS).
3. **Persistent Session Store Integration:** `NOT VERIFIED` — chờ chọn Phương án A (Redis) hay Phương án B (SQL Server) ở Phase 5B.
4. **SePay Live Webhook & Real Bank Transaction:** `NOT VERIFIED` (ngoài phạm vi Phase 5A).

---

## 7. Kết luận GO / NO-GO

- **Đối với Phase 5B (Tích hợp Persistent Session Store đã chọn + Kiểm thử Docker build trên máy có Docker):** **GO** — toàn bộ blocker P0 (`trust proxy`, `Secure` cookie, HSTS, `/health/live`, `/health/ready`, fail-closed `MemoryStore`) đã được giải quyết và kiểm chứng bằng 7/7 bộ test PASS.
- **Đối với bật SePay LIVE Production:** Vẫn **NO-GO** cho đến khi hoàn tất Phase 5B (tích hợp Session Store bền vững) và chuẩn bị hạ tầng Production (VPS, Domain HTTPS, SQL Server Production).
