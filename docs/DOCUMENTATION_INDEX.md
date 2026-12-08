# DANH SÁCH KIỂM KÊ TÀI LIỆU DỰ ÁN VAMOS STORE (`DOCUMENTATION_INDEX.md`)

Tài liệu này thống kê toàn bộ các tài liệu, báo cáo, sơ đồ và minh chứng chính thức của dự án **VAMOS STORE** trên GitHub, phân loại rõ trạng thái **Final**, **Reference** hoặc **Historical** để tránh nhầm lẫn khi tra cứu và bảo vệ đồ án.

---

## 1. Hồ sơ Báo cáo Cơ sở dữ liệu & ERD (`docs/BAO_CAO_CSDL/` — `Final`)

| Tên file | Đường dẫn | Định dạng | Mục đích | Trạng thái | Ghi chú phiên bản |
| :--- | :--- | :---: | :--- | :---: | :--- |
| `README.md` | [`docs/BAO_CAO_CSDL/README.md`](BAO_CAO_CSDL/README.md) | Markdown | Hướng dẫn cấu trúc hồ sơ CSDL & thứ tự đọc ôn tập | `Final` | Đồng bộ 17 hình, 13 `.puml` |
| `BAO_CAO_CSDL_VAMOS_STORE.md` | [`docs/BAO_CAO_CSDL/BAO_CAO_CSDL_VAMOS_STORE.md`](BAO_CAO_CSDL/BAO_CAO_CSDL_VAMOS_STORE.md) | Markdown | Báo cáo chuyên đề Thiết kế & Kết nối CSDL (7 chương + 20 câu hỏi phản biện) | `Final` | Bản chuẩn SQL Server 2025 (28 bảng) |
| `BAO_CAO_CSDL_VAMOS_STORE.docx` | [`docs/BAO_CAO_CSDL/BAO_CAO_CSDL_VAMOS_STORE.docx`](BAO_CAO_CSDL/BAO_CAO_CSDL_VAMOS_STORE.docx) | DOCX | Bản Word định dạng A4 (có trang ngang cho Hình 17 & Phụ lục A) | `Final` | ~11.9 MB |
| `BAO_CAO_CSDL_VAMOS_STORE.pdf` | [`docs/BAO_CAO_CSDL/BAO_CAO_CSDL_VAMOS_STORE.pdf`](BAO_CAO_CSDL/BAO_CAO_CSDL_VAMOS_STORE.pdf) | PDF | Bản PDF 57 trang xuất từ Word (`UseISO19005_1=true`) | `Final` | ~4.0 MB |
| `DATA_DICTIONARY.md` | [`docs/BAO_CAO_CSDL/DATA_DICTIONARY.md`](BAO_CAO_CSDL/DATA_DICTIONARY.md) | Markdown | Từ điển dữ liệu đầy đủ **28 bảng / 233 cột / 36 FK / 58 CHECK / 62 Indexes** | `Final` | Đo trực tiếp từ `vamos_store_test_db` |
| `DOI_CHIEU_ERD_SCHEMA.md` | [`docs/BAO_CAO_CSDL/DOI_CHIEU_ERD_SCHEMA.md`](BAO_CAO_CSDL/DOI_CHIEU_ERD_SCHEMA.md) | Markdown | Ma trận đối chiếu chéo 4 nguồn (ERD cũ – Migrations – DB – Code) | `Final` | Ghi nhận rõ sai lệch bản cũ |
| `DATABASE_VERIFICATION.md` | [`docs/BAO_CAO_CSDL/DATABASE_VERIFICATION.md`](BAO_CAO_CSDL/DATABASE_VERIFICATION.md) | Markdown | Nhật ký kiểm chứng Read-Only trên `vamos_store_test_db` | `Final` | Đã ẩn toàn bộ secrets |
| `DANH_MUC_HINH_ANH.md` | [`docs/BAO_CAO_CSDL/DANH_MUC_HINH_ANH.md`](BAO_CAO_CSDL/DANH_MUC_HINH_ANH.md) | Markdown | Chỉ mục 17 hình ảnh minh họa (`H01`–`H17`) | `Final` | 2x DPI PNG |
| `REFERENCES.md` | [`docs/BAO_CAO_CSDL/REFERENCES.md`](BAO_CAO_CSDL/REFERENCES.md) | Markdown | Tài liệu tham khảo lý thuyết & bản đồ tệp chứng cứ | `Final` | — |
| `VAMOS_STORE_HUONG_DAN_ON_VAN_DAP_CSDL.md` | [`docs/BAO_CAO_CSDL/VAMOS_STORE_HUONG_DAN_ON_VAN_DAP_CSDL.md`](BAO_CAO_CSDL/VAMOS_STORE_HUONG_DAN_ON_VAN_DAP_CSDL.md) | Markdown | Tài liệu hướng dẫn ôn tập vấn đáp bảo vệ phần CSDL | `Final` | — |
| `diagrams/source/*.puml` (13 files) | [`docs/BAO_CAO_CSDL/diagrams/README.md`](BAO_CAO_CSDL/diagrams/README.md) | PlantUML | Mã nguồn 13 sơ đồ ERD, kiến trúc kết nối & lý thuyết | `Final` | Gồm `ERD_TOAN_HE_THONG_DAY_DU.puml` |
| `images/H01..H17.png` (17 files) | [`docs/BAO_CAO_CSDL/images/`](BAO_CAO_CSDL/images/) | PNG | 17 ảnh sơ đồ & minh chứng độ phân giải cao 2x DPI | `Final` | Gồm `H17_ERD_FULL_ALL_TABLES.png` |

---

## 2. Tài liệu VAMOS CLUB, Loyalty & Sửa lỗi (`docs/loyalty/` — `Final`)

| Tên file | Đường dẫn | Định dạng | Mục đích | Trạng thái |
| :--- | :--- | :---: | :--- | :---: |
| `VAMOS_CLUB_CRITICAL01_CSRF_FIX_REPORT.md` | [`docs/loyalty/VAMOS_CLUB_CRITICAL01_CSRF_FIX_REPORT.md`](loyalty/VAMOS_CLUB_CRITICAL01_CSRF_FIX_REPORT.md) | Markdown | Báo cáo khắc phục lỗi CSRF trên multipart upload review | `Final` |
| `VAMOS_CLUB_HIGH01_SCHEDULER_AUDIT.md` | [`docs/loyalty/VAMOS_CLUB_HIGH01_SCHEDULER_AUDIT.md`](loyalty/VAMOS_CLUB_HIGH01_SCHEDULER_AUDIT.md) | Markdown | Kiểm toán scheduler xử lý chu kỳ điểm thưởng | `Final` |
| `VAMOS_CLUB_HIGH01_SCHEDULER_IMPLEMENTATION_REPORT.md` | [`docs/loyalty/VAMOS_CLUB_HIGH01_SCHEDULER_IMPLEMENTATION_REPORT.md`](loyalty/VAMOS_CLUB_HIGH01_SCHEDULER_IMPLEMENTATION_REPORT.md) | Markdown | Báo cáo triển khai worker xử lý chu kỳ loyalty | `Final` |
| `VAMOS_CLUB_MEDIUM01_FREE_SHIPPING_DECISION.md` | [`docs/loyalty/VAMOS_CLUB_MEDIUM01_FREE_SHIPPING_DECISION.md`](loyalty/VAMOS_CLUB_MEDIUM01_FREE_SHIPPING_DECISION.md) | Markdown | Quyết định thiết kế voucher `free_shipping` (Migration 007) | `Final` |
| `VAMOS_CLUB_MEDIUM01_FREE_SHIPPING_IMPLEMENTATION_REPORT.md` | [`docs/loyalty/VAMOS_CLUB_MEDIUM01_FREE_SHIPPING_IMPLEMENTATION_REPORT.md`](loyalty/VAMOS_CLUB_MEDIUM01_FREE_SHIPPING_IMPLEMENTATION_REPORT.md) | Markdown | Báo cáo triển khai & kiểm thử `free_shipping` | `Final` |
| `VAMOS_CLUB_MEDIUM02_REVIEW_DISPLAY_FIX_REPORT.md` | [`docs/loyalty/VAMOS_CLUB_MEDIUM02_REVIEW_DISPLAY_FIX_REPORT.md`](loyalty/VAMOS_CLUB_MEDIUM02_REVIEW_DISPLAY_FIX_REPORT.md) | Markdown | Báo cáo sửa lỗi hiển thị đánh giá sản phẩm | `Final` |
| `VAMOS_CLUB_MEDIUM03_VOUCHER_STOCK_AUDIT.md` | [`docs/loyalty/VAMOS_CLUB_MEDIUM03_VOUCHER_STOCK_AUDIT.md`](loyalty/VAMOS_CLUB_MEDIUM03_VOUCHER_STOCK_AUDIT.md) | Markdown | Kiểm toán tồn kho voucher đổi thưởng | `Final` |
| `VAMOS_CLUB_MEDIUM03_VOUCHER_STOCK_IMPLEMENTATION_REPORT.md` | [`docs/loyalty/VAMOS_CLUB_MEDIUM03_VOUCHER_STOCK_IMPLEMENTATION_REPORT.md`](loyalty/VAMOS_CLUB_MEDIUM03_VOUCHER_STOCK_IMPLEMENTATION_REPORT.md) | Markdown | Báo cáo triển khai kiểm soát tồn kho voucher | `Final` |
| `VAMOS_CLUB_MEDIUM04_MIGRATION_SCHEMA_AUDIT.md` | [`docs/loyalty/VAMOS_CLUB_MEDIUM04_MIGRATION_SCHEMA_AUDIT.md`](loyalty/VAMOS_CLUB_MEDIUM04_MIGRATION_SCHEMA_AUDIT.md) | Markdown | Kiểm toán parity giữa migration và schema | `Final` |
| `VAMOS_CLUB_MEDIUM04_MIGRATION_IMPLEMENTATION_REPORT.md` | [`docs/loyalty/VAMOS_CLUB_MEDIUM04_MIGRATION_IMPLEMENTATION_REPORT.md`](loyalty/VAMOS_CLUB_MEDIUM04_MIGRATION_IMPLEMENTATION_REPORT.md) | Markdown | Báo cáo triển khai checksum SHA-256 migration runner (Mig 008) | `Final` |
| `VAMOS_CLUB_MEDIUM05_TIMEZONE_AUDIT.md` | [`docs/loyalty/VAMOS_CLUB_MEDIUM05_TIMEZONE_AUDIT.md`](loyalty/VAMOS_CLUB_MEDIUM05_TIMEZONE_AUDIT.md) | Markdown | Kiểm toán lưu trữ UTC & hiển thị múi giờ Việt Nam | `Final` |
| `VAMOS_CLUB_MEDIUM05_TIMEZONE_IMPLEMENTATION_REPORT.md` | [`docs/loyalty/VAMOS_CLUB_MEDIUM05_TIMEZONE_IMPLEMENTATION_REPORT.md`](loyalty/VAMOS_CLUB_MEDIUM05_TIMEZONE_IMPLEMENTATION_REPORT.md) | Markdown | Báo cáo triển khai chuẩn hóa `SYSUTCDATETIME()` (Mig 009) | `Final` |
| `VAMOS_CLUB_PR1_PRE_MERGE_AUDIT.md` | [`docs/loyalty/VAMOS_CLUB_PR1_PRE_MERGE_AUDIT.md`](loyalty/VAMOS_CLUB_PR1_PRE_MERGE_AUDIT.md) | Markdown | Báo cáo rà soát trước khi merge PR #1 | `Final` |

---

## 3. Tài liệu Kiểm thử & QA (`docs/qa/` — `Final`)

| Tên file | Đường dẫn | Định dạng | Mục đích | Trạng thái |
| :--- | :--- | :---: | :--- | :---: |
| `VAMOS_FINAL_VALIDATION_AUDIT.md` | [`docs/qa/VAMOS_FINAL_VALIDATION_AUDIT.md`](qa/VAMOS_FINAL_VALIDATION_AUDIT.md) | Markdown | Kiểm toán tổng hợp toàn bộ test suites trong `package.json` | `Final` |
| `PHASE1_ADMIN_LOGIN_FULL_VALIDATION.md` | [`docs/qa/PHASE1_ADMIN_LOGIN_FULL_VALIDATION.md`](qa/PHASE1_ADMIN_LOGIN_FULL_VALIDATION.md) | Markdown | Báo cáo xác minh đầy đủ luồng đăng nhập Admin & phân quyền | `Final` |
| `PHASE1_ADMIN_LOGIN_ROOT_CAUSE_AUDIT.md` | [`docs/qa/PHASE1_ADMIN_LOGIN_ROOT_CAUSE_AUDIT.md`](qa/PHASE1_ADMIN_LOGIN_ROOT_CAUSE_AUDIT.md) | Markdown | Phân tích nguyên nhân gốc lỗi đăng nhập Admin Phase 1 | `Final` |

---

## 4. Tài liệu Tổng quan, Phân tích Thiết kế & Lịch sử (`Reference` / `Historical`)

| Tên / Nhóm tài liệu | Đường dẫn | Định dạng | Mục đích | Trạng thái | Ghi chú |
| :--- | :--- | :---: | :--- | :---: | :--- |
| `README.md` | [`README.md`](../README.md) | Markdown | Hướng dẫn cài đặt, cấu hình `.env.example` & chạy dự án | `Final` | Đã có sẵn trên repo |
| `CHANGELOG_v1.1.md` | [`CHANGELOG_v1.1.md`](../CHANGELOG_v1.1.md) | Markdown | Nhật ký thay đổi phiên bản v1.1 | `Reference` | Đã có sẵn trên repo |
| `BAO_CAO_PHAN_TICH_VA_THIET_KE_VAMOS_STORE.*` | [`BAO_CAO_PHAN_TICH_VA_THIET_KE_VAMOS_STORE.pdf`](../BAO_CAO_PHAN_TICH_VA_THIET_KE_VAMOS_STORE.pdf) | DOCX / PDF | Báo cáo Phân tích & Thiết kế Hệ thống | `Reference` | Bản gốc tại root & `report/` |
| `report/HO_SO_BAO_CAO_PHAN_TICH_THIET_KE_VAMOS_STORE/` | [`report/HO_SO_BAO_CAO_PHAN_TICH_THIET_KE_VAMOS_STORE/README.md`](../report/HO_SO_BAO_CAO_PHAN_TICH_THIET_KE_VAMOS_STORE/README.md) | MD/DOCX/PDF/PNG | Bộ hồ sơ Phân tích Thiết kế & UML đầy đủ | `Reference` | Đã có sẵn trên repo |
| `report/README.md` & `report/ASM/FINAL/` | [`report/README.md`](../report/README.md) • [`Bao_cao_ASM_VAMOS_STORE_FINAL.pdf`](../report/ASM/FINAL/Bao_cao_ASM_VAMOS_STORE_FINAL.pdf) | DOCX / PDF | Báo cáo ASM đồ án hoàn chỉnh (87 trang) | `Final` | Bản chuẩn duy nhất, đã đồng bộ số liệu 08/12/2026 |
| `report/ANALYSIS_DESIGN/FINAL/` | [`BAO_CAO_PHAN_TICH_VA_THIET_KE_VAMOS_STORE.pdf`](../report/ANALYSIS_DESIGN/FINAL/BAO_CAO_PHAN_TICH_VA_THIET_KE_VAMOS_STORE.pdf) | DOCX / PDF | Báo cáo Phân tích & Thiết kế Hệ thống (65 trang) | `Final` | Xem thêm [`report/ANALYSIS_DESIGN/README.md`](../report/ANALYSIS_DESIGN/README.md) |
| `docs/analysis/`, `architecture/`, `audit/`, `design/`, `testing/`, `ui/`, `stitch/`, `maintenance/` | [`docs/`](./) | Markdown | Tài liệu phân tích, kiến trúc, audit, UI & kiểm thử chi tiết | `Reference` | Đã có sẵn trên repo |
| `docs/database/`, `docs/diagrams/` | [`docs/database/`](database/), [`docs/diagrams/`](diagrams/) | MD / PUML | Tài liệu DB `v2.2` và sơ đồ trước Migration 007 | `Historical` | Tham chiếu đối chiếu tại `DOI_CHIEU_ERD_SCHEMA.md` |
| `labs/Lab 1..4` | [`labs/`](../labs/) | HTML / SQL / PUML / ZIP | Bài Lab 1–4 giai đoạn MySQL 8 (`18` bảng) | `Historical` | Đã ghi nhận sai lệch so với SQL Server 2025 |

---

## 5. Danh mục file KHÔNG đưa lên GitHub (Bảo mật & Tạm thời)

- `.env`, `.env.local`, `.env.*.local` (chứa biến môi trường cục bộ và mật khẩu SQL Server/Admin).
- `PROJECT_CONTEXT_FOR_AI.md`, `.agents/`, `.gemini/`, `scratch/` (tài liệu/script tạm cục bộ của AI Agent, đã nằm trong `.gitignore`).
- `node_modules/`, `logs/`, `*.log`, `dist/`, `build/`, `tmp/` (thư viện cài đặt và file runtime).
- Toàn bộ thay đổi mã nguồn đang làm dở trên nhánh `fix/master-repair-plan` (`src/`, `tests/`, `.env.example`) được giữ nguyên tại workspace, **không** trộn vào nhánh tài liệu `docs/publish-project-reports`.
