# TỔNG QUAN DỰ ÁN VAMOS STORE (JAV102)

## 1. Thông tin chung
- **Tên sản phẩm:** VAMOS STORE — MOVE YOUR WAY (Website thương mại điện tử kinh doanh giày dép)
- **Đơn vị đào tạo:** Trường Cao đẳng Thực hành FPT Polytechnic Đà Nẵng
- **Môn học:** Dự án Java (`JAV102`) · **GVHD:** ThS. Hoàng Hà
- **Nhóm 3 thành viên:** Trần Trung Dũng (Trưởng nhóm), Trần Vĩnh Nhật, Trần Duy Hoàng Sa

---

## 2. Bài toán & Giá trị cốt lõi
Kinh doanh giày dép khác với sản phẩm đơn lẻ vì mỗi mẫu giày có ma trận biến thể **Size × Màu sắc (SKU)**. Nếu không quản lý tồn kho ở cấp biến thể trong giao dịch nguyên tử, hệ thống dễ bán vượt tồn kho hoặc sai lệch giá khi sản phẩm đổi giá sau này. VAMOS STORE giải quyết bằng:
- Quản lý tồn kho ở bảng `product_variants` (mỗi SKU có `size_id`, `color_id`, `stock_quantity` riêng).
- Trừ kho nguyên tử trong SQL Transaction kèm khóa dòng `UPDLOCK, ROWLOCK` theo thứ tự ID tăng dần để tránh deadlock.
- Lưu snapshot tên sản phẩm, size, màu và đơn giá vào `order_items` để lịch sử đơn hàng bất biến.

---

## 3. Công nghệ thực tế (đối chiếu `package.json`)

| Tầng | Công nghệ & Phiên bản | Vai trò |
| :--- | :--- | :--- |
| Runtime & Web | Node.js `v24.21.0` (`engines >=22`), Express `^4.21.2` | Routing, Middleware, SSR |
| View & Styling | Pug `^3.0.3` (`44` templates), Tailwind CSS `^3.4.17` | Giao diện responsive Desktop/Mobile, Dark/Light mode, song ngữ VI/EN |
| Bảo mật & Session | `bcryptjs ^2.4.3`, `express-session ^1.18.1`, `connect-redis ^11.0.0`, `redis ^6.4.0`, CSRF & RateLimit tự cài | Băm mật khẩu, phiên bền vững (Redis cho Production), chống CSRF & brute-force |
| Cơ sở dữ liệu | Microsoft SQL Server + `mssql ^12.7.14` | 29 bảng, 248 cột, 29 PK, 37 FK, 60 CHECK, 10 Migrations (`001`–`010`) |
| Upload & Logging | `multer ^2.5.0`, `morgan ^1.10.0`, `cors ^2.8.5`, `dotenv ^16.4.7` | Upload ảnh đánh giá Review-to-Earn, log HTTP |
| Kiểm thử & CI | Playwright `^1.65.0`, Node test suite (`tests/`), GitHub Actions, Docker, SonarCloud | Kiểm thử hồi quy `118` ca, SePay Unit/Integration/Expiration/E2E, Quality Gate A |

---

## 4. Ba tác nhân & Phạm vi chức năng
1. **Guest (Khách vãng lai):** Xem trang chủ, duyệt/lọc 40+ sản phẩm theo danh mục/giới tính/size/giá, tìm kiếm live search, xem chi tiết & tồn kho theo biến thể, thêm giỏ hàng tạm (Session), đăng ký/đăng nhập.
2. **Customer (Khách hàng thành viên):** Kế thừa toàn bộ chức năng Guest + tự động gộp giỏ hàng khi đăng nhập, đặt hàng **COD** hoặc **BANK_TRANSFER (SePay QR)**, áp mã voucher (bao gồm `free_shipping`), theo dõi/hủy đơn `PENDING`, lưu **Wishlist**, quản lý sổ địa chỉ & hồ sơ, tham gia **VAMOS CLUB** (tích điểm mua hàng, Review-to-Earn, đổi voucher).
3. **Admin (Quản trị viên — tách biệt hoàn toàn khỏi giỏ hàng):** Dashboard thống kê doanh thu thực (`COMPLETED` + `PAID`) & cảnh báo tồn kho thấp, CRUD sản phẩm & biến thể SKU, điều phối đơn hàng theo State Machine 6 trạng thái, điều chỉnh kho có audit log (`inventory_transactions`), quản lý khách hàng (khóa tài khoản & thu hồi phiên tức thì), voucher và banner.
