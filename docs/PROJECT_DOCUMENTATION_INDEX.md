# PROJECT DOCUMENTATION INDEX — VAMOS STORE (`docs/` ↔ `report/`)

> Trang điều hướng liên kết giữa **Tài liệu Kỹ thuật** (trong `docs/`, `database/`, `tests/`) và **Hồ sơ Báo cáo / Hình ảnh** (tập trung trong [`report/README.md`](../report/README.md)).

---

## 1. Hồ sơ Báo cáo & Tài nguyên Hình ảnh (`report/`)

| Mục | Đường dẫn | Ghi chú |
|---|---|---|
| Trung tâm báo cáo | [`report/README.md`](../report/README.md) | Cổng tìm kiếm tất cả báo cáo ASM, CSDL & Slide |
| Báo cáo ASM chính thức | [`report/ASM/README.md`](../report/ASM/README.md) → [`Bao_cao_ASM_VAMOS_STORE_ERD_REDESIGNED.pdf`](../report/ASM/FINAL/Bao_cao_ASM_VAMOS_STORE_ERD_REDESIGNED.pdf) | Bản chính thức duy nhất (`FINAL ERD RELEASE – PASS`) |
| Báo cáo CSDL | [`report/CSDL/README.md`](../report/CSDL/README.md) → [`FINAL/BAO_CAO_CSDL_VAMOS_STORE_FINAL.pdf`](../report/CSDL/FINAL/BAO_CAO_CSDL_VAMOS_STORE_FINAL.pdf) | Bản **FINAL (`64` trang, PASS 64/64)** đồng bộ `29 bảng / 248 cột / 37 FK / 60 CHECK / 68 Indexes / 10 Migrations` |
| Data Dictionary (29 bảng) | [`report/CSDL/SOURCE/DATA_DICTIONARY.md`](../report/CSDL/SOURCE/DATA_DICTIONARY.md) | Đồng bộ 29 bảng / 248 cột / 37 FK / 10 Migrations |
| Kho Ảnh & Sơ đồ tập trung | [`report/ASSETS/ASSET_INDEX.md`](../report/ASSETS/ASSET_INDEX.md) | Toàn bộ `.puml`, `.svg`, `.png` của ASM & CSDL |

---

## 2. Tài liệu Kỹ thuật & Ngữ cảnh Hệ thống (`docs/`)

| Nhóm | Đường dẫn | Nội dung chính |
|---|---|---|
| Chỉ mục kỹ thuật `docs/` | [`docs/README.md`](README.md) · [`docs/DOCUMENTATION_INDEX.md`](DOCUMENTATION_INDEX.md) | Tổng quan kiến trúc, nguồn chân lý kỹ thuật & 10 nhóm tài liệu |
| Phân tích yêu cầu & Use Case | [`docs/analysis/`](analysis/) (`01`–`05`, [`USE_CASE_OVERVIEW.md`](analysis/usecase/USE_CASE_OVERVIEW.md)) | Phạm vi, tác nhân, 18 UC chuẩn & quy tắc nghiệp vụ (`OrderStateMachine.java:8` tham chiếu `05-business-rules.md`) |
| Kiến trúc & Bảo mật | [`docs/architecture/`](architecture/) | Hybrid MVC + Service Layer, Request Flow, Security Design |
| Kế hoạch & Ngữ cảnh | [`docs/planning/plan.md`](planning/plan.md) · [`docs/PROJECT_CONTEXT_FOR_AI.md`](PROJECT_CONTEXT_FOR_AI.md) | Tài liệu quy hoạch & ngữ cảnh dự án (đã gom từ thư mục gốc) |
| Thanh toán SePay & Expiration | [`docs/SEPAY_PAYMENT_AND_EXPIRATION_GUIDE.md`](SEPAY_PAYMENT_AND_EXPIRATION_GUIDE.md) · [`docs/SEPAY_FINAL_ACCEPTANCE_REPORT.md`](SEPAY_FINAL_ACCEPTANCE_REPORT.md) | Luồng 15 bước SePay, Webhook HMAC, Worker `sp_getapplock`, nghiệm thu Playwright |
| VAMOS CLUB & Loyalty | [`docs/loyalty/`](loyalty/) | Chu kỳ 12 tháng, lô điểm 365 ngày FEFO, Review-to-Earn, Voucher Stock |
| Kiểm thử & QA | [`docs/qa/`](qa/) · [`docs/testing/`](testing/) · [`docs/audit/`](audit/) | Kết quả regression, validation audit, [`FINAL CODE REVIEW REPORT.md`](audit/FINAL%20CODE%20REVIEW%20REPORT.md), [`PROJECT_REVIEW.md`](audit/PROJECT_REVIEW.md) |
| Giao diện & Stitch | [`docs/ui/`](ui/) · [`docs/stitch/`](stitch/) | Design tokens, màn hình Stitch |
| Hồ sơ kiểm thử SOF309 | [`docs/assignment/`](assignment/) | Test cases Excel, báo cáo SOF309, bằng chứng JUnit & Selenium |

---

## 3. Mã nguồn, Kiểm thử & Bộ công cụ Bảo vệ

- **Hướng dẫn bảo vệ & Demo:** [`DEFENSE_KIT/FILE_INDEX.md`](../DEFENSE_KIT/FILE_INDEX.md)
- **Slide thuyết trình (`15` slide):** [`presentation/rebuilt/VAMOS_STORE_FINAL_PRESENTATION.pptx`](../presentation/rebuilt/VAMOS_STORE_FINAL_PRESENTATION.pptx)
- **Mã nguồn & Schema:** [`README.md`](../README.md), [`database/mssql_schema.sql`](../database/mssql_schema.sql), [`tests/test_sepay_e2e_playwright.js`](../tests/test_sepay_e2e_playwright.js)
