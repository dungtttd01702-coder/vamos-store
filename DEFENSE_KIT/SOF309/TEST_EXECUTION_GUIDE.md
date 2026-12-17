# HƯỚNG DẪN CHẠY KIỂM THỬ TRỰC TIẾP — MÔN SOF309 (TEST EXECUTION RUNBOOK)

Mọi câu lệnh dưới đây lấy trực tiếp từ `01-UNIT-TESTING/pom.xml`, `02-SELENIUM-AUTOMATION/pom.xml` và cấu hình ứng dụng thực tế. Đã xác minh trên máy: **Node `v24.21.0`**, **Java `21.0.12 LTS`**, **Apache Maven `3.9.9`**.

> **QUY TẮC AN TOÀN TUYỆT ĐỐI:** Chỉ chạy kiểm thử UI/Selenium với **`NODE_ENV=test`** và **`DB_NAME=vamos_store_test_db`**. Không bao giờ chạy kiểm thử vào `vamos_store_db` hay Production DB.

---

## 1. Chạy Unit Testing — JUnit 5 + Mockito (Không cần bật web server hay SQL Server)

> **Phân biệt quan trọng khi trình bày:** `01-UNIT-TESTING/` là **Java Reference Module** (viết bằng Java 17 + JUnit 5 + Mockito để kiểm thử cô lập các quy tắc nghiệp vụ cốt lõi: `InputValidator`, `OrderStateMachine`, `PricingAndVoucherService`), tách biệt với **mã nguồn ứng dụng web Node.js (`src/`)** của VAMOS STORE.

Đây là phần **nhanh nhất (~5 giây) và an toàn nhất** để demo trực tiếp trước giảng viên:

- **Chạy toàn bộ JUnit suite (`34` methods / `79` invocations):**
  ```powershell
  Set-Location "C:\Users\Admin\Desktop\dự án JAV\01-UNIT-TESTING"
  mvn test
  ```
- **Chạy riêng 1 lớp hoặc 1 test method (ví dụ khi giảng viên yêu cầu xem nhanh):**
  ```powershell
  Set-Location "C:\Users\Admin\Desktop\dự án JAV\01-UNIT-TESTING"
  mvn test -Dtest=OrderStateMachineTest
  mvn test -Dtest=InputValidatorTest#testValidEmailFormats
  ```

**Kết quả kỳ vọng (đã xác minh):**
- `Tests run: 79, Failures: 0, Errors: 0, Skipped: 0` (`34` methods, `79/79` invocations PASS).
- Xem kết quả Surefire XML tại:
  - `01-UNIT-TESTING/target/surefire-reports/TEST-com.vamos.domain.InputValidatorTest.xml`
  - `01-UNIT-TESTING/target/surefire-reports/TEST-com.vamos.domain.OrderStateMachineTest.xml`
  - `01-UNIT-TESTING/target/surefire-reports/TEST-com.vamos.domain.PricingAndVoucherServiceTest.xml`

---

## 2. Khởi chạy môi trường Test an toàn (Chỉ cần khi demo Selenium trực tiếp)

Mở **Terminal 1 (PowerShell)** tại `C:\Users\Admin\Desktop\dự án JAV`:

```powershell
$env:NODE_ENV = "test"
$env:PORT = "3000"
$env:DB_NAME = "vamos_store_test_db"
$env:DB_TEST_NAME = "vamos_store_test_db"
node server.js
```

**Xác minh trước khi chạy Selenium:**
1. Quan sát log khởi động: xác nhận ứng dụng kết nối đúng **`vamos_store_test_db`** (tầng `src/config/db-guard.js` sẽ chặn nếu trỏ sai DB).
2. Kiểm tra nhanh: `http://localhost:3000/health/ready` trả `200 OK`.

---

## 3. Chạy Selenium WebDriver Automation (Chrome thật)

Mở **Terminal 2 (PowerShell)**:

- **Chạy toàn bộ bộ Selenium (`30` methods / `37` invocations):**
  ```powershell
  Set-Location "C:\Users\Admin\Desktop\dự án JAV\02-SELENIUM-AUTOMATION"
  mvn test
  ```
- **Chạy riêng 1 lớp kiểm thử cho nhanh khi giảng viên yêu cầu (ví dụ `CrudTest` hoặc `LoginTest`):**
  ```powershell
  Set-Location "C:\Users\Admin\Desktop\dự án JAV\02-SELENIUM-AUTOMATION"
  mvn test -Dtest=LoginTest
  mvn test -Dtest=CrudTest#testDeleteBanner
  ```

**Kết quả kỳ vọng (đã xác minh ở Phase 7.5):**
- Toàn bộ bộ test: `Tests run: 37, Failures: 0, Errors: 0, Skipped: 0`.
- Xem kết quả Surefire XML tại:
  - `02-SELENIUM-AUTOMATION/target/surefire-reports/TEST-tests.LoginTest.xml`
  - `02-SELENIUM-AUTOMATION/target/surefire-reports/TEST-tests.RegisterTest.xml`
  - `02-SELENIUM-AUTOMATION/target/surefire-reports/TEST-tests.CrudTest.xml`

---

## 4. Trình bày Screenshot & Báo cáo cho giảng viên

1. Mở `docs/assignment/ASSIGNMENT_TEST_CASES.xlsx` → cho thấy đủ 84 TC (`83 PASS`, `0 FAIL`, `1 BLOCKED`).
2. Mở `docs/assignment/antigravity-test-evidence/` → cho thấy ảnh chụp từng TC (cả `50` ảnh baseline và `50` ảnh Retest trong `retest-current-source/`).
3. Mở `docs/assignment/antigravity-test-evidence/retest-current-source/SELENIUM_REPAIR_REPORT.md` → minh chứng quá trình phân tích DOM và sửa XPath `BannerCrudPage.java`.
4. Mở `docs/assignment/Bao_cao_ASM_SOF309_Tran_Trung_Dung.pdf` (`48` trang) → báo cáo hoàn chỉnh.

---

## 5. Dừng Server & Dọn dữ liệu sau khi demo xong

1. Quay lại **Terminal 1** đang chạy `node server.js` → nhấn `Ctrl + C` để tắt server test.
2. Nếu chạy lại nhiều lần và muốn đưa `vamos_store_test_db` về trạng thái sạch ban đầu (chỉ dùng cho môi trường `test`, có bảo vệ bởi `db-guard.js`):
   ```powershell
   $env:NODE_ENV = "test"
   node tests/setup_test_db.js
   ```
   *(Hoặc `npm.cmd run test:db-setup` — dùng trực tiếp `node` hoặc `npm.cmd` trên PowerShell để tránh lỗi ExecutionPolicy của `npm.ps1`. Không chạy bất kỳ lệnh reset nào trên `vamos_store_db` hay Production.)*
