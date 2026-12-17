# BÁO CÁO NGHIỆM THU HOÀN THIỆN TÍNH NĂNG THANH TOÁN SEPAY — VAMOS STORE

- **Dự án:** VAMOS STORE (`dungtttd01702-coder/vamos-store`)
- **Nhánh Git:** `feature/sepay-bank-transfer`
- **Ngày nghiệm thu:** 13/12/2026
- **Stack:** Node.js CommonJS, Express 4, Pug 3, Tailwind CSS, Microsoft SQL Server (`mssql`), MVC + Service Layer

---

## 1. Tóm tắt các công việc đã thực hiện

1. **Cơ sở dữ liệu & Migration 010:**
   - Tạo và áp dụng migration `010_add_sepay_bank_transfer.sql` mở rộng `orders.payment_method` (`COD`, `BANK_TRANSFER`), thêm cột `orders.payment_code NVARCHAR(32) NULL` kèm filtered unique index `uq_orders_payment_code`, và tạo bảng `sepay_transactions` phục vụ idempotency + đối soát giao dịch.
   - Đồng bộ snapshot `database/mssql_schema.sql` 1:1 với chuỗi migration `001`–`010` (29 bảng).
   - Sao lưu database phát triển `vamos_store_db` (`COPY_ONLY`) trước khi áp dụng migration 010 qua `node database/init_mssql.js`.
2. **Backend Service & Webhook SePay:**
   - Chuẩn hóa cấu hình `config.sepay` trong `src/config/app.config.js` (hỗ trợ HMAC-SHA256, API Key, và fallback tên biến `SEPAY_BANK_ACCOUNT_NAME`, fail-closed khi thiếu cấu hình).
   - Mở rộng `order.service.js` hỗ trợ cả `COD` và `BANK_TRANSFER` trong cùng transaction nguyên tử (sinh `payment_code`, trừ kho, voucher, lịch sử đơn hàng, xóa giỏ hàng), đồng thời bổ sung guard chặn hủy đơn `BANK_TRANSFER` đã `PAID` và chặn Admin hoàn tất đơn `BANK_TRANSFER` còn `UNPAID`.
   - Xây dựng `sepay.service.js`, `sepay.controller.js`, và `POST /webhook/sepay` sử dụng `express.raw({ type: 'application/json' })` gắn **trước** `express.json()`, session và CSRF middleware.
3. **Giao diện người dùng (Kinetic Modern, Responsive):**
   - Cập nhật `src/views/pages/cart/index.pug`: CTA `TIẾN HÀNH THANH TOÁN` (đã đăng nhập) / `ĐĂNG NHẬP ĐỂ TIẾP TỤC` (khách vãng lai), đồng bộ chữ phí vận chuyển & tổng tiền, bổ sung khối thông tin 2 phương thức thanh toán (COD & SePay QR), ghi rõ đồng kiểm là quyền lợi riêng của COD.
   - Cập nhật `src/views/pages/checkout/index.pug`: chọn `COD` hoặc `BANK_TRANSFER`, đồng bộ wording chung.
   - Tạo `src/views/pages/checkout/payment.pug`: hiển thị mã đơn, mã thanh toán, VietQR động từ `orders.total_amount`, thông tin ngân hàng, nút sao chép STK & nội dung chuyển khoản, nút **Kiểm tra trạng thái** thủ công, auto-polling `GET /checkout/payment/:orderId/status` mỗi 4 giây, dừng khi `PAID`/`CANCELLED`.
   - Cập nhật `src/views/pages/checkout/success.pug` và `src/views/pages/account/order-detail.pug` hiển thị đúng trạng thái `BANK_TRANSFER`, ẩn nút hủy đơn khi đã `PAID`.
4. **Kiểm thử tự động & Playwright E2E:**
   - Xây dựng bộ kiểm thử unit (`test_sepay_unit.js`), integration (`test_sepay_integration.js`), và Playwright E2E đa màn hình (`test_sepay_e2e_playwright.js`).
   - Chạy toàn bộ 10 bộ kiểm thử nghiệm thu & regression + rebuild CSS (`npm.cmd run build:css`).

---

## 2. Danh sách file thêm mới

- `database/migrations/010_add_sepay_bank_transfer.sql`
- `src/services/sepay.service.js`
- `src/controllers/sepay.controller.js`
- `src/routes/webhook.routes.js`
- `src/views/pages/checkout/payment.pug`
- `src/jobs/expireSePayOrders.js`
- `src/workers/sepayExpirationWorker.js`
- `tests/test_sepay_unit.js`
- `tests/test_sepay_integration.js`
- `tests/test_sepay_expiration.js`
- `tests/test_sepay_e2e_playwright.js`
- `docs/SEPAY_FINAL_ACCEPTANCE_REPORT.md`
- `report/ASSETS/ASM/screenshots/sepay/01_cart_desktop_1440.png` .. `08_order_detail_paid_1440.png` (8 ảnh)

---

## 3. Danh sách file đã sửa

- `.env.example` (chỉ thêm tên biến & giá trị placeholder)
- `database/mssql_schema.sql`
- `package.json`
- `server.js`
- `src/app.js`
- `src/config/app.config.js`
- `src/routes/checkout.routes.js`
- `src/controllers/checkout.controller.js`
- `src/services/order.service.js`
- `src/views/pages/cart/index.pug`
- `src/views/pages/checkout/index.pug`
- `src/views/pages/checkout/success.pug`
- `src/views/pages/account/order-detail.pug`
- `src/views/pages/auth/login.pug`
- `src/public/css/style.css`
- `tests/test_migration_runner.js`
- `tests/test_migration_schema_parity.js`

---

## 4. Các lỗi phát hiện và cách khắc phục

| # | Lỗi phát hiện | Nguyên nhân | Cách khắc phục |
|---|---|---|---|
| 1 | `Invalid column name 'payment_code'` khi chạy web dev | `010_add_sepay_bank_transfer.sql` mới chạy trên `vamos_store_test_db`, chưa chạy trên `vamos_store_db` | Sao lưu `vamos_store_db` (`COPY_ONLY`) rồi chạy `node database/init_mssql.js`; xác minh đủ cột, bảng, constraint và index |
| 2 | Trang giỏ hàng còn CTA `TIẾN HÀNH ĐẶT HÀNG (COD)` và câu chữ chỉ nêu COD | Template cũ được viết trước khi bổ sung SePay | Cập nhật `src/views/pages/cart/index.pug` sang `TIẾN HÀNH THANH TOÁN` / `ĐĂNG NHẬP ĐỂ TIẾP TỤC`, bổ sung 2 phương thức thanh toán, giữ đồng kiểm là quyền lợi riêng của COD |
| 3 | Thiếu nút kiểm tra trạng thái thủ công trên `payment.pug` | Phiên bản đầu chỉ có auto-polling 4s | Thêm nút `#btn-check-status` (`Kiểm tra trạng thái`) gọi `GET /checkout/payment/:orderId/status` và hiển thị phản hồi trực tiếp |
| 4 | Tràn ngang trên `payment.pug` tại mobile 390px (`416px > 390px`) | Sub-header progress bar và dòng thông tin chuyển khoản không cho phép wrap | Bổ sung `flex-wrap`, `flex-col sm:flex-row` và `break-all` cho STK / mã thanh toán trong `payment.pug`; xác minh lại bằng Playwright `<= 390px` |
| 5 | 3 lỗi Console `Invalid regular expression ... /v` trên Chromium | Thuộc tính HTML5 `pattern` tại `checkout/index.pug` (`[3|5|7|8|9]`) và `auth/login.pug` (dấu `-` chưa escape trong character class) không hợp lệ theo chuẩn RegExp `v`-flag mới của trình duyệt | Sửa thành `(0|\\+84)[35789][0-9]{8}` và escape `\\-` trong `login.pug`; xác nhận 0 lỗi console qua Playwright |
| 6 | Xung đột tên fixture `010_temp_tx_rollback.sql` trong `test_migration_schema_parity.js` | Migration thật mới mang số `010` trùng với file tạm của bài test rollback | Đổi fixture tạm trong bài test sang `011_temp_tx_rollback.sql` và cập nhật số lượng migration (`10`) / bảng (`29`) |

---

## 5. Kết quả từng bộ test (PASS/FAIL thực tế)

| STT | Bộ kiểm thử / Lệnh chạy | Kết quả thực tế |
|---|---|---|
| 1 | `npm.cmd run build:css` | **PASS** (Done in 1104ms) |
| 2 | `node tests/validate_pug.js` | **PASS** — **44/44** Pug templates |
| 3 | `node tests/test_sepay_unit.js` | **PASS** — **7 passed, 0 failed** |
| 4 | `node tests/test_sepay_integration.js` | **PASS** — **16 passed, 0 failed** |
| 5 | `node tests/test_sepay_expiration.js` | **PASS** — **10 passed, 0 failed** *(phủ đủ 14/14 kịch bản hết hạn, late payment, concurrent workers, rollback, restart & QR polling)* |
| 6 | `node tests/test_sepay_e2e_playwright.js` | **PASS** — **3 passed, 0 failed** |
| 7 | `node tests/test_migration_runner.js` | **PASS** — **12 passed, 0 failed** |
| 8 | `node tests/test_migration_schema_parity.js` | **PASS** — **4 passed, 0 failed** |
| 9 | `node tests/test_voucher_stock.js` | **PASS** — **9 passed, 0 failed** |
| 10 | `node tests/test_free_shipping_integration.js` | **PASS** (exit 0) |
| 11 | `node tests/regression_suite.js` | **PASS** — **118 passed, 0 failed** |
| 12 | `node tests/test_phase7_browser_matrix.js` | **PASS** — **11 passed, 0 failed** |

---

## 6. Kết quả Playwright UI (`test_sepay_e2e_playwright.js` & `test_phase7_browser_matrix.js`)

- **Guest Cart:** hiển thị `ĐĂNG NHẬP ĐỂ TIẾP TỤC` → `/auth/login?returnUrl=/checkout`, hiển thị cả COD & SePay, không còn câu chữ `Phí vận chuyển COD` hay `TIẾN HÀNH ĐẶT HÀNG (COD)`, không tràn ngang tại 1440px và 390px.
- **Customer Cart & COD Checkout:** CTA `TIẾN HÀNH THANH TOÁN` → `/checkout`, đặt đơn COD thành công, điều hướng `/checkout/success/:orderId`.
- **BANK_TRANSFER Checkout & Trang VietQR:** tạo đơn sinh `payment_code` (`VS` + 10 chữ số), QR URL `https://vietqr.app/img` khớp chính xác `acc`, `bank`, `amount` (từ DB) và `des` (`payment_code`), không rò rỉ secret, nút kiểm tra trạng thái thủ công hoạt động, không tràn ngang tại **1440px**, **768px**, và **390px**.
- **Webhook + Live Polling:** sau khi nhận webhook ký HMAC hợp lệ, trang QR tự chuyển sang `ĐÃ THANH TOÁN THÀNH CÔNG` qua polling mà không cần reload.
- **Order History & Order Detail:** hiển thị `Chuyển khoản ngân hàng (SePay)`, trạng thái `Đã thanh toán`, ẩn nút `Hủy Đơn Hàng` cho đơn đã thanh toán.
- **Cô lập quyền:** Customer B truy cập `/checkout/payment/:orderId` và `/checkout/payment/:orderId/status` của Customer A bị chặn **404**.
- **Chất lượng trình duyệt:** **0 lỗi console**, **0 API request nội bộ lỗi**.

---

## 7. Kết quả kiểm thử Webhook (Phân tách rõ mức độ kiểm thử)

| Mức độ kiểm thử | Trạng thái | Chi tiết |
|---|---|---|
| **Mock / Automated Integration & Playwright E2E (Local HTTP + SQL Server Test DB)** | **ĐÃ KIỂM THỬ — PASS** | Kiểm thử toàn bộ: HMAC-SHA256 hợp lệ/sai/hết hạn (>300s)/thiếu chữ ký (401), API Key mode, fail-closed, `transferType: in/out`, sai tài khoản (`ACCOUNT_MISMATCH`), sai mã (`ORDER_NOT_FOUND`), sai tiền thiếu/thừa (`AMOUNT_MISMATCH`), trùng ID (`DUPLICATE`), 2 webhook đồng thời (`Promise.all`), đơn `CANCELLED`, đơn đã `PAID`. |
| **SePay Dashboard Test Mode (từ máy chủ SePay thật qua HTTPS)** | **CHƯA KIỂM THỬ** | Môi trường tự động không có phiên đăng nhập trình duyệt SePay Dashboard và chưa gắn public HTTPS tunnel tới máy cục bộ. |
| **Webhook Live + Chuyển khoản ngân hàng thật** | **CHƯA KIỂM THỬ** | Không chuyển tiền thật trong quá trình nghiệm thu kỹ thuật; cần thực hiện bởi chủ tài khoản trước khi bật production. |

---

## 8. Kết quả kiểm tra Database

Kiểm tra trực tiếp trên SQL Server `127.0.0.1:1433`:
- **Database ứng dụng (`NODE_ENV=development`):** `vamos_store_db` — đã áp dụng `010_add_sepay_bank_transfer` (SHA-256 checksum 64 ký tự), tổng **29 bảng**.
- **Database kiểm thử (`NODE_ENV=test`):** `vamos_store_test_db` — đã áp dụng `010_add_sepay_bank_transfer`, tổng **29 bảng**.
- **Bản sao lưu trước migration:** `C:\Program Files\Microsoft SQL Server\MSSQL17.MSSQLSERVER\MSSQL\Backup\vamos_store_db_pre_mig010_20261213130152.bak`.
- **Đối tượng đã xác minh trên `vamos_store_db`:**
  - `dbo.orders.payment_code`: `NVARCHAR(32) NULL`
  - `dbo.sepay_transactions`: tồn tại (**14 cột**)
  - Constraints: `chk_orders_payment_method` (`COD`, `BANK_TRANSFER`), `chk_orders_payment_code_required`, `chk_sepay_transactions_status`, FK `fk_sepay_transactions_order`
  - Indexes: `uq_orders_payment_code` (filtered unique), `uq_sepay_transactions_txn_id` (unique), `uq_sepay_transactions_order_processed` (filtered unique), `ix_sepay_transactions_order`, `ix_sepay_transactions_payment_code`.
- **Trạng thái cấu hình `.env` (chỉ kiểm tra có/không, không lộ giá trị):** `SEPAY_BANK_CODE`, `SEPAY_BANK_ACCOUNT`, `SEPAY_BANK_ACCOUNT_NAME`, `SEPAY_PAYMENT_PREFIX` (`VS`), `SEPAY_WEBHOOK_SECRET` đều đã được cấu hình; chế độ xác thực hiện hành: `hmac`.

---

## 9. Ảnh chụp giao diện (Playwright Chromium)

Tất cả ảnh được chụp tự động từ ứng dụng thật trong thư mục `report/ASSETS/ASM/screenshots/sepay/`:

- Giỏ hàng Desktop 1440px: [01_cart_desktop_1440.png](../report/ASSETS/ASM/screenshots/sepay/01_cart_desktop_1440.png)
- Giỏ hàng Mobile 390px: [02_cart_mobile_390.png](../report/ASSETS/ASM/screenshots/sepay/02_cart_mobile_390.png)
- Xác nhận đặt hàng COD 1440px: [03_cod_success_1440.png](../report/ASSETS/ASM/screenshots/sepay/03_cod_success_1440.png)
- Checkout chọn Chuyển khoản SePay 1440px: [04_checkout_bank_transfer_1440.png](../report/ASSETS/ASM/screenshots/sepay/04_checkout_bank_transfer_1440.png)
- Trang VietQR chờ thanh toán (Desktop 1440px): [05_payment_qr_unpaid_1440.png](../report/ASSETS/ASM/screenshots/sepay/05_payment_qr_unpaid_1440.png)
- Trang VietQR chờ thanh toán (Mobile 390px): [06_payment_qr_mobile_390.png](../report/ASSETS/ASM/screenshots/sepay/06_payment_qr_mobile_390.png)
- Trang VietQR sau khi Webhook + Polling xác nhận PAID: [07_payment_qr_paid_1440.png](../report/ASSETS/ASM/screenshots/sepay/07_payment_qr_paid_1440.png)
- Chi tiết đơn hàng đã thanh toán SePay: [08_order_detail_paid_1440.png](../report/ASSETS/ASM/screenshots/sepay/08_order_detail_paid_1440.png)

---

## 10. Cơ chế tự động hết hạn đơn `BANK_TRANSFER`, Worker & Xử lý thanh toán đến muộn

### 10.1. Cơ chế hết hạn đơn dựa trên Database
- **Cấu hình tập trung duy nhất:** `config.sepay.paymentExpireMinutes` trong `src/config/app.config.js` đọc biến môi trường `SEPAY_PAYMENT_EXPIRE_MINUTES` (mặc định **15 phút**, không hardcode rải rác).
- **Nguồn chân lý 100% từ Database:** Hạn thanh toán được tính từ `orders.created_at` (UTC) + `paymentExpireMinutes` so với `SYSUTCDATETIME()` trên SQL Server. Đồng hồ đếm ngược trên `payment.pug` chỉ phục vụ hiển thị và tự đồng bộ lại với `GET /checkout/payment/:orderId/status` khi chạm `00:00`.
- **Phạm vi tác động an toàn:** `orderService.expireSingleBankTransferOrder()` khóa dòng đơn bằng `WITH (UPDLOCK, ROWLOCK)` trong SQL Transaction và chỉ hủy khi đồng thời thỏa 4 điều kiện: `payment_method = 'BANK_TRANSFER'`, `payment_status = 'UNPAID'`, `order_status = 'PENDING'`, và `DATEADD(MINUTE, @expireMinutes, created_at) <= @dbNow`. Đơn `COD`, đơn `PAID` và đơn `CANCELLED` tuyệt đối không bị ảnh hưởng.
- **Không dùng User ID giả:** Do `order_status_histories.changed_by` và `inventory_transactions.user_id` đều là `INT NOT NULL` có khóa ngoại `REFERENCES users(id)`, hệ thống sử dụng chính `order.user_id` kèm tiền tố `[SYSTEM]` trong `note` và `reason` (nhất quán với cách ghi nhận của `sepay.service.js`).

### 10.2. Giải phóng tồn kho & Voucher (không trùng lặp logic)
- Tái sử dụng trực tiếp `orderService._executeCancellation()` trong cùng SQL Transaction:
  - Khóa `product_variants WITH (UPDLOCK, ROWLOCK)`, cộng lại `stock_quantity` đúng 1 lần và ghi nhật ký `inventory_transactions`.
  - Cập nhật `orders.order_status = 'CANCELLED'`.
  - Xóa `voucher_usages`, giảm `vouchers.used_count` (không âm), khôi phục `voucher_redemptions.status = 'AVAILABLE'`.
  - Ghi `order_status_histories` với note `[SYSTEM] Tự động hủy đơn do quá thời hạn thanh toán chuyển khoản SePay (...)`.

### 10.3. Background Job & Multi-Process Worker
- **Job (`src/jobs/expireSePayOrders.js` — `npm run sepay:expire`):** Dùng SQL Server `sp_getapplock` (`VAMOS_SEPAY_EXPIRATION_WORKER_LOCK`, `@LockMode = 'Exclusive'`, `@LockOwner = 'Session'`, `@LockTimeout = 0`) để bảo đảm nhiều process/worker chạy đồng thời không bao giờ xử lý trùng cùng một đợt; kết hợp tầng khóa dòng `UPDLOCK, ROWLOCK` từng đơn.
- **Worker (`src/workers/sepayExpirationWorker.js` — `npm run sepay:expire:worker`):** Chạy catch-up ngay khi khởi động (xử lý các đơn quá hạn trong lúc app/worker restart) + quét định kỳ (mặc định 60 giây, cấu hình `SEPAY_EXPIRATION_POLL_MS`), có graceful shutdown (`SIGTERM`/`SIGINT`), tự tắt auto-start trong `NODE_ENV=test`.
- **Tích hợp `server.js`:** Khi chạy web server bình thường (`NODE_ENV !== 'test'`), worker chạy nhẹ in-process (tắt được bằng `SEPAY_IN_PROCESS_EXPIRATION=false` nếu chạy container worker riêng).

### 10.4. Xử lý thanh toán đến muộn (Late Payment)
- Khi khách chuyển khoản sau khi đơn đã hết hạn (dù đơn đã được worker chuyển `CANCELLED` hay webhook tới ngay tại thời điểm vừa quá hạn trước khi worker chạy):
  - **Không** đánh dấu `PAID`, **không** tạo đơn mới, **không** hoàn tiền tự động.
  - Lưu đầy đủ giao dịch vào `sepay_transactions` với `order_id`, `processing_status = 'REJECTED'`, `rejection_reason = 'LATE_PAYMENT_MANUAL_REVIEW'`.
  - Ghi dòng cảnh báo `[SEPAY LATE PAYMENT] ... CẦN ADMIN XỬ LÝ THỦ CÔNG` vào `order_status_histories` để Admin nhận diện và đối soát.

### 10.5. Trang QR (`payment.pug`)
- Hiển thị thời gian còn lại (`#payment-countdown`) và thời điểm hết hạn (`#payment-expires-at`).
- Khi backend xác nhận hết hạn/hủy, giao diện tự ẩn khối QR & hướng dẫn chuyển khoản, hiển thị hộp thông báo đơn không còn hiệu lực kèm nút quay về `/account/orders` và `/account/orders/:orderId`.

---

## 11. Rủi ro còn tồn tại & Các bước cần làm trước Production

### Rủi ro còn tồn tại
1. **Chưa chạy SePay Dashboard Test Mode thực tế & Live Webhook:** Chưa có phiên đăng nhập SePay Dashboard và public HTTPS tunnel trong môi trường kiểm thử tự động này.
2. **Quy trình hoàn tiền (Refund) cho đơn `PAID` / giao dịch đến muộn:** Hiện tại hệ thống ghi nhận đầy đủ dữ liệu đối soát (`LATE_PAYMENT_MANUAL_REVIEW`) để Admin xử lý thủ công; cần quy trình vận hành hoàn tiền rõ ràng.

### Hướng dẫn chủ dự án kiểm thử SePay Test Mode & triển khai Production
1. **Chạy SePay Test Mode qua HTTPS tunnel (trước khi lên production):**
   - Khởi chạy web: `npm start` (hoặc `node server.js`).
   - Mở HTTPS tunnel công khai (ví dụ `ngrok http 3000` hoặc `cloudflared tunnel --url http://localhost:3000`).
   - Trên SePay Dashboard, trỏ Webhook URL về `https://<tunnel-host>/webhook/sepay`, chọn sự kiện tiền vào (`in`), kiểm tra kiểu chứng thực khớp `SEPAY_WEBHOOK_AUTH` (`hmac` hoặc `apikey`).
   - Tạo 1 đơn `BANK_TRANSFER` trên web, gửi webhook thử nghiệm từ SePay Test Mode với đúng `accountNumber`, `code` (`payment_code`) và `transferAmount`, sau đó kiểm tra: HTTP 200 `{"success": true}`, bản ghi `PROCESSED` trong `sepay_transactions`, `orders.payment_status = 'PAID'`, và trang QR tự đổi trạng thái.
2. **Triển khai Production:**
   - Sao lưu database production trước khi chạy `node database/init_mssql.js` (áp dụng `010_add_sepay_bank_transfer.sql`).
   - Cấu hình đầy đủ biến môi trường `NODE_ENV=production`, `SEPAY_BANK_CODE`, `SEPAY_BANK_ACCOUNT`, `SEPAY_ACCOUNT_NAME` (hoặc `SEPAY_BANK_ACCOUNT_NAME`), `SEPAY_PAYMENT_PREFIX`, `SEPAY_PAYMENT_EXPIRE_MINUTES`, `SEPAY_WEBHOOK_SECRET` / `SEPAY_WEBHOOK_API_KEY`, `SEPAY_WEBHOOK_AUTH`.
   - Trỏ Webhook URL production về `https://<production-domain>/webhook/sepay` và kiểm thử 1 giao dịch giá trị nhỏ (2.000–10.000đ) để nghiệm thu live end-to-end.
