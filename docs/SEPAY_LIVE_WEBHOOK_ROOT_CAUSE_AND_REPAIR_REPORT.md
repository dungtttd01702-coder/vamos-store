# BÁO CÁO ĐIỀU TRA NGUYÊN NHÂN & KHẮC PHỤC SỰ CỐ SEPAY LIVE WEBHOOK

> **Dự án:** VAMOS STORE  
> **Thời điểm điều tra & khắc phục:** 14/12/2026 (UTC+7)  
> **Giao dịch sự cố:** SePay Transaction ID `107354914` — Đơn hàng `VAM261214-2818` (Order ID `345`, `350,000 VND`, `VS1400354905`)  
> **Nguyên tắc bảo toàn:** Không in secret/API key/số tài khoản đầy đủ/dữ liệu người chuyển; không sửa `.env`; không tự ý cập nhật `PAID` bằng SQL; không thực hiện thêm giao dịch tiền thật; không commit/push/merge.

---

## 1. Tổng kết sự cố

- Khách hàng đã chuyển khoản ngân hàng thật `350,000 VND` qua `MBBank` vào lúc `2026-12-14 01:41:00` (UTC+7), nội dung chứa đúng 1 mã thanh toán `VS1400354905` (trước thời hạn `01:54:28 14/12/2026`).
- SePay ghi nhận giao dịch tiền vào (`id = 107354914`, `code = null`, `transferType = "in"`, `transferAmount = 350000`, `referenceCode = "FT26348780567001"`), báo gửi webhook 2 lần (`~01:41:59` và `~01:43:00`) nhưng xác thực thanh toán thất bại và đơn hàng không chuyển sang `PAID`.
- **Kết quả điều tra cốt lõi:**
  1. Đơn hàng `VAM261214-2818` (`id = 345`) **nằm trên `vamos_store_test_db`** (tạo qua server kiểm thử cổng `3001` sau tunnel Cloudflare), **không tồn tại trên `vamos_store_db`**.
  2. **Không có bản ghi nào của giao dịch `107354914` trong `sepay_transactions`** ở cả hai database `vamos_store_db` và `vamos_store_test_db`, và log của cả hai server cổng `3000` & `3001` **không ghi nhận** lời gọi `POST /webhook/sepay` nào từ SePay tại `01:41:59` và `01:43:00`.
  3. Toàn bộ lỗi mã nguồn về trích xuất `payment_code` khi `code = null`, đối chiếu `code` vs `content`, kiểm tra `transactionDate` (UTC+7 → UTC) so với cửa sổ hết hạn, structured logging có `correlationId`, và cơ chế đối soát an toàn khi replay `REJECTED (NO_PAYMENT_CODE)` đã được sửa hoàn chỉnh và kiểm chứng qua 8 bộ kiểm thử tự động + kiểm thử E2E qua Cloudflare HTTPS tunnel trên `vamos_store_test_db`.

---

## 2. Bằng chứng Webhook thực tế

| Hạng mục | Trạng thái thực tế đã xác minh |
|---|---|
| **Server cổng 3000** | `NODE_ENV=development` → kết nối `vamos_store_db`. Log `task-24355.log`: **0** request `/webhook/sepay`. |
| **Server cổng 3001** | `NODE_ENV=test` → kết nối `vamos_store_test_db`. Log `task-24377.log`: chỉ có 1 dòng `MISSING_SIGNATURE` từ probe nội bộ lúc `01:35:55`; **0** request tại `01:41:59` và `01:43:00`. |
| **Cloudflare Quick Tunnel** | `https://vector-revenue-tension-definitely.trycloudflare.com` → trỏ vào `http://127.0.0.1:3001` (`vamos_store_test_db`). |
| **URL mà SePay thực sự gọi ở 2 lần gửi `01:41:59` & `01:43:00`** | **NOT VERIFIED** — cần lấy trực tiếp từ mục **Delivery Logs** trên SePay Dashboard. |
| **HTTP Response / HMAC Result từ 2 lần gọi của SePay** | **NOT VERIFIED** — không có request đi vào controller `sepay.controller.js` tại 2 mốc thời gian này (nhiều khả năng SePay gọi URL khác, hoặc gửi `Content-Type` không khớp `application/json`, hoặc thất bại xác thực/kết nối trước khi vào handler). |

---

## 3. Phân tích nguyên nhân gốc (Root Cause)

1. **Live/Test Routing (Nghiêm trọng):**
   - Đơn hàng `VAM261214-2818` (`id = 345`) được tạo trên môi trường test (`port 3001` / `vamos_store_test_db` qua Cloudflare Quick Tunnel), trong khi chuyển khoản ngân hàng lại là giao dịch **Live (tiền thật)**.
   - Không được phép dùng `vamos_store_test_db` để xử lý giao dịch Live, và không được phép chuyển thủ công bản ghi giữa hai database.
2. **Authentication & Delivery Visibility:**
   - Khi chạy với `NODE_ENV=test`, `morgan('dev')` bị tắt và `sepay.controller.js` trước đây không ghi log có `correlationId` cho request đến với `Content-Type` lạ hoặc body không phải Buffer (`400`), khiến việc truy vết delivery log khó khăn.
   - Chưa thể xác nhận Secret Key / phương thức xác thực trên SePay Dashboard có khớp `SEPAY_WEBHOOK_SECRET` trên server hay không (`NOT VERIFIED`).
3. **Payment Code Recognition (`code = null` trong Flat JSON):**
   - SePay trả về `code: null` và đặt `VS1400354905` bên trong chuỗi phẳng `content: "MBVCB....VS1400354905...."`.
   - Phiên bản trước thiếu bước kiểm tra ranh giới token nghiêm ngặt (`(?<![A-Z0-9])...(?![A-Z0-9])`), chưa từ chối chuỗi chứa nhiều mã khác nhau (`AMBIGUOUS_PAYMENT_CODE`), chưa đối chiếu mâu thuẫn giữa `code` và `content` (`PAYMENT_CODE_MISMATCH`), và chưa lưu lại `payment_code` đã trích xuất vào cột `sepay_transactions.payment_code`.
4. **Transaction Date vs Expiration Window:**
   - Logic cũ chỉ so sánh `dbNowMs >= expiresAtMs`, có thể từ chối nhầm giao dịch đã chuyển **đúng hạn** (`01:41` < `01:54`) nếu webhook retry đến sau `01:54`.
5. **Duplicate / Rejected Transaction Reconciliation:**
   - Khi một giao dịch trước đó bị lưu `REJECTED (NO_PAYMENT_CODE)` với `order_id IS NULL`, lần replay hợp lệ sau đó trước đây bị trả `DUPLICATE` ngay lập tức mà không có cơ chế đối soát nguyên tử bảo toàn audit trail.

---

## 4. Các file đã sửa

| File | Thay đổi chính |
|---|---|
| `src/routes/webhook.routes.js` | Mở rộng `express.raw({ type: ['application/json', 'application/*+json'], limit: '100kb' })`, giữ nguyên vị trí gắn trước `express.json()`, session và CSRF trong `src/app.js:40`. |
| `src/controllers/sepay.controller.js` | Bổ sung `correlationId`, `receivedAt`, `durationMs`, `httpStatus`, `signaturePresent`, `timestampPresent`, `apiKeyPresent`, `hmacValid`, `outcome`, `reason` dạng JSON structured log cho mọi trạng thái (`400/401/503/200/500`); tuyệt đối không log raw body, secret, signature hay dữ liệu cá nhân. |
| `src/services/sepay.service.js` | - Thêm `extractPaymentCode({ code, content })`: escape `SEPAY_PAYMENT_PREFIX`, đúng 10 chữ số, ranh giới `(?<![A-Z0-9])...(?![A-Z0-9])`, không quét `description`, từ chối `AMBIGUOUS_PAYMENT_CODE` và `PAYMENT_CODE_MISMATCH`.<br>- Thêm `isTransactionWithinWindow()`: ưu tiên `transactionDate` (UTC+7 → UTC) khi hợp lý so với `created_at` và `dbNow`, cho phép retry đúng hạn khi đơn còn `PENDING`/`UNPAID`, từ chối giao dịch quá hạn thật sự (`LATE_PAYMENT_MANUAL_REVIEW`).<br>- Thêm `_handleDuplicateTransaction()`: bảo toàn 100% UNIQUE index và dữ liệu lịch sử; không xử lý lại `PROCESSED`/`IGNORED`; chỉ cho phép đối soát nguyên tử (`UPDLOCK, ROWLOCK`) khi bản ghi cũ là `REJECTED` với `rejection_reason = 'NO_PAYMENT_CODE'` và `order_id IS NULL`, ghi rõ audit trail `RECONCILED_FROM_NO_PAYMENT_CODE` + lịch sử đơn hàng. |
| `tests/test_sepay_unit.js` | Bổ sung `UNIT-09` (`CODE-01`..`CODE-10`), `UNIT-10` (`transactionDate` UTC+7→UTC, delayed retry, boundary, late payment), `UNIT-11` (HMAC future timestamp > +300s, non-numeric timestamp, JSON whitespace raw bytes). |
| `tests/test_sepay_integration.js` | Bổ sung `TC23` (flat JSON `code=null` trích từ `content` → `PAID`) và `TC24` (replay giao dịch `REJECTED (NO_PAYMENT_CODE)` → đối soát nguyên tử `PROCESSED` + `PAID` + replay lần 3 idempotent `DUPLICATE`). |

---

## 5. Trạng thái Database

| Database | Đơn `VAM261214-2818` (`id=345`) | Bảng `sepay_transactions` (`id=107354914`) | Ghi chú |
|---|---|---|---|
| `vamos_store_db` (Development) | **Không tồn tại** | **0 bản ghi** | Hoàn toàn sạch, không bị ảnh hưởng bởi kiểm thử. |
| `vamos_store_test_db` (Test) | **Tồn tại (`id=345`, `VS1400354905`, `350,000 VND`)**.<br>• Trước 01:54:28: `PENDING / UNPAID`.<br>• Sau 01:56:34 (khi quá hạn 15 phút): tự động chuyển `CANCELLED / UNPAID` bởi expiration job trong lần chạy test `EXP-08`. | **0 bản ghi** | Không sửa tay SQL, không xóa dữ liệu, không tạo migration mới (Migration `010` giữ nguyên). |

---

## 6. Kết quả kiểm thử thực tế

| # | Bộ kiểm thử | Lệnh thực thi | Kết quả |
|---|---|---|---|
| 1 | CSS Build | `npm.cmd run build:css` | **PASS** (`1191ms`) |
| 2 | Pug Validation | `node tests/validate_pug.js` | **44/44 PASS** |
| 3 | SePay Unit | `node tests/test_sepay_unit.js` | **11/11 PASS** *(gồm `UNIT-09..11`)* |
| 4 | SePay Integration | `node tests/test_sepay_integration.js` | **18/18 PASS** *(gồm `TC23`, `TC24`)* |
| 5 | SePay Payment Expiration | `node tests/test_sepay_expiration.js` | **10/10 PASS (14 cases)** |
| 6 | Migration Schema Parity | `node tests/test_migration_schema_parity.js` | **4/4 PASS** |
| 7 | Regression Suite | `node tests/regression_suite.js` | **118/118 PASS** |
| 8 | SePay Playwright E2E | `node tests/test_sepay_e2e_playwright.js` | **3/3 PASS** |
| 9 | Isolated Tunnel E2E (Synthetic HMAC + flat JSON `code=null`) | `POST https://vector-revenue-tension-definitely.trycloudflare.com/webhook/sepay` → port `3001` → `vamos_store_test_db` | **PASS** (`200 {"success":true}`, `PAID` + `PROCESSED` + `VS...` trích từ `content`, replay lần 2 `DUPLICATE`, 1 bản ghi duy nhất, đã dọn sạch dữ liệu synthetic) |

---

## 7. Trạng thái giao dịch thật `107354914`

- **Trạng thái hiện tại:** **CHƯA ĐỐI SOÁT — CẦN ADMIN XỬ LÝ THỦ CÔNG (Hoàn tiền / Đối soát thủ công).**
- **Lý do có bằng chứng:**
  1. Giao dịch tiền thật `107354914` (`350,000 VND`) không tương ứng với bất kỳ đơn hàng nào trong `vamos_store_db`, mà chỉ khớp `VS1400354905` của đơn test `#345` trên `vamos_store_test_db` (hiện đã `CANCELLED / UNPAID` sau khi quá hạn 15 phút).
  2. Chưa có bản ghi nào của `107354914` trong `sepay_transactions` ở cả hai database.
  3. Không tự động cập nhật `PAID` bằng SQL và không replay giao dịch Live vào `vamos_store_test_db`.

---

## 8. Những mục `NOT VERIFIED`

1. **SePay Dashboard Delivery Logs** tại `01:41:59` và `01:43:00` (URL đích thực tế, HTTP status code và response body SePay nhận được).
2. **Cấu hình SePay Dashboard (Live & Test Mode):** trạng thái Active, URL webhook, tài khoản nhận, `In_only`, `application/json`, chế độ `HMAC-SHA256` vs `API Key`, độ khớp `Secret Key`, và cấu trúc mã thanh toán `VS` + 10 chữ số.
3. **SePay Live Webhook & SePay Test Mode Webhook thật** gửi từ máy chủ SePay.

---

## 9. Hướng dẫn thao tác tiếp theo của người dùng trên SePay Dashboard

1. **Kiểm tra Delivery Logs** của giao dịch `107354914` trên SePay Dashboard để xem chính xác URL, HTTP status và lý do lỗi ở 2 lần gửi `01:41:59` & `01:43:00`.
2. **Bật nhận diện mã thanh toán (`Cấu hình Công ty → Cấu hình chung → Cấu trúc mã thanh toán`):**
   - Bật Active, Prefix = `VS`, Suffix min = `10`, Suffix max = `10`, kiểu ký tự = Chỉ chữ số.
3. **Tách biệt tuyệt đối môi trường Live và Test Mode:**
   - **Test Mode** trỏ vào tunnel test (`https://vector-revenue-tension-definitely.trycloudflare.com/webhook/sepay` → `vamos_store_test_db`) và chỉ dùng giao dịch mô phỏng trên Test Mode.
   - **Live Webhook** chỉ trỏ vào domain production HTTPS kết nối database thật khi triển khai thực tế — **không** trỏ Live Webhook vào tunnel test DB.
4. **Kiểm tra xác thực Webhook:** đảm bảo phương thức xác thực trên Dashboard khớp `.env` (`HMAC-SHA256` với `SEPAY_WEBHOOK_SECRET`, hoặc `API Key` với `SEPAY_WEBHOOK_API_KEY` + `SEPAY_WEBHOOK_AUTH=apikey`), và kiểm tra cấu hình `bank_account_ids` / `bank_mode=all` nếu dùng HMAC.
5. **Xử lý giao dịch thật `107354914` (`350,000 VND`):** đối chiếu sao kê ngân hàng và tự quyết định hoàn tiền hoặc xử lý thủ công theo quy trình nội bộ (không sửa SQL trực tiếp trên `vamos_store_test_db`).

---

## 10. Cập nhật nghiệm thu SePay Test Mode thực tế (Phase 1 – Phase 3.3, 14/12/2026)

Sau khi triển khai cách ly tuyệt đối TEST/LIVE (`SEPAY_TEST_WEBHOOK_SECRET`, `SEPAY_TEST_WEBHOOK_AUTH=hmac`, khóa hoàn toàn VietQR & tài khoản LIVE ở `NODE_ENV=test`) và cấu hình suffix 10 chữ số cho prefix `VS` trên SePay Test Mode Dashboard:

- **End-to-End transaction `61424`:** **PASS** — Delivery `#97411` (`2026-12-14 04:18:31`, `SB1D50F69E2103`, `VS1950382032`, `290,000 VND`, `correlationId: da25430e-ddaa-4ac3-b69a-2e5637bb0ca6`) nhận `HTTP 200 {"success":true}` trong `27ms`.
- **HMAC-SHA256:** **PASS** — `hmacValid: true`, `authMethod: "hmac"`.
- **Database persistence & order `PAID`:** **PASS** — `sepay_transactions.id = 163` (`PROCESSED`, `order_id = 417`), đơn `VAM261214-3867` (`id = 417`) tự động cập nhật `payment_status = PAID` với đúng 1 dòng lịch sử xác nhận (`order_status_histories.id = 709`).
- **Application-level idempotency:** **PASS** — Đã xác minh ở `TC14` (`test_sepay_integration.js`) và kiểm thử gửi lặp synthetic qua Cloudflare HTTPS tunnel (`DUPLICATE / ALREADY_PROCESSED`, 1 bản ghi duy nhất).
- **SePay Dashboard duplicate delivery:** **NOT VERIFIED** — Kiểm tra `Lịch sử gửi` trên SePay Test Mode chỉ có đúng **1 delivery (`#97411`)** cho giao dịch `61424`. *(Tách biệt rõ ràng, không gộp với kết quả Application-level idempotency.)*
