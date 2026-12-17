# 25 CÂU HỎI PHẢN BIỆN THƯỜNG GẶP — MÔN SOF309 (KIỂM THỬ NÂNG CAO)

Mỗi câu gồm: **Câu hỏi**, **Trả lời chi tiết**, **File chứng minh mở trực tiếp**, và **Câu nói ngắn gọn khi bảo vệ**.

---

## NHÓM 1: CHIẾN LƯỢC & SỐ LIỆU KIỂM THỬ

### Câu 1: Hãy giải thích vì sao có 3 con số khác nhau: 84 Test Cases, 79 JUnit invocations và 37 Selenium invocations?
- **Trả lời:** `84` Test Cases trong Excel là danh sách Test Case chính thức (`34` Unit + `50` UI). `79` JUnit invocations là số lần thực thi thực tế của `34` Unit methods vì có `@ParameterizedTest` chạy nhiều bộ dữ liệu trên 1 method. `37` Selenium invocations là số lần chạy của bộ UI Automation (`30` methods) trên Chrome thật — tuyệt đối **không cộng `37` vào `84`** để tránh đếm trùng.
- **Chứng minh:** `docs/assignment/ASSIGNMENT_TEST_CASES.xlsx`, `01-UNIT-TESTING/target/surefire-reports/`, `02-SELENIUM-AUTOMATION/target/surefire-reports/`.
- **Nói ngắn:** *"84 là số Test Case thiết kế chính; 79 là số lần chạy thực tế của 34 Unit method nhờ ParameterizedTest; còn 37 là bộ Selenium tự động hóa riêng nên em tách bạch, không cộng dồn ạ."*

### Câu 2: Vì sao `TC_LOGIN_019` ghi `BLOCKED` chứ không sửa thành `PASS` hoặc xóa đi?
- **Trả lời:** `TC_LOGIN_019` kiểm tra chức năng *Quên mật khẩu* điều hướng tới trang đặt lại mật khẩu. Chức năng này thuộc phạm vi **Designed Only** (chưa triển khai backend/email). Ở bản trước trang login có link 404 nên `FAIL`; sau khi sửa bỏ link hỏng và hiển thị thông báo chưa hỗ trợ, test case vẫn không thể đạt *Expected Result* gốc do thiếu tính năng backend, nên giữ nguyên TC và phân loại trung thực là `BLOCKED`.
- **Chứng minh:** `docs/assignment/ASSIGNMENT_TEST_CASES.xlsx` (dòng `TC_LOGIN_019`), `src/views/pages/auth/login.pug`, `docs/assignment/TEST_PLAN.md`.
- **Nói ngắn:** *"Em không sửa Expected Result để làm đẹp báo cáo; vì Quên mật khẩu thuộc Designed Only chưa có backend nên trạng thái trung thực là BLOCKED ạ."*

### Câu 3: Sự khác nhau giữa `FAIL` và `BLOCKED` trong dự án này là gì?
- **Trả lời:** `FAIL` là khi chức năng thuộc phạm vi đã triển khai nhưng chạy sai so với kỳ vọng (như khi link `/auth/forgot-password` trả 404 ở đợt baseline). `BLOCKED` là khi không thể thực thi tiếp để kiểm chứng *Expected Result* do phụ thuộc/tính năng ngoài phạm vi chưa triển khai.
- **Chứng minh:** `docs/assignment/TEST_PLAN.md`, `docs/assignment/PHASE_8_FINAL_RECONCILIATION_REPORT.md`.
- **Nói ngắn:** *"FAIL là chức năng chạy sai hoặc lỗi 404; còn BLOCKED là bị chặn không thực thi được do tính năng backend chưa triển khai theo phạm vi dự án ạ."*

### Câu 4: Tại sao lại có 2 bộ ảnh chụp: 50 ảnh Baseline và 50 ảnh Retest?
- **Trả lời:** Sau đợt kiểm thử đầu tiên (`50` ảnh baseline), mã nguồn `src/` có 5 thay đổi quan trọng (thông báo Quên mật khẩu, sửa regex email/SĐT, thông báo độ dài mật khẩu `6–100`, thêm `Cache-Control` cho Admin, xử lý `pageshow` khi Back sau Logout). Để đảm bảo bằng chứng đại diện cho mã nguồn hiện tại, em đã thực hiện Regression Retest toàn bộ `50` UI TC và chụp lại đủ `50` ảnh mới.
- **Chứng minh:** `docs/assignment/antigravity-test-evidence/retest-current-source/RETEST_REPORT.md`, thư mục ảnh `docs/assignment/antigravity-test-evidence/`.
- **Nói ngắn:** *"Vì mã nguồn có 5 thay đổi sau đợt đầu nên em chạy lại toàn bộ 50 ca UI và chụp đủ 50 ảnh Retest để bằng chứng khớp 100% với code hiện tại ạ."*

### Câu 5: Làm sao đảm bảo quá trình chạy kiểm thử không làm hỏng dữ liệu thật của ứng dụng?
- **Trả lời:** Toàn bộ kiểm thử chạy với `NODE_ENV=test` kết nối riêng vào `vamos_store_test_db`. Ngoài ra mã nguồn có `src/config/db-guard.js` kiểm tra tên DB theo `NODE_ENV`, ngăn không cho môi trường test kết nối nhầm vào `vamos_store_db` hoặc Production.
- **Chứng minh:** `src/config/db-guard.js`, `DEFENSE_KIT/SOF309/TEST_EXECUTION_GUIDE.md`.
- **Nói ngắn:** *"Mọi kiểm thử đều chạy cô lập trên vamos_store_test_db và có lớp db-guard.js chặn nhầm database ạ."*

---

## NHÓM 2: UNIT TESTING (JUNIT 5 + MOCKITO)

### Câu 6: Trong `01-UNIT-TESTING`, em kiểm thử những thành phần nghiệp vụ nào?
- **Trả lời:** 3 lớp nghiệp vụ cốt lõi không phụ thuộc giao diện hay DB: `InputValidator` (kiểm tra email, SĐT Việt Nam, mật khẩu `6–100` ký tự), `OrderStateMachine` (ma trận chuyển trạng thái đơn hàng hợp lệ/bất hợp lệ), và `PricingAndVoucherService` (tính tổng tiền, giảm giá `%`, giảm cố định, `free_shipping`, kiểm tra đơn tối thiểu & hạn sử dụng voucher).
- **Chứng minh:** `01-UNIT-TESTING/src/main/java/com/vamos/domain/`.
- **Nói ngắn:** *"Em tập trung Unit Test vào 3 lớp nghiệp vụ quan trọng nhất: InputValidator, OrderStateMachine và PricingAndVoucherService ạ."*

### Câu 7: Em dùng Mockito ở đâu và vì sao cần Mock?
- **Trả lời:** Em dùng Mockito (`@ExtendWith(MockitoExtension.class)`, `@Mock`, `when(...).thenReturn(...)`, `verify(...)`) trong `PricingAndVoucherServiceTest` để giả lập `VoucherRepository`. Nhờ đó test chạy cực nhanh (~5 giây), không phụ thuộc SQL Server và dễ tạo các tình huống biên (voucher hết hạn, hết lượt dùng, không tồn tại).
- **Chứng minh:** `01-UNIT-TESTING/src/test/java/com/vamos/domain/PricingAndVoucherServiceTest.java`, `01-UNIT-TESTING/src/main/java/com/vamos/domain/VoucherRepository.java`.
- **Nói ngắn:** *"Em mock VoucherRepository bằng Mockito để cô lập hoàn toàn PricingAndVoucherService khỏi CSDL và tạo nhanh các ca biên ạ."*

### Câu 8: `@ParameterizedTest` giúp ích gì trong bài này? Mở ví dụ cụ thể?
- **Trả lời:** Thay vì viết lặp lại 5–10 method giống hệt nhau chỉ khác dữ liệu đầu vào, `@ParameterizedTest` kết hợp `@ValueSource` / `@CsvSource` cho phép 1 method chạy với nhiều giá trị biên/không hợp lệ khác nhau — giúp `34` test methods mở rộng thành `79` invocations kiểm phủ sâu mà code vẫn gọn.
- **Chứng minh:** `01-UNIT-TESTING/src/test/java/com/vamos/domain/InputValidatorTest.java`, `OrderStateMachineTest.java`.
- **Nói ngắn:** *"ParameterizedTest giúp em kiểm tra nhiều giá trị biên chỉ trong 1 method nên 34 method chạy ra tới 79 lần kiểm chứng ạ."*

### Câu 9: Em đã áp dụng kỹ thuật Phân tích giá trị biên (BVA) ở đâu trong Unit Test?
- **Trả lời:** Áp dụng trực tiếp ở độ dài mật khẩu (`5` ký tự → không hợp lệ, `6` → hợp lệ, `100` → hợp lệ, `101` → không hợp lệ), giá trị đơn tối thiểu của voucher (`minOrderValue - 1` vs `minOrderValue`), và số lượt sử dụng voucher (`usedCount == usageLimit`).
- **Chứng minh:** `01-UNIT-TESTING/src/test/java/com/vamos/domain/InputValidatorTest.java`, `PricingAndVoucherServiceTest.java`.
- **Nói ngắn:** *"Em kiểm tra ngay các biên 5/6 và 100/101 ký tự mật khẩu, cùng ngưỡng giá trị đơn tối thiểu của voucher ạ."*

### Câu 10: Kiểm thử chuyển đổi trạng thái (State Transition Testing) trong `OrderStateMachineTest` kiểm tra những gì?
- **Trả lời:** Kiểm tra cả các chuyển đổi hợp lệ (`PENDING → CONFIRMED → PROCESSING → SHIPPING → COMPLETED`, hủy đơn từ `PENDING`) lẫn các chuyển đổi bị cấm (nhảy cóc `PENDING → COMPLETED`, quay ngược `COMPLETED → PENDING`, sửa đơn đã `CANCELLED`, duyệt đơn chuyển khoản chưa `PAID`).
- **Chứng minh:** `01-UNIT-TESTING/src/test/java/com/vamos/domain/OrderStateMachineTest.java`.
- **Nói ngắn:** *"Em test cả nhánh đi đúng quy trình lẫn các nhánh nhảy cóc hoặc quay ngược bị cấm của đơn hàng ạ."*

### Câu 11: Các annotation vòng đời JUnit 5 (`@BeforeEach`, `@DisplayName`, `@Test`) được dùng như thế nào?
- **Trả lời:** `@BeforeEach` khởi tạo lại đối tượng sạch trước mỗi test để các test độc lập không rò rỉ trạng thái; `@DisplayName` ghi rõ mã Test Case (`TC_UNIT_...`) và mô tả tiếng Việt giúp báo cáo Surefire dễ đọc khi đối chiếu với Excel.
- **Chứng minh:** `01-UNIT-TESTING/src/test/java/com/vamos/domain/InputValidatorTest.java`.
- **Nói ngắn:** *"BeforeEach đảm bảo mỗi test chạy trên state sạch, còn DisplayName gắn thẳng mã TC để đối chiếu với Excel ạ."*

### Câu 12: Làm sao xác minh kết quả JUnit `79/79 PASS` mà không chỉ nghe lời nói?
- **Trả lời:** Có 2 cách: (1) Mở trực tiếp 3 tệp XML do Maven Surefire xuất ra tại `01-UNIT-TESTING/target/surefire-reports/TEST-*.xml`, hoặc (2) Chạy trực tiếp `mvn test` ngay tại chỗ trong thư mục `01-UNIT-TESTING/` (mất khoảng 5 giây).
- **Chứng minh:** `01-UNIT-TESTING/target/surefire-reports/`, `01-UNIT-TESTING/pom.xml`.
- **Nói ngắn:** *"Thầy có thể xem thẳng 3 file Surefire XML hoặc em chạy lại mvn test ngay tại chỗ chỉ mất 5 giây ạ."*

---

## NHÓM 3: SELENIUM WEBDRIVER 4 & PAGE OBJECT MODEL

### Câu 13: Vì sao em dùng mô hình Page Object Model (POM) trong `02-SELENIUM-AUTOMATION`?
- **Trả lời:** POM tách phần định vị phần tử HTML (locator) và thao tác trang vào các lớp riêng (`LoginPage`, `RegisterPage`, `BannerCrudPage`), còn các lớp `*Test` chỉ chứa kịch bản và `assert`. Khi giao diện Pug thay đổi cấu trúc HTML, chỉ cần sửa đúng 1 chỗ trong Page Object mà không phải sửa hàng chục test case.
- **Chứng minh:** `02-SELENIUM-AUTOMATION/src/test/java/pages/`, `02-SELENIUM-AUTOMATION/src/test/java/tests/`.
- **Nói ngắn:** *"POM tách locator khỏi kịch bản test nên khi DOM đổi chỉ sửa 1 file Page Object là toàn bộ test chạy lại được ạ."*

### Câu 14: Hãy kể lại lỗi Selenium thực tế em đã gặp và cách sửa ở Phase 7.5?
- **Trả lời:** Trong `BannerCrudPage.java`, XPath cũ `//div[.//h3[...]]` bị khớp cả thẻ `<div>` cha bao toàn bộ danh sách banner, khiến thao tác nhấn nút Delete có nguy cơ xóa nhầm banner đầu tiên thay vì đúng banner cần xóa. Em đã kiểm tra HTML DOM thực tế của trang quản lý banner, viết lại locator nhắm chính xác container của đúng banner card đích, sau đó chạy lại toàn bộ Regression Selenium đạt `37/37 PASS`.
- **Chứng minh:** `02-SELENIUM-AUTOMATION/src/test/java/pages/BannerCrudPage.java`, `docs/assignment/antigravity-test-evidence/retest-current-source/SELENIUM_REPAIR_REPORT.md`.
- **Nói ngắn:** *"XPath cũ khớp luôn thẻ div cha bao cả danh sách nên có thể xóa nhầm banner; em đã sửa locator bám đúng từng card banner theo DOM thật và chạy lại đạt 37/37 PASS ạ."*

### Câu 15: `BaseTest.java` xử lý việc khởi tạo và đóng ChromeDriver như thế nào?
- **Trả lời:** Dùng `WebDriverManager.chromedriver().setup()` tự đồng bộ phiên bản ChromeDriver theo Chrome cài trên máy, thiết lập `WebDriverWait` (Explicit Wait) thay vì `Thread.sleep` cứng, và luôn đóng trình duyệt bằng `driver.quit()` trong `@AfterEach` để tránh rò rỉ tiến trình Chrome.
- **Chứng minh:** `02-SELENIUM-AUTOMATION/src/test/java/base/BaseTest.java`.
- **Nói ngắn:** *"BaseTest dùng WebDriverManager tự khớp bản Chrome, ưu tiên Explicit Wait và luôn quit() trong AfterEach để không treo Chrome ạ."*

### Câu 16: Vì sao nên dùng Explicit Wait (`WebDriverWait`) thay vì `Thread.sleep`?
- **Trả lời:** `Thread.sleep` luôn chờ cố định dù trang đã tải xong (làm bộ test chậm) hoặc vẫn lỗi khi máy chậm hơn thời gian sleep. `WebDriverWait` kiểm tra điều kiện phần tử hiển thị/clickable liên tục và chạy tiếp ngay khi sẵn sàng, giúp test vừa nhanh vừa ổn định.
- **Chứng minh:** `02-SELENIUM-AUTOMATION/src/test/java/pages/LoginPage.java`, `BannerCrudPage.java`.
- **Nói ngắn:** *"Explicit Wait chờ đúng điều kiện phần tử xuất hiện rồi chạy tiếp ngay nên ít flaky và nhanh hơn Thread.sleep ạ."*

### Câu 17: Làm sao `RegisterTest` và `CrudTest` chạy lặp lại nhiều lần mà không bị lỗi trùng email hoặc rác dữ liệu banner?
- **Trả lời:** `TestData.java` sinh email/tiêu đề banner động theo timestamp (unique) cho mỗi lần chạy, và `CrudTest` có bước dọn/xóa banner test tạo ra để không làm phình danh sách banner trên `vamos_store_test_db`.
- **Chứng minh:** `02-SELENIUM-AUTOMATION/src/test/java/data/TestData.java`, `02-SELENIUM-AUTOMATION/src/test/java/tests/RegisterTest.java`, `CrudTest.java`.
- **Nói ngắn:** *"Em sinh dữ liệu động gắn timestamp trong TestData và xóa banner test sau khi kiểm tra nên chạy lặp lại nhiều lần không bị đụng dữ liệu cũ ạ."*

### Câu 18: Khi chạy `CrudTest`, làm sao Selenium đăng nhập được vào trang quản trị `/admin/banners`?
- **Trả lời:** Trước các ca CRUD Banner, kịch bản sử dụng `LoginPage` đăng nhập bằng tài khoản Admin kiểm thử trên `vamos_store_test_db` (giữ cookie phiên hợp lệ + CSRF token tự động từ form render của Pug), sau đó mới điều hướng sang `/admin/banners`.
- **Chứng minh:** `02-SELENIUM-AUTOMATION/src/test/java/tests/CrudTest.java`, `pages/BannerCrudPage.java`.
- **Nói ngắn:** *"CrudTest tái sử dụng LoginPage để lấy phiên Admin hợp lệ rồi mới thao tác CRUD trên /admin/banners ạ."*

---

## NHÓM 4: LỖI PHÁT HIỆN THỰC TẾ, ANTIGRAVITY & BÁO CÁO

### Câu 19: Quá trình kiểm thử đã giúp phát hiện những lỗi thực tế nào trên ứng dụng VAMOS STORE?
- **Trả lời:** Phát hiện 5 vấn đề thực tế đã được ghi nhận và xử lý: (1) Link `/auth/forgot-password` trả HTTP 404; (2) Regex `pattern` của email và số điện thoại trên HTML gây `SyntaxError` trên Chrome; (3) Thông báo lỗi khi mật khẩu vượt quá 100 ký tự chưa khớp phạm vi `6–100`; (4) Trang `/admin` thiếu `Cache-Control: no-store` khi nhấn Back sau Logout; (5) Lỗi XPath container cha trong `BannerCrudPage.java`.
- **Chứng minh:** `docs/assignment/antigravity-test-evidence/retest-current-source/RETEST_REPORT.md`, `SELENIUM_REPAIR_REPORT.md`.
- **Nói ngắn:** *"Kiểm thử đã tìm ra 4 lỗi thật trên web (link 404, regex Chrome SyntaxError, thông báo mật khẩu >100 ký tự, cache nút Back Admin) và 1 lỗi XPath trên script Selenium ạ."*

### Câu 20: Vai trò của Antigravity Browser Agent trong quy trình kiểm thử SOF309 là gì?
- **Trả lời:** Antigravity Browser Agent điều khiển trực tiếp Chrome qua Chrome DevTools để thực thi đủ `50` UI Test Cases (Login `20`, Register `15`, Banner CRUD `15`), tự động chụp ảnh bằng chứng cho từng TC, kiểm tra console error/HTTP status và tạo báo cáo đối chiếu — bổ sung cho bộ JUnit và Selenium viết bằng Java.
- **Chứng minh:** `docs/assignment/antigravity-test-evidence/FINAL_ANTIGRAVITY_TEST_REPORT.md`.
- **Nói ngắn:** *"Antigravity Browser Agent giúp thực thi tự động 50 UI test case trên Chrome thật, bắt console error và chụp đủ ảnh bằng chứng theo từng mã TC ạ."*

### Câu 21: Kiểm thử hồi quy (Regression Testing) được thực hiện ở những mốc nào?
- **Trả lời:** Thực hiện 2 vòng hồi quy đầy đủ: Vòng 1 (Phase 7) chạy lại 50 UI TC và toàn bộ JUnit sau 5 thay đổi trên `src/`; Vòng 2 (Phase 7.5) chạy lại toàn bộ `37/37` Selenium invocations sau khi sửa locator trong `BannerCrudPage.java` để chắc chắn mọi kịch bản Login, Register, CRUD đều xanh 100%.
- **Chứng minh:** `docs/assignment/antigravity-test-evidence/retest-current-source/RETEST_REPORT.md`, `execution-logs/phase7_5_selenium_full_regression.log`.
- **Nói ngắn:** *"Em chạy Regression 2 vòng sau khi sửa 5 file nguồn và sau khi sửa XPath Selenium để chắc chắn không phát sinh lỗi dây chuyền ạ."*

### Câu 22: Làm sao kiểm tra tính nhất quán giữa Excel, Word, PDF và Surefire XML?
- **Trả lời:** Ở Phase 8 và Phase 9, toàn bộ số liệu giữa `ASSIGNMENT_TEST_CASES.xlsx` (`84` TC: `83 PASS`, `0 FAIL`, `1 BLOCKED`), `Bao_cao_ASM_SOF309_Tran_Trung_Dung.{docx,pdf}` (`48` trang), `FINAL_ASSIGNMENT_REPORT.md`, và các tệp Surefire XML (`79/79` JUnit, `37/37` Selenium) đều được đối chiếu tự động không còn sai lệch số liệu hay phân loại.
- **Chứng minh:** `docs/assignment/PHASE_8_FINAL_RECONCILIATION_REPORT.md`, `docs/assignment/PHASE_9_LMS_SUBMISSION_REPORT.md`.
- **Nói ngắn:** *"Em đối chiếu chéo tự động giữa Excel, Word, PDF và XML Surefire nên mọi con số 84 / 83 / 1 / 79 / 37 đều khớp tuyệt đối ạ."*

### Câu 23: Tại sao không chạy thẳng Selenium vào `vamos_store_db` mà phải dùng `vamos_store_test_db`?
- **Trả lời:** Selenium thực hiện thao tác ghi thật (tạo tài khoản mới, thêm/sửa/xóa banner). Nếu chạy vào `vamos_store_db` sẽ làm bẩn dữ liệu demo/phát triển. Chạy trên `vamos_store_test_db` giúp cô lập hoàn toàn và dễ reset sạch sau khi test.
- **Chứng minh:** `DEFENSE_KIT/SOF309/TEST_EXECUTION_GUIDE.md`, `src/config/db-guard.js`.
- **Nói ngắn:** *"Selenium có thao tác thêm/xóa thật nên bắt buộc chạy trên vamos_store_test_db để giữ sạch dữ liệu phát triển ạ."*

### Câu 24: Trong trường hợp test UI bị FAIL bất ngờ khi demo trực tiếp thì em xử lý thế nào?
- **Trả lời:** Kiểm tra theo 3 bước: (1) Xác nhận server test trên cổng `3000` đang chạy với `NODE_ENV=test` và `http://localhost:3000/health/ready` trả `200 OK`; (2) Đọc thông báo lỗi/dòng code fail trong output Maven Surefire; (3) Mở ảnh bằng chứng và log `phase7_5_selenium_full_regression.log` đã xác minh trước đó để đối chiếu xem là lỗi môi trường hay lỗi logic.
- **Chứng minh:** `docs/assignment/antigravity-test-evidence/retest-current-source/execution-logs/phase7_5_selenium_full_regression.log`.
- **Nói ngắn:** *"Em kiểm tra ngay health/ready của server test, đọc stacktrace Surefire và đối chiếu với log hồi quy đã lưu ạ."*

### Câu 25: Nếu giảng viên muốn xem bằng chứng của riêng 1 Test Case bất kỳ (ví dụ `TC_CRUD_015` hoặc `TC_LOGIN_019`), em mở ở đâu nhanh nhất?
- **Trả lời:** Mở `docs/assignment/ASSIGNMENT_TEST_CASES.xlsx` lọc đúng mã TC để xem Test Data/Expected/Actual, sau đó mở đúng ảnh `TC_CRUD_015*.png` hoặc `TC_LOGIN_019*.png` trong `docs/assignment/antigravity-test-evidence/retest-current-source/screenshots/` (bản mới nhất) hoặc thư mục baseline `docs/assignment/antigravity-test-evidence/screenshots/`.
- **Chứng minh:** `docs/assignment/ASSIGNMENT_TEST_CASES.xlsx`, `docs/assignment/antigravity-test-evidence/`.
- **Nói ngắn:** *"Mỗi mã TC đều có dòng mô tả trong Excel và file ảnh chụp mang đúng tên mã TC trong thư mục antigravity-test-evidence nên em mở ra được trong 5 giây ạ."*

---

## NHÓM 5: KỸ THUẬT THIẾT KẾ TEST CASE & CHI TIẾT MÃ NGUỒN

### Câu 26: Em áp dụng Phân vùng tương đương (Equivalence Partitioning — EP) ở đâu trong bộ 84 Test Cases?
- **Trả lời:** Với trường mật khẩu (`6–100` ký tự), em chia thành 3 phân vùng: `< 6` ký tự (không hợp lệ), `6–100` ký tự (hợp lệ), và `> 100` ký tự (không hợp lệ). Với trường email và SĐT, chia phân vùng định dạng hợp lệ và các lớp không hợp lệ (rỗng, thiếu `@`, sai đầu số, ký tự đặc biệt).
- **Chứng minh:** `01-UNIT-TESTING/src/test/java/com/vamos/domain/InputValidatorTest.java`, `docs/assignment/ASSIGNMENT_TEST_CASES.xlsx`.
- **Nói ngắn:** *"Em chia miền đầu vào thành các lớp hợp lệ và không hợp lệ đại diện như mật khẩu <6, 6–100 và >100 ký tự để giảm trùng lặp mà vẫn đủ độ phủ ạ."*

### Câu 27: Em phân biệt Positive Testing và Negative Testing trong bài nộp như thế nào?
- **Trả lời:** **Positive Testing** kiểm tra luồng đi đúng với dữ liệu hợp lệ (đăng nhập đúng, đăng ký hợp lệ, chuyển trạng thái đơn đúng quy trình, thêm/sửa/xóa banner thành công). **Negative Testing** cố tình truyền dữ liệu sai/vi phạm quy tắc (sai mật khẩu, email trùng, tài khoản bị khóa, mật khẩu `101` ký tự, nhảy cóc trạng thái đơn, voucher hết hạn) để chắc chắn hệ thống chặn đúng và báo lỗi rõ.
- **Chứng minh:** `02-SELENIUM-AUTOMATION/src/test/java/tests/LoginTest.java`, `RegisterTest.java`, `01-UNIT-TESTING/src/test/java/com/vamos/domain/OrderStateMachineTest.java`.
- **Nói ngắn:** *"Mỗi phân hệ em đều có cả ca Positive chứng minh chức năng chạy đúng và ca Negative chứng minh hệ thống từ chối an toàn khi gặp dữ liệu sai ạ."*

### Câu 28: Tại sao `01-UNIT-TESTING` viết bằng Java trong khi web VAMOS STORE chạy Node.js?
- **Trả lời:** `01-UNIT-TESTING` là **Java Reference Module** mô phỏng chính xác 3 nhóm quy tắc nghiệp vụ cốt lõi của VAMOS STORE (`InputValidator`, `OrderStateMachine`, `PricingAndVoucherService`) nhằm thực hành đầy đủ kỹ thuật Unit Testing bằng **JUnit 5 + Mockito** theo chuẩn môn SOF309; còn kiểm thử trực tiếp trên ứng dụng web Node.js thật được thực hiện bởi `02-SELENIUM-AUTOMATION` (`37/37 PASS`) và Antigravity Browser Agent (`50` UI TC).
- **Chứng minh:** `01-UNIT-TESTING/pom.xml`, `01-UNIT-TESTING/src/main/java/com/vamos/domain/`, `02-SELENIUM-AUTOMATION/pom.xml`.
- **Nói ngắn:** *"01-UNIT-TESTING là module tham chiếu Java để thực hành JUnit 5 + Mockito trên quy tắc nghiệp vụ, còn Selenium và Antigravity chạy trực tiếp lên web Node.js thật ạ."*

### Câu 29: Giải thích chi tiết biểu thức XPath card-scoped trong `BannerCrudPage.java` sau khi sửa?
- **Trả lời:** Trong `BannerCrudPage.java` (dòng `84–87`), em định vị đúng card banner bằng:
  `//h3[normalize-space()='<title>']/ancestor::div[contains(concat(' ', normalize-space(@class), ' '), ' group ')][1]`
  Cách viết `ancestor::div[... ' group '][1]` đi ngược từ tiêu đề `<h3>` lên đúng thẻ `<div class="... group ...">` gần nhất bao quanh **duy nhất 1 card banner đó**, sau đó `deleteBanner()` mới tìm nút xóa tương đối `.//form[contains(@action,'/delete')]/button[@type='submit']` bên trong `card` và chờ `stalenessOf(cardHeading)` sau khi `alert.accept()`.
- **Chứng minh:** `02-SELENIUM-AUTOMATION/src/test/java/pages/BannerCrudPage.java` (`L84–L87`, `L112–L123`), `docs/assignment/antigravity-test-evidence/retest-current-source/SELENIUM_REPAIR_REPORT.md`.
- **Nói ngắn:** *"Em đi từ thẻ h3 đúng tiêu đề lên đúng div class group gần nhất [1] rồi mới tìm nút xóa tương đối bên trong card đó, nên tuyệt đối không bao giờ xóa nhầm banner khác ạ."*

### Câu 30: Một Test Case tốt trong `ASSIGNMENT_TEST_CASES.xlsx` cần những thành phần nào và vì sao cần Test Evidence đi kèm?
- **Trả lời:** Mỗi dòng Test Case gồm đủ: `Test Case ID`, tiêu đề, tiền điều kiện, các bước thực hiện, `Test Data` cụ thể, `Expected Result`, `Actual Result`, trạng thái (`PASS`/`FAIL`/`BLOCKED`) và ghi chú bằng chứng. Test Evidence (`100` ảnh PNG + Surefire XML + log Maven) giúp giảng viên kiểm chứng khách quan rằng kết quả trong báo cáo là chạy thật, không phải điền tay.
- **Chứng minh:** `docs/assignment/ASSIGNMENT_TEST_CASES.xlsx`, `01-UNIT-TESTING/target/surefire-reports/`, `02-SELENIUM-AUTOMATION/target/surefire-reports/`.
- **Nói ngắn:** *"Test Case chuẩn phải tái lập được nhờ đủ bước và Test Data, còn ảnh chụp cùng Surefire XML là bằng chứng khách quan cho từng kết luận trong báo cáo ạ."*
