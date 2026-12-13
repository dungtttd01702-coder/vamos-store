# BỘ CÂU HỎI & TRẢ LỜI MẪU BẢO VỆ ASSIGNMENT (SOF309)

## Nhóm 1: Unit Testing (JUnit 5 & Mockito)
1. **Unit Testing là gì?** Là kiểm thử các đơn vị mã nguồn nhỏ nhất (phương thức, lớp) trong sự cô lập hoàn toàn để đảm bảo logic xử lý đúng yêu cầu.
2. **Vì sao chọn `InputValidator`, `OrderStateMachine` và `PricingAndVoucherService` để kiểm thử?** Vì đây là nơi chứa các quy tắc nghiệp vụ quan trọng nhất của VAMOS STORE: validate email/SĐT/mật khẩu/số lượng 1–10 (`validator.js`), quyền hủy đơn (`BR-ORD-01/02`) và quy tắc voucher 1 lần/khách (`BR-PRC-03/05`).
3. **Một phương thức có những trường hợp kiểm thử nào?** Dữ liệu hợp lệ, không hợp lệ, rỗng/null, giá trị biên (ví dụ mật khẩu 5 vs 6 ký tự, số lượng 0, 1, 10, 11), ngoại lệ và quy tắc đặc biệt.
4. **JUnit 5 là gì?** Framework kiểm thử tự động chuẩn cho Java, gồm Jupiter API, Jupiter Engine và Params (`@ParameterizedTest`).
5. **`@Test` có tác dụng gì?** Đánh dấu phương thức kiểm thử để JUnit 5 tự động thực thi và đánh giá PASS/FAIL.
6. **`@BeforeEach` khác `@BeforeAll` thế nào?** `@BeforeEach` chạy trước *mỗi* phương thức test; `@BeforeAll` (phải `static`) chỉ chạy *1 lần duy nhất* trước toàn bộ class test.
7. **`assertEquals` và `assertThrows` khác nhau thế nào?** `assertEquals(expected, actual)` kiểm tra giá trị trả về bằng nhau; `assertThrows(Exception.class, ...)` kiểm tra đoạn code có ném ra đúng loại ngoại lệ mong đợi hay không.
8. **Mockito dùng để làm gì?** Dùng để giả lập (mock) các dependency bên ngoài như `VoucherRepository`, giúp test chạy nhanh mà không phụ thuộc SQL Server thật.
9. **Mock và Stub khác nhau thế nào?** Stub chỉ trả về dữ liệu định sẵn (`when(...).thenReturn(...)`); Mock ngoài trả dữ liệu còn cho phép xác minh hành vi gọi hàm (`verify(..., times(1))`).
10. **Test Case và Test Script khác nhau thế nào?** Test Case là tài liệu thiết kế mô tả kịch bản/dữ liệu/kết quả mong đợi (trong Excel); Test Script là mã nguồn tự động hóa kịch bản đó (trong Java/JUnit/Selenium).

## Nhóm 2: Selenium WebDriver & POM
1. **Selenium WebDriver là gì?** Thư viện điều khiển trực tiếp trình duyệt thật (Chrome) để tự động hóa kiểm thử giao diện web.
2. **Page Object Model (POM) là gì?** Mẫu thiết kế tách riêng locator và thao tác của từng trang web vào lớp riêng (`LoginPage`, `RegisterPage`, `BannerCrudPage`), giúp dễ bảo trì khi giao diện thay đổi.
3. **`WebElement` là gì?** Đại diện cho một thẻ HTML trên DOM để thao tác `sendKeys()`, `click()`, `getText()`.
4. **Locator là gì?** Cách định vị phần tử trên trang web (`By.id`, `By.cssSelector`, `By.xpath`).
5. **CSS Selector khác XPath thế nào?** CSS Selector ngắn, nhanh, đi xuôi theo cây DOM (`#email`, `form[action='/auth/login'] button`); XPath linh hoạt hơn, tìm được theo text hoặc đi ngược cha-con (`//h1[contains(normalize-space(), 'QUẢN LÝ BANNERS')]`).
6. **`WebDriverWait` dùng để làm gì?** Chờ tường minh (Explicit Wait) tối đa một khoảng thời gian cho tới khi phần tử xuất hiện hoặc URL chuyển đổi.
7. **Vì sao không nên dùng `Thread.sleep()`?** Vì luôn ngủ cứng toàn bộ thời gian làm chậm test và dễ lỗi khi mạng chậm hơn thời gian ngủ.
8. **Đăng nhập thành công được kiểm tra thế nào?** Kiểm tra chuyển hướng khỏi `/auth/login` (Customer) hoặc vào `/admin/dashboard` (Admin).
9. **Đăng ký thành công được kiểm tra thế nào?** Tạo email duy nhất theo timestamp, gửi form hợp lệ và xác minh hệ thống tự đăng nhập, chuyển hướng khỏi `/auth/register`.
10. **Kiểm thử CRUD gồm những gì?** Create (tạo mới), Read (xác minh hiển thị trong danh sách & bảng SQL), Update (toggle trạng thái BẬT/TẮT), Delete (xóa kèm `alert.accept()`), Validation trường bắt buộc và phân quyền RBAC.
11. **Làm sao kiểm tra kết quả sau khi cập nhật?** Sau khi bấm nút toggle trên card banner, đọc lại text nút trạng thái từ `BẬT (Hiển thị)` thành `TẮT (Ẩn)` và ngược lại.
12. **Làm sao kiểm tra dữ liệu đã bị xóa?** Sau khi xác nhận hộp thoại `confirm()`, xác minh `isBannerVisibleInList(title)` và `isBannerVisibleInStatsTable(title)` đều trả về `false`.

## Nhóm 3: Test Design
1. **Test Plan là gì?** Tài liệu lập kế hoạch tổng thể xác định phạm vi, chiến lược, công cụ, môi trường, rủi ro và tiêu chí nghiệm thu kiểm thử.
2. **Test Case là gì?** Kịch bản kiểm thử chi tiết gồm ID, mục tiêu, điều kiện tiên quyết, dữ liệu, các bước và kết quả mong đợi.
3. **Expected Result và Actual Result khác nhau thế nào?** Expected là kết quả mong đợi theo đặc tả; Actual là kết quả thực tế quan sát được khi chạy test.
4. **Positive Testing là gì?** Kiểm thử với dữ liệu hợp lệ theo luồng chuẩn để chứng minh hệ thống hoạt động đúng.
5. **Negative Testing là gì?** Kiểm thử với dữ liệu sai, rỗng, sai định dạng để đảm bảo hệ thống từ chối an toàn.
6. **Boundary Value Analysis (BVA) là gì?** Kỹ thuật kiểm thử tại các điểm biên (ví dụ mật khẩu 5 vs 6 ký tự; số lượng 0, 1, 10, 11).
7. **Equivalence Partitioning (EP) là gì?** Chia miền dữ liệu thành các nhóm tương đương (email hợp lệ / không hợp lệ) để chọn đại diện kiểm thử, tránh dư thừa.
8. **Decision Table Testing là gì?** Bảng quyết định kết hợp nhiều điều kiện đầu vào (ví dụ trạng thái đơn hàng x vai trò Customer/Staff) để xác định kết quả đúng.
9. **State Transition Testing là gì?** Kiểm thử chuyển đổi hợp lệ/không hợp lệ giữa các trạng thái (vòng đời đơn hàng `PENDING -> CONFIRMED -> ...`).
10. **Vì sao cần Traceability Matrix (`CLASS_METHOD_COVERAGE`)?** Để chứng minh mỗi lớp/phương thức/quy tắc nghiệp vụ đều có Test Case và Test Script bao phủ, không bỏ sót chức năng.

## Nhóm 4: AI & RAG
1. **Gen AI được dùng trong giai đoạn nào?** Dùng ở cả 5 giai đoạn: thiết kế Test Plan/Test Case, viết POM & Test Script, debug lỗi, viết GitHub Actions và review code.
2. **RAG là gì?** Retrieval-Augmented Generation — kỹ thuật truy xuất tài liệu đặc tả thực tế của dự án nạp vào ngữ cảnh cho AI trước khi sinh nội dung để giảm sai sót.
3. **Knowledge Base chứa những gì?** Chứa `05-business-rules.md`, `validator.js`, `auth.controller.js`, `login.pug`, `register.pug`, `banners.pug`.
4. **RAG giúp tạo Test Case như thế nào?** Cung cấp chính xác regex, thông báo lỗi tiếng Việt và độ dài mật khẩu tối thiểu 6 ký tự của VAMOS STORE.
5. **Làm sao kiểm tra Test Case AI tạo ra có đúng không?** Đối chiếu trực tiếp với mã nguồn thật (ví dụ sửa mật khẩu 8 ký tự thành 6 ký tự theo `validator.js`).
6. **Prompt AI cần lưu những gì?** Mục tiêu, prompt đầy đủ, công cụ/ngày thực hiện, tài liệu RAG, kết quả AI, chỉnh sửa của sinh viên và kết quả kiểm chứng.
7. **Vì sao phải chỉnh sửa kết quả AI?** Vì AI có thể đoán sai quy tắc đặc thù của dự án hoặc dùng locator dễ vỡ nếu không kiểm tra DOM thực tế.

## Nhóm 5: GitHub Actions CI/CD
1. **CI/CD là gì?** Tích hợp liên tục và triển khai liên tục — tự động build và kiểm thử mỗi khi mã nguồn thay đổi.
2. **GitHub Actions là gì?** Nền tảng CI/CD tích hợp sẵn trên GitHub chạy tự động qua các file YAML trong `.github/workflows/`.
3. **Workflow là gì?** Quy trình tự động gồm các trigger (`push`, `pull_request`, `workflow_dispatch`) và các `jobs`/`steps`.
4. **Push và Pull Request kích hoạt CI như thế nào?** Khi đẩy code hoặc mở PR vào `main` / `assignment/advanced-testing`, GitHub tự khởi tạo runner Ubuntu chạy kiểm thử.
5. **Smoke Test là gì?** Nhóm test nhanh kiểm tra các chức năng sống còn (`@Tag("smoke")`), chạy bằng `mvn test -Dgroups=smoke`.
6. **Artifacts là gì?** Gói tệp kết quả (Surefire XML, screenshot) được lưu trữ sau mỗi lần chạy workflow (`actions/upload-artifact@v4`).
7. **Làm sao kiểm tra workflow thất bại?** Vào tab **Actions**, mở job bị dấu X đỏ để xem log bước lỗi và tải Artifact ảnh/XML về phân tích.
8. **Làm sao xem báo cáo kiểm thử trên GitHub?** Mở lần chạy trong tab **Actions**, kéo xuống mục **Artifacts** ở cuối trang và tải `vamos-testing-reports`.
