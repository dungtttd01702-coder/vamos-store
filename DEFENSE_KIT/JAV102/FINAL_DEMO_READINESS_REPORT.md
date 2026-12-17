# FINAL DEMO READINESS REPORT — JAV102 VAMOS STORE

- **Thời điểm kiểm chứng:** 2026-12-15
- **Workspace:** `C:\Users\Admin\Desktop\dự án JAV`
- **Nguyên tắc an toàn đã tuân thủ:** Không hiển thị mật khẩu/token/secret; không sửa `src/`; không kết nối Production DB; không ghi thay đổi dữ liệu vào `vamos_store_db` (mọi kiểm thử ghi thực hiện cô lập trên `vamos_store_test_db`); không commit/push.

---

## 1. Kết quả kiểm tra môi trường thực tế

| Thành phần | Kết quả kiểm chứng | Trạng thái |
| :--- | :--- | :---: |
| **Node.js** | `v24.21.0` (đáp ứng `package.json` `engines >= 22.0.0`) | **VERIFIED** |
| **npm** | `11.19.0` qua `npm.cmd` *(lưu ý: PowerShell trên máy chặn `npm.ps1` do ExecutionPolicy — dùng trực tiếp `node server.js` hoặc `npm.cmd`)* | **VERIFIED** |
| **Microsoft SQL Server** | Dịch vụ `MSSQLSERVER` trạng thái **`Running`** | **VERIFIED** |
| **Database phát triển (`vamos_store_db`)** | Kết nối thành công: **`40` sản phẩm**, **`150` biến thể còn tồn kho**, **`8` đơn hàng** mẫu | **VERIFIED** |
| **Biến môi trường bắt buộc (`.env`)** | `PORT`, `NODE_ENV`, `DB_SERVER`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `SESSION_SECRET` đều đã được cấu hình (`8/8 = true`) | **VERIFIED** |
| **Cổng & Cấu hình chạy** | `PORT = 3000`, `NODE_ENV = development`, `DB_NAME = vamos_store_db` | **VERIFIED** |
| **Tài khoản demo đã seed** | `khachhang@vamos.vn` (`CUSTOMER`, `active`) và `admin@vamos.vn` (`ADMIN`, `active`) tồn tại sẵn trong `vamos_store_db` | **VERIFIED** |

---

## 2. Kết quả kiểm tra khởi động & Health Endpoint

- **Lệnh khởi động chính thức (`package.json` / `DEMO_RUNBOOK.md`):** `node server.js`
- **`GET http://localhost:3000/health/live`:** **`200 OK`** — **VERIFIED**
- **`GET http://localhost:3000/health/ready`:** **`200 OK`** (SQL Server sẵn sàng) — **VERIFIED**
- Đã dừng tiến trình server gọn gàng sau khi kiểm chứng (không để tiến trình nền chạy sót).

---

## 3. Phân loại kiểm chứng 10 luồng Demo JAV102

| # | Luồng Demo JAV102 | Kết quả thực tế đã chạy | Phân loại |
| :---: | :--- | :--- | :---: |
| 1 | **Đăng nhập Customer (`khachhang@vamos.vn`)** | Gửi `POST /auth/login` kèm CSRF trên `localhost:3000` → `302` điều hướng về `/`, giữ phiên hợp lệ | **VERIFIED** |
| 2 | **Xem và tìm kiếm sản phẩm** | `GET /` (`200`), `GET /products` (`200`), lọc danh mục + Live search API trả `8` sản phẩm (`test_phase5_functional.js` `7/7 PASS`) | **VERIFIED** |
| 3 | **Chọn Size/Màu** | `GET /products/:slug` (`200`) hiển thị đầy đủ giao diện chọn biến thể Size/Màu (`150` biến thể còn tồn kho) | **VERIFIED** |
| 4 | **Thêm vào giỏ hàng** | Xác minh logic thêm giỏ, kiểm tra giới hạn bán lẻ `<= 10` và công thức phí vận chuyển (`test_phase5_functional.js` trên `vamos_store_test_db`) + `GET /cart` (`200` trên `localhost:3000`) | **VERIFIED** |
| 5 | **Cập nhật số lượng giỏ hàng** | Chưa thao tác bấm trực tiếp `+ / -` trên trình duyệt ở `vamos_store_db` để giữ nguyên dữ liệu dev; logic giỏ hàng và giới hạn tồn kho đã xác minh qua kiểm thử tự động trên `vamos_store_test_db` | **PARTIAL** |
| 6 | **Đặt đơn COD trên môi trường demo** | Đã xác minh luồng Checkout COD, trừ kho nguyên tử, chống race condition và hủy đơn hoàn kho trên `vamos_store_test_db` (`test_voucher_stock.js` `9/9 PASS`); chưa tạo thêm đơn ghi vào `vamos_store_db` để giữ sạch dữ liệu hiện có | **VERIFIED** *(trên `vamos_store_test_db`)* |
| 7 | **Kiểm tra đơn hàng** | `GET /account/orders` trả `200 OK` với phiên Customer trên `localhost:3000` (`8` đơn mẫu trong `vamos_store_db`) | **VERIFIED** |
| 8 | **Đăng nhập Admin (`admin@vamos.vn`)** | Gửi `POST /auth/login` kèm CSRF trên `localhost:3000` → `302` điều hướng `/admin/dashboard` (`200 OK`) | **VERIFIED** |
| 9 | **Quản lý sản phẩm (Admin)** | `GET /admin/products` (`200 OK`) trên `localhost:3000` + kiểm chứng thao tác Admin voucher/category trên `vamos_store_test_db` | **VERIFIED** |
| 10 | **Quản lý đơn hàng và tồn kho (Admin)** | `GET /admin/orders` (`200 OK`) và `GET /admin/inventory` (`200 OK`) trên `localhost:3000` + kiểm chứng cô lập Admin không vào `/checkout` | **VERIFIED** |
| — | **Thanh toán SePay LIVE (tiền thật)** | Không thực hiện giao dịch tiền thật; chỉ trình bày kết quả nghiệm thu trên **SePay TEST MODE** | **NOT VERIFIED (LIVE)** |
| — | **Quên mật khẩu (Forgot Password)** | Thuộc phạm vi **Designed Only** (giao diện hiển thị thông báo chưa hỗ trợ) — không trình diễn như chức năng hoàn thiện | **NOT VERIFIED (Designed Only)** |

---

## 4. Bộ 8 tệp mã nguồn chuẩn bị sẵn để mở giải thích khi bảo vệ

| Vai trò | Đường dẫn chính xác | Giải thích ngắn gọn dễ nói trước giảng viên |
| :--- | :--- | :--- |
| **1 Route** | `src/routes/checkout.routes.js` | Định nghĩa đường dẫn `/checkout`, gắn middleware kiểm tra đăng nhập `requireCustomer` trước khi cho vào controller thanh toán. |
| **1 Controller** | `src/controllers/checkout.controller.js` | Nhận dữ liệu form đặt hàng (địa chỉ, mã giảm giá, phương thức COD/SePay), kiểm tra hợp lệ đầu vào rồi gọi `OrderService`. |
| **1 Service** | `src/services/order.service.js` | Tầng nghiệp vụ cốt lõi: mở SQL Transaction, khóa dòng `UPDLOCK, ROWLOCK` theo thứ tự ID chống deadlock, trừ kho, lưu snapshot đơn hàng và hoàn kho khi hủy đơn. |
| **1 Middleware** | `src/middlewares/auth.middleware.js` | Kiểm tra phiên đăng nhập và phân quyền phía máy chủ (`requireAuth`, `requireCustomer`, `requireAdmin`), thu hồi phiên ngay nếu tài khoản bị khóa. |
| **1 Pug Template** | `src/views/pages/checkout/index.pug` | Giao diện trang thanh toán dựng phía server (SSR) bằng Pug + Tailwind CSS, có ẩn sẵn CSRF token và cho chọn COD hoặc SePay QR. |
| **Kết nối Database** | `src/config/database.js` | Khởi tạo Connection Pool `mssql`, gọi `db-guard.js` chống nhầm database giữa dev/test/prod và cung cấp helper `query()`, `withTransaction()`. |
| **1 Truy vấn SQL** | `src/models/repositories/product.repository.js` | Minh họa 100% truy vấn tham số hóa (`request.input(...)`) chống SQL Injection khi lọc/tìm kiếm sản phẩm và đọc tồn kho biến thể. |
| **Luồng xử lý đặt hàng** | `src/services/order.service.js` (hàm `createOrder`) | Trình bày trọn vẹn từ đọc giỏ hàng → khóa tồn kho → tính voucher → tạo `orders`/`order_items`/`order_status_histories`/`inventory_transactions` → xóa giỏ → Commit/Rollback. |

---

## 5. Phương án dự phòng khi trình diễn trực tiếp

### A. Ảnh screenshot dự phòng & Tài liệu PDF mở sẵn
- **Slide PowerPoint (15 slide) & PDF dự phòng:** `presentation/rebuilt/VAMOS_STORE_FINAL_PRESENTATION.pptx` và `.pdf`
- **Báo cáo ASM chính thức (95 trang, 181/181 mục lục khớp):** `report/ASM/FINAL/Bao_cao_ASM_VAMOS_STORE_ERD_REDESIGNED.pdf`
- **Bộ 8 Activity Diagrams đơn giản hóa:** `report/ASSETS/ASM/diagrams/activity/ACTIVITY_*.png`
- **Ảnh ERD 29 bảng độ phân giải cao:** `report/ASSETS/CSDL/reference/H17_ERD_FULL_ALL_TABLES.png`
- **Ảnh chụp giao diện dự phòng (nếu mạng/DB trục trặc):** `report/ASSETS/ASM/reference/analysis_design_20261121/{04_UI_GUEST,05_UI_CUSTOMER,06_UI_ADMIN}/` và `report/ASSETS/ASM/screenshots/sepay/`

### B. Xử lý sự cố nhanh tại phòng bảo vệ
1. **Nếu SQL Server chưa chạy hoặc không kết nối được (`/health/ready` trả `503`):**
   - Mở `services.msc` (hoặc PowerShell quyền Admin) → kiểm tra dịch vụ `MSSQLSERVER` → bấm **Start** (hoặc `Start-Service MSSQLSERVER`), chờ 5 giây rồi chạy lại `node server.js`.
   - Nếu vẫn lỗi, chuyển ngay sang trình chiếu PDF dự phòng + mở trực tiếp mã nguồn 8 tệp ở Mục 4 và bộ ảnh screenshot dự phòng.
2. **Nếu cổng `3000` bị chiếm (`EADDRINUSE`):**
   - Kiểm tra tiến trình đang chiếm cổng `3000`:
     ```powershell
     Get-NetTCPConnection -LocalPort 3000 -State Listen | Select-Object LocalPort,OwningProcess
     ```
   - Chạy tạm ứng dụng ở cổng khác mà không cần sửa `.env`:
     ```powershell
     $env:PORT = "3005"; node server.js
     ```
     sau đó mở trình duyệt tại `http://localhost:3005`.
3. **Nếu PowerShell báo lỗi ExecutionPolicy khi gõ `npm start`:**
   - Gõ trực tiếp **`node server.js`** hoặc **`npm.cmd start`**.
