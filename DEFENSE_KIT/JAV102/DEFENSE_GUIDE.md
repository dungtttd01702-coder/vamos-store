# HƯỚNG DẪN BẢO VỆ MÔN JAV102 — DỰ ÁN VAMOS STORE

> **Môn học:** Dự án Java (`JAV102`) — FPT Polytechnic Đà Nẵng  
> **Giảng viên hướng dẫn:** ThS. Hoàng Hà  
> **Nhóm thực hiện (3 thành viên):** Trần Trung Dũng (Trưởng nhóm), Trần Vĩnh Nhật, Trần Duy Hoàng Sa  
> **Sản phẩm:** Website Thương mại Điện tử Giày Dép **VAMOS STORE — MOVE YOUR WAY**

---

## 1. Cấu trúc buổi bảo vệ tiêu chuẩn (20–25 phút)

| Giai đoạn | Thời lượng | Nội dung chính | Tài liệu dùng trực tiếp |
| :--- | :---: | :--- | :--- |
| 1. Trình bày Slide (15 slide) | 12–13 phút | Bám sát 15 slide theo phân công 3 thành viên | `presentation/rebuilt/VAMOS_STORE_FINAL_PRESENTATION.pptx` + `DEFENSE_KIT/JAV102/SPEAKING_NOTES.md` |
| 2. Demo ứng dụng trực tiếp | 4–5 phút | Guest → Customer (Giỏ hàng, Checkout COD/SePay QR TEST, Đơn hàng, VAMOS CLUB) → Admin (Dashboard, Sản phẩm/SKU, Duyệt đơn) | `DEFENSE_KIT/JAV102/DEMO_RUNBOOK.md` |
| 3. Hỏi đáp & Mở code chứng minh | 5–7 phút | Mở đúng file code/SQL/ERD theo câu hỏi giảng viên | `DEFENSE_KIT/JAV102/COMMON_QUESTIONS.md` + `DEFENSE_KIT/JAV102/FILE_LOCATIONS.md` |

---

## 2. Phân công trình bày đề xuất (3 thành viên)

- **Trần Trung Dũng (Trưởng nhóm):** Slide `01–04`, `07–09`, `13–15` — phụ trách tổng quan, công nghệ, kiến trúc Hybrid MVC + Service Layer, CSDL 29 bảng, SePay TEST MODE, VAMOS CLUB và trả lời sâu về Transaction / Security / CI.
- **Trần Vĩnh Nhật:** Slide `05–06` — phụ trách sơ đồ Use Case, quy trình đặt hàng COD & SePay, và demo/giải thích phân hệ Sản phẩm, biến thể Size/Màu, bộ lọc.
- **Trần Duy Hoàng Sa:** Slide `10–12` — phụ trách giao diện khách hàng, chức năng khách hàng và demo trực tiếp cổng quản trị Admin (Dashboard, Đơn hàng, Kho, Voucher, Banner).

---

## 3. Ba nguyên tắc vàng để đạt điểm cao khi bảo vệ

1. **Nói đúng phạm vi thực tế, không phóng đại:**
   - **Đã hoàn thiện & kiểm thử:** Toàn bộ luồng Guest/Customer/Admin, đặt hàng COD, quản lý kho ACID (`UPDLOCK, ROWLOCK`), Voucher, Wishlist, VAMOS CLUB, 29 bảng SQL Server (`10` migrations), CI GitHub Actions & SonarCloud Quality Gate A.
   - **SePay:** Đã tích hợp đầy đủ tạo mã `payment_code`, VietQR, Webhook HMAC-SHA256, idempotency và Worker tự hủy đơn quá hạn 15 phút — **đã nghiệm thu trên SePay TEST MODE**, **chưa xác minh giao dịch tiền thật LIVE trên Production**.
   - **Forgot Password:** Thuộc phạm vi **Designed Only** (có bảng `password_reset_tokens` trong schema, giao diện hiển thị thông báo chưa hỗ trợ thay vì link 404).
2. **Luôn mở đúng mã nguồn để chứng minh:** Khi giảng viên hỏi về chống overselling, chống CSRF, tách quyền Admin hay Webhook HMAC, mở thẳng file trong `src/` theo bảng tra cứu ở `FILE_LOCATIONS.md`.
3. **An toàn thông tin trên máy chiếu:** Tuyệt đối không mở tệp `.env`, không chiếu mật khẩu DB, `SESSION_SECRET` hay Webhook Secret.
