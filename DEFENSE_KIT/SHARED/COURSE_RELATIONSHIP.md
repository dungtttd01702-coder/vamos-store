# MỐI LIÊN HỆ GIỮA CÁC MÔN HỌC TRÊN CÙNG SẢN PHẨM VAMOS STORE

Khi bảo vệ, giảng viên thường hỏi vì sao một workspace lại có cả tài liệu JAV102, SOF309 và CSDL. Bảng dưới giúp bạn giải thích mạch lạc, rõ ràng và không bị nhầm lẫn phạm vi từng môn.

---

## 1. Bảng phân định phạm vi 3 môn học

| Môn học | Vai trò trên sản phẩm VAMOS STORE | Tài liệu / Mã nguồn trọng tâm | Gói bài nộp riêng đã xác minh |
| :--- | :--- | :--- | :--- |
| **JAV102 — Dự án Java** | Xây dựng sản phẩm hoàn chỉnh từ phân tích nghiệp vụ, thiết kế hệ thống, lập trình giao diện & backend, tích hợp nghiệp vụ & kiểm thử tổng thể | `src/`, `server.js`, `database/`, `report/ASM/FINAL/Bao_cao_ASM_VAMOS_STORE_ERD_REDESIGNED.{docx,pdf}`, `presentation/rebuilt/VAMOS_STORE_FINAL_PRESENTATION.{pptx,pdf}` | `submission/JAV102_FINAL_SUBMISSION.zip` (`197` tệp, `15.19 MB`) |
| **SOF309 — Kiểm thử nâng cao** | Thiết kế kịch bản kiểm thử (`84` TC), lập trình Unit Test (`JUnit 5 + Mockito`), lập trình UI Automation (`Selenium WebDriver 4 + POM`), kiểm thử hồi quy với Antigravity Browser Agent và lập báo cáo kiểm thử | `01-UNIT-TESTING/`, `02-SELENIUM-AUTOMATION/`, `docs/assignment/ASSIGNMENT_TEST_CASES.xlsx`, `docs/assignment/Bao_cao_ASM_SOF309_Tran_Trung_Dung.{docx,pdf}`, `docs/assignment/antigravity-test-evidence/` | `submission/SOF309_FINAL_SUBMISSION.zip` (`171` tệp, `18.87 MB`) |
| **CSDL — Cơ sở dữ liệu** | Thiết kế ERD, chuẩn hóa 1NF–3NF, ràng buộc toàn vẹn (PK/FK/CHECK/Filtered Index), Data Dictionary 29 bảng và chứng minh kết nối ACID từ ứng dụng xuống SQL Server | `report/CSDL/FINAL/BAO_CAO_CSDL_VAMOS_STORE_FINAL.{docx,pdf}`, `report/CSDL/SOURCE/DATA_DICTIONARY.md`, `database/mssql_schema.sql`, `database/migrations/` | `submission/CSDL_FINAL_SUBMISSION.zip` (`70` tệp, `21.15 MB`) |

---

## 2. Cách giải thích tự nhiên khi giảng viên hỏi về stack Node.js vs Java

- **Trong JAV102:** Sản phẩm web VAMOS STORE được phát triển bằng **Node.js + Express + Pug + Tailwind CSS + Microsoft SQL Server** theo đúng kiến trúc MVC + Service Layer đã báo cáo trong hồ sơ dự án.
- **Trong SOF309:** Toàn bộ phần **Unit Testing (`01-UNIT-TESTING`)** và **Selenium Automation (`02-SELENIUM-AUTOMATION`)** được viết bằng **Java 17 + Maven + JUnit 5 + Mockito + Selenium WebDriver 4 (POM)**, kiểm thử trực tiếp các quy tắc nghiệp vụ (InputValidator, OrderStateMachine, PricingAndVoucherService) và giao diện thật của VAMOS STORE đang chạy trên `localhost` kết nối `vamos_store_test_db`.

---

## 3. Bốn khu vực lưu trữ trong workspace (tránh mở nhầm khi bảo vệ)

1. **Workspace gốc (`src/`, `database/`, `01-UNIT-TESTING/`, `02-SELENIUM-AUTOMATION/`, `docs/`, `report/`, `presentation/`):** Nguồn phát triển và chạy demo trực tiếp.
2. **Thư viện phân loại theo môn (`SCHOOL_SUBJECTS/`):** Bản phân loại có cấu trúc theo `JAV102/`, `SOF309/`, `CSDL/` để tra cứu.
3. **Thư mục bài nộp LMS (`submission/`):** 3 gói ZIP chính thức đã kiểm định CRC + SHA-256 (`KHÔNG` chỉnh sửa).
4. **Sao lưu lịch sử (`backups/`):** `12` thư mục backup tự động trước các đợt sửa lớn (`KHÔNG` xóa).
