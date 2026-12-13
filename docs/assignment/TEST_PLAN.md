# KẾ HOẠCH KIỂM THỬ (TEST PLAN) – VAMOS STORE

> **Dự án:** Hệ thống Thương mại Điện tử Giày Dép VAMOS STORE  
> **Môn học:** Kiểm thử nâng cao cùng AI (SOF309)  
> **Sinh viên thực hiện:** Trần Trung Dũng (TD01702 – Lớp SD22341)

---

## 1. Tổng quan dự án
VAMOS STORE là ứng dụng web bán lẻ giày dép xây dựng bằng Node.js/Express, Pug, Tailwind CSS và Microsoft SQL Server (`vamos_store_db`). Tài liệu này lập kế hoạch kiểm thử cho 2 dự án kiểm thử tự động: `01-UNIT-TESTING` (JUnit 5 + Mockito) và `02-SELENIUM-AUTOMATION` (Selenium WebDriver 4 + JUnit 5 + POM).

## 2. Mục tiêu kiểm thử
- Xác minh các quy tắc nghiệp vụ cốt lõi: kiểm tra dữ liệu đầu vào (`validator.js`), vòng đời đơn hàng (`BR-ORD-01/02`), tính giá & voucher (`BR-PRC-03/05`).
- Kiểm thử tự động toàn bộ luồng giao diện thật trên trình duyệt Google Chrome đối với 3 phân hệ: **Login**, **Register** và **Admin Banner CRUD**.
- Tích hợp kiểm thử tự động vào GitHub Actions CI/CD.

## 3. Phạm vi kiểm thử (In Scope)
- **Unit Testing (`01-UNIT-TESTING` + Node.js native tests):** `InputValidator`, `OrderStateMachine`, `PricingAndVoucherService` (JUnit 5 + Mockito) và `tests/test_validator.js`, `tests/test_voucher_stock_unit.js`.
- **Web UI Automation (`02-SELENIUM-AUTOMATION`):** `/auth/login`, `/auth/register`, `/admin/banners` (Create, Read, Update/Toggle, Delete, Validation, RBAC).

## 4. Phần nằm ngoài phạm vi (Out of Scope)
- Cổng thanh toán ngân hàng thật SePay ở môi trường production.
- Kiểm thử hiệu năng chịu tải lớn (Load/Stress Testing) và tấn công bảo mật chuyên sâu (Penetration Testing).

## 5. Chức năng kiểm thử
1. Xác thực người dùng: Đăng nhập Customer/Admin, đăng xuất, phân quyền RBAC.
2. Đăng ký tài khoản: Kiểm tra tên, email, SĐT Việt Nam, mật khẩu >= 6 ký tự, xác nhận mật khẩu, chống trùng email.
3. Quản trị Banners (`/admin/banners`): Thêm mới, hiển thị danh sách & bảng SQL, bật/tắt trạng thái, xóa kèm xác nhận.
4. Nghiệp vụ lõi: Validation số lượng 1–10 đôi, máy trạng thái đơn hàng, giới hạn voucher 1 lần/khách hàng.

## 6. Loại kiểm thử
- Unit Testing, Smoke Testing (`@Tag("smoke")`), Positive Testing, Negative Testing, Boundary Value Analysis, Equivalence Partitioning, UI Testing, RBAC/Security Functional Testing.

## 7. Chiến lược kiểm thử
- Tầng Unit: Cô lập phụ thuộc bằng **Mockito** (`VoucherRepository`), dùng `@ParameterizedTest` (`@ValueSource`, `@CsvSource`).
- Tầng UI: Áp dụng **Page Object Model (POM)**, Explicit Wait (`WebDriverWait`), không dùng `Thread.sleep()`, tự động chụp ảnh màn hình khi FAIL.

## 8. Công cụ sử dụng
- Java 17 (chạy trên JDK 21), Apache Maven 3.9.9, JUnit 5 (`5.10.3`), Mockito (`5.14.2`), Selenium WebDriver (`4.27.0`), WebDriverManager (`5.9.2`), Google Chrome `158`, Node.js `v24.21.0`, Microsoft Excel, Git & GitHub Actions.

## 9. Môi trường kiểm thử
- Hệ điều hành Windows 10/11, VAMOS STORE chạy tại `http://localhost:3000`, MS SQL Server tại `127.0.0.1:1433` (`vamos_store_db`).
- CI Runner: `ubuntu-latest` (Java 17 + Node.js 22) cho Unit Test & Smoke Test.

## 10. Dữ liệu kiểm thử
- Sử dụng nút test filler chuẩn môi trường dev (`#btn-fill-test-account`, `#btn-fill-test-admin-account`) và email sinh động theo `System.currentTimeMillis()`, không lưu mật khẩu thật trong mã nguồn.

## 11. Tiến độ thực hiện
1. Giai đoạn 0: Khảo sát Workspace & VAMOS STORE (Hoàn thành).
2. Giai đoạn 1–3: Xây dựng Knowledge Base RAG, `01-UNIT-TESTING`, `02-SELENIUM-AUTOMATION` (Hoàn thành).
3. Giai đoạn 4–6: Chạy test thực tế, debug, xuất Excel/báo cáo, GitHub Actions & Push Git (Hoàn thành).

## 12. Rủi ro và biện pháp giảm thiểu
- *Rủi ro:* Thay đổi giao diện Pug làm gãy locator -> *Giảm thiểu:* Dùng Page Object Model và locator ổn định (`id`, `form[action=...]`).
- *Rủi ro:* Dữ liệu test rác tích tụ trong DB -> *Giảm thiểu:* Các ca CRUD tự xóa banner test sau khi kiểm chứng.

## 13. Tiêu chí bắt đầu (Entry Criteria)
- Máy chủ VAMOS STORE khởi động thành công tại `http://localhost:3000`, kết nối MSSQL ổn định.

## 14. Tiêu chí kết thúc (Exit Criteria)
- 100% Unit Test (`01-UNIT-TESTING` & Node.js native) và toàn bộ Selenium test (`LoginTest`, `RegisterTest`, `CrudTest`) được thực thi thật, có báo cáo Surefire, Excel và minh chứng AI đầy đủ.

## 15. Phân công trách nhiệm
- **Thực hiện cá nhân 100%:** Sinh viên **Trần Trung Dũng** (MSSV: `TD01702`, Lớp: `SD22341`) chịu trách nhiệm toàn bộ từ khảo sát, thiết kế Test Case, lập trình Unit Test/Selenium, RAG/AI evidence đến đóng gói và đẩy lên GitHub.
