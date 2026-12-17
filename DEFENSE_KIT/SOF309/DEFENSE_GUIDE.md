# HƯỚNG DẪN BẢO VỆ MÔN SOF309 — KIỂM THỬ NÂNG CAO (VAMOS STORE)

> **Môn học:** Kiểm thử nâng cao (`SOF309`) — FPT Polytechnic Đà Nẵng  
> **Sinh viên thực hiện:** Trần Trung Dũng  
> **Hệ thống được kiểm thử (SUT):** Website Thương mại Điện tử **VAMOS STORE** (môi trường cô lập `vamos_store_test_db`)

---

## 1. Cấu trúc trình bày bảo vệ SOF309 (10–15 phút)

1. **Giới thiệu phạm vi & chiến lược kiểm thử (2 phút):**
   - Giải thích rõ 3 tầng kiểm thử áp dụng trên VAMOS STORE: **Unit Testing (`JUnit 5 + Mockito`)**, **UI Automation (`Selenium WebDriver 4 + POM`)**, và **AI-Assisted Browser Verification (`Antigravity Browser Agent`)**.
   - Nhấn mạnh nguyên tắc an toàn dữ liệu: mọi kiểm thử chạy trên `NODE_ENV=test` + `vamos_store_test_db`, tuyệt đối không đụng Production DB.
2. **Trình bày 3 bộ kết quả tách bạch — KHÔNG cộng trùng (3 phút):**
   - **Bộ A — 84 Test Cases chính (Excel):** `34` Unit + `50` UI → **`83 PASS`**, **`0 FAIL`**, **`1 BLOCKED` (`TC_LOGIN_019`)**.
   - **Bộ B — JUnit 5 (Maven Surefire):** `34` methods → **`79/79` invocations PASS**.
   - **Bộ C — Selenium WebDriver (Maven Surefire):** `30` methods → **`37/37` invocations PASS**.
3. **Giải trình trung thực `TC_LOGIN_019 = BLOCKED` & quá trình Regression + Sửa lỗi Selenium (3 phút):**
   - Nêu rõ `TC_LOGIN_019` (Quên mật khẩu) thuộc phạm vi *Designed Only* chưa triển khai backend; nhóm không sửa Expected Result để làm đẹp thành PASS mà giữ trung thực trạng thái `BLOCKED`.
   - Kể lại tình huống thực tế ở Phase 7.5: phát hiện lỗi XPath trong `BannerCrudPage.java` (`//div[.//h3[...]]` bắt nhầm container cha khi xóa banner), đã sửa locator chuẩn theo DOM thực tế và chạy lại Regression đạt `37/37 PASS`.
4. **Demo mở bằng chứng / Chạy test trực tiếp (3–5 phút):**
   - Mở Excel `ASSIGNMENT_TEST_CASES.xlsx`, báo cáo PDF `48` trang, ảnh chụp 50 baseline + 50 Retest, Surefire XML.
   - Chạy trực tiếp `mvn test` trong `01-UNIT-TESTING/` (~5 giây, `79/79 PASS`) và (nếu giảng viên yêu cầu) chạy Selenium trong `02-SELENIUM-AUTOMATION/` trên `vamos_store_test_db`.

---

## 2. Cách mở nhanh các hồ sơ cho giảng viên xem

| Tài liệu giảng viên muốn xem | Đường dẫn chính xác | Phần mềm mở |
| :--- | :--- | :--- |
| Bảng 84 Test Cases | `docs/assignment/ASSIGNMENT_TEST_CASES.xlsx` | Microsoft Excel |
| Báo cáo Assignment Word / PDF | `docs/assignment/Bao_cao_ASM_SOF309_Tran_Trung_Dung.pdf` & `.docx` | Edge/Acrobat / Word |
| Báo cáo Retest trên mã nguồn hiện tại | `docs/assignment/antigravity-test-evidence/retest-current-source/RETEST_REPORT.md` | VS Code |
| Báo cáo sửa lỗi XPath Selenium | `docs/assignment/antigravity-test-evidence/retest-current-source/SELENIUM_REPAIR_REPORT.md` | VS Code |
| Ảnh bằng chứng từng TC (50 baseline + 50 Retest) | `docs/assignment/antigravity-test-evidence/` | Windows File Explorer |
| Surefire XML JUnit (`79/79`) | `01-UNIT-TESTING/target/surefire-reports/` | VS Code / Browser |
| Surefire XML Selenium (`37/37`) | `02-SELENIUM-AUTOMATION/target/surefire-reports/` | VS Code / Browser |
| Dự án JUnit 5 & Selenium | `01-UNIT-TESTING/` & `02-SELENIUM-AUTOMATION/` | VS Code / IntelliJ IDEA |
