# DANH MỤC KỊCH BẢN KIỂM THỬ (TEST CASES SPECIFICATION) — VAMOS STORE

> **Dự án:** VAMOS STORE (E-Commerce Platform)  
> **Phiên bản:** v2.0 (Đồng bộ sau Migration `010`: SePay `BANK_TRANSFER`, Payment Expiration, Late Payment & VAMOS CLUB)  
> **Cập nhật:** 13/12/2026  
> **Ghi chú minh bạch:** Tất cả kết quả `PASS` dưới đây là kết quả chạy thực tế trên môi trường kiểm thử nội bộ (`vamos_store_test_db` + Mock Webhook + Playwright Chromium). **SePay Dashboard Test Mode, Live Webhook và Giao dịch ngân hàng thật** đang ở trạng thái **NOT VERIFIED (Chưa xác nhận)**.

---

## 1. TỔNG HỢP CÁC BỘ KIỂM THỬ ĐÃ XÁC MINH

| Bộ kiểm thử | File thực thi | Kết quả thực tế | Phạm vi chính |
| :--- | :--- | :---: | :--- |
| **Pug Views Validation** | `tests/validate_pug.js` | **44/44 PASS** | Biên dịch cú pháp toàn bộ 44 Pug templates |
| **SePay Unit Suite** | `tests/test_sepay_unit.js` | **7/7 PASS** | VietQR encoding, HMAC/API Key, ±300s replay, payload validation |
| **SePay Integration Suite** | `tests/test_sepay_integration.js` | **16/16 PASS** | COD/BANK_TRANSFER, Mock Webhook, idempotency, concurrency, guards, regressions |
| **SePay Payment Expiration Suite** | `tests/test_sepay_expiration.js` | **10/10 PASS (14 cases)** | Hết hạn 15p, hoàn kho/voucher 1 lần, multi-worker `sp_getapplock`, late payment, rollback, restart, QR polling |
| **SePay Playwright E2E** | `tests/test_sepay_e2e_playwright.js` | **3/3 PASS** | Cart CTA, COD, BANK_TRANSFER, VietQR, Mock Webhook + Polling, Order Detail, 390/768/1440px, 0 console error |
| **Migration Runner Unit** | `tests/test_migration_runner.js` | **12/12 PASS** | GO parser, migrations `001`–`010`, checksum & rollback |
| **Migration Schema Parity** | `tests/test_migration_schema_parity.js` | **4/4 PASS** | Parity `001`–`010` vs `mssql_schema.sql` (29 bảng), upgrade, rollback, `sp_getapplock` |
| **Voucher Stock Integration** | `tests/test_voucher_stock.js` | **9/9 PASS** | Tồn kho đổi thưởng voucher VAMOS CLUB |
| **Free Shipping Integration** | `tests/test_free_shipping_integration.js` | **PASS (exit 0)** | Voucher `free_shipping` & `shipping_discount_amount` |
| **Regression Suite (1–15)** | `tests/regression_suite.js` | **118/118 PASS** | COD, overselling concurrency, voucher Q8, restocking, RBAC, cart limits, IDOR, SQLi |
| **Phase 7 Browser Matrix** | `tests/test_phase7_browser_matrix.js` | **11/11 PASS** | Guest / Customer / Admin E2E, Dark Mode, i18n |

---

## 2. MA TRẬN BAO PHỦ 18 KỊCH BẢN NGHIỆP VỤ SEPAY & PAYMENT EXPIRATION

| STT | Kịch bản kiểm thử | File & Mã Test thực thi | Trạng thái (Nội bộ) |
| :-: | :--- | :--- | :---: |
| 1 | Chọn thanh toán **COD** | `test_sepay_integration.js` (`TC01`), `test_sepay_e2e_playwright.js` (`E2E-02`) | **PASS** |
| 2 | Chọn thanh toán **BANK_TRANSFER** | `test_sepay_integration.js` (`TC02`), `test_sepay_e2e_playwright.js` (`E2E-02`) | **PASS** |
| 3 | Tạo mã thanh toán duy nhất (`payment_code`) | `test_sepay_integration.js` (`TC02`) | **PASS** |
| 4 | Tạo VietQR đúng `acc`, `bank`, DB `amount`, `des` | `test_sepay_unit.js` (`UNIT-01/02`), `test_sepay_integration.js` (`TC03-04`) | **PASS** |
| 5 | Webhook hợp lệ (tiền vào, đúng TK/mã/tiền) | `test_sepay_integration.js` (`TC05 & TC09`) *(Mock Webhook)* | **PASS** |
| 6 | Webhook thiếu hoặc sai dữ liệu (`out`, sai TK/mã/tiền, payload sai) | `test_sepay_unit.js` (`UNIT-07`), `test_sepay_integration.js` (`TC10–TC13`, `TC16`) | **PASS** |
| 7 | Webhook sai xác thực (sai HMAC, hết hạn timestamp, thiếu chữ ký, API Key sai) | `test_sepay_unit.js` (`UNIT-04..06`), `test_sepay_integration.js` (`TC06-08`) | **PASS** |
| 8 | Giao dịch trùng `sepay_transaction_id` & 2 webhook đồng thời | `test_sepay_integration.js` (`TC14`, `TC15`, `TC18`) | **PASS** |
| 9 | Thanh toán đúng hạn (đơn còn hạn không bị worker hủy) | `test_sepay_expiration.js` (`EXP-01`, `EXP-03`) | **PASS** |
| 10 | Thanh toán đồng thời tại biên hết hạn (Webhook vs Expiration) | `test_sepay_expiration.js` (`EXP-09`) | **PASS** |
| 11 | Đơn hàng đã hết hạn (tự hủy + không ảnh hưởng COD/PAID/CANCELLED) | `test_sepay_expiration.js` (`EXP-02`, `EXP-03`, `EXP-04`, `EXP-05`, `EXP-12`, `EXP-13`) | **PASS** |
| 12 | Thanh toán đến muộn (`LATE_PAYMENT_MANUAL_REVIEW` + note Admin + replay) | `test_sepay_expiration.js` (`EXP-10/11`) | **PASS** |
| 13 | Hủy đơn và hoàn tồn kho đúng 1 lần (`inventory_transactions`) | `test_sepay_integration.js` (`TC17`), `test_sepay_expiration.js` (`EXP-06`) | **PASS** |
| 14 | Hủy đơn có voucher & giải phóng voucher đúng 1 lần | `test_sepay_integration.js` (`TC21-22`), `test_sepay_expiration.js` (`EXP-07`) | **PASS** |
| 15 | Worker chạy nhiều instance đồng thời (`sp_getapplock`) | `test_sepay_expiration.js` (`EXP-08`) | **PASS** |
| 16 | Khách hàng truy cập đơn hàng/trạng thái của tài khoản khác (chặn 404) | `test_sepay_integration.js` (`TC19`), `test_sepay_e2e_playwright.js` (`E2E-03`) | **PASS** |
| 17 | Khách hàng xem trạng thái thanh toán & Polling sau khi PAID / hết hạn | `test_sepay_integration.js` (`TC19`), `test_sepay_e2e_playwright.js` (`E2E-02`), `test_sepay_expiration.js` (`EXP-14`) | **PASS** |
| 18 | Responsive giỏ hàng, checkout & trang QR (Desktop 1440px, Tablet 768px, Mobile 390px) | `test_sepay_e2e_playwright.js` (`E2E-01`, `E2E-02`) | **PASS** |

---

## 3. HẠNG MỤC CHƯA XÁC NHẬN (OUTSIDE AUTOMATED LOCAL SUITE)

| STT | Hạng mục | Trạng thái | Lý do |
| :-: | :--- | :---: | :--- |
| 1 | SePay Dashboard Test Mode (từ máy chủ SePay thật) | **NOT VERIFIED** | Cần phiên đăng nhập SePay Dashboard & public HTTPS tunnel |
| 2 | Live Webhook từ SePay trên domain production | **NOT VERIFIED** | Chưa triển khai production HTTPS |
| 3 | Giao dịch chuyển khoản ngân hàng thực tế | **NOT VERIFIED** | Không dùng tiền thật trong kiểm thử tự động |
