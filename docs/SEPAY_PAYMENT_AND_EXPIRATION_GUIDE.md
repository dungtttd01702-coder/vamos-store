# HƯỚNG DẪN KỸ THUẬT SEPAY BANK TRANSFER & PAYMENT EXPIRATION — VAMOS STORE

Tài liệu này mô tả đầy đủ kiến trúc, luồng nghiệp vụ, sơ đồ, API, cơ sở dữ liệu, worker nền, kiểm thử và vận hành cho phân hệ **Thanh toán chuyển khoản ngân hàng SePay (`BANK_TRANSFER`)** và **Tự động hết hạn đơn chưa thanh toán (Payment Expiration)** trong VAMOS STORE.

---

## 1. Luồng Thanh Toán & Hết Hạn (15 Bước Chuẩn Theo Source Code)

1. **Tạo đơn `BANK_TRANSFER` (`POST /checkout`):** Khách hàng chọn `payment_method = 'BANK_TRANSFER'` tại `/checkout`. `checkout.controller.js` validate `payment_method IN ('COD', 'BANK_TRANSFER')` và gọi `orderService.createOrder()`.
2. **Sinh `payment_code` duy nhất (`sepay.service.js`):** Trong cùng SQL Transaction, `generatePaymentCode(transaction)` sinh mã dạng `<SEPAY_PAYMENT_PREFIX><10 chữ số ngẫu nhiên>` (ví dụ `VS1234567890`), kiểm tra trùng trong bảng `orders` và được đảm bảo ở tầng DB bởi filtered unique index `uq_orders_payment_code`.
3. **Trừ kho, áp dụng voucher & tạo QR (`order.service.js` + `checkout.controller.js`):** Trong cùng Transaction: trừ tồn kho với `WITH (UPDLOCK, ROWLOCK)`, ghi `inventory_transactions`, ghi nhận voucher (`voucher_usages`, `vouchers.used_count`, `voucher_redemptions`), xóa giỏ hàng và redirect tới `GET /checkout/payment/:orderId`. Trang QR gọi `sepayService.buildPaymentInstructions(order, dbNow)` tạo URL VietQR `https://vietqr.app/img?acc=...&bank=...&amount=...&des=...` lấy **tuyệt đối** `orders.total_amount` từ DB (không tin giá trị frontend).
4. **Khách hàng chuyển khoản:** Khách quét VietQR hoặc nhập đúng số tài khoản, số tiền và nội dung chuyển khoản chứa `payment_code` trước thời điểm hết hạn.
5. **SePay gửi Webhook (`POST /webhook/sepay`):** Endpoint được gắn trong `src/app.js` **trước** `express.json()`, `express.urlencoded()`, session và CSRF, sử dụng `express.raw({ type: 'application/json', limit: '100kb' })`.
6. **Server xác thực Webhook (`sepay.service.js#verifyWebhookSignature`):**
   - Chế độ `hmac`: tính `HMAC_SHA256(timestamp + "." + rawBody, SEPAY_WEBHOOK_SECRET)` trên raw bytes gốc, so sánh bằng `crypto.timingSafeEqual()`, chặn replay ngoài khung `±300` giây (`X-SePay-Signature`, `X-SePay-Timestamp`).
   - Chế độ `apikey`: so sánh constant-time header `Authorization: Apikey <SEPAY_WEBHOOK_API_KEY>`.
   - Chế độ `either`: chấp nhận một trong hai phương thức khi cả hai đều cấu hình.
   - **Fail-closed:** Không cấu hình hợp lệ → trả `503`; sai/thiếu chữ ký hoặc quá hạn timestamp → trả `401`.
7. **Đối soát giao dịch (`sepay.service.js#processIncomingTransaction`):**
   - Chiếm quyền xử lý giao dịch bằng `INSERT INTO sepay_transactions` (ràng buộc `UNIQUE(sepay_transaction_id)` chống trùng lặp ngay ở tầng DB).
   - Kiểm tra tuần tự: `transferType === 'in'` (nếu `'out'` → `IGNORED`), `accountNumber === SEPAY_BANK_ACCOUNT`, tìm `orders WITH (UPDLOCK, ROWLOCK) WHERE payment_code = @code`, `payment_method === 'BANK_TRANSFER'`, đơn chưa `CANCELLED`, chưa `PAID`, chưa quá hạn (`db_now < created_at + paymentExpireMinutes`), và `transferAmount === orders.total_amount`.
8. **Cập nhật `PAID`:** Nếu hợp lệ, cập nhật `orders.payment_status = 'PAID'`, ghi `order_status_histories`, cập nhật `sepay_transactions.processing_status = 'PROCESSED'`, commit transaction và trả `HTTP 200 {"success": true}`.
9. **Polling Frontend (`payment.pug`):** Trang QR gọi `GET /checkout/payment/:orderId/status` mỗi 4 giây (và hỗ trợ nút **Kiểm tra trạng thái** thủ công). Khi nhận `paid: true`, giao diện chuyển ngay sang trạng thái thành công và dừng toàn bộ timer/polling.
10. **Đơn hết hạn sau thời gian cấu hình:** Hạn thanh toán tính hoàn toàn theo DB: `orders.created_at + SEPAY_PAYMENT_EXPIRE_MINUTES` (mặc định `15` phút) so với `SYSUTCDATETIME()`. Đồng hồ đếm ngược trên trình duyệt chỉ mang tính hiển thị; khi chạm `00:00` sẽ gọi API đồng bộ trạng thái thật từ backend.
11. **Background Worker (`src/jobs/expireSePayOrders.js` & `src/workers/sepayExpirationWorker.js`):** Quét các đơn `BANK_TRANSFER` + `UNPAID` + `PENDING` đã quá hạn. Dùng SQL Server `sp_getapplock` (`VAMOS_SEPAY_EXPIRATION_WORKER_LOCK`) để nhiều process/container không chạy trùng.
12. **Hủy đơn quá hạn (`orderService.expireSingleBankTransferOrder`):** Khóa dòng đơn `WITH (UPDLOCK, ROWLOCK)` trong SQL Transaction, xác nhận lại cả 4 điều kiện hết hạn rồi mới hủy.
13. **Khôi phục kho và voucher:** Tái sử dụng 100% `orderService._executeCancellation()`: hoàn `product_variants.stock_quantity` đúng 1 lần, ghi `inventory_transactions`, xóa `voucher_usages`, giảm `vouchers.used_count`, khôi phục `voucher_redemptions.status = 'AVAILABLE'`, ghi `order_status_histories` với `changed_by = order.user_id` (FK hợp lệ, không dùng user ID giả) và ghi chú `[SYSTEM]`.
14. **Xử lý giao dịch đến muộn (Late Payment):** Nếu khách chuyển khoản sau khi đơn đã hết hạn (dù worker đã hủy hay chưa kịp hủy), webhook **không** đánh dấu `PAID`, **không** tạo đơn mới, **không** hoàn tiền tự động; ghi nhận `sepay_transactions` với `processing_status = 'REJECTED'`, `rejection_reason = 'LATE_PAYMENT_MANUAL_REVIEW'` và ghi chú `[SEPAY LATE PAYMENT] ... CẦN ADMIN XỬ LÝ THỦ CÔNG` vào `order_status_histories`.
15. **Admin đối soát thủ công:** Admin tra cứu bảng `sepay_transactions` (`rejection_reason = 'LATE_PAYMENT_MANUAL_REVIEW'`) kết hợp lịch sử đơn hàng để liên hệ khách hàng hoàn tiền hoặc xử lý thủ công theo quy trình vận hành.

---

## 2. Sơ Đồ Kỹ Thuật

### 2.1. Sequence Diagram — Đặt hàng `BANK_TRANSFER`, Webhook & Polling

```mermaid
sequenceDiagram
    actor Customer
    participant Web as Express App (checkout)
    participant DB as SQL Server (orders & sepay_transactions)
    participant SePay as SePay Webhook

    Customer->>Web: POST /checkout (payment_method=BANK_TRANSFER)
    Web->>DB: BEGIN TX -> lock variants -> deduct stock -> apply voucher -> INSERT orders (payment_code, UNPAID) -> COMMIT
    Web-->>Customer: 302 /checkout/payment/:orderId
    Customer->>Web: GET /checkout/payment/:orderId
    Web->>DB: SELECT order + SYSUTCDATETIME()
    Web-->>Customer: Render VietQR (DB total_amount, payment_code, expiresAt)

    loop Polling every 4s (or Manual Check)
        Customer->>Web: GET /checkout/payment/:orderId/status
        Web->>DB: SELECT order WHERE id=@id AND user_id=@uid
        Web-->>Customer: { paid: false, expired: false, remainingSeconds }
    end

    SePay->>Web: POST /webhook/sepay (raw JSON + HMAC/API Key)
    Web->>Web: verifyWebhookSignature(rawBody, headers)
    Web->>DB: BEGIN TX -> INSERT sepay_transactions (UNIQUE txn_id) -> SELECT orders WITH (UPDLOCK, ROWLOCK)
    Web->>DB: Validate account, amount, UNPAID, not cancelled, not expired -> UPDATE orders SET payment_status='PAID' -> COMMIT
    Web-->>SePay: HTTP 200 {"success": true}

    Customer->>Web: GET /checkout/payment/:orderId/status
    Web-->>Customer: { paid: true, paymentStatus: "PAID" }
```

### 2.2. Activity Diagram — Background Worker Hết Hạn Đơn & Xử Lý Đến Muộn

```mermaid
flowchart TD
    A["Worker Start / Interval Tick"] --> B["sp_getapplock(VAMOS_SEPAY_EXPIRATION_WORKER_LOCK)"]
    B -->|Không lấy được lock| Z["Bỏ qua lượt chạy (skippedDueToLock=true)"]
    B -->|Giữ lock thành công| C["Quét orders: BANK_TRANSFER + UNPAID + PENDING + created_at + expireMinutes <= SYSUTCDATETIME()"]
    C --> D{"Còn đơn quá hạn?"}
    D -->|Không| E["sp_releaseapplock & kết thúc"]
    D -->|Có| F["BEGIN TX -> SELECT orders WITH (UPDLOCK, ROWLOCK)"]
    F --> G{"Vẫn UNPAID & PENDING & quá hạn?"}
    G -->|Không| H["COMMIT no-op (Skip)"] --> D
    G -->|Có| I["_executeCancellation(): Hoàn kho + inventory_transactions + hoàn voucher + order_status=CANCELLED + history [SYSTEM]"]
    I --> J["COMMIT TX"] --> D
```

### 2.3. State Diagram — Trạng Thái Thanh Toán & Đơn Hàng `BANK_TRANSFER`

```mermaid
stateDiagram-v2
    [*] --> PENDING_UNPAID: Tạo đơn BANK_TRANSFER (trừ kho & voucher)
    PENDING_UNPAID --> PENDING_PAID: Webhook SePay hợp lệ (trong hạn)
    PENDING_UNPAID --> CANCELLED_UNPAID: Khách/Admin hủy HOẶC quá hạn 15p (Worker hoàn kho & voucher)
    PENDING_PAID --> CONFIRMED_PAID: Admin xác nhận
    CONFIRMED_PAID --> PROCESSING_PAID: Admin đóng gói
    PROCESSING_PAID --> SHIPPING_PAID: Admin giao hàng
    SHIPPING_PAID --> COMPLETED_PAID: Admin hoàn tất (ghi nhận doanh thu & tích điểm VAMOS CLUB)
    CANCELLED_UNPAID --> CANCELLED_UNPAID: Webhook đến muộn (Lưu LATE_PAYMENT_MANUAL_REVIEW, KHÔNG chuyển PAID)
```

---

## 3. Tài Liệu API

| Endpoint | Method | Xác thực | Request / Validation | Response & Error Handling |
| :--- | :---: | :--- | :--- | :--- |
| `/checkout` | `POST` | Customer (`requireCustomer`) + CSRF | Form body: `recipient_name` (2–100 ký tự), `recipient_phone` (SĐT VN 10 số), `full_address` (hoặc `detail_address`/`address_line`+`ward`+`district`+`province`), `customer_note`, `voucher_code`, `payment_method` (`COD` \| `BANK_TRANSFER`, default `COD`). | Thành công: `302` → `/checkout/success/:orderId` (`COD`) hoặc `/checkout/payment/:orderId` (`BANK_TRANSFER`). Lỗi validation/tồn kho/voucher: render lại `/checkout` kèm `error_msg` và giữ dữ liệu form. |
| `/checkout/payment/:orderId` | `GET` | Customer (`requireCustomer`, owner-only) | Path param `orderId` nguyên dương. Kiểm tra `orders.user_id === session.user.id`. | `200` HTML trang VietQR (`payment.pug`) tính `expiresAt` từ `SYSUTCDATETIME()`. Đơn `COD` → `302 /checkout/success/:orderId`. Không tồn tại / khác chủ sở hữu → `404`. |
| `/checkout/payment/:orderId/status` | `GET` | Customer (`requireCustomer`, owner-only) | Path param `orderId` nguyên dương. Read-only, không nhận body cập nhật trạng thái. | `200` (`Cache-Control: no-store`) `{ success: true, data: { orderId, orderCode, paymentMethod, paymentStatus, orderStatus, paid, cancelled, expired, expiresAt, remainingSeconds, expireMinutes } }`. Lỗi: `400` (ID sai), `401`/`302` (chưa đăng nhập), `404` (không tìm thấy / khác chủ), `500` (lỗi hệ thống). |
| `/webhook/sepay` | `POST` | HMAC-SHA256 (`X-SePay-Signature`, `X-SePay-Timestamp`, ±300s) hoặc `Authorization: Apikey <key>` (No CSRF, `express.raw` limit `100kb`) | Raw JSON body (`id`, `gateway`, `transactionDate`, `accountNumber`, `code`, `content`, `transferType`, `transferAmount`, `referenceCode`). | `200 {"success": true}` (đã `PROCESSED`, `DUPLICATE`, `IGNORED`, hoặc `REJECTED` đã lưu đối soát). `401` (thiếu/sai chữ ký/API key/hết hạn timestamp), `503` (chưa cấu hình auth), `400` (raw body rỗng / JSON hoặc payload sai), `500` (lỗi DB tạm thời để SePay retry). |

---

## 4. Quy Tắc Nghiệp Vụ Cốt Lõi

- **Không tin frontend:** Số tiền QR lấy từ `orders.total_amount`; thời điểm hết hạn lấy từ `orders.created_at + SEPAY_PAYMENT_EXPIRE_MINUTES` so với `SYSUTCDATETIME()`.
- **Bảo vệ đơn đã thanh toán:** Không cho phép khách hoặc Admin hủy đơn `BANK_TRANSFER` đã `PAID` theo luồng thông thường (chặn ở `orderService._assertNotPaidBankTransfer`).
- **Bảo vệ doanh thu & điểm thưởng:** Admin không thể chuyển đơn `BANK_TRANSFER` còn `UNPAID` sang `COMPLETED`. Báo cáo doanh thu và tích điểm VAMOS CLUB chỉ tính đơn `order_status = 'COMPLETED' AND payment_status = 'PAID'`.
- **Idempotency tuyệt đối:** `sepay_transactions.sepay_transaction_id` là `UNIQUE`, kết hợp `uq_sepay_transactions_order_processed` đảm bảo mỗi đơn chỉ được xác nhận thanh toán thành công đúng 1 lần.

---

## 5. Vận Hành Worker, Triển Khai & Troubleshooting

### Biến môi trường
- `SEPAY_BANK_CODE`, `SEPAY_BANK_ACCOUNT`, `SEPAY_ACCOUNT_NAME` *(hoặc `SEPAY_BANK_ACCOUNT_NAME`)*
- `SEPAY_PAYMENT_PREFIX` (2–8 ký tự chữ/số in hoa, mặc định `VS`)
- `SEPAY_WEBHOOK_SECRET`, `SEPAY_WEBHOOK_API_KEY`, `SEPAY_WEBHOOK_AUTH` (`hmac` | `apikey` | `either`)
- `SEPAY_PAYMENT_EXPIRE_MINUTES` (mặc định `15`)
- `SEPAY_IN_PROCESS_EXPIRATION` (`false` nếu chạy worker độc lập), `SEPAY_EXPIRATION_POLL_MS` (mặc định `60000`)

### Lệnh chạy Worker
```bash
npm run sepay:expire         # Chạy 1 lượt quét thủ công / cron
npm run sepay:expire:worker  # Chạy worker thường trực (startup catch-up + interval)
```

### Troubleshooting thường gặp
- **`Invalid column name 'payment_code'`:** Database đang kết nối chưa chạy migration `010`. Sao lưu DB rồi chạy `node database/init_mssql.js`.
- **Webhook trả `401`:** Kiểm tra đồng bộ múi giờ máy chủ (timestamp lệch quá ±300s), đúng `SEPAY_WEBHOOK_AUTH` (`hmac` vs `apikey`), và không để reverse proxy chỉnh sửa raw JSON body.
- **Webhook trả `200` nhưng đơn vẫn `UNPAID`:** Kiểm tra cột `processing_status` và `rejection_reason` trong `sepay_transactions` (`ACCOUNT_MISMATCH`, `AMOUNT_MISMATCH`, `ORDER_NOT_FOUND`, `ORDER_CANCELLED`, `LATE_PAYMENT_MANUAL_REVIEW`).

---

## 6. Trạng Thái Kiểm Thử (Minh Bạch)

- **Đã kiểm thử (PASS):** Unit (`test_sepay_unit.js` 7/7), Integration (`test_sepay_integration.js` 16/16), Payment Expiration & Late Payment (`test_sepay_expiration.js` 10/10 nhóm — 14/14 kịch bản), Playwright E2E (`test_sepay_e2e_playwright.js` 3/3).
- **Chưa kiểm thử:** Gửi webhook từ **SePay Dashboard Test Mode** qua HTTPS công khai và **giao dịch ngân hàng thật (Live)**. Xem chi tiết tại [SEPAY_FINAL_ACCEPTANCE_REPORT.md](SEPAY_FINAL_ACCEPTANCE_REPORT.md).
