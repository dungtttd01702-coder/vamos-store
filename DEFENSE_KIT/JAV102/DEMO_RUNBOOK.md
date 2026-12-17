# DEMO RUNBOOK — HƯỚNG DẪN TRÌNH DIỄN TRỰC TIẾP VAMOS STORE (JAV102)

Tất cả câu lệnh dưới đây được lấy trực tiếp từ `package.json`, `.env.example` và mã nguồn thực tế trong `C:\Users\Admin\Desktop\dự án JAV`.

---

## 1. Chuẩn bị môi trường & Mở dự án

1. **Mở dự án trong VS Code:**
   - Chọn `File → Open Folder...` → chọn `C:\Users\Admin\Desktop\dự án JAV`.
   - Mở Terminal tích hợp (PowerShell) tại thư mục gốc dự án.
2. **Kiểm tra runtime (đã xác minh trên máy hiện tại: Node `v24.21.0`):**
   ```powershell
   node -v
   npm -v
   ```
3. **Cài đặt dependencies (chỉ cần chạy nếu chưa có `node_modules`):**
   ```powershell
   npm install
   ```
4. **Cấu hình biến môi trường từ tệp mẫu `.env.example`:**
   - Sao chép `.env.example` thành `.env` (nếu chưa có) và điền thông tin SQL Server cục bộ (`DB_SERVER=127.0.0.1`, `DB_PORT=1433`, `DB_USER`, `DB_PASSWORD`, `DB_NAME=vamos_store_db`, `PORT=3000`, `NODE_ENV=development`, `SESSION_SECRET`).
   - **Lưu ý bảo mật:** Không mở tệp `.env` khi đang chia sẻ màn hình; không lưu mật khẩu thật vào tài liệu.

---

## 2. Kiểm tra SQL Server, Schema & Migrations

1. Đảm bảo dịch vụ **SQL Server** đang chạy trên cổng `1433`.
2. Nếu cần khởi tạo mới hoặc đồng bộ database phát triển `vamos_store_db` (chỉ chạy khi DB chưa có dữ liệu):
   ```powershell
   node database/init_mssql.js
   ```
3. Seed dữ liệu mẫu khi cần (chỉ chạy trên `development` / `test`, tự động bỏ qua khi `NODE_ENV=production`):
   ```powershell
   node database/seed_products.js
   node database/seed_customer.js
   node database/seed_vouchers.js
   ```
   *(Ghi chú: `database/seed_customer.js` tạo tài khoản khách hàng phát triển `khachhang@vamos.vn`; mật khẩu phát triển cục bộ xem trong `database/seed_customer.js` hoặc cấu hình `.env` của máy, không ghi công khai trong tài liệu này. Tài khoản Admin phát triển là `admin@vamos.vn` cấu hình qua biến `ADMIN_DEFAULT_PASSWORD`.)*

---

## 3. Khởi động ứng dụng & Kiểm tra Health

Chạy ứng dụng bằng lệnh chính thức trong `package.json`:
```powershell
node server.js
```
*(Hoặc `npm.cmd start` / `npm.cmd run dev` trên Windows PowerShell — lưu ý máy hiện tại có PowerShell ExecutionPolicy chặn `npm.ps1`, vì vậy hãy dùng trực tiếp `node server.js` hoặc `npm.cmd` để tránh lỗi khi đang chiếu màn hình.)*

Kiểm tra nhanh trong trình duyệt hoặc PowerShell:
- `http://localhost:3000/health/live` → phải trả `200 OK` (tiến trình sống).
- `http://localhost:3000/health/ready` → phải trả `200 OK` (SQL Server kết nối sẵn sàng).

---

## 4. Kịch bản trình diễn trực tiếp (4–5 phút)

### Luồng 1 — Khách vãng lai (Guest) (~45 giây)
1. Mở `http://localhost:3000/` → chỉ phần Banner, sản phẩm nổi bật, tìm kiếm realtime trên header, nút đổi giao diện sáng/tối và ngôn ngữ VI/EN.
2. Vào `/products` → lọc theo Danh mục / Giới tính / Size EU / Khoảng giá.
3. Mở 1 sản phẩm chi tiết → đổi màu sắc & size để chứng minh số lượng tồn kho cập nhật theo từng SKU → nhấn **Thêm vào giỏ hàng** (lưu trong Session).

### Luồng 2 — Khách hàng (Customer) & Đặt hàng COD / SePay (~2 phút)
1. Vào `/auth/login` → đăng nhập bằng tài khoản demo khách hàng (`khachhang@vamos.vn`).
2. Vào `/cart` → chứng minh giỏ hàng tạm đã tự động gộp vào tài khoản, hiển thị thanh tiến độ miễn phí vận chuyển và ô áp dụng Voucher.
3. Nhấn **TIẾN HÀNH THANH TOÁN** → vào `/checkout`:
   - Chọn địa chỉ nhận hàng, nhập voucher hợp lệ (nếu có).
   - **Phương thức 1 (COD):** Đặt hàng → hệ thống trừ kho trong SQL Transaction → chuyển sang trang chi tiết đơn hàng (`/account/orders/:id`) với trạng thái `PENDING / UNPAID`.
   - **Phương thức 2 (BANK_TRANSFER — SePay QR):** Nếu giảng viên muốn xem, tạo đơn `BANK_TRANSFER` → mở trang `/checkout/payment/:orderId` hiển thị mã `payment_code`, đếm ngược 15 phút và hướng dẫn chuyển khoản *(nhấn mạnh: ở chế độ TEST MODE sẽ khóa QR tài khoản thật; chỉ trình diễn xác nhận tự động qua SePay Test Mode, không chuyển tiền thật)*.
4. Mở `/account` → giới thiệu **Wishlist**, **Sổ địa chỉ** và **VAMOS CLUB** (`/loyalty` — điểm thưởng, hạng thành viên, đổi voucher).

### Luồng 3 — Quản trị viên (Admin) (~1.5 phút)
1. Đăng xuất Customer → đăng nhập Admin tại `/auth/login` (`admin@vamos.vn`) → tự động chuyển vào `/admin`.
2. **Dashboard:** Chỉ rõ doanh thu chỉ tính đơn `COMPLETED` + `PAID`, số đơn `PENDING`, cảnh báo biến thể tồn kho thấp.
3. **Quản lý sản phẩm & SKU (`/admin/products`):** Mở 1 sản phẩm để chỉ bảng biến thể Size/Màu/Tồn kho.
4. **Quản lý đơn hàng (`/admin/orders`):** Mở đơn COD vừa tạo → chuyển trạng thái tuần tự `PENDING → CONFIRMED → PROCESSING → SHIPPING → COMPLETED` (chứng minh State Machine chặn bước nhảy sai và tự động chuyển `PAID` khi đơn COD hoàn tất).
5. **Quản lý Banner / Voucher / Kho:** Lướt nhanh danh sách kiểm toán kho (`inventory_transactions`) để chứng minh mọi thay đổi tồn kho đều có dấu vết.

---

## 5. Trình diễn kiến trúc & ERD nhanh khi giảng viên hỏi
- Mở sơ đồ ERD 29 bảng: `report/ASSETS/CSDL/reference/H17_ERD_FULL_ALL_TABLES.png` (hoặc nguồn `report/ASSETS/CSDL/erd/ERD_TOAN_HE_THONG_DAY_DU.puml`).
- Mở mã nguồn kiến trúc & Transaction: `src/app.js`, `src/services/order.service.js`, `src/services/sepay.service.js`.
- Kết thúc demo: nhấn `Ctrl + C` trong terminal để tắt server gọn gàng (graceful shutdown).
