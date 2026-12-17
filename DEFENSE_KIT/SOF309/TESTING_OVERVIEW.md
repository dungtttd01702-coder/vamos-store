# TỔNG QUAN KIỂM THỬ — MÔN SOF309 (VAMOS STORE)

Tài liệu tóm tắt ngắn gọn các khái niệm cốt lõi và 3 bộ kết quả chính thức để trả lời chuẩn xác khi bảo vệ SOF309.

---

## 1. Giải thích ngắn gọn các khái niệm kiểm thử áp dụng trong đồ án

1. **Manual Testing vs Automation Testing:**
   - *Manual Testing:* Con người tự thiết kế kịch bản, thao tác trực tiếp trên giao diện để đánh giá trải nghiệm và phát hiện lỗi bất thường (UI, thông báo lỗi, logic hiển thị).
   - *Automation Testing:* Viết mã tự động (JUnit 5 cho logic nghiệp vụ, Selenium WebDriver cho trình duyệt) để lặp lại nhanh, chính xác và không bỏ sót khi kiểm thử hồi quy.
2. **Test Case, Test Data, Expected Result, Actual Result:**
   - *Test Case:* Một kịch bản kiểm thử độc lập gồm ID, điều kiện tiên quyết, các bước thực hiện, dữ liệu đầu vào (*Test Data*), kết quả mong đợi (*Expected Result*) và kết quả thực tế (*Actual Result*) sau khi chạy để kết luận `PASS` / `FAIL` / `BLOCKED`.
3. **Unit Testing với JUnit 5 + Mockito (`01-UNIT-TESTING/`):**
   - Kiểm thử cô lập từng đơn vị logic nghiệp vụ (`InputValidator`, `OrderStateMachine`, `PricingAndVoucherService`) không phụ thuộc CSDL hay trình duyệt. Dùng `@ParameterizedTest` (`@CsvSource`, `@ValueSource`) để 1 method kiểm tra nhiều giá trị biên và dùng **Mockito** giả lập `VoucherRepository`.
4. **Selenium WebDriver 4 + Page Object Model (`02-SELENIUM-AUTOMATION/`):**
   - Tự động điều khiển trình duyệt Chrome thật thực hiện Đăng nhập (`LoginTest`), Đăng ký (`RegisterTest`) và CRUD Banner Admin (`CrudTest`). Mẫu **POM** (`LoginPage`, `RegisterPage`, `BannerCrudPage`) tách locator DOM khỏi logic kiểm thử để dễ bảo trì khi giao diện thay đổi.
5. **Antigravity Browser Agent:**
   - Tác nhân điều phối trình duyệt thực thi toàn bộ 50 UI Test Cases trực tiếp trên Chrome thật, chụp ảnh màn hình có hệ thống (50 ảnh baseline + 50 ảnh Retest) và đối chiếu log/DOM tự động.
6. **Regression Testing (Kiểm thử hồi quy):**
   - Chạy lại toàn bộ bộ test sau khi mã nguồn thay đổi (ví dụ sau 5 thay đổi trên `src/` ở Phase 7 và sau khi sửa XPath `BannerCrudPage.java` ở Phase 7.5) để chắc chắn sửa lỗi mới không làm hỏng chức năng cũ.
7. **Test Evidence & Test Report:**
   - Mọi kết luận PASS/BLOCKED đều có bằng chứng kiểm chứng độc lập: tệp Surefire XML, log Maven, `100` ảnh chụp PNG (`50` baseline + `50` Retest), Excel `ASSIGNMENT_TEST_CASES.xlsx` và báo cáo tổng hợp PDF `48` trang.

---

## 2. Ba bộ kết quả chính thức (TUYỆT ĐỐI KHÔNG CỘNG TRÙNG)

### Bộ A — 84 Test Cases chính (trong `ASSIGNMENT_TEST_CASES.xlsx`)
- **34 Unit Test Cases:** `InputValidator` (`12`), `OrderStateMachine` (`10`), `PricingAndVoucherService` (`12`) → **34/34 PASS**.
- **50 UI Test Cases:** `Login` (`20`: `19 PASS`, `1 BLOCKED`), `Register` (`15/15 PASS`), `Admin Banner CRUD` (`15/15 PASS`).
- **Tổng hợp Bộ A:** **84 Test Cases** = **`83 PASS` · `0 FAIL` · `1 BLOCKED` (`TC_LOGIN_019`)**.

### Bộ B — JUnit 5 (Maven Surefire — `01-UNIT-TESTING/`)
- **34 test methods** (tương ứng 34 Unit TC IDs).
- **79 invocations** (nhờ `@ParameterizedTest` chạy nhiều bộ dữ liệu biên/tương đương trên cùng 1 method).
- **Kết quả:** **`79/79 PASS`** (`0` failures, `0` errors, `0` skipped).

### Bộ C — Selenium WebDriver (Maven Surefire — `02-SELENIUM-AUTOMATION/`)
- **30 test methods** (`LoginTest`, `RegisterTest`, `CrudTest`).
- **37 invocations** (gồm các parameterized tests trên Chrome thật).
- **Kết quả:** **`37/37 PASS`** (`0` failures, `0` errors, `0` skipped) sau khi sửa XPath trong `BannerCrudPage.java` ở Phase 7.5.
- **Lưu ý quan trọng:** **KHÔNG cộng 37 Selenium invocations vào 84 Test Cases chính** vì Selenium là lớp tự động hóa kiểm chứng cho cùng nhóm màn hình Login/Register/Banner CRUD, không phải 37 Test Case nghiệp vụ mới tách biệt.
