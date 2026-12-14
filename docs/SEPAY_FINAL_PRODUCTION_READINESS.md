# VAMOS STORE — PHASE 8: FINAL PRODUCTION READINESS GATE (SEPAY)

> **Ngày chốt đánh giá:** 14/12/2026  
> **Branch:** `assignment/advanced-testing`  
> **Kết luận cuối cùng:** **CONDITIONAL GO** *(Sẵn sàng về mã nguồn, bảo mật, gói triển khai & kiểm thử nội bộ; chỉ chờ hoàn tất các điều kiện hạ tầng bên ngoài trước khi mở traffic thật)*

---

## 1. Ma trận Production Readiness Gate (16 Hạng mục)

| # | Hạng mục | Trạng thái | Bằng chứng & Điều kiện |
|---|---|---|---|
| 1 | **Source code** | **PASS** | SePay webhook, HMAC-SHA256, raw body, TEST/LIVE isolation, Payment Expiration, Trust Proxy, Health endpoints, Redis Session Store đã hoàn thiện. |
| 2 | **Tests** | **PASS** | 9/9 bộ kiểm thử PASS (118/118 regression, 16/16 SePay unit, 19/19 integration, 10/10 expiration, 7/7 hardening, 5/5 Redis contract, 44/44 Pug, 3/3 Playwright E2E, `build:css`) + 16/16 static security checks PASS. |
| 3 | **Security** | **PASS** | `TRUST_PROXY=true` fail-closed, HSTS Production HTTPS, cookie `HttpOnly/Secure/SameSite=Lax`, CSRF, HMAC-SHA256 + `±300s` replay window, không lộ secret, Redis không publish port, `.dockerignore` loại `.env`. |
| 4 | **Redis** | **PASS (Verified via CI)** | Code & 5/5 fail-closed contract PASS + 6/6 Real Redis runtime tests (restart persistence, live TTL, logout delete, multi-process, `CLIENT KILL` reconnect) PASS trên `redis:7-alpine` tại GitHub Actions Run `#49176974832` (Job A). |
| 5 | **Docker** | **PASS (Verified via CI)** | Multi-stage `Dockerfile` (`node:24-alpine`, `USER node`, `HEALTHCHECK`, không chứa `.env`/secrets) và `docker-compose.prod.yml` đã build & validate thật PASS trên Ubuntu BuildKit tại GitHub Actions Run `#49176974832` (Jobs B & C). |
| 6 | **Node.js** | **PASS** | Chuẩn hóa `node:24-alpine` (Maintenance LTS đến 30/04/2028; đã xác minh thực tế trên `v24.21.0`). Lộ trình lên Node 26 để sau khi có CI/Docker kiểm thử. |
| 7 | **SQL Server** | **PENDING (External)** | Đã có đủ 10 migration (`001`–`010`), locking `UPDLOCK` + `sp_getapplock`, tài liệu thiết lập least-privilege. Cần tạo `vamos_store_prod_db` trên SQL Server Production (không dùng Developer edition) và áp dụng migration `001`–`010`. |
| 8 | **VPS / Hosting** | **PENDING (External)** | Chưa có máy chủ Linux Production ngoài workspace. Đã cung cấp Deployment Package trung lập trong `deploy/production/`. |
| 9 | **Domain** | **PENDING (External)** | Chưa cấu hình domain chính thức (tuyệt đối không dùng `trycloudflare.com` cho Production). |
| 10 | **HTTPS / TLS** | **PENDING (External)** | Đã có mẫu Nginx TLS 1.2/1.3 (`deploy/production/nginx.vamos-store.conf`) và hướng dẫn Certbot/Caddy. Cần cấp chứng chỉ SSL thật trên VPS. |
| 11 | **Backup** | **PENDING (External)** | Đã có Backup/Restore Runbook (SQL Full + Transaction Log + Redis AOF). Cần cấu hình lịch backup tự động & diễn tập restore trên hạ tầng Production. |
| 12 | **Monitoring** | **PENDING (External)** | Đã có `/health/live`, `/health/ready`, `logrotate` & checklist cảnh báo webhook/worker. Cần gắn vào công cụ giám sát uptime/alerting của VPS. |
| 13 | **SePay LIVE config** | **PENDING (External)** | Đã có `.env.production.example` & quy tắc cách ly tuyệt đối TEST/LIVE. Cần điền thông tin LIVE vào `.env.production` trên VPS và cấu hình SePay LIVE Dashboard. |
| 14 | **Webhook delivery** | **CONDITIONAL** | SePay Test Mode E2E (`61424`) PASS; app-level idempotency PASS. Cần xác minh 1 giao dịch LIVE giá trị nhỏ (ví dụ `10.000 VND`) trên domain Production thật trước khi mở bán rộng rãi. *(Dashboard duplicate delivery ở Test Mode vẫn ghi `NOT VERIFIED`.)* |
| 15 | **Payment reconciliation** | **PASS (Cơ chế) / PENDING (Sự cố cũ)** | Hệ thống lưu đầy đủ giao dịch `REJECTED` / `LATE_PAYMENT` vào `sepay_transactions` để Admin đối soát, không làm mất dấu tiền thật. Riêng giao dịch sự cố cũ `107354914` (`350,000 VND`, Order `#345` trên `vamos_store_test_db`) cần Admin xử lý thủ công riêng. |
| 16 | **Operational rollback** | **PASS (Runbook)** | Đã có quy trình rollback image nhanh không làm mất bảng `sepay_transactions` và kế hoạch DR trong `deploy/production/DEPLOYMENT_AND_OPERATIONS_RUNBOOK.md`. |

---

## 2. Kết luận cuối cùng: **CONDITIONAL GO**

- **Không phải `NO-GO`:** Toàn bộ blocker P0/P1 trong source code và cấu hình triển khai từ Phase 4 Audit (`trust proxy`, `/health/live`, `/health/ready`, HSTS, Redis Persistent Session Store fail-closed, tách worker, multi-stage `Dockerfile`, `docker-compose.prod.yml`, Nginx template, Runbook) đều đã được giải quyết và kiểm chứng đầy đủ.
- **Chưa phải `FULL GO`:** Chưa thể tuyên bố Live Production PASS khi chưa thực hiện 5 thao tác ngoài workspace sau:
  1. Dựng hạ tầng Production (VPS + Domain + HTTPS/SSL + SQL Server `vamos_store_prod_db` + Backup tự động).
  2. Điền `.env.production` (chỉ chứa cấu hình LIVE, tuyệt đối không có `SEPAY_TEST_*`) và chạy migration `001`–`010` lên `vamos_store_prod_db`.
  3. Build & chạy `docker compose -f docker-compose.prod.yml --env-file .env.production up -d` để xác minh thực tế Docker build, Redis persistence qua restart và `/health/ready` = `200 OK`.
  4. Cấu hình SePay LIVE Dashboard trỏ `https://<domain>/webhook/sepay` (HMAC-SHA256, sự kiện tiền vào).
  5. Thực hiện 1 đơn thử LIVE giá trị nhỏ xác nhận End-to-End `PAID` trước khi công bố cho khách hàng.

---

## 3. Danh mục Tài liệu & Gói Triển khai Đồng bộ
- Kế hoạch tổng: `docs/SEPAY_AUTONOMOUS_EXECUTION_PLAN.md`
- Phase 4 Audit: `docs/SEPAY_PRODUCTION_READINESS_AUDIT.md`
- Phase 5A Hardening: `docs/SEPAY_PRODUCTION_HARDENING_PHASE_5A.md`
- Phase 5B Redis Session: `docs/SEPAY_REDIS_SESSION_STORE_PHASE_5B.md`
- Phase 5C Node & Docker: `docs/SEPAY_NODE_DOCKER_READINESS_PHASE_5C.md`
- Phase 6A Config Guide: `docs/SEPAY_PRODUCTION_CONFIGURATION_GUIDE.md`
- Phase 6B Deployment Package: `docker-compose.prod.yml`, `.env.production.example`, `deploy/production/nginx.vamos-store.conf`, `deploy/production/DEPLOYMENT_AND_OPERATIONS_RUNBOOK.md`
- Phase 7 Verification: `docs/SEPAY_FINAL_VERIFICATION_REPORT.md`
- Phase 8 Readiness Gate: `docs/SEPAY_FINAL_PRODUCTION_READINESS.md`
