# PR #1 (DRAFT): VAMOS STORE — Consolidation, VAMOS CLUB, SePay Integration & Production Readiness

> **Base:** `main` ← **Head:** `fix/master-repair-plan`  
> **Trạng thái:** **DRAFT — READY FOR HUMAN REVIEW (NOT MERGED)**  
> **Phạm vi:** 68 commits kể từ `main` (`b5c65d2`), bao gồm hoàn thiện ứng dụng, VAMOS CLUB, SePay, Redis Session Store, Production Hardening, Docker, CI/CD, database migrations (`001`–`010`), toàn bộ remediation bảo mật/concurrency (CRIT-01..02, HIGH-01..11, MEDIUM/LOW) và đồng bộ tài liệu dự án/CSDL/ERD.

---

## 1. Tóm tắt phạm vi thay đổi

### A. Nền tảng cốt lõi & VAMOS CLUB (Phase 0–7 & Loyalty)
- Tách biệt vai trò Customer/Admin, cổng Admin riêng, Wishlist lưu SQL Server, Dark/Light Theme (anti-FOUC), SSR i18n VI/EN, kiểm toán chức năng & toàn vẹn dữ liệu Admin, bảo vệ database guard, múi giờ chuẩn hóa và module **VAMOS CLUB** (Loyalty, Voucher, Review-to-Earn, Scheduler/Worker).
- Dọn dẹp tracking `.agents/` (commit `eb822ab`, bổ sung `.agents/` vào `.gitignore`).

### B. Thanh toán chuyển khoản SePay & Payment Expiration
- **Database Schema & Migration `010_add_sepay_bank_transfer.sql`:** Mở rộng `orders.payment_method` (`COD`, `BANK_TRANSFER`), bổ sung `orders.payment_code` (`NVARCHAR(32) NULL`) + unique filtered index `uq_orders_payment_code`, tạo bảng `sepay_transactions` với unique index trên `sepay_transaction_id`.
- **Luồng thanh toán & Webhook (`/webhook/sepay`):** Giữ nguyên raw body trước `express.json()`/CSRF, xác thực **HMAC-SHA256** + replay window `±300s`, trích xuất `payment_code` từ `payload.code`/`payload.content`, xử lý idempotency ở cả tầng ứng dụng và DB, lưu đầy đủ giao dịch `REJECTED`/`LATE_PAYMENT` để đối soát thủ công.
- **Tách biệt cấu hình TEST/LIVE và cơ chế fail-closed:** Khi `NODE_ENV=test`, ứng dụng chỉ sử dụng nhóm biến cấu hình `SEPAY_TEST_*`, không fallback sang cấu hình LIVE, fail-closed khi thiếu secret cấu hình, khóa tạo VietQR thật và hiển thị banner `TEST MODE – KHÔNG CHUYỂN TIỀN THẬT`.
- **Payment Expiration (`src/jobs/expireSePayOrders.js`, `src/workers/sepayExpirationWorker.js`):** Hết hạn đơn `BANK_TRANSFER` chưa thanh toán sau `SEPAY_PAYMENT_EXPIRE_MINUTES` (mặc định 15 phút theo thời gian DB), dùng SQL transaction + `UPDLOCK` + `sp_getapplock`, hoàn kho & voucher đúng 1 lần, không ảnh hưởng đơn COD/`PAID`/`CANCELLED`.
- **Khắc phục bảo mật SonarCloud:** Chống CRLF log injection tại `src/controllers/sepay.controller.js` (`jssecurity:S5145`, chuyển đổi `transactionId` nghiêm ngặt không dùng `parseInt`) và loại bỏ ReDoS backtracking tại `src/services/sepay.service.js` (`javascript:S8786`).

### C. Production Hardening, Redis Session Store & Docker Package (Phase 5A–6B)
- **Production Hardening:** `TRUST_PROXY` cấu hình tường minh (cấm `TRUST_PROXY=true`, fail-closed), `/health/live` & `/health/ready` (trả `503` khi DB hoặc Redis lỗi/timeout, không lộ secret), HSTS chỉ bật ở Production HTTPS, cookie `vamos_sid` (`HttpOnly`, `Secure`, `SameSite=Lax`), fail-closed cấm `MemoryStore` ở Production.
- **Redis Persistent Session Store (`redis@6.4.0` + `connect-redis@11.0.0`):** `src/config/redis-session.js` với prefix `vamos:sess:`, TTL đồng bộ `604800s`, fail-closed ngay khi khởi động nếu không kết nối được Redis, auto-reconnect backoff sau khi đã kết nối, graceful shutdown.
- **Gói triển khai Docker & Vận hành:** Multi-stage `Dockerfile` (`node:24-alpine`, `USER node`, `HEALTHCHECK`), `.dockerignore` loại trừ `.env`/`backups`/`report`/`tests`/`.git`, `docker-compose.prod.yml` (Redis 7 nội bộ không mở port host, AOF `everysec`, tách riêng worker container), `.env.production.example`, `deploy/production/nginx.vamos-store.conf` và `deploy/production/DEPLOYMENT_AND_OPERATIONS_RUNBOOK.md`.

### D. CI/CD & Kiểm thử tự động (Phase 9)
- Thêm `.github/workflows/production-readiness.yml` gồm 4 job độc lập trên Ubuntu + Node 24:
  - **Job A:** Real Redis 7 integration (`REQUIRE_REAL_REDIS=1`: fail-closed, create/read, restart persistence, live TTL expiry, logout xóa key, multi-process, `CLIENT KILL` reconnect).
  - **Job B:** Real Docker BuildKit build & image hygiene inspection.
  - **Job C:** `docker-compose.prod.yml` validation với `.env.ci` tổng hợp.
  - **Job D:** SQL Server 2022 + Playwright Chromium + Hardening, CSS, Pug, SePay Unit/Integration/Expiration, Regression Suite, Playwright E2E.
- Bổ sung bộ kiểm thử nâng cao (`01-UNIT-TESTING/`, `02-SELENIUM-AUTOMATION/`, `.github/workflows/automation-tests.yml`).

### E. Tài liệu Dự án, ASM & CSDL
- Chuẩn hóa bộ báo cáo ASM (`report/ASM/FINAL/`, bảo tồn bản cũ trong `report/ASM/ARCHIVE/`), báo cáo CSDL (`docs/BAO_CAO_CSDL/`), báo cáo phân tích thiết kế (`report/ANALYSIS_DESIGN/`), và chuỗi tài liệu kiểm toán/nghiệm thu kỹ thuật (`docs/SEPAY_*.md`).

---

## 2. Trạng thái Database Migrations (`001`–`010`)
- **Đã chạy và xác minh trên CI / Test Database:** Chuỗi đầy đủ 10 migration (`001_initial_schema.sql` → `010_add_sepay_bank_transfer.sql`) đã được áp dụng và kiểm tra tự động qua `tests/setup_test_db.js` trên SQL Server 2022 trong GitHub Actions CI cũng như môi trường test cục bộ.
- **Migration chưa áp dụng:** Không có file migration nào ngoài chuỗi `001`–`010` đang chờ áp dụng ở nhánh này.
- **Chưa triển khai trên Production:** Toàn bộ chuỗi `001`–`010` **chưa được triển khai trên cơ sở dữ liệu Production** (hạ tầng SQL Server Production chưa được khởi tạo).

---

## 3. Kết quả kiểm thử đã xác minh thực tế
- **GitHub Actions (`pull_request`):**
  - `VAMOS STORE Production Readiness CI` — **4/4 Jobs PASS** (Real Redis, Docker Build, Docker Compose, Regression + Playwright E2E).
  - `VAMOS STORE CI` — **2/2 Jobs PASS** (Node.js 22.x & Node.js 24.x).
  - `VAMOS Store Advanced Testing CI/CD` — **1/1 Job PASS** (Java 17 & Node.js).
- **SonarCloud:**
  - `SonarCloud Code Analysis` — **PASS (`Quality Gate passed`)**, Security Rating `A`, Reliability Rating `A`, Maintainability Rating `A`, `0` security vulnerability trên New Code.
  - `SonarCloud` (Code Scanning) — **PASS (`No new alerts in code changed by this pull request`)**.
- **SePay Test Mode E2E:** Đã xác minh luồng End-to-End bằng **giao dịch mô phỏng trên SePay Test Mode** (xác thực chữ ký HMAC-SHA256 hợp lệ, webhook trả `HTTP 200`, lưu giao dịch vào `sepay_transactions` và chuyển trạng thái đơn thử sang `PAID`).

---

## 4. Các hạng mục CHƯA triển khai / CHƯA xác minh trên Production (KHÔNG tuyên bố Production Ready)
- **Hạ tầng Production:** Chưa dựng Linux VPS/Cloud VM, domain chính thức, chứng chỉ HTTPS/SSL, SQL Server Production và lịch backup/restore tự động.
- **SePay LIVE:** Chưa cấu hình SePay LIVE Dashboard trỏ domain Production và chưa xác minh giao dịch LIVE thực tế trên môi trường Production.
- **SePay Dashboard Duplicate Delivery (Test Mode):** Chưa xác minh gửi lặp trực tiếp từ nút Gọi lại trên Dashboard (mới xác minh application-level idempotency qua test tự động và synthetic replay).
- **Trạng thái tổng thể:** **`CONDITIONAL GO`** — mã nguồn và CI đã đạt chuẩn kỹ thuật, nhưng **chưa sẵn sàng Production** cho đến khi hoàn tất triển khai hạ tầng Production, áp dụng migration trên DB Production và xác minh thanh toán LIVE thực tế.
