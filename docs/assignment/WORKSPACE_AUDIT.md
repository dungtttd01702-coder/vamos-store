# BÁO CÁO KHẢO SÁT WORKSPACE (WORKSPACE AUDIT)

> **Môn học:** Kiểm thử nâng cao cùng AI (JAVA) – SOF309  
> **Sinh viên thực hiện:** Trần Trung Dũng (MSSV: TD01702 – Lớp: SD22341)  
> **Ngày khảo sát:** 13/12/2026

---

## 1. Tổng quan các thư mục trong Workspace

1. **Dự án web thực tế từ môn học trước:** `C:\Users\Admin\Desktop\dự án JAV` (**VAMOS STORE**)
   - Đây là ứng dụng Thương mại Điện tử Giày Dép hoàn chỉnh đã được sinh viên xây dựng và lưu trữ trên GitHub.
2. **Thư mục tài liệu & thực hành môn học:** `C:\Users\Admin\Desktop\LabAISOF309`
   - Chứa đề bài gốc (`File_Goc/Assignment.pdf`, `Lab1.pdf`–`Lab08.pdf`), các báo cáo Word (`File_Da_Tao/`) và bài thực hành Selenium độc lập trước đó (`LoginAutomation/`).
3. **Khảo sát dự án Java khác trên máy:** Không có dự án web Java nào khác ngoài VAMOS STORE trên máy trạm hiện tại.

---

## 2. Thông tin chi tiết dự án ứng dụng (Y1 – VAMOS STORE)

| Hạng mục | Kết quả khảo sát thực tế |
|---|---|
| **Tên dự án** | `vamos-store` (Hệ thống Thương mại Điện tử Giày Dép Hiện Đại VAMOS STORE) |
| **Ngôn ngữ lập trình** | JavaScript (Node.js `v24.21.0`, `engines.node >= 22.0.0`) |
| **Framework & Template** | Express `4.21.2`, Pug `3.0.3`, Tailwind CSS `3.4.17`, Express-Session `1.18.1`, BcryptJS `2.4.3` |
| **Kiến trúc** | MVC phân tầng (`routes` -> `middlewares` -> `controllers` -> `services` -> `config/database.js`) |
| **Cơ sở dữ liệu** | Microsoft SQL Server (`MSSQLSERVER` đang chạy tại `127.0.0.1:1433`, DB `vamos_store_db`, có 40 sản phẩm trong bảng `products`) |
| **Trạng thái vận hành Y1** | Máy chủ Express đang chạy thực tế tại `http://localhost:3000` (HTTP 200 OK), kết nối MSSQL thành công |

### Các Controller, Service và Utility chính đã xác minh
- **Controllers (`src/controllers/`):** `auth.controller.js`, `product.controller.js`, `cart.controller.js`, `checkout.controller.js`, `admin.controller.js`, `account.controller.js`, `loyalty.controller.js`, `wishlist.controller.js`, `home.controller.js`, `sepay.controller.js`.
- **Services (`src/services/`):** `order.service.js`, `product.service.js`, `loyalty.service.js`, `loyaltyScheduler.service.js`, `review.service.js`, `wishlist.service.js`, `sepay.service.js`.
- **Utilities (`src/utils/`):** `validator.js`, `dateTime.js`, `loyaltyCycle.js`.
- **Chức năng Login & Register:** `/auth/login`, `/auth/register`, `/auth/logout` (có CSRF token, BCrypt hash 10 rounds, session regeneration, kiểm tra tài khoản khóa, auto-merge giỏ hàng khách vãng lai).
- **Chức năng CRUD trên giao diện:** Phân hệ Admin tại `/admin/banners` (Create: `POST /admin/banners/create`, Read: `GET /admin/banners`, Update/Toggle: `POST /admin/banners/:id/toggle`, Delete: `POST /admin/banners/:id/delete`), `/admin/products`, `/admin/categories`, `/admin/vouchers`.
- **Tài liệu đặc tả hiện có:** `docs/analysis/05-business-rules.md`, `docs/analysis/03-use-case-catalog.md`, `docs/BAO_CAO_CSDL/DATA_DICTIONARY.md`, `docs/testing/test-plan.md`, `docs/testing/test-cases.md`.

---

## 3. Đánh giá trung thực về Công nghệ Unit Testing (Mục 3.2)

- **Thực tế kỹ thuật:** Ứng dụng VAMOS STORE được viết bằng **Node.js/Express (JavaScript)**, không phải Java Spring/Servlet. Theo quy tắc trung thực kỹ thuật, **JUnit 5 không thể gọi trực tiếp các hàm JavaScript** trong `src/utils/validator.js` hay `src/services/order.service.js`.
- **Phương án giải quyết minh bạch để đáp ứng trọn vẹn môn học SOF309:**
  1. **Kiểm thử Unit Test thực tế trên mã nguồn gốc (Node.js):** Chạy trực tiếp các bộ unit test có sẵn của VAMOS STORE (`node tests/test_validator.js` – 29 ca PASS; `node tests/test_voucher_stock_unit.js` – 8 ca PASS).
  2. **Dự án 01 – `01-UNIT-TESTING/` (JUnit 5 + Mockito + Maven):** Xây dựng dự án Maven Java 17 chứa lớp **Java Business-Rule Reference Module** (`InputValidator.java`, `OrderStateMachine.java`, `PricingAndVoucherService.java`) ánh xạ chính xác 1-1 các quy tắc trong `validator.js` và `order.service.js` / `05-business-rules.md`, kèm đầy đủ test JUnit 5 + Mockito. Tài liệu ghi rõ đây là **module tham chiếu Java phục vụ thực hành JUnit 5/Mockito** theo yêu cầu môn học, **không giả mạo** là mã nguồn Node.js đang chạy ở production.
  3. **Dự án 02 – `02-SELENIUM-AUTOMATION/` (Selenium WebDriver 4 + JUnit 5 + POM):** Kiểm thử giao diện **trực tiếp trên ứng dụng VAMOS STORE thật đang chạy tại `http://localhost:3000`** đối với 3 phân hệ bắt buộc: **Login**, **Register**, và **Admin Banner CRUD** (`/admin/banners`).

---

## 4. Khảo sát trạng thái Git hiện tại (`C:\Users\Admin\Desktop\dự án JAV`)

- **Remote:** `origin -> https://github.com/dungtttd01702-coder/vamos-store.git`
- **Branch hiện tại:** `feature/sepay-bank-transfer` (cùng các nhánh `main`, `docs/asm-finalization`, `docs/publish-project-reports`, `fix/*`).
- **Commit gần nhất:** `8479df4 chore: save latest VAMOS STORE updates`
- **Trạng thái Working Tree:** Đang có các thay đổi chưa commit của tính năng SePay (`src/controllers/sepay.controller.js`, `database/migrations/010_add_sepay_bank_transfer.sql`, v.v.).
- **Quy tắc an toàn Git áp dụng:** Tạo nhánh mới `assignment/advanced-testing`, **tuyệt đối không xóa hay ghi đè** các thay đổi đang có, chỉ `git add` đúng các thư mục thuộc phạm vi Assignment (`01-UNIT-TESTING/`, `02-SELENIUM-AUTOMATION/`, `docs/assignment/`, `docs/ai-evidence/`, `.github/workflows/automation-tests.yml`, `scripts/run-all-tests.sh`).
