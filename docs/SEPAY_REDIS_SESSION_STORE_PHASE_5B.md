# BÁO CÁO PHASE 5B – REDIS PERSISTENT SESSION STORE (VAMOS STORE)

> **Dự án:** VAMOS STORE  
> **Giai đoạn:** Phase 5B — Tích hợp Redis Persistent Session Store cho Production  
> **Ngày thực hiện:** 14/12/2026  
> **Runtime:** Giữ nguyên **Node.js `v24.21.0`** (Node 24 Active LTS; kế hoạch đánh giá Node 26 LTS tách riêng sau khi Phase 5B ổn định).  
> **Bảo toàn:** Không sửa `.env`, không đụng `vamos_store_db`, không chạy migration, không restart cổng `3000`/`3001`, không sửa SePay Dashboard, không gửi giao dịch thật, không commit/push/merge.

---

## 1. Kiến trúc Session Trước và Sau Phase 5B

- **Trước Phase 5B:**
  - `express-session` sử dụng `MemoryStore` mặc định (đã bị chặn fail-closed ở `NODE_ENV=production` từ Phase 5A).
  - `/health/ready` chỉ kiểm tra SQL Server (`SELECT 1`).
  - `docker-compose.prod.yml` chưa có Redis service.
- **Sau Phase 5B:**
  - **Production (`NODE_ENV=production`):** `server.js` khởi tạo và xác minh kết nối Redis (`connect()` + `PING`) **trước** khi gọi `app.listen(PORT)`; gắn `RedisStore` (`connect-redis@11.0.0` + `redis@6.4.0`) với prefix **`vamos:sess:`**, TTL đồng bộ `604800` giây (7 ngày, khớp `session.cookie.maxAge`); tuyệt đối **không fallback sang `MemoryStore`**; xử lý `error`/`reconnecting`/`ready` có kiểm soát (không log URL/password/session data) và đóng kết nối sạch khi `SIGTERM`/`SIGINT`.
  - **Health Check:** `/health/ready` ở Production bắt buộc **cả SQL Server lẫn Redis** cùng sẵn sàng (lỗi hoặc quá timeout → `HTTP 503` không lộ thông tin nhạy cảm); `/health/live` tiếp tục chỉ kiểm tra tiến trình còn sống (`HTTP 200`).
  - **Development / Test:** Giữ nguyên hành vi cũ (không yêu cầu cài Redis cho dev/test, không ảnh hưởng server cổng `3000` và `3001` đang chạy).
- **Kiểm toán sử dụng session:** Rà soát toàn bộ `req.session` trên `src/` xác nhận session chỉ lưu trạng thái tạm thời (`user`, `cartCount`, `csrfToken`, `guestCart`, `locale`, flash messages); toàn bộ dữ liệu nghiệp vụ cốt lõi (đơn hàng, thanh toán, tồn kho, voucher, VAMOS CLUB) lưu hoàn toàn trong SQL Server.

---

## 2. Package & Phiên bản đã cài đặt

| Package | Phiên bản | Vai trò | Tương thích Node 24 |
|---|---:|---|---|
| `redis` | `6.4.0` | Official Node.js Redis client (CJS/ESM, `engines >= 20.0.0`) | Đã kiểm chứng trên `v24.21.0` |
| `connect-redis` | `11.0.0` | Official `express-session` Redis store (ESM, nạp sạch qua `await import('connect-redis')`, `engines >= 22`) | Đã kiểm chứng trên `v24.21.0` |
| `express-session` | `1.18.1` *(có sẵn)* | Quản lý Session ID & cookie (`vamos_sid`, `Secure`, `HttpOnly`, `SameSite=Lax`) | Giữ nguyên |

---

## 3. Các file đã thay đổi / tạo mới

| File | Thay đổi chính |
|---|---|
| `package.json`, `package-lock.json` | Cài thêm `redis@6.4.0` và `connect-redis@11.0.0`. |
| `src/config/app.config.js` | Thêm `session.ttlSeconds` (`604800s`), khối `config.redis` (`url`, `prefix: 'vamos:sess:'`, `connectTimeoutMs: 5000`), và kiểm tra fail-closed bắt buộc `REDIS_URL` khi `NODE_ENV=production`. |
| `src/config/redis-session.js` *(mới)* | Khởi tạo `createRedisSessionStore()`: kiểm tra scheme `redis://`/`rediss://`, fail-closed nhanh khi không kết nối được lúc boot (`!hasConnectedOnce`), tự động reconnect có backoff sau khi đã kết nối, log JSON đã che toàn bộ thông tin nhạy cảm, trả về `{ store, client, ping, close }`. |
| `src/routes/health.routes.js` | Cập nhật `/health/ready` kiểm tra song song/tuần tự có timeout cho cả SQL Server và Redis (khi `requireRedis = true` ở Production), trả `503` khi Redis lỗi/timeout mà không lộ host/URL/password. |
| `src/app.js` | Chuyển `healthRedisProbe` & `requireRedis: isProd` vào `createHealthRouter`; ở `NODE_ENV=production` xuất `createApp` để `server.js` nạp `RedisStore` trước khi listen (giữ nguyên default singleton export ở `development`/`test`). |
| `server.js` | Chuyển sang `async startServer()`: ở `production` kết nối Redis trước khi mở cổng HTTP; cập nhật graceful shutdown (`SIGTERM`/`SIGINT`) đóng lần lượt HTTP server → expiration worker → Redis client (`quit`) → SQL Server pool. |
| `docker-compose.prod.yml` | Bổ sung service `redis` (`redis:7-alpine`) chỉ trên internal network `vamos_internal` (không publish port ra Internet), bật `--requirepass`, `--appendonly yes --appendfsync everysec`, `--maxmemory 256mb --maxmemory-policy volatile-lru`, volume bền vững `redis_data`, healthcheck `redis-cli ping`, và truyền `REDIS_URL` cho `app` (`depends_on: redis: service_healthy`). |
| `.env.example` | Bổ sung hướng dẫn `REDIS_URL` và `REDIS_CONNECT_TIMEOUT_MS` cho Production. |
| `tests/test_redis_session.js` *(mới)* | 5 ca kiểm thử contract/fail-closed (`REDIS-01..05`) + khung kiểm thử Real Redis (`REDIS-LIVE-01`, chỉ chạy khi có `REDIS_TEST_URL`, tuyệt đối không giả lập PASS bằng mock). |

---

## 4. Cấu hình Redis Production, TTL & Persistence

- **Mạng & Bảo mật:** Chạy hoàn toàn trên Docker internal network (`vamos_internal`), **không publish cổng `6379`** ra host/Internet, bắt buộc mật khẩu qua `--requirepass "${REDIS_PASSWORD}"` (không hardcode).
- **Prefix & TTL:** `prefix = "vamos:sess:"`, `ttl = 604800` giây (7 ngày, đồng bộ 100% với `session.cookie.maxAge`).
- **Persistence & Bộ nhớ:** Bật AOF (`--appendonly yes --appendfsync everysec`) lưu vào volume `redis_data:/data` để giữ phiên đăng nhập sau khi container/server restart; giới hạn bộ nhớ `256mb` với chính sách `volatile-lru` (chỉ thu hồi các key có TTL khi chạm trần RAM).

---

## 5. Kết quả kiểm thử thực tế

### A. Các bộ kiểm thử đã chạy thực tế (9/9 bộ PASS)

| # | Bộ kiểm thử | Lệnh chạy | Kết quả thực tế |
|---|---|---|---|
| 1 | Redis Session Store (Contract & Fail-Closed) | `node tests/test_redis_session.js` | **5/5 PASS** (`REDIS-01..05`; Real Redis runtime ghi rõ `NOT VERIFIED`) |
| 2 | Production Hardening | `node tests/test_production_hardening.js` | **7/7 PASS** (`HARDEN-01..07`) |
| 3 | CSS Build | `npm.cmd run build:css` | **PASS** (`1134ms`) |
| 4 | Pug Validation | `node tests/validate_pug.js` | **44/44 PASS** |
| 5 | SePay Unit | `node tests/test_sepay_unit.js` | **16/16 PASS** |
| 6 | SePay Integration | `node tests/test_sepay_integration.js` | **19/19 PASS** |
| 7 | SePay Payment Expiration | `node tests/test_sepay_expiration.js` | **10/10 PASS (14 cases)** |
| 8 | Regression Suite | `node tests/regression_suite.js` | **118/118 PASS** *(xác nhận `ADMIN-09` lọc `payment_method = 'COD'` giữ nguyên luật COD chặt chẽ, không làm yếu assertion nghiệp vụ)* |
| 9 | SePay Playwright E2E | `node tests/test_sepay_e2e_playwright.js` | **3/3 PASS** |

### B. Đối chiếu 12 kịch bản kiểm thử Mục 6

| # | Kịch bản | Trạng thái | Ghi chú |
|---|---|---|---|
| 1 | Production dùng `RedisStore` | **PASS (Contract)** | `REDIS-04` xác minh `connect-redis` `RedisStore` với prefix `vamos:sess:` & TTL `604800s`. |
| 2 | Production không dùng `MemoryStore` | **PASS** | `HARDEN-02` & `REDIS-03` xác nhận fail-closed. |
| 3 | Thiếu `REDIS_URL` fail-closed | **PASS** | `REDIS-01` & `app.config.js` fail-closed. |
| 4 | Redis không sẵn sàng → app không nhận traffic | **PASS** | `REDIS-02` xác nhận `createRedisSessionStore` ném lỗi ngay khi kết nối `127.0.0.1:6399` thất bại. |
| 5 | Session được giữ sau restart app | **NOT VERIFIED** | Thiếu Redis server thật cục bộ (`redis-server: NOT_INSTALLED`). |
| 6 | Session tự hết hạn theo TTL | **NOT VERIFIED** | Cần Redis runtime thật (`REDIS_TEST_URL`). |
| 7 | Logout xóa session trong Redis | **NOT VERIFIED** | Cần Redis runtime thật (`REDIS_TEST_URL`). |
| 8 | Nhiều process dùng chung session | **NOT VERIFIED** | Cần Redis runtime thật (`REDIS_TEST_URL`). |
| 9 | Redis mất kết nối và khôi phục | **NOT VERIFIED** | Cần Redis runtime thật (`REDIS_TEST_URL`). |
| 10 | Development/Test không bị ảnh hưởng | **PASS** | `REDIS-05` + 8/8 bộ regression/E2E PASS không cần Redis. |
| 11 | Cookie `Secure`, `HttpOnly`, `SameSite` đúng | **PASS** | `HARDEN-03` & `REDIS-04` xác minh đầy đủ. |
| 12 | `/health/ready` phản ánh đúng Redis & SQL Server | **PASS** | `REDIS-03` xác minh `200` khi cả hai UP, `503` khi Redis lỗi hoặc timeout, không lộ thông tin nhạy cảm. |

---

## 6. Những phần chưa thể xác minh & Rủi ro vận hành

- **Chưa thể xác minh (`NOT VERIFIED`):**
  1. **5 kịch bản Real Redis runtime** (restart persistence, live TTL, logout delete key, multi-process shared session, disconnect/reconnect recovery) do máy Windows cục bộ chưa cài Redis server.
  2. **Docker Build & Compose Production smoke test** (`DOCKER_CLI_NOT_INSTALLED`).
  3. **Tương thích Node 26 LTS:** Dự kiến kiểm thử riêng sau khi Phase 5B ổn định trên môi trường Linux/Docker.
- **Rủi ro vận hành cần lưu ý khi đưa lên Production:**
  - Nếu Redis đầy RAM (`256mb`), `volatile-lru` sẽ thu hồi các session ít dùng nhất (người dùng phải đăng nhập lại, không mất dữ liệu đơn hàng). Cần theo dõi bộ nhớ Redis và `evicted_keys`.
  - Nếu Redis mất kết nối tạm thời giữa lúc chạy, `/health/ready` sẽ lập tức trả `503` để load balancer/reverse proxy phát hiện, trong khi client tự reconnect theo chiến lược backoff tối đa 20 lần.

---

## 7. Kết luận GO / NO-GO cho Phase 6

- **Đối với Phase 6 (Chuẩn bị hạ tầng VPS / Docker / Redis thật & chạy nghiệm thu Real Redis + Docker build trên môi trường Staging/Production):** **GO (có điều kiện)** — toàn bộ mã nguồn Phase 5A & 5B đã sẵn sàng, sạch lỗi và vượt qua 9/9 bộ kiểm thử tự động.
- **Điều kiện bắt buộc trong Phase 6 trước khi bật SePay Live:** Phải chạy thành công 5 kịch bản **Real Redis runtime** (`REDIS_TEST_URL=... node tests/test_redis_session.js`), `docker compose -f docker-compose.prod.yml build`, và diễn tập backup/restore `vamos_store_prod_db` trên hạ tầng thực tế.
