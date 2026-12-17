# FINAL DEMO READINESS REPORT — SOF309 (KIỂM THỬ NÂNG CAO)

- **Thời điểm kiểm chứng:** 2026-12-15
- **Workspace:** `C:\Users\Admin\Desktop\dự án JAV`
- **Nguyên tắc an toàn đã tuân thủ:** Không sửa production source code (`src/`); không chạy kiểm thử vào `vamos_store_db` hay Production DB; không sửa 3 gói ZIP bài nộp LMS đã xác minh; không commit/push.

---

## 1. Môi trường đã kiểm chứng thực tế

| Thành phần | Kết quả kiểm chứng | Trạng thái |
| :--- | :--- | :---: |
| **Java JDK** | `21.0.12 LTS` (biên dịch tương thích target `17` trong `pom.xml`) | **VERIFIED** |
| **Apache Maven** | `3.9.9` (`C:\Users\Admin\.tools\apache-maven-3.9.9`) | **VERIFIED** |
| **Google Chrome** | `158.0.8127.108` (`C:\Program Files\Google\Chrome\Application\chrome.exe`) | **VERIFIED** |
| **Node.js & SQL Server** | Node `v24.21.0`, `MSSQLSERVER` đang `Running`, có sẵn `vamos_store_test_db` | **VERIFIED** |
| **Dự án JUnit 5 (`01-UNIT-TESTING/pom.xml`)** | JUnit Jupiter `5.10.3`, Mockito `5.14.2`, Surefire `3.2.5` (Java Reference Module tách biệt với SUT Node.js) | **VERIFIED** |
| **Dự án Selenium (`02-SELENIUM-AUTOMATION/pom.xml`)** | Selenium `4.27.0`, WebDriverManager `5.9.2`, JUnit `5.10.3`, Surefire `3.2.5` | **VERIFIED** |

---

## 2. Các bộ test có thể trình diễn trực tiếp & Kết quả thực tế

### A. Unit Testing — JUnit 5 + Mockito (`01-UNIT-TESTING/`) — **VERIFIED LIVE NGAY TRONG ĐỢT NÀY**
- **Lệnh chạy toàn bộ suite:**
  ```powershell
  Set-Location "C:\Users\Admin\Desktop\dự án JAV\01-UNIT-TESTING"
  mvn test
  ```
- **Lệnh chạy nhanh 1 lớp / 1 method:**
  ```powershell
  mvn test -Dtest=OrderStateMachineTest
  mvn test -Dtest=InputValidatorTest#testValidEmailFormats
  ```
- **Kết quả chạy thực tế vừa xác minh:** `Exit code = 0` — **`34` TC IDs / `34` methods / `79` invocations → `79/79 PASS` (`0` failures, `0` errors, `0` skipped)**.
- **Lưu ý giải thích:** `01-UNIT-TESTING` là **Java Reference Module** cài đặt lại 3 quy tắc nghiệp vụ cốt lõi (`InputValidator`, `OrderStateMachine`, `PricingAndVoucherService`) để thực hành JUnit 5 + Mockito cô lập, không phải mã nguồn web Node.js (`src/`).

### B. UI Automation — Selenium WebDriver 4 (`02-SELENIUM-AUTOMATION/`) — **VERIFIED QUA SUREFIRE XML & PHASE 7.5**
- **Lệnh khởi động server test cô lập (Terminal 1):**
  ```powershell
  $env:NODE_ENV = "test"
  $env:PORT = "3000"
  $env:DB_NAME = "vamos_store_test_db"
  $env:DB_TEST_NAME = "vamos_store_test_db"
  node server.js
  ```
- **Lệnh chạy Selenium (Terminal 2):**
  ```powershell
  Set-Location "C:\Users\Admin\Desktop\dự án JAV\02-SELENIUM-AUTOMATION"
  mvn test
  ```
  *(Hoặc chạy riêng từng suite: `mvn test -Dtest=LoginTest`, `mvn test -Dtest=RegisterTest`, `mvn test -Dtest=CrudTest`.)*
- **Kết quả xác minh từ 3 tệp Surefire XML hiện hành (`02-SELENIUM-AUTOMATION/target/surefire-reports/`):**
  **`30` methods / `37` invocations → `37/37 PASS` (`0` failures, `0` errors, `0` skipped)**.
- **Điểm nhấn kỹ thuật mở trực tiếp trong `BannerCrudPage.java` (`L84–L87`, `L112–L123`):**
  Locator card-scoped `//h3[normalize-space()='<title>']/ancestor::div[contains(concat(' ', normalize-space(@class), ' '), ' group ')][1]` định vị chính xác container của đúng 1 card banner đích, sau đó mới tìm nút xóa tương đối `.//form[contains(@action,'/delete')]/button[@type='submit']` bên trong card và chờ `stalenessOf(cardHeading)` sau `alert.accept()`.

### C. Đối chiếu 84 Test Cases chính (KHÔNG cộng trùng `37` Selenium invocations vào `84`!)
- **34** Unit Testing (`34/34 PASS`) + **20** Login (`19 PASS`, `1 BLOCKED`) + **15** Register (`15/15 PASS`) + **15** Banner CRUD (`15/15 PASS`) = **84 Test Cases (`83 PASS`, `0 FAIL`, `1 BLOCKED`)**.
- **`TC_LOGIN_019 = BLOCKED`:** Chức năng Quên mật khẩu thuộc phạm vi *Designed Only* (chưa triển khai backend/email); giữ nguyên Expected Result gốc và phân loại trung thực `BLOCKED`.

---

## 3. Danh sách đường dẫn trực tiếp mở khi bảo vệ (Đã xác minh tồn tại 19/19)

| Tài liệu / Thư mục | Đường dẫn chính xác | Kiểm tra tồn tại |
| :--- | :--- | :---: |
| Bảng 84 Test Cases (Excel) | `docs/assignment/ASSIGNMENT_TEST_CASES.xlsx` | **OK** |
| Báo cáo Assignment Word & PDF | `docs/assignment/Bao_cao_ASM_SOF309_Tran_Trung_Dung.docx` & `.pdf` | **OK** |
| Kế hoạch kiểm thử (`TEST_PLAN.md`) | `docs/assignment/TEST_PLAN.md` | **OK** |
| Dự án & Mã nguồn JUnit 5 | `01-UNIT-TESTING/pom.xml`, `01-UNIT-TESTING/src/test/java/com/vamos/domain/*.java` | **OK** |
| Dự án & Mã nguồn Selenium | `02-SELENIUM-AUTOMATION/pom.xml`, `02-SELENIUM-AUTOMATION/src/test/java/pages/BannerCrudPage.java`, `.../tests/*.java` | **OK** |
| Surefire XML JUnit (`79/79`) | `01-UNIT-TESTING/target/surefire-reports/` (`3` tệp `TEST-*.xml`) | **OK** |
| Surefire XML Selenium (`37/37`) | `02-SELENIUM-AUTOMATION/target/surefire-reports/` (`3` tệp `TEST-*.xml`) | **OK** |
| 50 ảnh Baseline | `docs/assignment/antigravity-test-evidence/screenshots/` (**50** ảnh PNG) | **OK** |
| 50 ảnh Retest mã nguồn hiện tại | `docs/assignment/antigravity-test-evidence/retest-current-source/screenshots/` (**50** ảnh PNG) | **OK** |
| Báo cáo Retest (`RETEST_REPORT.md`) | `docs/assignment/antigravity-test-evidence/retest-current-source/RETEST_REPORT.md` | **OK** |
| Báo cáo sửa XPath (`SELENIUM_REPAIR_REPORT.md`) | `docs/assignment/antigravity-test-evidence/retest-current-source/SELENIUM_REPAIR_REPORT.md` | **OK** |

---

## 4. Phần chưa chạy live lại trong lượt kiểm tra này & Lưu ý chuẩn bị

- **Chưa chạy live lại bộ Selenium 37 invocations trên trình duyệt Chrome trong lượt tạo báo cáo này** để giữ nguyên trạng workspace sạch và không tạo dữ liệu phát sinh trên `vamos_store_test_db` (kết quả `37/37 PASS` đã được xác minh trực tiếp qua 3 tệp Surefire XML và log Phase 7.5).
- **Trước buổi bảo vệ 10 phút:** Mở sẵn Excel `ASSIGNMENT_TEST_CASES.xlsx`, PDF `Bao_cao_ASM_SOF309_Tran_Trung_Dung.pdf`, `BannerCrudPage.java`, 2 thư mục ảnh (`50` baseline + `50` Retest) và kiểm tra `MSSQLSERVER` đang `Running` nếu dự định chạy demo Selenium trực tiếp trên `vamos_store_test_db`.
- **Bộ 30 câu hỏi phản biện thực tế:** Xem tại `DEFENSE_KIT/SOF309/COMMON_QUESTIONS.md`.
