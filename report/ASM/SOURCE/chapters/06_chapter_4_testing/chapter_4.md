<!-- PAGEBREAK -->

# CHƯƠNG IV: KIỂM THỬ

## 1. MỤC TIÊU KIỂM THỬ

- Xác minh tính đúng đắn của các luồng nghiệp vụ cốt lõi: đăng ký, đăng nhập, phân quyền, tìm kiếm/lọc, giỏ hàng, đặt hàng COD, áp voucher, hủy đơn hoàn kho và VAMOS CLUB.
- Xác minh tính toàn vẹn giao dịch CSDL (ACID) và cơ chế bảo vệ chống bán vượt tồn kho (`UPDLOCK, ROWLOCK`).
- Xác minh cơ chế bảo mật phía máy chủ: phân quyền `Guest` / `Customer` / `Admin`, CSRF, khóa tài khoản khi đăng nhập sai nhiều lần và cô lập môi trường DB test (`db-guard.js`).

## 2. MÔI TRƯỜNG KIỂM THỬ

- **Hệ điều hành:** Windows 11 (máy trạm phát triển & kiểm thử).
- **Runtime & Framework:** Node.js v24.21.0 (`NODE_ENV=test`), Express.js 4.x, Pug 3.x.
- **Cơ sở dữ liệu kiểm thử:** Microsoft SQL Server 2025 RTM (`17.0.1000.7`) trên database tách biệt `vamos_store_test_db`.
- **Trình duyệt kiểm tra giao diện:** Google Chrome / Chromium (Desktop `1440×900` và Mobile).

## 3. PHƯƠNG PHÁP KIỂM THỬ

Hệ thống phân định rõ 6 cấp độ/loại hình kiểm thử:
1. **Test Case thiết kế (Acceptance Test Cases):** 25 ca kiểm thử chức năng thiết kế bao phủ UC01–UC14.
2. **Unit Test & Static Check:** Kiểm thử hàm nghiệp vụ độc lập, tiền kiểm dữ liệu (`validator.js`), `db-guard.js`, `migration_runner`, tính tiền/voucher, FEFO/chu kỳ Loyalty, khóa đăng nhập và biên dịch 43 template Pug.
3. **Integration Test:** Kiểm thử tương tác giữa Controller/Service với `vamos_store_test_db` (có trong `tests/`, tổng repo có 38 tệp `.js` và 34 script `test*` trong `package.json`).
4. **E2E / UI Test:** Kiểm thử luồng giao diện thực tế qua Chromium/Playwright.
5. **Manual Test:** Rà soát thao tác trực tiếp trên trình duyệt cho từng chức năng chính.
6. **Load / Concurrency Test:** Kiểm thử tranh chấp đặt hàng đồng thời (`Test Case 23` — hiện ghi nhận `NOT VERIFIED`).

## 4. BỘ TEST CASE THEO TỪNG CHỨC NĂNG

### 4.1. Chức năng Đăng ký và Đăng nhập

| STT | Tình huống kiểm thử | Dữ liệu đầu vào | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
| :-: | :--- | :--- | :--- | :--- | :-: |
| 1 | Đăng ký thông tin hợp lệ | Họ tên, email mới, mật khẩu $\ge$ 6 ký tự | Tạo user `CUSTOMER`, băm Bcrypt, tạo giỏ hàng & ví điểm | Tạo user và chuyển hướng trang chủ khi kiểm tra live UI | Pass |
| 2 | Đăng ký với email đã tồn tại | Email đã có trong `users` | Từ chối tạo mới, báo lỗi trùng email | Logic `AuthController` + `UQ(email)` chặn trùng | Pass |
| 3 | Bỏ trống trường bắt buộc hoặc sai định dạng email | Email thiếu `@` hoặc mật khẩu `< 6` ký tự | Hiển thị lỗi validation, không ghi DB | Kiểm chứng qua `test_validator.js` (29/29) | Pass |
| 4 | Đăng nhập đúng tài khoản Customer / Admin | Email + mật khẩu hợp lệ | Cấp session mới (`regenerate`), điều hướng `/` hoặc `/admin` | Đúng theo logic kiểm thử | Pass |
| 5 | Đăng nhập sai mật khẩu vượt ngưỡng / tài khoản `locked` | Sai mật khẩu liên tiếp hoặc `status = 'locked'` | Khóa tạm thời / từ chối đăng nhập | Kiểm chứng qua `test_auth_account_lock_unit.js` (15/15) | Pass |
| 6 | Customer truy cập URL `/admin/*` | Session role `CUSTOMER` | Trả về `403 Forbidden` | Middleware `requireAdmin` chặn đúng | Pass |

*Bảng 49: Bộ Test Case chức năng Đăng ký và Đăng nhập*

### 4.2. Chức năng Tìm kiếm, Lọc và Giỏ hàng

| STT | Tình huống kiểm thử | Dữ liệu đầu vào | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
| :-: | :--- | :--- | :--- | :--- | :-: |
| 7 | Tìm kiếm sản phẩm theo từ khóa | `GET /products?q=Nike` | Trả danh sách sản phẩm khớp từ khóa | Chụp và kiểm chứng trực tiếp trên UI live | Pass |
| 8 | Lọc theo giá không hợp lệ hoặc đảo `minPrice > maxPrice` | `minPrice = 1000000`, `maxPrice = 500000` | Tự hoán đổi khoảng giá hợp lệ và lọc đúng | `ProductController.index` chuẩn hóa đúng | Pass |
| 9 | Thêm biến thể còn hàng vào giỏ | Biến thể `stock_quantity > 0`, số lượng 1 | Lưu vào `cart_items`, cập nhật badge | Đúng với logic `CartController` | Pass |
| 10 | Chọn biến thể hết hàng (`stock = 0`) hoặc vượt giới hạn | Số lượng `> 10` hoặc `stock = 0` | Vô hiệu hóa nút mua / từ chối vượt giới hạn | Đúng với validation giỏ hàng | Pass |

*Bảng 50: Bộ Test Case chức năng Tìm kiếm, Lọc và Giỏ hàng*

### 4.3. Chức năng Đặt hàng COD, Voucher và Hủy đơn hoàn kho

| STT | Tình huống kiểm thử | Dữ liệu đầu vào | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
| :-: | :--- | :--- | :--- | :--- | :-: |
| 11 | Đặt hàng COD hợp lệ có áp dụng Voucher | Địa chỉ hợp lệ + voucher `percentage` / `fixed_amount` / `free_shipping` | Tạo `orders` (`PENDING`), lưu snapshot `order_items`, trừ kho, xóa giỏ | Kiểm chứng tính tiền qua `test_free_shipping_unit.js` (11/11) & `test_voucher_stock_unit.js` (8/8) | Pass |
| 12 | Khách hàng tự hủy đơn khi `order_status = 'PENDING'` | `POST /account/orders/:id/cancel` | Chuyển `CANCELLED`, cộng hoàn `stock_quantity`, ghi thẻ kho | Đúng với `OrderService` | Pass |
| 13 | Khách hàng hủy đơn khi đã `CONFIRMED` / `SHIPPING` | Đơn ở trạng thái `CONFIRMED` | Từ chối hủy theo `VALID_TRANSITIONS` | Máy trạng thái chặn thao tác không hợp lệ | Pass |
| 14 | Hai khách hàng đặt đồng thời đôi giày cuối (`stock = 1`) | 2 request đồng thời cùng SKU | 1 đơn thành công, 1 đơn báo hết hàng nhờ `UPDLOCK, ROWLOCK` | Chưa thực thi kiểm thử tải đồng thời trên môi trường chạy thật | **NOT VERIFIED** |

*Bảng 51: Bộ Test Case chức năng Đặt hàng COD, Voucher và Hủy đơn*

### 4.4. Chức năng VAMOS CLUB và Quản trị Admin

| STT | Tình huống kiểm thử | Dữ liệu đầu vào | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
| :-: | :--- | :--- | :--- | :--- | :-: |
| 15 | Đổi điểm VAMOS CLUB theo nguyên tắc FEFO 365 ngày | `POST /account/rewards/redeem` | Trừ lô điểm hết hạn sớm nhất trước, tạo `voucher_redemptions` | Kiểm chứng qua `test_loyalty_cycle_unit.js` (44/44) & `test_loyalty_scheduler_unit.js` (7/7) | Pass |
| 16 | Đánh giá sản phẩm nhận điểm (Review-to-Earn) | Đơn `COMPLETED`, gửi đánh giá kèm ảnh | Hiển thị đánh giá đã duyệt và cộng điểm ví | Kiểm chứng hiển thị qua `test_product_review_display.js` (9/9) | Pass |
| 17 | Bảo vệ CSRF trên các biểu mẫu POST | Request POST thiếu/sai CSRF token | Từ chối request hợp lệ | Kiểm chứng qua `test_csrf_http_unit.js` (9/9) | Pass |
| 18 | Cô lập môi trường DB và Migration Checksum | Cấu hình DB & migrations `001`–`009` | Chặn ghi nhầm DB và xác minh SHA-256 | Kiểm chứng qua `test_db_guard.js` (13/13) & `test_migration_runner.js` (12/12) | Pass |

*Bảng 52: Bộ Test Case chức năng VAMOS CLUB, Bảo mật và Admin*

## 5. KẾT QUẢ KIỂM THỬ

Tại thời điểm rà soát **08/12/2026** (`NODE_ENV=test`), nhóm đã thực thi trực tiếp **12 script kiểm thử tĩnh và unit test** đạt **`205 / 205` lượt kiểm tra PASS (0 lỗi)**:

| STT | Bộ kiểm thử đã chạy thực tế | Loại kiểm thử | Lệnh thực thi | Kết quả |
| :-: | :--- | :--- | :--- | :---: |
| 1 | `validate_pug.js` | Static Template Check | `node tests/validate_pug.js` | **43 / 43 Pass** |
| 2 | `test_validator.js` | Unit Test | `node tests/test_validator.js` | **29 / 29 Pass** |
| 3 | `test_db_guard.js` | Unit Test | `node tests/test_db_guard.js` | **13 / 13 Pass** |
| 4 | `test_migration_runner.js` | Unit Test | `node tests/test_migration_runner.js` | **12 / 12 Pass** |
| 5 | `test_timezone_unit.js` | Unit Test | `node tests/test_timezone_unit.js` | **5 / 5 Pass** |
| 6 | `test_loyalty_scheduler_unit.js` | Unit Test | `node tests/test_loyalty_scheduler_unit.js` | **7 / 7 Pass** |
| 7 | `test_loyalty_cycle_unit.js` | Unit Test | `node tests/test_loyalty_cycle_unit.js` | **44 / 44 Pass** |
| 8 | `test_auth_account_lock_unit.js` | Unit Test | `node tests/test_auth_account_lock_unit.js` | **15 / 15 Pass** |
| 9 | `test_csrf_http_unit.js` | Unit Test | `node tests/test_csrf_http_unit.js` | **9 / 9 Pass** |
| 10 | `test_product_review_display.js` | Unit Test | `node tests/test_product_review_display.js` | **9 / 9 Pass** |
| 11 | `test_free_shipping_unit.js` | Unit Test | `node tests/test_free_shipping_unit.js` | **11 / 11 Pass** |
| 12 | `test_voucher_stock_unit.js` | Unit Test | `node tests/test_voucher_stock_unit.js` | **8 / 8 Pass** |
| — | **Tổng cộng đã xác minh thực tế** | **12 scripts** | `NODE_ENV=test` | **205 / 205 Pass** |

*Bảng 53: Tổng hợp kết quả kiểm thử tự động đã thực thi thực tế*

## 6. ĐÁNH GIÁ CHẤT LƯỢNG VÀ GIỚI HẠN

- **Điểm đạt:** Logic tiền tệ, voucher, bảo mật CSRF/Session/Lockout, Database Guard, Migration SHA-256, chu kỳ VAMOS CLUB và toàn bộ 43 giao diện Pug đều vượt qua kiểm tra tự động không có lỗi.
- **Giới hạn kiểm thử:** Ca kiểm thử tranh chấp đồng thời (`Test Case 23` / STT 14) và toàn bộ bộ Integration/E2E trên môi trường tải cao chưa được chạy thực nghiệm nên được giữ trung thực ở trạng thái `NOT VERIFIED`.
