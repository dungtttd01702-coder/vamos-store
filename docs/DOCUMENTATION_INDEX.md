# DANH SÁCH KIỂM KÊ TÀI LIỆU DỰ ÁN VAMOS STORE (`DOCUMENTATION_INDEX.md`)

Tài liệu này phân loại toàn bộ hồ sơ dự án **VAMOS STORE** theo **10 nhóm chuẩn**, ghi rõ trạng thái (`Final`, `Reference`, `Historical`) và đảm bảo mọi đường dẫn nội bộ đều tồn tại.

---

## 1. Project Overview (Tổng quan dự án)

| Tên file | Đường dẫn | Định dạng | Mục đích | Trạng thái |
| :--- | :--- | :---: | :--- | :---: |
| `README.md` | [`README.md`](../README.md) | Markdown | Tổng quan dự án, cài đặt, `.env`, migration 001–010, workers, tests & deployment | `Final` |
| `docs/README.md` | [`docs/README.md`](README.md) | Markdown | Cổng điều hướng toàn bộ thư mục `docs/` & nguồn chân lý | `Final` |
| `docs/DOCUMENTATION_INDEX.md` | [`docs/DOCUMENTATION_INDEX.md`](DOCUMENTATION_INDEX.md) | Markdown | Chỉ mục 10 nhóm tài liệu dự án | `Final` |
| `CHANGELOG_v1.1.md` | [`CHANGELOG_v1.1.md`](../CHANGELOG_v1.1.md) | Markdown | Nhật ký thay đổi phiên bản v1.1 | `Reference` |

---

## 2. Requirements (Phân tích yêu cầu & Use Cases)

| Tên file | Đường dẫn | Định dạng | Mục đích | Trạng thái |
| :--- | :--- | :---: | :--- | :---: |
| `01-project-scope.md` | [`docs/analysis/01-project-scope.md`](analysis/01-project-scope.md) | Markdown | Phạm vi dự án VAMOS STORE | `Reference` |
| `02-actors.md` | [`docs/analysis/02-actors.md`](analysis/02-actors.md) | Markdown | Mô tả 3 tác nhân Guest, Customer, Admin | `Reference` |
| `03-use-case-catalog.md` | [`docs/analysis/03-use-case-catalog.md`](analysis/03-use-case-catalog.md) | Markdown | Danh mục Use Case hệ thống | `Reference` |
| `04-use-case-specifications.md` | [`docs/analysis/04-use-case-specifications.md`](analysis/04-use-case-specifications.md) | Markdown | Đặc tả chi tiết các Use Case | `Reference` |
| `USE_CASE_OVERVIEW.md` | [`docs/analysis/usecase/USE_CASE_OVERVIEW.md`](analysis/usecase/USE_CASE_OVERVIEW.md) | Markdown | Tổng quan 18 Use Cases (v2.2: COD + SePay, Payment Expiration, VAMOS CLUB; ghi rõ `UC03: Designed Only`) | `Final` |

---

## 3. Architecture (Kiến trúc hệ thống & Bảo mật)

| Tên file | Đường dẫn | Định dạng | Mục đích | Trạng thái |
| :--- | :--- | :---: | :--- | :---: |
| `SYSTEM_ARCHITECTURE_OVERVIEW.md` | [`docs/architecture/SYSTEM_ARCHITECTURE_OVERVIEW.md`](architecture/SYSTEM_ARCHITECTURE_OVERVIEW.md) | Markdown | Kiến trúc tổng thể Hybrid MVC + Service Layer | `Reference` |
| `LAYERED_ARCHITECTURE.md` | [`docs/architecture/LAYERED_ARCHITECTURE.md`](architecture/LAYERED_ARCHITECTURE.md) | Markdown | Phân tầng Routes → Middlewares → Controllers → Services → DB | `Reference` |
| `security-design.md` | [`docs/architecture/security-design.md`](architecture/security-design.md) | Markdown | Thiết kế bảo mật OWASP Top 10 | `Reference` |
| `folder-structure.md` | [`docs/architecture/folder-structure.md`](architecture/folder-structure.md) | Markdown | Cấu trúc thư mục mã nguồn | `Reference` |

---

## 4. Database (Cơ sở dữ liệu, ERD & Migrations)

| Tên file | Đường dẫn | Định dạng | Mục đích | Trạng thái |
| :--- | :--- | :---: | :--- | :---: |
| `DATA_DICTIONARY.md` | [`report/CSDL/SOURCE/DATA_DICTIONARY.md`](../report/CSDL/SOURCE/DATA_DICTIONARY.md) | Markdown | Từ điển dữ liệu hiện hành **29 bảng / 248 cột / 37 FK / 60 CHECK / 10 Migrations** | `Final` |
| `ERD_GIO_HANG_DON_HANG.puml` | [`report/ASSETS/CSDL/erd/ERD_GIO_HANG_DON_HANG.puml`](../report/ASSETS/CSDL/erd/ERD_GIO_HANG_DON_HANG.puml) | PlantUML | Sơ đồ ERD Nhóm 4 đã bổ sung `orders.payment_code` & `sepay_transactions` | `Final` |
| `ERD_TOAN_HE_THONG_DAY_DU.puml` | [`report/ASSETS/CSDL/erd/ERD_TOAN_HE_THONG_DAY_DU.puml`](../report/ASSETS/CSDL/erd/ERD_TOAN_HE_THONG_DAY_DU.puml) | PlantUML | Sơ đồ Physical ERD toàn hệ thống **29 bảng / 37 FK** | `Final` |
| `BAO_CAO_CSDL_VAMOS_STORE_FINAL.*` | [`BAO_CAO_CSDL_VAMOS_STORE.md`](../report/CSDL/SOURCE/BAO_CAO_CSDL_VAMOS_STORE.md) • [`.docx`](../report/CSDL/FINAL/BAO_CAO_CSDL_VAMOS_STORE_FINAL.docx) • [`.pdf`](../report/CSDL/FINAL/BAO_CAO_CSDL_VAMOS_STORE_FINAL.pdf) | MD/DOCX/PDF | Báo cáo chuyên đề CSDL **FINAL (`64` trang, 29 bảng, 10 Migrations)** | `Final` |
| `DOI_CHIEU_ERD_SCHEMA.md` | [`report/CSDL/SOURCE/DOI_CHIEU_ERD_SCHEMA.md`](../report/CSDL/SOURCE/DOI_CHIEU_ERD_SCHEMA.md) | Markdown | Đối chiếu chéo ERD – Migrations – DB – Code | `Final` |
| `DATABASE_VERIFICATION.md` | [`report/CSDL/SOURCE/DATABASE_VERIFICATION.md`](../report/CSDL/SOURCE/DATABASE_VERIFICATION.md) | Markdown | Nhật ký kiểm chứng Read-Only trên SQL Server | `Final` |
| `MIGRATION_OPERATIONS_AND_RECOVERY.md` | [`docs/database/MIGRATION_OPERATIONS_AND_RECOVERY.md`](database/MIGRATION_OPERATIONS_AND_RECOVERY.md) | Markdown | Quy trình vận hành & khôi phục migration | `Reference` |
| `docs/database/` (bản cũ v2.2) | [`docs/database/DATABASE_OVERVIEW.md`](database/DATABASE_OVERVIEW.md) | Markdown | Tài liệu DB giai đoạn trước Migration 007 | `Historical` |

---

## 5. Business Logic (Nghiệp vụ, SePay & VAMOS CLUB)

| Tên file | Đường dẫn | Định dạng | Mục đích | Trạng thái |
| :--- | :--- | :---: | :--- | :---: |
| `05-business-rules.md` | [`docs/analysis/05-business-rules.md`](analysis/05-business-rules.md) | Markdown | Quy tắc nghiệp vụ cốt lõi: COD, SePay, Payment Expiration, Late Payment, Voucher & VAMOS CLUB | `Final` |
| `SEPAY_PAYMENT_AND_EXPIRATION_GUIDE.md` | [`docs/SEPAY_PAYMENT_AND_EXPIRATION_GUIDE.md`](SEPAY_PAYMENT_AND_EXPIRATION_GUIDE.md) | Markdown | Luồng 15 bước SePay & Payment Expiration, Sequence/Activity/State Diagrams, Worker `sp_getapplock` | `Final` |
| `VAMOS_CLUB_MEDIUM01_FREE_SHIPPING_DECISION.md` | [`docs/loyalty/VAMOS_CLUB_MEDIUM01_FREE_SHIPPING_DECISION.md`](loyalty/VAMOS_CLUB_MEDIUM01_FREE_SHIPPING_DECISION.md) | Markdown | Quy tắc voucher `free_shipping` (Migration 007) | `Final` |
| `VAMOS_CLUB_HIGH01_SCHEDULER_IMPLEMENTATION_REPORT.md` | [`docs/loyalty/VAMOS_CLUB_HIGH01_SCHEDULER_IMPLEMENTATION_REPORT.md`](loyalty/VAMOS_CLUB_HIGH01_SCHEDULER_IMPLEMENTATION_REPORT.md) | Markdown | Worker chu kỳ điểm thưởng 365 ngày & Soft Landing 12 tháng | `Final` |
| `VAMOS_CLUB_MEDIUM03_VOUCHER_STOCK_IMPLEMENTATION_REPORT.md` | [`docs/loyalty/VAMOS_CLUB_MEDIUM03_VOUCHER_STOCK_IMPLEMENTATION_REPORT.md`](loyalty/VAMOS_CLUB_MEDIUM03_VOUCHER_STOCK_IMPLEMENTATION_REPORT.md) | Markdown | Kiểm soát tồn kho đổi thưởng voucher | `Final` |

---

## 6. API (Đặc tả Endpoint & Webhook)

| Tên file | Đường dẫn | Định dạng | Mục đích | Trạng thái |
| :--- | :--- | :---: | :--- | :---: |
| `SEPAY_PAYMENT_AND_EXPIRATION_GUIDE.md` (Mục 3) | [`docs/SEPAY_PAYMENT_AND_EXPIRATION_GUIDE.md#3-tài-liệu-api`](SEPAY_PAYMENT_AND_EXPIRATION_GUIDE.md#3-tài-liệu-api) | Markdown | Đặc tả `POST /checkout`, `GET /checkout/payment/:orderId`, `GET /checkout/payment/:orderId/status`, `POST /webhook/sepay` | `Final` |
| `REQUEST_FLOW_EXAMPLES.md` | [`docs/architecture/REQUEST_FLOW_EXAMPLES.md`](architecture/REQUEST_FLOW_EXAMPLES.md) | Markdown | Luồng request mẫu qua router, middleware và controller | `Reference` |

---

## 7. Testing (Kiểm thử & QA)

| Tên file | Đường dẫn | Định dạng | Mục đích | Trạng thái |
| :--- | :--- | :---: | :--- | :---: |
| `SEPAY_AND_REGRESSION_TEST_REPORT.md` | [`docs/qa/SEPAY_AND_REGRESSION_TEST_REPORT.md`](qa/SEPAY_AND_REGRESSION_TEST_REPORT.md) | Markdown | Chiến lược kiểm thử 8 cấp độ & kết quả PASS thực tế 12 lệnh kiểm thử mới nhất | `Final` |
| `test-plan.md` | [`docs/testing/test-plan.md`](testing/test-plan.md) | Markdown | Kế hoạch kiểm thử v2.0 (COD, SePay, Payment Expiration, VAMOS CLUB, 6 cấp độ kiểm thử) | `Final` |
| `test-cases.md` | [`docs/testing/test-cases.md`](testing/test-cases.md) | Markdown | Danh mục kịch bản kiểm thử v2.0 (ma trận 18 kịch bản SePay & Payment Expiration) | `Final` |
| `VAMOS_FINAL_VALIDATION_AUDIT.md` | [`docs/qa/VAMOS_FINAL_VALIDATION_AUDIT.md`](qa/VAMOS_FINAL_VALIDATION_AUDIT.md) | Markdown | Kiểm toán tổng hợp 32 test suites giai đoạn VAMOS CLUB | `Final` |
| `PHASE1_ADMIN_LOGIN_FULL_VALIDATION.md` | [`docs/qa/PHASE1_ADMIN_LOGIN_FULL_VALIDATION.md`](qa/PHASE1_ADMIN_LOGIN_FULL_VALIDATION.md) | Markdown | Xác minh luồng đăng nhập Admin & phân quyền | `Reference` |

---

## 8. Deployment (Triển khai & Vận hành)

| Tên file | Đường dẫn | Định dạng | Mục đích | Trạng thái |
| :--- | :--- | :---: | :--- | :---: |
| `README.md` (Mục 5–9) | [`README.md`](../README.md) | Markdown | Cài đặt, `.env`, migration, chạy web & workers (`sepay:expire:worker`, `loyalty:worker`), triển khai | `Final` |
| `SEPAY_PAYMENT_AND_EXPIRATION_GUIDE.md` (Mục 5) | [`docs/SEPAY_PAYMENT_AND_EXPIRATION_GUIDE.md#5-vận-hành-worker-triển-khai--troubleshooting`](SEPAY_PAYMENT_AND_EXPIRATION_GUIDE.md#5-vận-hành-worker-triển-khai--troubleshooting) | Markdown | Cấu hình SePay, Worker & Troubleshooting | `Final` |
| `DEPLOYMENT_ARCHITECTURE.md` | [`docs/architecture/DEPLOYMENT_ARCHITECTURE.md`](architecture/DEPLOYMENT_ARCHITECTURE.md) | Markdown | Kiến trúc triển khai ứng dụng & SQL Server | `Reference` |

---

## 9. User Manual (Hướng dẫn sử dụng & Ôn vấn đáp)

| Tên file | Đường dẫn | Định dạng | Mục đích | Trạng thái |
| :--- | :--- | :---: | :--- | :---: |
| `VAMOS_STORE_HUONG_DAN_ON_VAN_DAP_CSDL.md` | [`report/CSDL/SOURCE/VAMOS_STORE_HUONG_DAN_ON_VAN_DAP_CSDL.md`](../report/CSDL/SOURCE/VAMOS_STORE_HUONG_DAN_ON_VAN_DAP_CSDL.md) | Markdown | Hướng dẫn ôn tập phản biện phần CSDL | `Final` |
| `HUONG_DAN_THUYET_TRINH_4_PHAN.md` | [`report/ASM/ARCHIVE/20261121_analysis_design/hoso/03_HUONG_DAN_BAO_CAO/HUONG_DAN_THUYET_TRINH_4_PHAN.md`](../report/ASM/ARCHIVE/20261121_analysis_design/hoso/03_HUONG_DAN_BAO_CAO/HUONG_DAN_THUYET_TRINH_4_PHAN.md) | Markdown | Hướng dẫn thuyết trình báo cáo Phân tích Thiết kế | `Reference` |

---

## 10. Final Reports (Báo cáo nghiệm thu & Hồ sơ nộp)

| Tên file | Đường dẫn | Định dạng | Mục đích | Trạng thái |
| :--- | :--- | :---: | :--- | :---: |
| `SEPAY_FINAL_ACCEPTANCE_REPORT.md` | [`docs/SEPAY_FINAL_ACCEPTANCE_REPORT.md`](SEPAY_FINAL_ACCEPTANCE_REPORT.md) | Markdown | Báo cáo nghiệm thu toàn bộ tính năng SePay & Payment Expiration (kèm 8 ảnh Playwright) | `Final` |
| `DOCUMENTATION_AUDIT_REPORT.md` | [`docs/DOCUMENTATION_AUDIT_REPORT.md`](DOCUMENTATION_AUDIT_REPORT.md) | Markdown | Báo cáo kiểm toán đồng bộ tài liệu cuối kỳ, kiểm tra liên kết & nhất quán | `Final` |
| `Bao_cao_ASM_VAMOS_STORE_ERD_REDESIGNED.*` | [`report/ASM/FINAL/Bao_cao_ASM_VAMOS_STORE_ERD_REDESIGNED.pdf`](../report/ASM/FINAL/Bao_cao_ASM_VAMOS_STORE_ERD_REDESIGNED.pdf) • [`.docx`](../report/ASM/FINAL/Bao_cao_ASM_VAMOS_STORE_ERD_REDESIGNED.docx) | DOCX / PDF | Báo cáo ASM đồ án chính thức (giữ nguyên trang bìa FPT chuẩn đã duyệt) | `Final` |
| `BAO_CAO_PHAN_TICH_VA_THIET_KE_VAMOS_STORE.*` | [`report/ASM/ARCHIVE/20261121_analysis_design/FINAL/BAO_CAO_PHAN_TICH_VA_THIET_KE_VAMOS_STORE.pdf`](../report/ASM/ARCHIVE/20261121_analysis_design/FINAL/BAO_CAO_PHAN_TICH_VA_THIET_KE_VAMOS_STORE.pdf) | DOCX / PDF | Báo cáo Phân tích & Thiết kế Hệ thống | `Final` |
| `report/README.md` | [`report/README.md`](../report/README.md) | Markdown | Chỉ mục các bản FINAL và ARCHIVE trong `report/` | `Final` |
