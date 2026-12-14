# TỔNG HỢP BUSINESS RULES CỐT LÕI (TRÍCH XUẤT TỪ VAMOS STORE)

1. **`BR-AUTH-01` (Đăng ký & Mật khẩu – `validator.js` & `auth.controller.js`):**
   - Họ tên bắt buộc `2..100` ký tự sau khi `trim()`.
   - Email hợp lệ theo regex tên miền có TLD (tối đa 150 ký tự), không phân biệt hoa/thường khi lưu (`trim().toLowerCase()`), không được trùng trong bảng `users`.
   - Số điện thoại (nếu nhập): chuẩn 10 số Việt Nam (`03/05/07/08/09` hoặc `+84`).
   - Mật khẩu tối thiểu **6 ký tự** (`6..100`), khớp `confirm_password`, băm bằng `bcryptjs` (`saltRounds = 10`).
2. **`BR-AUTH-02` (Đăng nhập & Bảo mật phiên):**
   - Kiểm tra cả `email` và `password` không rỗng; từ chối tài khoản `status === 'locked'`.
   - Tái tạo session (`req.session.regenerate`) khi đăng nhập để chống Session Fixation; gộp `guestCart` vào CSDL.
   - Khách chưa đăng nhập vào `/admin/*` bị chuyển hướng về `/auth/login`.
3. **`BR-ORD-01` & `BR-ORD-02` (Vòng đời & Hủy đơn hàng):**
   - Trạng thái: `PENDING -> CONFIRMED -> PROCESSING -> SHIPPING -> COMPLETED` (hoặc `CANCELLED` từ `PENDING`/`CONFIRMED`).
   - Customer chỉ được tự hủy khi `PENDING`; Staff/Admin hủy được ở `PENDING` và `CONFIRMED`.
4. **`BR-PRC-03` & `BR-PRC-05` (Voucher & Tính giá):**
   - Voucher phải `is_active = true`, còn hạn `start_date..end_date`, `used_count < usage_limit`, `subtotal >= min_order_value`.
   - Mỗi khách hàng chỉ được dùng mỗi voucher **tối đa 1 lần** (`UNIQUE(voucher_id, user_id)`).
5. **`BR-CRUD-BANNER` (Quản trị Banners `/admin/banners`):**
   - Chỉ tài khoản `role === 'ADMIN'` được truy cập; bắt buộc `image_url`, `title`, `link_url`; hỗ trợ Create, Read, Toggle `is_active`, Delete có xác nhận.
