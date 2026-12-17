# HƯỚNG DẪN CẤU HÌNH SEPAY TEST MODE CÔ LẬP — VAMOS STORE

Tài liệu này mô tả cơ chế cách ly tuyệt đối giữa môi trường **TEST (`NODE_ENV=test`, cổng `3001`, `vamos_store_test_db`)** và **LIVE/DEV (`NODE_ENV=development` / `production`, cổng `3000`, `vamos_store_db`)**.

## 1. Quy tắc cách ly bắt buộc trong mã nguồn

| Thành phần | `NODE_ENV=development` / `production` (Cổng `3000`) | `NODE_ENV=test` (Cổng `3001`) |
|---|---|---|
| **Database** | `vamos_store_db` (hoặc production DB, bảo vệ bởi `db-guard.js`) | `vamos_store_test_db` (`db-guard.js` chặn cứng mọi kết nối tới `vamos_store_db` / production) |
| **Webhook Secret** | `SEPAY_WEBHOOK_SECRET` | **Chỉ** `SEPAY_TEST_WEBHOOK_SECRET` (tuyệt đối không fallback sang LIVE; thiếu → trả `503` fail-closed) |
| **Webhook Auth Mode** | `SEPAY_WEBHOOK_AUTH` | **Chỉ** `SEPAY_TEST_WEBHOOK_AUTH` (`hmac` \| `apikey` \| `either`; mặc định suy từ biến TEST) |
| **Webhook API Key** | `SEPAY_WEBHOOK_API_KEY` | **Chỉ** `SEPAY_TEST_WEBHOOK_API_KEY` (không fallback sang LIVE) |
| **Mã QR VietQR & Tài khoản ngân hàng** | Hiển thị VietQR thật + Tên ngân hàng + Số tài khoản + Chủ tài khoản | **KHÓA HOÀN TOÀN VietQR**, không gọi `vietqr.app`, không hiển thị tài khoản LIVE; chỉ hiển thị banner `TEST MODE – KHÔNG CHUYỂN TIỀN THẬT`, số tiền, thời hạn 15 phút và `payment_code` để mô phỏng trên SePay Test Mode Dashboard |

## 2. Biến môi trường cần tự cấu hình cho TEST

Thêm vào `.env` cục bộ (không commit `.env`, không dùng chung secret với LIVE):

```env
SEPAY_TEST_WEBHOOK_SECRET=your_sepay_test_mode_webhook_hmac_secret
SEPAY_TEST_WEBHOOK_AUTH=hmac
# Tùy chọn nếu SePay Test Mode dùng API Key hoặc muốn khóa cứng số tài khoản test:
# SEPAY_TEST_WEBHOOK_API_KEY=your_sepay_test_mode_api_key
# SEPAY_TEST_BANK_ACCOUNT=your_sepay_test_mode_virtual_account
```

## 3. Quy trình kiểm thử mô phỏng an toàn (sau khi cấu hình secret TEST)

1. Khởi động lại server TEST cổng `3001` (`NODE_ENV=test`, `PORT=3001`). Không cần restart cổng `3000`.
2. Trên **SePay Dashboard**, bật **Test Mode** và cấu hình Webhook URL trỏ tới tunnel của cổng `3001`:
   `https://<your-active-tunnel>/webhook/sepay`
   với sự kiện `In_only`, định dạng `JSON`, phương thức xác thực và Secret khớp `SEPAY_TEST_WEBHOOK_SECRET`.
3. Tạo đơn `BANK_TRANSFER` trên cổng `3001` (hoặc qua URL tunnel), sao chép `payment_code` (`VS...`) và số tiền hiển thị trên trang `TEST MODE – KHÔNG CHUYỂN TIỀN THẬT`.
4. Dùng chức năng **Mô phỏng giao dịch** trên SePay Test Mode Dashboard (không chuyển tiền thật) để xác minh webhook nhận `200 {"success":true}`, lưu `sepay_transactions`, đơn chuyển `PAID` và replay giữ nguyên idempotency.
