# ĐỊNH VỊ TỆP QUAN TRỌNG — MÔN SOF309 (KIỂM THỬ NÂNG CAO)

Tất cả đường dẫn dưới đây đã được xác minh tồn tại trong workspace `C:\Users\Admin\Desktop\dự án JAV`.

---

## 1. Tài liệu & Báo cáo chính thức SOF309

| Tài liệu | Đường dẫn chính xác | Vai trò | Mở bằng |
| :--- | :--- | :--- | :--- |
| Bảng 84 Test Cases | `docs/assignment/ASSIGNMENT_TEST_CASES.xlsx` | Bản chính thức (`83 PASS`, `0 FAIL`, `1 BLOCKED`) | Excel |
| Báo cáo Assignment (48 trang) | `docs/assignment/Bao_cao_ASM_SOF309_Tran_Trung_Dung.pdf` & `.docx` | Báo cáo chính thức môn SOF309 | Edge/Acrobat / Word |
| Kế hoạch kiểm thử | `docs/assignment/TEST_PLAN.md` | Phạm vi, tiêu chí PASS/FAIL/BLOCKED | VS Code |
| Báo cáo tổng hợp cuối | `docs/assignment/FINAL_ASSIGNMENT_REPORT.md` | Đối chiếu tổng hợp kết quả cuối | VS Code |
| Báo cáo Retest mã nguồn hiện tại | `docs/assignment/antigravity-test-evidence/retest-current-source/RETEST_REPORT.md` | Bằng chứng Retest 50 UI TC (Phase 7) | VS Code |
| Báo cáo sửa lỗi Selenium XPath | `docs/assignment/antigravity-test-evidence/retest-current-source/SELENIUM_REPAIR_REPORT.md` | Phân tích nguyên nhân & sửa `BannerCrudPage.java` (Phase 7.5) | VS Code |
| Báo cáo nghiệm thu gói nộp Phase 9 | `docs/assignment/PHASE_9_LMS_SUBMISSION_REPORT.md` | Kiểm chứng đóng gói LMS SOF309 | VS Code |
| Gói ZIP nộp LMS SOF309 | `submission/SOF309_FINAL_SUBMISSION.zip` | Bản nộp đã kiểm định (`18.87 MB`, `171` tệp) | Không sửa đổi |

---

## 2. Dự án Unit Testing — JUnit 5 + Mockito (`01-UNIT-TESTING/`)

| Thành phần | Đường dẫn chính xác | Vai trò |
| :--- | :--- | :--- |
| Cấu hình Maven | `01-UNIT-TESTING/pom.xml` | Java 17, JUnit Jupiter `5.10.3`, Mockito `5.14.2`, Surefire `3.2.5` |
| Mã nguồn nghiệp vụ (SUT) | `01-UNIT-TESTING/src/main/java/com/vamos/domain/` (`InputValidator.java`, `OrderStateMachine.java`, `PricingAndVoucherService.java`, `Voucher.java`, `VoucherRepository.java`) | 5 lớp domain được kiểm thử |
| Mã nguồn Unit Test | `01-UNIT-TESTING/src/test/java/com/vamos/domain/` (`InputValidatorTest.java`, `OrderStateMachineTest.java`, `PricingAndVoucherServiceTest.java`) | `34` methods / `79` invocations |
| Kết quả Surefire XML | `01-UNIT-TESTING/target/surefire-reports/TEST-com.vamos.domain.*.xml` | Bằng chứng XML `79/79 PASS` |

---

## 3. Dự án UI Automation — Selenium WebDriver 4 (`02-SELENIUM-AUTOMATION/`)

| Thành phần | Đường dẫn chính xác | Vai trò |
| :--- | :--- | :--- |
| Cấu hình Maven | `02-SELENIUM-AUTOMATION/pom.xml` | Java 17, Selenium `4.27.0`, WebDriverManager `5.9.2`, JUnit `5.10.3` |
| Base & Test Data | `02-SELENIUM-AUTOMATION/src/test/java/base/BaseTest.java`, `02-SELENIUM-AUTOMATION/src/test/java/data/TestData.java` | Khởi tạo ChromeDriver & dữ liệu test cô lập |
| Page Objects (POM) | `02-SELENIUM-AUTOMATION/src/test/java/pages/` (`LoginPage.java`, `RegisterPage.java`, `BannerCrudPage.java`) | Tách locator DOM (đã sửa XPath xóa banner ở `BannerCrudPage.java`) |
| Test Suites | `02-SELENIUM-AUTOMATION/src/test/java/tests/` (`LoginTest.java`, `RegisterTest.java`, `CrudTest.java`) | `30` methods / `37` invocations |
| Kết quả Surefire XML | `02-SELENIUM-AUTOMATION/target/surefire-reports/TEST-tests.*.xml` | Bằng chứng XML `37/37 PASS` |

---

## 4. Ảnh chụp bằng chứng & Log thực thi

- **Ảnh chụp Baseline (50 ảnh TC) & Retest (50 ảnh TC):** `docs/assignment/antigravity-test-evidence/` (các thư mục con `login/`, `register/`, `crud/` và `retest-current-source/`).
- **Log Maven & Surefire lưu trữ:** `docs/assignment/antigravity-test-evidence/retest-current-source/execution-logs/`.
