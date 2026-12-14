# HƯỚNG DẪN THỰC HÀNH – ASSIGNMENT KIỂM THỬ NÂNG CAO CÙNG AI (SOF309)

## 1. Cài đặt môi trường
1. **JDK 17+:** Cài Oracle JDK hoặc Eclipse Temurin 17+, kiểm tra bằng `java -version`.
2. **Apache Maven:** Cài Maven 3.9+, thêm `bin` vào `PATH`, kiểm tra bằng `mvn -version`.
3. **Eclipse IDE / VS Code:** Mở dự án Maven bằng `File -> Import -> Existing Maven Projects` (Eclipse) hoặc `Open Folder` (VS Code).
4. **Node.js & SQL Server:** Đảm bảo dịch vụ `MSSQLSERVER` đang chạy và chạy `npm start` tại thư mục gốc `vamos-store` để mở `http://localhost:3000`.

## 2. Chạy Dự án 01 – Unit Testing (`01-UNIT-TESTING/`)
Mở terminal tại `01-UNIT-TESTING/`:
- Chạy toàn bộ JUnit 5 + Mockito:
  ```bash
  mvn clean test
  ```
- Chỉ chạy nhóm Smoke Test (`@Tag("smoke")`):
  ```bash
  mvn test -Dgroups=smoke
  ```
- Chạy thêm Unit Test gốc bằng Node.js tại thư mục gốc:
  ```bash
  node tests/test_validator.js
  node tests/test_voucher_stock_unit.js
  ```

## 3. Chạy Dự án 02 – Selenium Web UI (`02-SELENIUM-AUTOMATION/`)
Đảm bảo VAMOS STORE đang chạy ở `http://localhost:3000`, mở terminal tại `02-SELENIUM-AUTOMATION/`:
- Chạy toàn bộ (mở Chrome trực quan):
  ```bash
  mvn clean test
  ```
- Chạy chế độ Headless Chrome:
  ```bash
  mvn clean test -Dheadless=true
  ```
- Chạy từng lớp riêng lẻ (ví dụ chỉ `LoginTest`, `RegisterTest` hoặc `CrudTest`):
  ```bash
  mvn test -Dtest=LoginTest
  mvn test -Dtest=RegisterTest
  mvn test -Dtest=CrudTest
  ```
- Trong Eclipse: chuột phải vào từng phương thức `@Test` -> **Run As -> JUnit Test**.

## 4. Đọc báo cáo và kiểm tra Screenshot
- Báo cáo JUnit/Surefire: xem tại `<du-an>/target/surefire-reports/*.txt` và `*.xml`.
- Ảnh chụp màn hình khi có test thất bại: tự động lưu tại `02-SELENIUM-AUTOMATION/screenshots/<tenTest>_<timestamp>.png`.

## 5. Chạy GitHub Actions CI/CD
- Tự động chạy khi `push` hoặc tạo `pull_request` vào nhánh `main` hoặc `assignment/advanced-testing`.
- Chạy thủ công: vào tab **Actions** trên GitHub -> chọn **VAMOS Store Advanced Testing CI/CD** -> bấm **Run workflow** -> chọn `all-unit` hoặc `smoke` -> tải file báo cáo tại mục **Artifacts (`vamos-testing-reports`)**.
