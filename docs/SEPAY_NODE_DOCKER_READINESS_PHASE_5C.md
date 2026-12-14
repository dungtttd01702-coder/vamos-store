# VAMOS STORE — PHASE 5C: NODE.JS LTS & DOCKER PRODUCTION READINESS

> **Ngày kiểm toán:** 14/12/2026  
> **Branch:** `assignment/advanced-testing`  
> **Môi trường local kiểm tra:** Windows, Node.js `v24.21.0`, npm `11.19.0`, Docker CLI `NOT_INSTALLED`.

---

## 1. Đánh giá phiên bản Node.js LTS & Dependency Compatibility

### 1.1 Lịch trình phát hành chính thức của Node.js (tại thời điểm 12/2026)

| Major Version | Codename | Trạng thái (12/2026) | Ngày EOL | Đánh giá cho VAMOS STORE |
|---|---|---|---|---|
| **Node.js 22** | Jod | Maintenance LTS | 30/04/2027 | Mức tối thiểu được khai báo trong `package.json` (`>=22.0.0`). |
| **Node.js 24** | Krypton | Maintenance LTS (từ 20/10/2026) | **30/04/2028** | **Khuyến nghị giữ làm chuẩn Production hiện tại** (`v24.21.0` đã xác minh thực tế 100%). |
| **Node.js 26** | Lithium | Active LTS (từ 28/10/2026) | **30/04/2029** | **Chưa nâng cấp mù** — chưa cài và chưa kiểm thử thực tế trên runtime local/CI. |

### 1.2 Quyết định kiến trúc Node.js (Node 24 vs Node 26)
- **Giữ nguyên `node:24-alpine`** trong `Dockerfile` và `"engines": { "node": ">=22.0.0" }` trong `package.json`.
- **Lý do kỹ thuật:**
  1. Node `v24.21.0` đang chạy ổn định tại máy phát triển và đã vượt qua toàn bộ 9 bộ kiểm thử (118/118 regression, 16/16 SePay unit, 19/19 SePay integration, 10/10 expiration, 7/7 production hardening, 5/5 Redis session contract, 44/44 Pug, 3/3 Playwright E2E, `build:css`).
  2. Toàn bộ dependency chính trong `package.json` tương thích đã xác minh trên Node 24:
     - `express@^4.21.2`, `express-session@^1.18.1`, `pug@^3.0.3`, `cors@^2.8.5`, `morgan@^1.10.0`, `dotenv@^16.4.7`, `bcryptjs@^2.4.3`, `multer@^2.5.0`
     - `mssql@^12.7.14` (SQL Server driver)
     - `redis@^6.4.0` + `connect-redis@^11.0.0` (Redis persistent session store)
     - `tailwindcss@^3.4.17` (build-time CSS)
  3. Node 24 còn hỗ trợ bảo mật (Maintenance LTS) đến **30/04/2028** — đủ dài cho chu kỳ vận hành hiện tại.
  4. **Lộ trình nâng cấp Node 26:** Chỉ thực hiện khi có CI/Docker runner chạy `node:26-alpine` và pass đầy đủ toàn bộ test suite + smoke test `mssql`/`redis`/`multer`.

---

## 2. Kiểm toán Docker Production Readiness

### 2.1 Audit `Dockerfile`
| Hạng mục | Trạng thái hiện tại | Kết quả |
|---|---|---|
| Base image | Multi-stage `node:24-alpine` (`builder` → `runner`) | **PASS** |
| Cài đặt dependency tái lập | `npm ci --ignore-scripts` (builder), `npm ci --omit=dev --ignore-scripts` (runner) | **PASS** |
| Build CSS trong image | `RUN npm run build:css` trong stage `builder`, chỉ copy `src/` và `server.js` sang `runner` | **PASS** |
| Non-root user | `USER node` | **PASS** |
| `HEALTHCHECK` | `fetch('http://127.0.0.1:' + (process.env.PORT \|\| 3000) + '/health/live')` | **PASS** |
| Không copy `.env` / secrets | Loại trừ bởi `.dockerignore` (`.env`, `.env.*`, `!.env.example`, `backups`, `report`, `docs`, `tests`, `.git`) | **PASS** |
| Graceful shutdown | `server.js` xử lý `SIGTERM`/`SIGINT` đóng HTTP server, Redis client, SQL pool & worker; `docker-compose.prod.yml` cấu hình `init: true` + `stop_grace_period: 30s` | **PASS** |

### 2.2 Audit `.dockerignore`
- Đã loại trừ: `node_modules`, `.git`, `.agents`, `report`, `labs`, `docs`, `backups`, `tests`, `.env`, `.env.*`, `*.bak`.
- Lưu ý: `.env.production.example` (nếu thêm ở Phase 6B) không chứa secret thật nhưng vẫn bị `.env.*` loại trừ khỏi Docker build context — an toàn theo mặc định.

### 2.3 Audit `docker-compose.prod.yml` & Lỗi đã phát hiện và sửa ngay
- **Lỗi YAML phát hiện trong Phase 5C:** Khối `networks:` và `volumes:` bị lặp ở giữa file (dòng 84–90), khiến `sepay-expiration-worker` và `loyalty-worker` rơi sai tầng cấu trúc dưới `volumes:` thay vì `services:`.
- **Đã khắc phục:** Xóa khối trùng lặp ở giữa file; giữ duy nhất khối `networks:` và `volumes:` ở cuối file. Toàn bộ 4 service (`redis`, `app`, `sepay-expiration-worker`, `loyalty-worker`) nay nằm đúng trong `services:`.
- **Xác minh các tiêu chuẩn Production trong `docker-compose.prod.yml`:**
  - Không có `MSSQL_PID=Developer` (kết nối SQL Server Production bên ngoài).
  - Không bind-mount `./src` hay `.env`.
  - Redis chỉ chạy trên mạng nội bộ `vamos_internal`, **không publish port ra host/Internet**, bắt buộc `REDIS_PASSWORD`, bật AOF (`--appendonly yes --appendfsync everysec`), giới hạn bộ nhớ `256mb` (`volatile-lru`), có volume `redis_data` và `healthcheck`.
  - `app` chỉ bind `127.0.0.1:${PORT:-3000}:3000` (chỉ nhận traffic từ Reverse Proxy trên cùng host), bật `SEPAY_IN_PROCESS_EXPIRATION=false` để tách riêng worker container, và có `healthcheck` trỏ `/health/ready`.
  - Không chứa bất kỳ biến `SEPAY_TEST_*` nào.

---

## 3. Hạng mục chưa thể xác minh tại máy local (`NOT VERIFIED`)

| Hạng mục | Trạng thái | Nguyên nhân | Cách xác minh trên máy có Docker / CI |
|---|---|---|---|
| `docker build -t vamos-store:prod .` | **NOT VERIFIED** | Máy local chưa cài Docker CLI (`DOCKER_CLI_NOT_INSTALLED`) | Chạy `docker build --no-cache -t vamos-store:prod .` trên Linux VPS/CI |
| `docker compose -f docker-compose.prod.yml config` | **NOT VERIFIED** | Không có Docker CLI | Chạy `docker compose -f docker-compose.prod.yml --env-file .env.production config` |
| Container runtime smoke test (`/health/live`, `/health/ready`, Redis AOF) | **NOT VERIFIED** | Không có Docker Engine / Redis server | Chạy `docker compose -f docker-compose.prod.yml up -d` trong staging/VPS và kiểm tra `curl http://127.0.0.1:3000/health/ready` |

---

## 4. Kết luận Phase 5C
- **Node.js LTS & Dependency Audit:** `PASS` (`node:24-alpine` Maintenance LTS đến 30/04/2028; hoãn Node 26 đến khi có CI/Docker test).
- **Dockerfile, `.dockerignore`, `docker-compose.prod.yml` Static Audit:** `PASS` (đã sửa lỗi trùng lặp tầng YAML trong `docker-compose.prod.yml`).
- **Docker Build & Container Runtime:** `NOT VERIFIED` (do môi trường local không có Docker CLI — giữ trung thực, không giả lập).
