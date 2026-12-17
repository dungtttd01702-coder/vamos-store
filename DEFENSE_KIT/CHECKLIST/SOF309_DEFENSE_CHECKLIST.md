# CHECKLIST TRƯỚC GIỜ BẢO VỆ — MÔN SOF309 (KIỂM THỬ NÂNG CAO)

Thực hiện danh sách này **15–20 phút trước khi vào phòng bảo vệ**.

---

## 1. Môi trường kiểm thử cô lập (An toàn dữ liệu)
- [ ] Xác nhận **Microsoft SQL Server** đang chạy và có database `vamos_store_test_db`.
- [ ] Kiểm tra Java 17 và Maven hoạt động (`java -version`, `mvn -v`).
- [ ] **Tuyệt đối KHÔNG** chạy Selenium/test vào `vamos_store_db` hoặc Production DB.
- [ ] Nếu cần demo chạy Selenium trực tiếp, chỉ khởi động ứng dụng ở chế độ test:
  `$env:NODE_ENV='test'; $env:PORT='3000'; $env:DB_NAME='vamos_store_test_db'; node server.js`
  và xác nhận log kết nối đúng `vamos_store_test_db`.

## 2. Hồ sơ & Bằng chứng mở sẵn để giảng viên xem ngay
- [ ] Excel Test Cases: `docs/assignment/ASSIGNMENT_TEST_CASES.xlsx` (**84 TC**: `83 PASS`, `0 FAIL`, `1 BLOCKED`).
- [ ] Báo cáo Word/PDF: `docs/assignment/Bao_cao_ASM_SOF309_Tran_Trung_Dung.pdf` (`48` trang).
- [ ] Báo cáo Retest & Sửa Selenium:
  - [ ] `docs/assignment/antigravity-test-evidence/retest-current-source/RETEST_REPORT.md`
  - [ ] `docs/assignment/antigravity-test-evidence/retest-current-source/SELENIUM_REPAIR_REPORT.md`
- [ ] Thư mục ảnh chụp bằng chứng (`50` ảnh baseline + `50` ảnh Retest): `docs/assignment/antigravity-test-evidence/`.
- [ ] Hai dự án Java mở sẵn trong VS Code / IntelliJ:
  - [ ] `01-UNIT-TESTING/` (JUnit 5 + Mockito) + Surefire XML tại `01-UNIT-TESTING/target/surefire-reports/`.
  - [ ] `02-SELENIUM-AUTOMATION/` (Selenium WebDriver 4 + POM) + Surefire XML tại `02-SELENIUM-AUTOMATION/target/surefire-reports/`.

## 3. Ghi nhớ 3 bộ số liệu (KHÔNG cộng trùng!)
- [ ] **Bộ A — 84 Test Cases chính (Excel):** `34` Unit + `50` UI = `84` TC → **`83 PASS`**, **`0 FAIL`**, **`1 BLOCKED` (`TC_LOGIN_019`)**.
- [ ] **Bộ B — JUnit 5 (Maven Surefire):** `34` methods → **`79/79` invocations PASS** (do `@ParameterizedTest` chạy nhiều bộ dữ liệu trên 1 method).
- [ ] **Bộ C — Selenium WebDriver (Maven Surefire):** `30` methods → **`37/37` invocations PASS** (độc lập với 50 UI TC trong Excel; không cộng `37` vào `84`).
- [ ] Giải trình rõ **`TC_LOGIN_019 = BLOCKED`**: Chức năng *Quên mật khẩu* thuộc phạm vi *Designed Only* chưa triển khai backend; đã thay liên kết 404 bằng thông báo chưa hỗ trợ, giữ nguyên Expected Result gốc và phân loại `BLOCKED` trung thực.

## 4. Sau khi kết thúc demo kiểm thử
- [ ] Dừng tiến trình server test (`Ctrl + C`) nếu đã bật.
- [ ] Dọn dữ liệu banner/tài khoản test phát sinh (nếu có) theo hướng dẫn trong `DEFENSE_KIT/SOF309/TEST_EXECUTION_GUIDE.md`.
