# TỔNG HỢP TÀI LIỆU DỰ ÁN VAMOS STORE

Thư mục `docs/` lưu trữ toàn bộ tài liệu kỹ thuật, phân tích thiết kế, cơ sở dữ liệu, kiểm thử, bảo mật và vận hành của dự án **VAMOS STORE** — Website thương mại điện tử bán giày dép kèm hệ sinh thái khách hàng thân thiết **VAMOS CLUB**.

---

## 1. Giới thiệu nhanh & Kiến trúc hệ thống

- **Đề tài:** Xây dựng Website bán giày dép **VAMOS STORE** & Hệ sinh thái **VAMOS CLUB** (Loyalty, Review-to-Earn, Voucher).
- **Ngăn xếp công nghệ:**
  - **Backend:** Node.js (`>= 22.0.0`), Express `4.x`, `express-session`, `bcryptjs`, `multer`.
  - **Frontend:** Pug templates, Tailwind CSS, Vanilla JavaScript.
  - **Database:** Microsoft SQL Server 2025 (`mssql` / `tedious`), Connection Pool Singleton (`max: 10`), `db-guard.js` bảo vệ cô lập môi trường, chuỗi `10` SQL Migrations (`001`–`010`), tổng **29 bảng / 248 cột / 37 FK / 60 CHECK**.
- **Kiến trúc ứng dụng:** Hybrid MVC + Service Layer (`routes -> middlewares -> controllers -> services / repositories -> SQL Server`) kèm Background Workers (`loyaltyWorker`, `sepayExpirationWorker`), sử dụng `sql.Transaction` + `WITH (UPDLOCK, ROWLOCK)` cho COD, SePay `BANK_TRANSFER`, hết hạn thanh toán và trừ/hoàn tồn kho nguyên tử.

---

## 2. Nguồn thông tin chính (Source of Truth)

Khi có sự khác nhau về số lượng bảng, tên cột, hoặc công nghệ giữa các tài liệu lịch sử và tài liệu hiện hành, ưu tiên đối chiếu theo thứ tự sau:

1. **Tài liệu hiện hành đã kiểm toán trực tiếp trên SQL Server 2025 (`Final`):**
   - [`docs/SEPAY_PAYMENT_AND_EXPIRATION_GUIDE.md`](SEPAY_PAYMENT_AND_EXPIRATION_GUIDE.md) & [`docs/SEPAY_FINAL_ACCEPTANCE_REPORT.md`](SEPAY_FINAL_ACCEPTANCE_REPORT.md) (Thanh toán SePay `BANK_TRANSFER`, Webhook, Payment Expiration, Late Payment & nghiệm thu).
   - [`report/CSDL/`](../report/CSDL/README.md) (`DATA_DICTIONARY.md` đã đồng bộ **29** bảng, **248** cột, **37** FK, **60** CHECK, **10** Migrations `001`–`010`; bản DOCX/PDF CSDL gốc lưu giữ tại mốc 28 bảng trước Migration 010).
   - [`docs/loyalty/`](loyalty/) và [`docs/qa/`](qa/) (các báo cáo triển khai & kiểm thử VAMOS CLUB mới nhất).
   - [`docs/DOCUMENTATION_AUDIT_REPORT.md`](DOCUMENTATION_AUDIT_REPORT.md) (Báo cáo kiểm toán đồng bộ toàn bộ tài liệu).
2. **Tài liệu thiết kế & phân tích tổng hợp (`Reference`):**
   - [`report/README.md`](../report/README.md) (`START HERE` cho toàn bộ báo cáo ASM & Phân tích Thiết kế)
   - [`report/ASM/FINAL/Bao_cao_ASM_VAMOS_STORE_ERD_REDESIGNED.pdf`](../report/ASM/FINAL/Bao_cao_ASM_VAMOS_STORE_ERD_REDESIGNED.pdf) (Báo cáo ASM chuẩn duy nhất)
   - [`report/ASM/ARCHIVE/20261121_analysis_design/FINAL/BAO_CAO_PHAN_TICH_VA_THIET_KE_VAMOS_STORE.pdf`](../report/ASM/ARCHIVE/20261121_analysis_design/FINAL/BAO_CAO_PHAN_TICH_VA_THIET_KE_VAMOS_STORE.pdf) & [`report/ASM/ARCHIVE/20261121_analysis_design/hoso/`](../report/ASM/ARCHIVE/20261121_analysis_design/hoso/README.md)
3. **Tài liệu lịch sử giai đoạn đầu (`Historical / Reference`):**
   - `labs/Lab 1..4` (giai đoạn MySQL 8 / `18` bảng) và các tài liệu cũ trong `docs/database/`, `docs/diagrams/erd/PHYSICAL_ERD.puml` (`27` bảng trước Migration `007`). Chi tiết sai lệch được ghi nhận đầy đủ tại [`report/CSDL/SOURCE/DOI_CHIEU_ERD_SCHEMA.md`](../report/CSDL/SOURCE/DOI_CHIEU_ERD_SCHEMA.md).

---

## 3. Danh sách các nhóm tài liệu

| Nhóm tài liệu | Thư mục / Đường dẫn chính | Trạng thái | Mô tả nội dung |
| :--- | :--- | :---: | :--- |
| **Chỉ mục Điều hướng Tập trung** | [`docs/PROJECT_DOCUMENTATION_INDEX.md`](PROJECT_DOCUMENTATION_INDEX.md) | `Final` | Cầu nối trực tiếp `docs/` ↔ `report/` & `report/ASSETS/` |
| **Chỉ mục kiểm kê toàn bộ** | [`docs/DOCUMENTATION_INDEX.md`](DOCUMENTATION_INDEX.md) | `Final` | Danh sách kiểm kê chi tiết 10 nhóm tài liệu, trạng thái & đường dẫn đã xác minh |
| **SePay & Payment Expiration** | [`docs/SEPAY_PAYMENT_AND_EXPIRATION_GUIDE.md`](SEPAY_PAYMENT_AND_EXPIRATION_GUIDE.md) • [`docs/SEPAY_FINAL_ACCEPTANCE_REPORT.md`](SEPAY_FINAL_ACCEPTANCE_REPORT.md) | `Final` | Tài liệu kỹ thuật đầy đủ 15 bước, sơ đồ Sequence/Activity/State, API, Worker & báo cáo nghiệm thu |
| **Báo cáo CSDL & ERD** | [`report/CSDL/`](../report/CSDL/README.md) | `Final` | Từ điển dữ liệu đồng bộ 29 bảng/248 cột (Mig 001–010), ERD PlantUML, cùng bộ báo cáo CSDL (`.md`, `.docx`, `.pdf`) |
| **VAMOS CLUB & Loyalty** | [`docs/loyalty/`](loyalty/) | `Final` | Báo cáo thiết kế, audit & triển khai CSRF, Scheduler, Free Shipping, Review Display, Voucher Stock, Migration Checksum, Timezone UTC |
| **Kiểm thử & QA** | [`docs/qa/`](qa/) | `Final` | Báo cáo kiểm toán validation cuối cùng (`VAMOS_FINAL_VALIDATION_AUDIT.md`) & kiểm thử Admin Login Phase 1 |
| **Phân tích & Kiến trúc** | [`docs/analysis/`](analysis/), [`docs/architecture/`](architecture/), [`docs/audit/`](audit/) | `Reference` | Tài liệu phân tích nghiệp vụ, kiến trúc phân lớp và audit hệ thống |
| **Thiết kế & Giao diện** | [`docs/design/`](design/), [`docs/ui/`](ui/), [`docs/stitch/`](stitch/) | `Reference` | Thiết kế giao diện, token màu/typography và đặc tả Stitch |
| **Cơ sở dữ liệu & Sơ đồ cũ** | [`docs/database/`](database/), [`docs/diagrams/`](diagrams/) | `Reference` | Tài liệu schema `v2.2` và sơ đồ PlantUML giai đoạn trước |
| **Kiểm thử & Bảo trì** | [`docs/testing/`](testing/), [`docs/maintenance/`](maintenance/) | `Reference` | Kịch bản kiểm thử, hướng dẫn bảo trì và vận hành |
| **Báo cáo tổng hợp & Labs** | [`report/`](../report/), [`labs/`](../labs/) | `Reference` | Hồ sơ báo cáo Phân tích Thiết kế Hệ thống, báo cáo ASM và bài Lab 1–4 |

---

## 4. Thứ tự đọc khuyến nghị (Từ đầu đến cuối)

1. **Tổng quan dự án & hướng dẫn chạy:** [`README.md`](../README.md)
2. **Bức tranh CSDL & ERD đầy đủ:** [`report/CSDL/README.md`](../report/CSDL/README.md) -> [`BAO_CAO_CSDL_VAMOS_STORE.md`](../report/CSDL/SOURCE/BAO_CAO_CSDL_VAMOS_STORE.md) (kèm `Hình 02` & `Hình 17` Physical ERD 28 bảng) -> [`DATA_DICTIONARY.md`](../report/CSDL/SOURCE/DATA_DICTIONARY.md)
3. **Đối chiếu lịch sử & minh chứng SQL Server:** [`DOI_CHIEU_ERD_SCHEMA.md`](../report/CSDL/SOURCE/DOI_CHIEU_ERD_SCHEMA.md) -> [`DATABASE_VERIFICATION.md`](../report/CSDL/SOURCE/DATABASE_VERIFICATION.md)
4. **Tính năng VAMOS CLUB & các bản vá bảo mật/chất lượng:** Các báo cáo trong [`docs/loyalty/`](loyalty/)
5. **Kiểm thử & Xác minh chất lượng:** [`docs/qa/VAMOS_FINAL_VALIDATION_AUDIT.md`](qa/VAMOS_FINAL_VALIDATION_AUDIT.md)
6. **Ôn tập phản biện bảo vệ đồ án:** [`VAMOS_STORE_HUONG_DAN_ON_VAN_DAP_CSDL.md`](../report/CSDL/SOURCE/VAMOS_STORE_HUONG_DAN_ON_VAN_DAP_CSDL.md) và Chương 7 của `BAO_CAO_CSDL_VAMOS_STORE.md`.
