# FINAL DEFENSE READINESS REPORT — JAV102 & SOF309 (VAMOS STORE)

- **Ngày lập báo cáo:** 2026-12-15
- **Workspace:** `C:\Users\Admin\Desktop\dự án JAV`
- **Tổng số tệp trong `DEFENSE_KIT/`:** **20 tệp** (đầy đủ 100% cấu trúc yêu cầu).

---

## 1. Các hạng mục đã được kiểm chứng thực tế (VERIFIED)

| Hạng mục kiểm tra | Phương pháp xác minh | Kết quả thực tế |
| :--- | :--- | :---: |
| Toàn bộ đường dẫn trong `DEFENSE_KIT/FILE_INDEX.md` | Quét tự động bằng Python `os.path.exists()` | **53/53 đường dẫn tồn tại (`0` thiếu)** |
| Nội dung `DEFENSE_KIT/` (placeholder & secrets) | Quét tự động toàn bộ tệp Markdown | **0 placeholder, 0 mật khẩu/secret bị lộ** |
| Số lượng câu hỏi phản biện & Speaker Notes | Đếm heading tự động | **25 câu JAV102 · 25 câu SOF309 · 15 slide Speaker Notes** |
| Runtime trên máy hiện tại | Chạy trực tiếp `node -v`, `java -version`, `mvn -v` | **Node `v24.21.0` · Java `21.0.12 LTS` · Maven `3.9.9`** |
| Kiểm tra 44 template Pug & lớp bảo vệ DB Guard | Chạy trực tiếp `node tests/validate_pug.js` & `node tests/test_db_guard.js` | **44/44 Pug PASS · 13/13 DB Guard PASS** |
| Số liệu SOF309 đối chiếu chéo | Đối chiếu `ASSIGNMENT_TEST_CASES.xlsx`, PDF `48` trang, Surefire XML & ảnh | **84 TC (`83 PASS`, `0 FAIL`, `1 BLOCKED: TC_LOGIN_019`) · JUnit `79/79` · Selenium `37/37` · `50` baseline + `50` Retest PNG** |
| Số liệu CSDL đối chiếu chéo | Truy vấn SQL Server READ-ONLY (`vamos_store_test_db`) + Data Dictionary + ERD | **29 bảng · 248 cột · 29 PK · 37 FK · 60 CHECK · 10 Migrations (`001`–`010`) · PlantUML `29/29`** |
| Toàn vẹn 3 gói ZIP bài nộp LMS | Đối chiếu SHA-256 trước & sau khi tạo `DEFENSE_KIT/` | **3/3 ZIP giữ nguyên 100% (`JAV102`, `SOF309`, `CSDL`)** |
| Toàn vẹn mã nguồn gốc, backups & Git | Kiểm tra `git status` và `backups/` | **Không sửa `src/`, không xóa file/backup, không commit/push** |

---

## 2. Phát hiện kỹ thuật quan trọng cho buổi trình diễn trực tiếp

- **Windows PowerShell ExecutionPolicy chặn `npm.ps1`:** Khi kiểm thử trực tiếp trên máy hiện tại, chạy `npm ...` trong PowerShell báo lỗi `running scripts is disabled on this system`.
- **Đã cập nhật sẵn giải pháp trong Runbook:** Sử dụng trực tiếp **`node server.js`**, **`node tests/...`** hoặc **`npm.cmd ...`** (chạy ngay không bị ExecutionPolicy chặn).

---

## 3. Các nội dung CHƯA thể trình diễn trực tiếp trên hạ tầng thật (Ghi nhận minh bạch)

1. **Thanh toán SePay LIVE (tiền thật trên Production):** Chưa triển khai server Production HTTPS cố định và chưa đối soát giao dịch tiền thật LIVE; khi bảo vệ chỉ trình bày bằng chứng nghiệm thu trên **SePay TEST MODE** và quy trình xác thực HMAC-SHA256 / idempotency / worker hết hạn 15 phút.
2. **Chức năng Quên mật khẩu (Forgot Password):** Thuộc phạm vi **Designed Only** (có bảng `password_reset_tokens`, giao diện hiển thị thông báo chưa hỗ trợ thay vì link 404); trong SOF309 được ghi nhận trung thực là `TC_LOGIN_019 = BLOCKED`.
3. **Vận hành Redis Session Store & Docker Production trực tiếp trên Windows hiện tại:** Đã được kiểm chứng trên GitHub Actions Ubuntu CI (Redis 7 + Docker thật); máy Windows cục bộ chạy ứng dụng ở chế độ `development`/`test` với `MemoryStore`.
4. **Demo trình duyệt trực tiếp trong lượt tạo `DEFENSE_KIT/` này:** Không tự khởi động nền server cổng `3000` hay chạy lại toàn bộ Selenium `37/37` trong bước tạo tài liệu này để giữ nguyên trạng workspace sạch; trước giờ vào phòng bảo vệ, thực hiện nhanh bước khởi động `node server.js` theo `JAV102_DEFENSE_CHECKLIST.md` và `SOF309_DEFENSE_CHECKLIST.md`.

---

## 4. Kết luận sẵn sàng

- **JAV102:** **SẴN SÀNG BẢO VỆ** (đủ 15 slide 3 thành viên, lời thuyết trình 12–15 phút, Demo Runbook, 25 câu hỏi kèm file code và gói ZIP `15.19 MB` đã kiểm định).
- **SOF309:** **SẴN SÀNG BẢO VỆ** (đủ 3 bộ số liệu tách bạch không cộng trùng, giải trình `TC_LOGIN_019 = BLOCKED`, hướng dẫn chạy JUnit/Selenium an toàn trên `vamos_store_test_db`, 25 câu hỏi kèm file code và gói ZIP `18.87 MB` đã kiểm định).
