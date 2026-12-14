# KẾ HOẠCH KIỂM THỬ PHẦN MỀM (TEST PLAN) — VAMOS STORE

> **Dự án:** VAMOS STORE — E-commerce Footwear System  
> **Phiên bản tài liệu:** v2.0 (Đồng bộ sau Migration `010`: SePay `BANK_TRANSFER`, Payment Expiration, Late Payment & VAMOS CLUB)  
> **Cập nhật:** 13/12/2026  
> **Database kiểm thử cô lập:** `vamos_store_test_db` (SQL Server 2025, 29 bảng, 10 Migrations)

---

## 1. MỤC TIÊU KIỂM THỬ

1. Xác minh toàn bộ luồng nghiệp vụ cốt lõi: Guest/Customer/Admin RBAC, Giỏ hàng & gộp giỏ, Đặt hàng `COD` và `BANK_TRANSFER` (SePay VietQR), Hết hạn thanh toán, Thanh toán đến muộn, Hủy đơn & hoàn kho/voucher, và VAMOS CLUB.
2. Kiểm tra tính toàn vẹn ACID, khóa dòng `WITH (UPDLOCK, ROWLOCK)`, khóa phân tán `sp_getapplock`, và idempotency của Webhook SePay (`sepay_transactions`).
3. Xác minh 100% template Pug biên dịch không lỗi cú pháp (`44` templates) và giao diện responsive không tràn ngang ở Desktop (`1440px`), Tablet (`768px`) và Mobile (`390px`).
4. Phân tách trung thực các cấp độ kiểm thử đã chạy nội bộ với các hạng mục chưa kiểm thử trên môi trường SePay bên ngoài.

---

## 2. PHẠM VI KIỂM THỬ (TEST SCOPE)

### 2.1. Đã triển khai & kiểm thử tự động (In-Scope — Automated Local)
- **Unit Tests:** `validate_pug.js` (44 templates), `test_validator.js`, `test_db_guard.js`, `test_sepay_unit.js` (VietQR, HMAC/API Key, replay ±300s, payload), `test_migration_runner.js`, `test_loyalty_cycle_unit.js`, `test_csrf_http_unit.js`, `test_voucher_stock_unit.js`, `test_free_shipping_unit.js`.
- **Integration Tests (SQL Server `vamos_store_test_db`):** `test_sepay_integration.js`, `test_sepay_expiration.js` (14 kịch bản hết hạn, late payment, multi-worker `sp_getapplock`, rollback, restart), `test_migration_schema_parity.js` (29 bảng, 10 migrations), `test_voucher_stock.js`, `test_free_shipping_integration.js`, `regression_suite.js` (118 cases).
- **Browser E2E & Matrix (Playwright Chromium):** `test_sepay_e2e_playwright.js` (Cart → COD → BANK_TRANSFER → VietQR → Mock Webhook → Polling → Order Detail, 390/768/1440px, 0 console error) & `test_phase7_browser_matrix.js`.

### 2.2. Chưa xác nhận / Cần thao tác ngoài môi trường nội bộ (NOT VERIFIED)
- **SePay Dashboard Test Mode** qua public HTTPS tunnel từ máy chủ SePay thật.
- **Live Webhook từ SePay** trên domain production HTTPS.
- **Giao dịch chuyển khoản ngân hàng thực tế** (không dùng tiền thật trong kiểm thử tự động).
- **UC03 Khôi phục mật khẩu qua Email** (chưa triển khai SMTP backend — `Designed Only`).

---

## 3. PHÂN TÁCH 6 CẤP ĐỘ KIỂM THỬ SEPAY

| Cấp độ | Công cụ / Script | Trạng thái (13/12/2026) |
| :--- | :--- | :---: |
| 1. Unit Test | `tests/test_sepay_unit.js` | **PASS (7/7)** |
| 2. Integration Test (Mô phỏng Webhook) | `tests/test_sepay_integration.js`, `tests/test_sepay_expiration.js` | **PASS (16/16 & 10/10 nhóm — 14 kịch bản)** |
| 3. Playwright E2E nội bộ | `tests/test_sepay_e2e_playwright.js`, `tests/test_phase7_browser_matrix.js` | **PASS (3/3 & 11/11)** |
| 4. SePay Dashboard Test Mode | SePay Dashboard + HTTPS tunnel | **NOT VERIFIED (Chưa xác nhận)** |
| 5. Live Webhook từ SePay | Production HTTPS endpoint | **NOT VERIFIED (Chưa xác nhận)** |
| 6. Giao dịch ngân hàng thực tế | Chuyển khoản thật | **NOT VERIFIED (Chưa xác nhận)** |

---

## 4. MÔI TRƯỜNG & LỆNH CHẠY CHÍNH

- **Node.js:** `>= 22.0.0` | **DB:** Microsoft SQL Server (`vamos_store_test_db`, bảo vệ bởi `src/config/db-guard.js`).
- **Chi tiết kết quả từng lần chạy:** xem [`docs/qa/SEPAY_AND_REGRESSION_TEST_REPORT.md`](../qa/SEPAY_AND_REGRESSION_TEST_REPORT.md) và [`docs/SEPAY_FINAL_ACCEPTANCE_REPORT.md`](../SEPAY_FINAL_ACCEPTANCE_REPORT.md).
