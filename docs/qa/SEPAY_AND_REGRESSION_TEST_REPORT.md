# BÁO CÁO CHIẾN LƯỢC & KẾT QUẢ KIỂM THỬ SEPAY + REGRESSION — VAMOS STORE

- **Ngày cập nhật:** 14/12/2026
- **Nhánh:** `feature/sepay-bank-transfer`
- **Database kiểm thử cô lập:** `vamos_store_test_db` (SQL Server 2025, 29 bảng, Migrations `001`–`010`)

---

## 1. Chiến Lược Kiểm Thử (Test Strategy) & Phân Tách 8 Cấp Độ

| Cấp độ kiểm thử | Phạm vi & Công cụ | Trạng thái thực tế |
| :--- | :--- | :---: |
| **1. Unit Testing** | Logic thuần không cần DB: `validate_pug.js`, `test_sepay_unit.js`, `test_migration_runner.js` | **PASS** |
| **2. Integration Testing** | SQL Server thật (`vamos_store_test_db`) + Express HTTP: `test_sepay_integration.js`, `test_sepay_expiration.js`, `test_migration_schema_parity.js`, `test_voucher_stock.js`, `test_free_shipping_integration.js`, `regression_suite.js` | **PASS** |
| **3. Playwright E2E** | Chromium thật kiểm thử luồng Guest/Customer Cart → COD → BANK_TRANSFER → VietQR → Webhook → Polling → Order Detail (`test_sepay_e2e_playwright.js`) | **PASS** |
| **4. Browser Matrix** | Playwright đa vai trò Guest / Customer / Admin, Dark Mode, i18n (`test_phase7_browser_matrix.js`) | **PASS** |
| **5. Mock Webhook** | Gửi HTTP `POST /webhook/sepay` kèm raw body + chữ ký HMAC-SHA256 hợp lệ/sai/hết hạn/thiếu, trùng ID, đồng thời (`Promise.all`), đến muộn | **PASS** |
| **6. SePay Dashboard Test Mode** | Gửi webhook thử nghiệm thật từ SePay Test Mode qua Cloudflare HTTPS tunnel vào cổng `3001` (`vamos_store_test_db`, cách ly hoàn toàn khỏi LIVE) | **PASS (End-to-End `61424`) / NOT VERIFIED (Dashboard duplicate delivery)** |
| **7. Live Webhook** | Webhook thật trên domain production HTTPS | **CHƯA KIỂM THỬ** |
| **8. Real Bank Transaction** | Giao dịch chuyển khoản ngân hàng thật | **CHƯA KIỂM THỬ** *(không dùng tiền thật trong kiểm thử tự động)* |

---

## 2. Kết Quả Kiểm Thử Thực Tế (Đã Chạy & Xác Minh)

| STT | Lệnh chạy | Kết quả thực tế |
| :-: | :--- | :--- |
| 1 | `npm.cmd run build:css` | **PASS** (Tailwind CSS build clean) |
| 2 | `node tests/validate_pug.js` | **PASS** — **44/44** Pug templates |
| 3 | `node tests/test_sepay_unit.js` | **PASS** — **16 passed, 0 failed** (gồm `CODE-01..10`, `transactionDate` UTC+7→UTC, `resolveBankInfo`, và 10 tiêu chí cách ly TEST/LIVE `UNIT-12..16`) |
| 4 | `node tests/test_sepay_integration.js` | **PASS** — **19 passed, 0 failed** (gồm `TC14` idempotency, `TC23` flat JSON `code=null`, `TC24` replay reconciliation, `TC25` tách secret TEST/LIVE) |
| 5 | `node tests/test_sepay_expiration.js` | **PASS** — **10 passed, 0 failed** (đủ 14/14 kịch bản hết hạn, late payment, concurrent workers, rollback, restart & QR polling) |
| 6 | `node tests/test_sepay_e2e_playwright.js` | **PASS** — **3 passed, 0 failed** (0 console error, 0 overflow 390/768/1440px, 8 screenshots) |
| 7 | `node tests/test_migration_runner.js` | **PASS** — **12 passed, 0 failed** |
| 8 | `node tests/test_migration_schema_parity.js` | **PASS** — **4 passed, 0 failed** (29 bảng, 10 migrations) |
| 9 | `node tests/test_voucher_stock.js` | **PASS** — **9 passed, 0 failed** |
| 10 | `node tests/test_free_shipping_integration.js` | **PASS** (exit 0) |
| 11 | `node tests/regression_suite.js` | **PASS** — **118 passed, 0 failed** |
| 12 | `node tests/test_phase7_browser_matrix.js` | **PASS** — **11 passed, 0 failed** |

---

## 3. Kết Quả Nghiệm Thu SePay TEST MODE Thực Tế (14/12/2026)

- **Môi trường cô lập:** Cổng `3001` (`NODE_ENV=test`, `vamos_store_test_db`), khóa VietQR & tài khoản ngân hàng LIVE (`TEST MODE – KHÔNG CHUYỂN TIỀN THẬT`), dùng riêng `SEPAY_TEST_WEBHOOK_SECRET` + `SEPAY_TEST_WEBHOOK_AUTH=hmac`, không ảnh hưởng cổng `3000` (`vamos_store_db`).
- **Giao dịch nghiệm thu chính:** SePay Transaction ID **`61424`** (`reference_code: SB1D50F69E2103`, delivery `#97411` lúc `2026-12-14 04:18:31`, `290,000 VND`, `VS1950382032`, `correlationId: da25430e-ddaa-4ac3-b69a-2e5637bb0ca6`).

| Hạng mục nghiệm thu SePay TEST | Trạng thái | Bằng chứng xác minh |
| :--- | :---: | :--- |
| **End-to-End transaction `61424`** | **PASS** | SePay Test Mode → Cloudflare Tunnel → Express cổng `3001` → `HTTP 200 {"success":true}` (`27ms`). |
| **HMAC-SHA256** | **PASS** | `signaturePresent: true`, `timestampPresent: true`, `authMethod: "hmac"`, `hmacValid: true`. |
| **Database persistence & Order `PAID`** | **PASS** | `sepay_transactions.id = 163` (`PROCESSED`, `order_id = 417`, `290000`); đơn `#417` (`VAM261214-3867`) chuyển `payment_status = PAID`; `order_status_histories` ghi đúng 1 dòng xác nhận (`id = 709`). |
| **Application-level idempotency** | **PASS** | Đã chứng minh qua `test_sepay_integration.js` (`TC14`, `TC15`, `TC24`) và synthetic tunnel duplicate E2E qua Cloudflare HTTPS (`200 {"success":true}`, `DUPLICATE / ALREADY_PROCESSED`, 1 bản ghi duy nhất). |
| **SePay Dashboard duplicate delivery** | **NOT VERIFIED** | Kiểm tra trực tiếp `Lịch sử gửi` trên SePay Test Mode chỉ có đúng **01 delivery `#97411`** cho giao dịch `61424` (chưa phát sinh lần gọi lại thứ 2 từ Dashboard). |
| **SePay Live Webhook & Real Bank Transaction** | **NOT VERIFIED** | Không dùng tiền thật và không sửa cấu hình Live trong phạm vi nghiệm thu TEST. |
