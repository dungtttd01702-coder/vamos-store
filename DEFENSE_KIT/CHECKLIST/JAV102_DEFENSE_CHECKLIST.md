# CHECKLIST TRƯỚC GIỜ BẢO VỆ — MÔN JAV102 (VAMOS STORE)

Thực hiện danh sách này **15–20 phút trước khi vào phòng bảo vệ**.

---

## 1. Môi trường kỹ thuật & Ứng dụng
- [ ] Mở đúng workspace `C:\Users\Admin\Desktop\dự án JAV` trong VS Code.
- [ ] Kiểm tra dịch vụ **Microsoft SQL Server** đang `Running` (cổng `1433`).
- [ ] Kiểm tra tệp `.env` cục bộ có đủ `DB_SERVER`, `DB_NAME=vamos_store_db`, `PORT=3000`, `NODE_ENV=development` (tuyệt đối không mở/chiếu `.env` lên màn hình chiếu!).
- [ ] Khởi động ứng dụng bằng `npm start` (hoặc `node server.js`) và xác nhận không có lỗi khởi động.
- [ ] Mở trình duyệt kiểm tra nhanh:
  - [ ] `http://localhost:3000/health/live` trả `200 OK`.
  - [ ] `http://localhost:3000/health/ready` trả `200 OK` (xác nhận SQL Server sẵn sàng).
  - [ ] Trang chủ `http://localhost:3000/` hiển thị đầy đủ sản phẩm, tìm kiếm, bộ lọc.
  - [ ] Đăng nhập được tài khoản demo Customer (`khachhang@vamos.vn`) và tài khoản Admin (`admin@vamos.vn`).

## 2. Tài liệu trình chiếu & Hồ sơ mở sẵn
- [ ] Mở sẵn PowerPoint: `presentation/rebuilt/VAMOS_STORE_FINAL_PRESENTATION.pptx` (hoặc PDF dự phòng `presentation/rebuilt/VAMOS_STORE_FINAL_PRESENTATION.pdf`).
- [ ] Mở sẵn ghi chú thuyết trình: `DEFENSE_KIT/JAV102/SPEAKING_NOTES.md`.
- [ ] Mở sẵn báo cáo ASM PDF: `report/ASM/FINAL/Bao_cao_ASM_VAMOS_STORE_ERD_REDESIGNED.pdf` (96 trang).
- [ ] Mở sẵn 3 tab code hay được hỏi nhất trong VS Code:
  - [ ] `src/app.js` & `src/routes/index.js` (kiến trúc & thứ tự middleware).
  - [ ] `src/services/order.service.js` (SQL Transaction, `UPDLOCK, ROWLOCK`, trừ kho & hoàn kho).
  - [ ] `src/services/sepay.service.js` (HMAC-SHA256, idempotency, cách ly TEST/LIVE).

## 3. Phân công nhóm (3 thành viên)
- [ ] **Trần Trung Dũng:** Slide 1–4, 7–9, 13–15 + demo kỹ thuật/code kiến trúc, CSDL, SePay TEST MODE, VAMOS CLUB.
- [ ] **Trần Vĩnh Nhật:** Slide 5–6 + giải thích Use Case, luồng mua hàng & phân hệ sản phẩm/biến thể.
- [ ] **Trần Duy Hoàng Sa:** Slide 10–12 + demo giao diện khách hàng & cổng quản trị Admin.

## 4. Quy tắc trung thực khi trả lời
- [ ] Nhấn mạnh rõ **SePay mới xác minh trên TEST MODE**, chưa chạy giao dịch tiền thật LIVE trên Production.
- [ ] Nhấn mạnh rõ **Quên mật khẩu (Forgot Password)** thuộc phạm vi **Designed Only** (có bảng `password_reset_tokens`, chưa triển khai luồng gửi email đặt lại mật khẩu).
- [ ] Không chiếu tệp `.env`, mật khẩu hay secret lên máy chiếu.
