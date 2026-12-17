# FILE INDEX — BẢNG ĐỊNH VỊ TOÀN BỘ TÀI LIỆU & MÃ NGUỒN (VAMOS STORE)

> **Thư mục gốc workspace:** `C:\Users\Admin\Desktop\dự án JAV`  
> **Quy ước phân loại khu vực lưu trữ:**
> - **Workspace gốc:** Nguồn phát triển, chạy demo và biên tập trực tiếp (`src/`, `database/`, `01-UNIT-TESTING/`, `02-SELENIUM-AUTOMATION/`, `docs/`, `report/`, `presentation/`).
> - **Thư viện theo môn:** `SCHOOL_SUBJECTS/` (bản phân loại theo môn để tra cứu).
> - **Gói nộp LMS:** `submission/` (3 gói ZIP chính thức đã kiểm định — **không chỉnh sửa**).
> - **Sao lưu:** `backups/` (12 thư mục sao lưu lịch sử — **không xóa**).

---

## 1. Tài liệu & Mã nguồn chính — Môn JAV102

| Tên tài liệu / Thành phần | Môn | Đường dẫn thực tế (tương đối từ gốc workspace) | Mục đích sử dụng | Loại bản | Mở bằng |
| :--- | :---: | :--- | :--- | :--- | :--- |
| Báo cáo ASM chính thức (PDF 96 trang) | JAV102 | `report/ASM/FINAL/Bao_cao_ASM_VAMOS_STORE_ERD_REDESIGNED.pdf` | Trình chiếu / gửi giảng viên xem báo cáo ASM đầy đủ | Bản chính hiện hành | Edge / Adobe Acrobat |
| Báo cáo ASM chính thức (DOCX) | JAV102 | `report/ASM/FINAL/Bao_cao_ASM_VAMOS_STORE_ERD_REDESIGNED.docx` | Bản nguồn Word của ASM 96 trang | Bản chính hiện hành | Microsoft Word |
| PowerPoint bảo vệ (15 slide) | JAV102 | `presentation/rebuilt/VAMOS_STORE_FINAL_PRESENTATION.pptx` | Trình chiếu trực tiếp khi bảo vệ JAV102 (3 thành viên) | Bản chính hiện hành | Microsoft PowerPoint |
| PowerPoint bản PDF dự phòng (15 trang) | JAV102 | `presentation/rebuilt/VAMOS_STORE_FINAL_PRESENTATION.pdf` | Dự phòng trình chiếu nếu máy chiếu lệch font | Bản chính dự phòng | Edge / Adobe Acrobat |
| Speaker Notes gốc (15 slide) | JAV102 | `presentation/rebuilt/SPEAKER_NOTES.md` | Lời thuyết trình đồng bộ với 15 slide | Bản chính hiện hành | VS Code / Notepad |
| Điểm khởi chạy server Node.js | JAV102 | `server.js` | Chạy ứng dụng web VAMOS STORE | Mã nguồn chính | VS Code |
| Cấu hình Express & thứ tự Middleware | JAV102 | `src/app.js` | Chứng minh `/health`, `/webhook/sepay` raw body, session, CSRF | Mã nguồn chính | VS Code |
| Danh sách thư viện & lệnh chạy | JAV102 | `package.json` | Chứng minh phiên bản thư viện & `npm` scripts | Cấu hình chính | VS Code |
| Mẫu biến môi trường an toàn | JAV102 | `.env.example` | Giải thích cấu hình môi trường (không mở `.env` thật) | Cấu hình mẫu | VS Code |
| Cấu hình ứng dụng & SePay TEST/LIVE | JAV102 | `src/config/app.config.js` | Chứng minh tách cấu hình TEST/LIVE & `TRUST_PROXY` | Mã nguồn chính | VS Code |
| Kết nối SQL Server & DB Guard | JAV102 | `src/config/database.js` | Pool `mssql`, `withTransaction`, parameterized query | Mã nguồn chính | VS Code |
| Chốt chặn bảo vệ Database | JAV102 | `src/config/db-guard.js` | Ngăn test ghi nhầm sang dev/production DB | Mã nguồn chính | VS Code |
| Bộ định tuyến Express (13 tệp) | JAV102 | `src/routes/index.js` | Điều phối toàn bộ route Guest / Customer / Admin | Mã nguồn chính | VS Code |
| Xử lý đơn hàng & tồn kho ACID | JAV102 | `src/services/order.service.js` | Chứng minh `UPDLOCK, ROWLOCK`, chống deadlock, hoàn kho | Mã nguồn chính | VS Code |
| Tích hợp thanh toán SePay | JAV102 | `src/services/sepay.service.js` | Chứng minh HMAC-SHA256, idempotency, kiểm tra hạn | Mã nguồn chính | VS Code |
| Hệ thống điểm VAMOS CLUB | JAV102 | `src/services/loyalty.service.js` | Chứng minh tích điểm, FEFO, đổi voucher, idempotency key | Mã nguồn chính | VS Code |
| Worker hết hạn đơn SePay (15 phút) | JAV102 | `src/workers/sepayExpirationWorker.js` | Chứng minh nền `sp_getapplock` tự hủy đơn quá hạn | Mã nguồn chính | VS Code |
| Worker chu kỳ điểm VAMOS CLUB | JAV102 | `src/workers/loyaltyWorker.js` | Chứng minh xử lý chu kỳ 12 tháng & hết hạn điểm | Mã nguồn chính | VS Code |
| Middleware phân quyền & khóa tài khoản | JAV102 | `src/middlewares/auth.middleware.js` | Chứng minh `requireAuth`, `requireAdmin`, thu hồi phiên | Mã nguồn chính | VS Code |
| Middleware chống CSRF | JAV102 | `src/middlewares/csrf.middleware.js` | Chứng minh bảo vệ CSRF cho form & upload multipart | Mã nguồn chính | VS Code |
| Bảo vệ nút Back trang Admin | JAV102 | `src/routes/admin.routes.js` | Chứng minh `Cache-Control: no-store` cho `/admin` | Mã nguồn chính | VS Code |
| Thư mục giao diện Pug SSR | JAV102 | `src/views` | 44 template Pug cho Guest, Customer & Admin | Mã nguồn chính | VS Code |
| Gói bài nộp LMS JAV102 | JAV102 | `submission/JAV102_FINAL_SUBMISSION.zip` | Gói ZIP nộp LMS (`197` tệp, `15.19 MB`) | Bản nộp chính thức | File Explorer (không sửa) |
| Báo cáo nghiệm thu gói JAV102 | JAV102 | `submission/JAV102_FINAL_SUBMISSION_REPORT.md` | Bằng chứng kiểm định gói nộp JAV102 | Bằng chứng | VS Code |
| Bộ 8 Activity Diagrams đơn giản hóa | JAV102 | `report/ASSETS/ASM/diagrams/activity/README_ACTIVITY_SOURCE.md` | 8 sơ đồ hoạt động nghiệp vụ cơ bản (`.puml`, `.png`, `.svg`) | Bản chính hiện hành | VS Code / Photos |
| Cấu trúc tài liệu & Danh mục ảnh JAV102 | JAV102 | `report/ASSETS/ASSET_INDEX.md` | Phân loại hình ảnh & tài nguyên dự án sau dọn dẹp | Bản chính hiện hành | VS Code |

---

## 2. Tài liệu, Mã nguồn & Bằng chứng — Môn SOF309

| Tên tài liệu / Thành phần | Môn | Đường dẫn thực tế (tương đối từ gốc workspace) | Mục đích sử dụng | Loại bản | Mở bằng |
| :--- | :---: | :--- | :--- | :--- | :--- |
| Bảng 84 Test Cases chính thức | SOF309 | `docs/assignment/ASSIGNMENT_TEST_CASES.xlsx` | Xem 84 TC (`83 PASS`, `0 FAIL`, `1 BLOCKED`) | Bản chính hiện hành | Microsoft Excel |
| Báo cáo Assignment SOF309 (PDF 48 trang) | SOF309 | `docs/assignment/Bao_cao_ASM_SOF309_Tran_Trung_Dung.pdf` | Báo cáo chính thức môn SOF309 | Bản chính hiện hành | Edge / Adobe Acrobat |
| Báo cáo Assignment SOF309 (DOCX) | SOF309 | `docs/assignment/Bao_cao_ASM_SOF309_Tran_Trung_Dung.docx` | Bản nguồn Word của báo cáo SOF309 | Bản chính hiện hành | Microsoft Word |
| Kế hoạch kiểm thử (Test Plan) | SOF309 | `docs/assignment/TEST_PLAN.md` | Quy ước trạng thái PASS/FAIL/BLOCKED & phạm vi | Bản chính hiện hành | VS Code |
| Báo cáo tổng hợp Assignment | SOF309 | `docs/assignment/FINAL_ASSIGNMENT_REPORT.md` | Tổng hợp đầy đủ kết quả 84 TC, JUnit & Selenium | Bản chính hiện hành | VS Code |
| Báo cáo Retest mã nguồn hiện tại | SOF309 | `docs/assignment/antigravity-test-evidence/retest-current-source/RETEST_REPORT.md` | Bằng chứng Retest 50 UI TC (Phase 7) | Bằng chứng | VS Code |
| Báo cáo sửa lỗi XPath Selenium | SOF309 | `docs/assignment/antigravity-test-evidence/retest-current-source/SELENIUM_REPAIR_REPORT.md` | Bằng chứng sửa `BannerCrudPage.java` & đạt `37/37` (Phase 7.5) | Bằng chứng | VS Code |
| Thư mục ảnh chụp 50 baseline + 50 Retest | SOF309 | `docs/assignment/antigravity-test-evidence` | Ảnh màn hình chứng minh từng TC UI | Bằng chứng | File Explorer / Photos |
| Dự án Unit Testing (JUnit 5 + Mockito) | SOF309 | `01-UNIT-TESTING/pom.xml` | Chạy `mvn test` kiểm chứng `79/79` invocations | Mã nguồn kiểm thử | VS Code / IntelliJ IDEA |
| Mã nguồn Unit Test (3 lớp test) | SOF309 | `01-UNIT-TESTING/src/test/java/com/vamos/domain` | `InputValidatorTest`, `OrderStateMachineTest`, `PricingAndVoucherServiceTest` | Mã nguồn kiểm thử | VS Code / IntelliJ IDEA |
| Kết quả Surefire XML JUnit (`79/79`) | SOF309 | `01-UNIT-TESTING/target/surefire-reports` | Bằng chứng XML thực thi Maven Surefire | Bằng chứng | VS Code / Browser |
| Dự án Selenium WebDriver 4 (POM) | SOF309 | `02-SELENIUM-AUTOMATION/pom.xml` | Chạy `mvn test` kiểm chứng `37/37` invocations | Mã nguồn kiểm thử | VS Code / IntelliJ IDEA |
| Page Object Banner CRUD (đã sửa XPath) | SOF309 | `02-SELENIUM-AUTOMATION/src/test/java/pages/BannerCrudPage.java` | Chứng minh sửa lỗi locator container banner | Mã nguồn kiểm thử | VS Code / IntelliJ IDEA |
| 3 Test Suites Selenium | SOF309 | `02-SELENIUM-AUTOMATION/src/test/java/tests` | `LoginTest`, `RegisterTest`, `CrudTest` | Mã nguồn kiểm thử | VS Code / IntelliJ IDEA |
| Kết quả Surefire XML Selenium (`37/37`) | SOF309 | `02-SELENIUM-AUTOMATION/target/surefire-reports` | Bằng chứng XML thực thi Maven Surefire | Bằng chứng | VS Code / Browser |
| Log hồi quy Selenium đầy đủ Phase 7.5 | SOF309 | `docs/assignment/antigravity-test-evidence/retest-current-source/execution-logs/phase7_5_selenium_full_regression.log` | Log console `Tests run: 37, Failures: 0` | Bằng chứng | VS Code |
| Gói bài nộp LMS SOF309 | SOF309 | `submission/SOF309_FINAL_SUBMISSION.zip` | Gói ZIP nộp LMS (`171` tệp, `18.87 MB`) | Bản nộp chính thức | File Explorer (không sửa) |

---

## 3. Cơ sở dữ liệu, Kiểm định tổng hợp & Lưu trữ (Dùng chung / Đối chiếu)

| Tên tài liệu / Thành phần | Môn | Đường dẫn thực tế (tương đối từ gốc workspace) | Mục đích sử dụng | Loại bản | Mở bằng |
| :--- | :---: | :--- | :--- | :--- | :--- |
| Schema SQL Server đầy đủ (29 bảng) | Dùng chung | `database/mssql_schema.sql` | Đối chiếu cấu trúc 29 bảng / 248 cột | Mã nguồn chính | VS Code / SSMS |
| Thư mục 10 tệp Migration (`001`–`010`) | Dùng chung | `database/migrations` | Chứng minh tiến hóa schema đến Migration 010 SePay | Mã nguồn chính | VS Code / SSMS |
| Script khởi tạo & kiểm tra checksum DB | Dùng chung | `database/init_mssql.js` | Khởi tạo SQL Server & xác minh SHA-256 migrations | Mã nguồn chính | VS Code |
| Data Dictionary đầy đủ 29 bảng | CSDL / Dùng chung | `report/CSDL/SOURCE/DATA_DICTIONARY.md` | Tra cứu chi tiết 29 bảng, cột, PK/FK/CHECK | Bản chính hiện hành | VS Code |
| ERD chuẩn hiện hành (29 thực thể — nguồn) | CSDL / Dùng chung | `report/ASSETS/CSDL/erd/ERD_TOAN_HE_THONG_DAY_DU.puml` | Nguồn PlantUML đủ 29/29 thực thể | Bản chính hiện hành | VS Code (PlantUML) |
| ERD chuẩn hiện hành (ảnh độ phân giải cao) | CSDL / Dùng chung | `report/ASSETS/CSDL/diagrams/H17_ERD_FULL_ALL_TABLES.png` | Trình chiếu trực tiếp sơ đồ ERD toàn hệ thống (29 bảng) | Bản chính hiện hành | Photos / Edge |
| Báo cáo CSDL chính thức (PDF 64 trang) | CSDL | `report/CSDL/FINAL/BAO_CAO_CSDL_VAMOS_STORE_FINAL.pdf` | Báo cáo CSDL FINAL đã kiểm định đủ 64/64 trang (29 bảng) | Bản chính hiện hành | Edge / Adobe Acrobat |
| Gói bài nộp LMS CSDL | CSDL | `submission/CSDL_FINAL_SUBMISSION.zip` | Gói ZIP nộp LMS (`70` tệp, `21.15 MB`) | Bản nộp chính thức | File Explorer (không sửa) |
| Báo cáo kiểm định tổng hợp 3 gói ZIP | Dùng chung | `submission/FINAL_MASTER_AUDIT_REPORT.md` | Chứng minh CRC, SHA-256, đối chiếu cả 3 môn | Bằng chứng | VS Code |
| Checklist trước khi nộp bài LMS | Dùng chung | `submission/SUBMISSION_CHECKLIST.md` | Kiểm tra nhanh trước khi upload lên LMS | Hướng dẫn | VS Code |
| Thư viện phân loại theo môn học | Dùng chung | `SCHOOL_SUBJECTS/README.md` | Tra cứu bản phân loại `JAV102`, `SOF309`, `CSDL` | Thư viện phân loại | VS Code |
| Khu vực sao lưu lịch sử (12 thư mục) | Dùng chung | `backups` | Lưu trữ an toàn bản trước các đợt chỉnh sửa | Bản sao lưu | File Explorer (không xóa) |
