# FINAL AUDIT REPORT – ASSIGNMENT SOF309 (KIỂM THỬ NÂNG CAO CÙNG AI)

> **Ngày kiểm toán:** 2026-12-13  
> **Người thực hiện kiểm toán:** Antigravity (AI Engineering Audit)  
> **Sinh viên thực hiện:** Trần Trung Dũng (MSSV: TD01702 – Lớp: SD22341)  
> **Repository:** `https://github.com/dungtttd01702-coder/vamos-store.git`  
> **Branch Assignment:** `assignment/advanced-testing`  
> **Commit đã kiểm toán trước khi sửa:** `57f885d58440abf5e9e4d821328b032e29ea0c70` (`57f885d`)  

---

## 1. TỔNG QUAN KẾT QUẢ KIỂM TOÁN

Cuộc kiểm toán cuối (Final Audit) kiểm tra toàn diện 5 trọng tâm kỹ thuật và đối chiếu trực tiếp với tài liệu gốc `Assignment.pdf` (Y1–Y6) cùng yêu cầu cập nhật của giảng viên (JUnit 5 + Selenium WebDriver 4 + Maven).

| Trọng tâm kiểm toán | Trạng thái | Tóm tắt phát hiện |
|---|---|---|
| **1. JUnit Unit Testing (Y3)** | **ĐẠT (Minh bạch kiến trúc)** | VAMOS STORE là Node.js/Express (`package.json`), không có dự án Java web khác trên máy. `InputValidator.java`, `OrderStateMachine.java`, `PricingAndVoucherService.java` là **Java Reference Module** ánh xạ 1-1 từ `src/utils/validator.js` & `docs/analysis/05-business-rules.md`. Kết hợp test Node.js gốc (`29 + 8 = 37 PASS`) và JUnit 5 (`49/49 PASS`). |
| **2. Đối chiếu số lượng Test Case (Y2)** | **ĐẠT (Đã sửa 3 ô stale)** | Tổng **68 Test Case** duy nhất (`48 Automated PASS`, `20 Manual NOT EXECUTED`, `0 FAIL`), tương ứng **48 Test Method** và **86 lượt thực thi Maven Surefire** (`49` Unit + `37` Selenium). Đã sửa 3 ô `Actual Results` ghi `"Đang kiểm chứng..."` ở `TC_LOGIN_006`, `TC_CRUD_004`, `TC_CRUD_007` trong Excel. |
| **3. GitHub Actions CI/CD (Y5)** | **ĐẠT (Có kết quả Cloud Runner)** | Run ID `49130268115` trên `ubuntu-latest` hoàn thành `status=completed`, `conclusion=success`. Chạy thật Node tests, JUnit `@Tag("smoke")`, full `01-UNIT-TESTING` (`mvn clean test`), compile `02-SELENIUM-AUTOMATION`, và upload Artifact `vamos-testing-reports` (`6729` bytes). |
| **4. File ZIP nộp LMS** | **ĐẠT (Đã đóng gói lại sau sửa Excel)** | File `TranTrungDung_SOF309_Assignment.zip` chứa đầy đủ 2 dự án kiểm thử, Excel, Test Plan, báo cáo, AI Evidence, workflow CI/CD; **0** file `.env`, `node_modules/`, `target/`, `.git/`, mật khẩu hay API key; giải nén sạch. |
| **5. Git & Repository (Y5)** | **ĐẠT** | Branch `assignment/advanced-testing` tách biệt, không force push, không mất lịch sử, không đụng chạm các thay đổi đang làm ở `feature/sepay-bank-transfer`. |
| **Đối chiếu `Assignment.pdf` vs Giảng viên** | **ĐẠT (Có ghi nhận khác biệt)** | `Assignment.pdf` (trang 3) nhắc `Junit, TestNG, Selenium`, còn yêu cầu mới nhất của giảng viên tập trung vào **JUnit 5 + Selenium + JUnit 5**. Đã giữ JUnit 5 xuyên suốt và ghi nhận rõ điểm này, không thêm TestNG dư thừa. |

---

## 2. CHI TIẾT KIỂM TOÁN 5 TRỌNG TÂM

### 2.1. JUnit Unit Testing (`01-UNIT-TESTING`)

- **Bản chất các lớp Java:**
  - `InputValidator.java` ánh xạ từ `src/utils/validator.js` (`EMAIL_REGEX`, `PHONE_REGEX`, độ dài mật khẩu `6..100`, họ tên `2..100`, `MAX_RETAIL_QUANTITY = 10`).
  - `OrderStateMachine.java` ánh xạ từ quy tắc nghiệp vụ `BR-ORD-01..03` trong `docs/analysis/05-business-rules.md`.
  - `PricingAndVoucherService.java` ánh xạ từ `BR-PRC-01..05` (tính subtotal, giảm giá phần trăm/cố định, phí vận chuyển, tổng thanh toán).
- **Khảo sát dự án Java khác:** Không có dự án web Java từ môn học trước trong Workspace hay Desktop (`C:\Users\Admin\Desktop\dự án JAV` là Node.js `>=22.0.0`, Express `4.21.2`, Pug `3.0.3`, MSSQL `vamos_store_db`).
- **Tuyên bố trung thực:** Không tuyên bố JUnit đang gọi trực tiếp runtime Node.js. Yêu cầu Y3 được đáp ứng trung thực qua 2 lớp minh chứng song hành:
  1. **Native Node.js Unit Tests (kiểm thử trực tiếp mã nguồn thật VAMOS STORE):**
     - `node tests/test_validator.js`: **29 PASSED, 0 FAILED**.
     - `node tests/test_voucher_stock_unit.js`: **8 passed, 0 failed**.
  2. **Java Reference Module JUnit 5 + Mockito (`01-UNIT-TESTING/`):**
     - `com.vamos.domain.InputValidatorTest`: `9` test method -> **32/32 PASS** (nhờ `@ParameterizedTest`).
     - `com.vamos.domain.OrderStateMachineTest`: `4` test method -> **12/12 PASS**.
     - `com.vamos.domain.PricingAndVoucherServiceTest`: `5` test method -> **5/5 PASS**.
     - **Tổng `01-UNIT-TESTING`:** **18 test method = 49 lượt chạy Surefire, 49 PASS, 0 FAIL, 0 ERROR, 0 SKIP**.

### 2.2. Đối chiếu số lượng Test Case (Excel vs JUnit/Selenium vs Surefire XML)

Phân biệt rõ 3 tầng số liệu để tránh hiểu nhầm khi bảo vệ:

| Tầng đếm | Unit Testing | Login | Register | CRUD | Tổng cộng |
|---|---:|---:|---:|---:|---:|
| **1. Test Case duy nhất (Excel `ASSIGNMENT_TEST_CASES.xlsx`)** | 18 | 20 | 15 | 15 | **68** |
| - *Automated (PASS)* | 18 | 13 | 10 | 7 | **48** |
| - *Manual (NOT EXECUTED)* | 0 | 7 | 5 | 8 | **20** |
| - *FAIL* | 0 | 0 | 0 | 0 | **0** |
| **2. Test Method trong code Java JUnit 5** | 18 | 13 | 10 | 7 | **48** |
| **3. Lượt chạy thực tế (Maven Surefire XML)** | 49 | 16 | 14 | 7 | **86** |

- **Giải thích chênh lệch `48` vs `86`:** Một số Test Method sử dụng `@ParameterizedTest` (`@CsvSource` / `@ValueSource`), nên 1 Test Case ID (1 method) sinh ra nhiều lượt chạy (invocation) trong báo cáo Surefire XML (`49` ở Unit + `37` ở Selenium = `86` lượt chạy, tất cả `86/86 PASS`).
- **7 sheet trong `docs/assignment/ASSIGNMENT_TEST_CASES.xlsx`:** `UNIT_TEST_CASES`, `LOGIN_TEST_CASES`, `REGISTER_TEST_CASES`, `CRUD_TEST_CASES`, `TEST_SUMMARY`, `TEST_DATA`, `CLASS_METHOD_COVERAGE`.
- **Sai lệch đã phát hiện & sửa:**
  - Trong lần kiểm tra Excel, 3 Test Case (`TC_LOGIN_006`, `TC_CRUD_004`, `TC_CRUD_007`) còn dòng chữ cũ `"Đang kiểm chứng bản sửa..."` ở cột `Actual Results` dù đã được gán trạng thái `PASS` sau khi chạy Selenium `37/37 PASS`.
  - **Đã sửa:** Cập nhật `scratch/build_assignment_excel.py`, tái tạo `docs/assignment/ASSIGNMENT_TEST_CASES.xlsx` và xác minh lại bằng `openpyxl`: `Stale hits = 0`, giữ nguyên đúng `68` Test Case (`48 PASS`, `20 NOT EXECUTED`, `0 FAIL`).

### 2.3. GitHub Actions CI/CD (`.github/workflows/automation-tests.yml`)

- **Trigger:** `push`, `pull_request`, `workflow_dispatch`.
- **Kết quả chạy thực tế trên Cloud Runner (`ubuntu-latest`):**
  - **Run ID:** `49130268115` (`https://github.com/dungtttd01702-coder/vamos-store/actions/runs/49130268115`)
  - **Branch / Commit:** `assignment/advanced-testing` @ `57f885d58440abf5e9e4d821328b032e29ea0c70`
  - **Trạng thái:** `status=completed`, `conclusion=success`
  - **Các bước đã chạy thật:** Checkout -> Setup JDK 17 & Node 22 -> Chạy Native Node Unit Tests -> Chạy JUnit Smoke Tests (`@Tag("smoke")` qua `-Dgroups=smoke`) -> Chạy full `01-UNIT-TESTING` (`mvn clean test`) -> Biên dịch `02-SELENIUM-AUTOMATION` (`mvn test-compile`) -> Upload Artifact.
  - **Artifact:** `vamos-testing-reports` (Artifact ID `16682584681`, `6729` bytes, `expired=False`).
- **Giới hạn minh bạch:** `02-SELENIUM-AUTOMATION` chỉ compile (`mvn test-compile`) trên Cloud Runner vì VAMOS STORE và MSSQL (`vamos_store_db`) chạy cục bộ tại `http://localhost:3000`. Toàn bộ `37/37` lượt chạy Selenium được thực thi thật trên máy local với `mvn clean test -Dheadless=true`.

### 2.4. File ZIP nộp LMS (`TranTrungDung_SOF309_Assignment.zip`)

- **Vị trí:** `C:\Users\Admin\Desktop\LabAISOF309\TranTrungDung_SOF309_Assignment.zip`.
- **Thành phần bên trong:**
  - `01-UNIT-TESTING/` (mã nguồn Java, JUnit tests, `pom.xml`, `README.md`)
  - `02-SELENIUM-AUTOMATION/` (POM `LoginPage`, `RegisterPage`, `BannerCrudPage`, `BaseTest`, `TestData`, tests, `pom.xml`, `README.md`)
  - `docs/assignment/` (`TEST_PLAN.md`, `ASSIGNMENT_TEST_CASES.xlsx`, `FINAL_ASSIGNMENT_REPORT.md`, `PRACTICE_GUIDE.md`, `DEFENSE_QUESTIONS.md`, `WORKSPACE_AUDIT.md`, `FINAL_AUDIT.md`)
  - `docs/ai-evidence/` (`AI_USAGE_LOG.md`, `prompts/`, `ai-generated/`, `final-edited/`, `debug-evidence/`, `review-decisions/`, `rag/`)
  - `.github/workflows/automation-tests.yml`, `scripts/run-all-tests.sh`
- **Kiểm tra an toàn & giải nén:** Đã đóng gói lại ZIP sau khi cập nhật Excel và bổ sung `FINAL_AUDIT.md`; kiểm tra không chứa `.env`, `.git/`, `node_modules/`, `target/`, `.class`, mật khẩu hoặc API key; giải nén thử nghiệm thành công.

### 2.5. Git và Repository

- **Branch:** `assignment/advanced-testing` (push lên `origin/assignment/advanced-testing`).
- **An toàn mã nguồn:** Không force push, không xóa lịch sử Git, không làm ảnh hưởng các thay đổi đang phát triển dở trên branch `feature/sepay-bank-transfer` trong working tree.

---

## 3. ĐỐI CHIẾU YÊU CẦU `Assignment.pdf` (Y1–Y6) VÀ YÊU CẦU MỚI CỦA GIẢNG VIÊN

| Hạng mục | `Assignment.pdf` | Yêu cầu cập nhật của giảng viên | Trạng thái đáp ứng |
|---|---|---|---|
| **Y1 – Ứng dụng** | Web từ môn trước | Dự án thực tế VAMOS STORE | **ĐẠT** (Node.js/Express + MSSQL chạy tại `localhost:3000`) |
| **Y2 – Thiết kế TC & RAG** | Thiết kế TC, Gen AI + RAG | Excel TC chi tiết | **ĐẠT** (68 TC, 7 sheet Excel, RAG local + `RETRIEVAL_LOG.md`) |
| **Y3 – Unit Testing** | JUnit (PDF có nhắc thêm TestNG ở mục sản phẩm) | JUnit 5 + Maven | **ĐẠT** (JUnit 5 + Mockito trên Java Reference Module + Node.js native tests; ghi nhận rõ không dùng TestNG vì giảng viên chốt JUnit 5) |
| **Y4 – Selenium** | Login, Register, CRUD | Selenium 4 + JUnit 5 + POM | **ĐẠT** (30 method / 37 lượt chạy PASS 100% trên `localhost:3000`) |
| **Y5 – GitHub & CI/CD** | Đẩy GitHub, GitHub Actions, Smoke, Artifact | Đẩy GitHub & chạy CI | **ĐẠT** (Run `49130268115` `success`, Artifact `vamos-testing-reports`) |
| **Y6 – Minh chứng AI** | Lưu prompt, chỉnh sửa, debug, review | Lưu minh chứng đầy đủ | **ĐẠT** (Đầy đủ trong `docs/ai-evidence/`) |

---

## 4. CÁC MỤC ĐẠT / CHƯA ĐẠT / CẦN XÁC MINH

- **Các mục đã đạt:**
  - Bộ 2 dự án Maven (`01-UNIT-TESTING` 49/49 PASS, `02-SELENIUM-AUTOMATION` 37/37 PASS), Native Node tests (`29 + 8` PASS).
  - Bộ 7 sheet Excel `ASSIGNMENT_TEST_CASES.xlsx` sạch dữ liệu stale (`68` TC: `48` PASS, `20` NOT EXECUTED, `0` FAIL).
  - GitHub Actions Run `49130268115` thành công trên Cloud Runner + có Artifact.
  - Đầy đủ tài liệu `TEST_PLAN.md`, `FINAL_ASSIGNMENT_REPORT.md`, `PRACTICE_GUIDE.md`, `DEFENSE_QUESTIONS.md`, `WORKSPACE_AUDIT.md`, `FINAL_AUDIT.md`, và `docs/ai-evidence/`.
- **Các mục chưa thực hiện (cố ý giữ nguyên theo nguyên tắc trung thực):**
  - `20` Test Case `Manual` (`7` Login, `5` Register, `8` CRUD) giữ nguyên trạng thái `NOT EXECUTED` vì chưa thực thi thủ công kèm ảnh chụp tay, không tự ý đánh dấu `PASS`.
  - Không cài đặt TestNG vì hướng dẫn cập nhật của giảng viên sử dụng JUnit 5 đồng bộ cho cả Unit Test và Selenium.
- **Các mục cần sinh viên kiểm tra lại trước khi bấm nộp:**
  - Nếu giảng viên yêu cầu thực thi thêm 20 Test Case `Manual` để đạt 100% `PASS`, sinh viên có thể chạy tay trên `http://localhost:3000` và điền `Actual Results` + `PASS/FAIL` vào Excel.

---

## 5. KẾT LUẬN NGHIỆM THU

**ĐỦ ĐIỀU KIỆN NỘP LMS VÀ BẢO VỆ TRƯỚC GIẢNG VIÊN.**  
Toàn bộ mã nguồn, kết quả kiểm thử tự động (`86/86` lượt chạy JUnit 5 PASS + `37/37` Node.js native PASS), quy trình GitHub Actions (`49130268115` `success`), minh chứng AI + RAG, tài liệu tiếng Việt và file ZIP nộp bài đều đã được kiểm chứng thực tế, nhất quán số liệu và minh bạch về ranh giới kỹ thuật giữa Node.js và Java Reference Module.
