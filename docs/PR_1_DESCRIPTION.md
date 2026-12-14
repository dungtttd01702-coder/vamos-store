# PR #1 (DRAFT): VAMOS STORE — Consolidation, VAMOS CLUB, SePay Integration & Production Readiness

> **Base:** `main` ← **Head:** `fix/master-repair-plan`  
> **Trạng thái:** **DRAFT** *(Không merge trước khi hoàn tất review phạm vi và đối soát hạ tầng)*  
> **Phạm vi:** 56+ commits kể từ `main` (`b5c65d2`), bao gồm toàn bộ các giai đoạn hoàn thiện ứng dụng, SePay, Production Hardening, Redis Session Store, Docker/CI và bộ tài liệu học thuật/kỹ thuật.

---

## 1. Tóm tắt phạm vi thay đổi

### A. Nền tảng cốt lõi & VAMOS CLUB (Phase 0–7 & Loyalty)
- Tách biệt vai trò Customer/Admin, cổng Admin riêng, Wishlist lưu SQL Server, Dark/Light Theme (anti-FOUC), SSR i18n VI/EN, kiểm toán chức năng & toàn vẹn dữ liệu Admin, bảo vệ database guard, múi giờ chuẩn hóa và module **VAMOS CLUB** (Loyalty, Voucher, Review-to-Earn, Scheduler/Worker).
- Dọn dẹp tracking `.agents/` (commit `eb822ab`, bổ sung `.agents/` vào `.gitignore`).

### B. Thanh toán chuyển khoản SePay & Payment Expiration
- **Migration `010_add_sepay_bank_transfer.sql` & `database/mssql_schema.sql`:** Mở rộng `orders.payment_method` (`COD`, `BANK_TRANSFER`), bổ sung `orders.payment_code` + unique filtered index `UX_orders_payment_code`, tạo bảng `sepay_transactions` với unique index trên `sepay_transaction_id`.
- **Luồng thanh toán & Webhook (`/webhook/sepay`):** Giữ nguyên raw body trước `express.json()`/CSRF, xác thực **HMAC-SHA256** + replay window `±300s`, trích xuất `payment_code` từ `payload.code`/`payload.content`, xử lý idempotency ở cả ứng dụng và DB, lưu đầy đủ giao dịch `REJECTED`/`LATE_PAYMENT` để đối soát thủ công.
- **Cách ly tuyệt đối TEST/LIVE:** Khi `NODE_ENV=test`, chỉ đọc `SEPAY_TEST_*`, khóa VietQR thật, ẩn thông tin ngân hàng LIVE, hiển thị banner `TEST MODE – KHÔNG CHUYỂN TIỀN THẬT`.
- **Payment Expiration (`src/jobs/expireSePayOrders.js`, `src/workers/sepayExpirationWorker.js`):** Hết hạn đơn `BANK_TRANSFER` chưa thanh toán sau `SEPAY_PAYMENT_EXPIRE_MINUTES` (mặc định 15 phút theo thời gian DB), dùng SQL transaction + `UPDLOCK` + `sp_getapplock`, hoàn kho & voucher đúng 1 lần, không ảnh hưởng đơn COD/`PAID`/`CANCELLED`.
- **Khắc phục bảo mật SonarCloud:** Chống CRLF log injection tại `src/controllers/sepay.controller.js` (`jssecurity:S5145`, chuyển đổi `transactionId` nghiêm ngặt không dùng `parseInt`) và loại bỏ ReDoS backtracking tại `src/services/sepay.service.js` (`javascript:S8786`).

### C. Production Hardening, Redis Session Store & Docker Package (Phase 5A–6B)
- **Production Hardening:** `TRUST_PROXY` cấu hình tường minh (cấm `TRUST_PROXY=true`, fail-closed), `/health/live` & `/health/ready` (trả `503` khi DB hoặc Redis lỗi/timeout, không lộ secret), HSTS chỉ bật ở Production HTTPS, cookie `vamos_sid` (`HttpOnly`, `Secure`, `SameSite=Lax`), fail-closed cấm `MemoryStore` ở Production.
- **Redis Persistent Session Store (`redis@6.4.0` + `connect-redis@11.0.0`):** `src/config/redis-session.js` với prefix `vamos:sess:`, TTL đồng bộ `604800s`, fail-closed ngay khi boot nếu không kết nối được Redis, auto-reconnect backoff sau khi đã kết nối, graceful shutdown.
- **Gói triển khai Docker & Vận hành:** Multi-stage `Dockerfile` (`node:24-alpine`, `USER node`, `HEALTHCHECK`), `.dockerignore` loại trừ `.env`/`backups`/`report`/`tests`/`.git`, `docker-compose.prod.yml` (Redis 7 nội bộ không mở port host, AOF `everysec`, tách riêng worker container), `.env.production.example`, `deploy/production/nginx.vamos-store.conf` và `deploy/production/DEPLOYMENT_AND_OPERATIONS_RUNBOOK.md`.

### D. CI/CD & Kiểm thử tự động (Phase 9)
- Thêm `.github/workflows/production-readiness.yml` gồm 4 job độc lập trên Ubuntu + Node 24:
  - **Job A:** Real Redis 7 integration (`REQUIRE_REAL_REDIS=1`: fail-closed, create/read, restart persistence, live TTL expiry, logout xóa key, multi-process, `CLIENT KILL` reconnect).
  - **Job B:** Real Docker BuildKit build & image hygiene inspection.
  - **Job C:** `docker-compose.prod.yml` validation với `.env.ci` tổng hợp.
  - **Job D:** SQL Server 2022 + Playwright Chromium + Hardening, CSS, Pug, SePay Unit/Integration/Expiration, Regression Suite, Playwright E2E.
- Bổ sung bộ kiểm thử nâng cao (`01-UNIT-TESTING/`, `02-SELENIUM-AUTOMATION/`, `.github/workflows/automation-tests.yml`).

### E. Tài liệu Dự án, ASM & CSDL
- Chuẩn hóa bộ báo cáo ASM (`report/ASM/FINAL/`, bảo tồn bản cũ trong `report/ASM/ARCHIVE/`), báo cáo CSDL (`docs/BAO_CAO_CSDL/`), báo cáo phân tích thiết kế (`report/ANALYSIS_DESIGN/`), và chuỗi tài liệu kiểm toán/nghiệm thu SePay (`docs/SEPAY_*.md`).

---

## 2. Kết quả kiểm thử đã xác minh thực tế
- **GitHub Actions (`pull_request`):**
  - `VAMOS STORE Production Readiness CI` — **4/4 Jobs PASS** (Real Redis, Docker Build, Docker Compose, Regression + Playwright E2E).
  - `VAMOS STORE CI` — **2/2 Jobs PASS** (Node.js 22.x & Node.js 24.x).
  - `VAMOS Store Advanced Testing CI/CD` — **1/1 Job PASS** (Java 17 & Node.js).
- **SonarCloud Quality Gate:** **PASS (`OK`)** — Security Rating `A`, Reliability Rating `A`, Maintainability Rating `A`, `0` open issues trên New Code.
- **SePay Test Mode E2E:** Giao dịch thật trên SePay Test Mode (`#61424`, delivery `#97411`, `290,000 VND`, Order `#417`) → `hmacValid: true`, `HTTP 200`, `PAID`.

---

## 3. Các hạng mục CHƯA triển khai / CHƯA xác minh trên Production (KHÔNG tuyên bố Production Ready)
- **Hạ tầng Production:** Chưa dựng Linux VPS/Cloud VM, domain chính thức, chứng chỉ HTTPS/SSL, SQL Server Production (`vamos_store_prod_db`), và lịch backup/restore tự động.
- **SePay LIVE:** Chưa cấu hình SePay LIVE Dashboard trỏ domain Production và chưa thực hiện giao dịch LIVE giá trị nhỏ để xác minh End-to-End thật.
- **SePay Dashboard Duplicate Delivery (Test Mode):** Chưa xác minh duplicate delivery trực tiếp từ nút Gọi lại trên Dashboard (mới xác minh application-level idempotency qua `TC14` và synthetic tunnel replay).
- **Đối soát sự cố cũ:** Giao dịch `107354914` (`350,000 VND`, Order `#345` trên `vamos_store_test_db`) cần Admin xử lý đối soát thủ công riêng.
- **Trạng thái tổng thể:** **`CONDITIONAL GO`** (chỉ chuyển `GO` sau khi hoàn tất dựng hạ tầng Production & xác minh 1 giao dịch LIVE thực tế).
