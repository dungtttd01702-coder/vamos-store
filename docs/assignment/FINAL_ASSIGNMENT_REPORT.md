# BÁO CÁO TỔNG KẾT ASSIGNMENT – KIỂM THỬ NÂNG CAO CÙNG AI (SOF309)

> **Sinh viên thực hiện:** Trần Trung Dũng (MSSV: TD01702 – Lớp: SD22341)  
> **Giảng viên hướng dẫn:** ThS. Nguyễn Văn Định  
> **Dự án ứng dụng (Y1):** Hệ thống Thương mại Điện tử Giày Dép VAMOS STORE (`http://localhost:3000`)

---

## 1. Giới thiệu đề tài & Mục tiêu
Đề tài áp dụng quy trình kiểm thử tự động hiện đại kết hợp **Gen AI + RAG** vào dự án thực tế **VAMOS STORE**, bao gồm:
- Xác minh ứng dụng web chạy thực tế với cơ sở dữ liệu Microsoft SQL Server (`vamos_store_db`).
- Xây dựng 2 dự án kiểm thử độc lập bằng **Java 17, Maven, JUnit 5, Mockito, Selenium WebDriver 4 và Page Object Model (POM)**.
- Thiết lập đường ống **GitHub Actions CI/CD** và lưu trữ đầy đủ minh chứng AI qua các giai đoạn.

## 2. Môi trường & Công nghệ sử dụng
- **Hệ điều hành:** Windows 10 (64-bit)
- **Runtime / Build:** JDK 21 (biên dịch chuẩn Java 17), Apache Maven 3.9.9, Node.js `v24.21.0`
- **Cơ sở dữ liệu:** Microsoft SQL Server (`127.0.0.1:1433`, DB `vamos_store_db`, 40 sản phẩm)
- **Thư viện kiểm thử:** JUnit 5 (`5.10.3`), Mockito (`5.14.2`), Selenium WebDriver (`4.27.0`), WebDriverManager (`5.9.2`), Google Chrome `158`

## 3. Kiến trúc hệ thống & Đánh giá Y1/Y3
- VAMOS STORE được xây dựng bằng **Node.js / Express + Pug + MSSQL** theo mô hình MVC phân tầng.
- Để đảm bảo **trung thực kỹ thuật tuyệt đối** (không giả vờ JUnit gọi trực tiếp hàm JavaScript):
  1. **Kiểm thử Unit Test gốc trên Node.js:** Chạy trực tiếp `node tests/test_validator.js` (**29/29 PASS**) và `node tests/test_voucher_stock_unit.js` (**8/8 PASS**).
  2. **Dự án 01 (`01-UNIT-TESTING/`):** Triển khai **Java Reference Module** (`InputValidator`, `OrderStateMachine`, `PricingAndVoucherService`) ánh xạ 1-1 quy tắc nghiệp vụ từ `validator.js` và `05-business-rules.md`, kiểm thử bằng JUnit 5 + Mockito.
  3. **Dự án 02 (`02-SELENIUM-AUTOMATION/`):** Kiểm thử Web UI trực tiếp trên ứng dụng VAMOS STORE đang chạy tại `http://localhost:3000` qua 3 trang Page Object: `LoginPage`, `RegisterPage`, `BannerCrudPage`.

## 4. Thiết kế Test Plan, Test Case & Kỹ thuật RAG + AI (Y2, Y6)
- **Tài liệu:** `docs/assignment/TEST_PLAN.md` (15 mục) và `docs/assignment/ASSIGNMENT_TEST_CASES.xlsx` (7 sheet, **68 Test Case**).
- **RAG (`docs/ai-evidence/rag/`):** Trích xuất tri thức chuẩn hóa (`KB-01`, `KB-02`, `KB-03`) từ mã nguồn và `05-business-rules.md`; phát hiện và chỉnh sửa quy tắc mật khẩu từ 8 ký tự về đúng **6 ký tự** theo `src/utils/validator.js`.
- **Minh chứng AI (`docs/ai-evidence/`):** Lưu đủ 9 prompt (`01..09`), nhật ký debug thực tế (`debug-evidence/DEBUG_EVIDENCE.md`) và bảng quyết định review (`review-decisions/REVIEW_DECISIONS.md`).

## 5. Kết quả thực thi kiểm thử thực tế
1. **Unit Test gốc (Node.js):**
   - `tests/test_validator.js`: **29/29 PASS**
   - `tests/test_voucher_stock_unit.js`: **8/8 PASS**
2. **Dự án 01 – `01-UNIT-TESTING` (`mvn clean test`):**
   - `InputValidatorTest`: **32 PASS, 0 FAIL, 0 ERROR**
   - `OrderStateMachineTest`: **12 PASS, 0 FAIL, 0 ERROR**
   - `PricingAndVoucherServiceTest` (Mockito): **5 PASS, 0 FAIL, 0 ERROR**
   - **Tổng `01-UNIT-TESTING`:** **49/49 PASS (100%)**
3. **Dự án 02 – `02-SELENIUM-AUTOMATION` (`mvn clean test -Dheadless=true` trên `http://localhost:3000`):**
   - `CrudTest` (`/admin/banners`): **7/7 PASS**
   - `LoginTest` (`/auth/login`): **16/16 PASS**
   - `RegisterTest` (`/auth/register`): **14/14 PASS**
   - **Tổng `02-SELENIUM-AUTOMATION`:** **37/37 PASS (100%)**
4. **Tổng hợp Excel (`ASSIGNMENT_TEST_CASES.xlsx`):**
   - **68 Test Case** (`18` Unit, `20` Login, `15` Register, `15` CRUD): **48 Automated PASS**, **20 Manual NOT EXECUTED**, **0 FAIL**.

## 6. GitHub Actions CI/CD (Y5)
- Tệp cấu hình `.github/workflows/automation-tests.yml` tự động chạy trên `ubuntu-latest` khi `push`, `pull_request` hoặc `workflow_dispatch`:
  - Chạy Unit Test Node.js gốc (`test_validator.js`, `test_voucher_stock_unit.js`).
  - Chạy nhóm Smoke Test (`mvn test -Dgroups=smoke`) và toàn bộ `01-UNIT-TESTING` (`mvn clean test`).
  - Biên dịch kiểm tra `02-SELENIUM-AUTOMATION` (`mvn test-compile`).
  - Upload Surefire XML & screenshot Artifacts với điều kiện `if: always()`.

## 7. Kết luận
Toàn bộ các yêu cầu từ **Y1 đến Y6** của Assignment môn Kiểm thử nâng cao cùng AI (SOF309) đã được triển khai, chạy kiểm chứng thực tế trên ứng dụng VAMOS STORE và đóng gói đầy đủ tài liệu phục vụ nộp bài LMS và bảo vệ trước giảng viên.
