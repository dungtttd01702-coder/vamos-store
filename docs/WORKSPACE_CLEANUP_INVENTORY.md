# WORKSPACE CLEANUP INVENTORY — VAMOS STORE

- **Ngày kiểm kê:** 2026-12-15 08:07 +07:00
- **Phạm vi loại trừ khi quét:** `.git/`, `node_modules/`, `target/`, `backups/`, `SCHOOL_SUBJECTS/`, `submission/`, `DEFENSE_KIT/`, `.agents/`, `.claude/`, `.vscode/`.

## 1. Phân loại tổng quan theo nhóm trạng thái

| Nhóm phân loại | Số lượng tệp | Ghi chú đại diện |
| :--- | :---: | :--- |
| `ACTIVE` | 854 | Mã nguồn `src/`, `database/`, `tests/`, dự án JUnit/Selenium, tài liệu kỹ thuật đang dùng |
| `OFFICIAL` | 206 | Báo cáo ASM FINAL, PowerPoint 15 slide, hồ sơ SOF309 (`docs/assignment/`), hồ sơ CSDL (`docs/BAO_CAO_CSDL/`) |
| `HISTORICAL` | 141 | `labs/`, `report/ASM/ARCHIVE/`, `presentation/final/`, 59 tệp Activity Diagram cũ/trùng trong `docs/diagrams/activity/` |
| `TEMPORARY` | 41 | `scratch/` (39 tệp build/render tạm), `claude-debug.log`, `latest` |
| `UNUSED` | 4 | 2 ảnh tham khảo bên thứ ba Biti's trong `docs/stitch/images/` |
| `DUPLICATE` | 177 tệp (108 nhóm SHA-256) | Phần lớn là ảnh minh họa dùng chung giữa `docs/`, `report/`, `labs/` (giữ nguyên các bản đang nhúng trong báo cáo/slide; chỉ dọn bản cũ/tạm đã xác minh) |
| `UNKNOWN` | 0 | Toàn bộ tệp đã xác minh mục đích qua kiểm tra tham chiếu |

## 2. Kiểm kê Activity Diagram cũ trước khi đơn giản hóa (`docs/diagrams/activity/`)

Trước khi dọn dẹp, thư mục `docs/diagrams/activity/` chứa **32 tệp `.puml` + 27 tệp `.png` (59 tệp)** với 3 quy ước đặt tên chồng chéo (`AD01_REGISTER`, `AD01_DANG_NHAP`, `ad-01-auth`) và nhiều sơ đồ quá chi tiết kỹ thuật (lên tới 30–51 hoạt động, 7–11 nhánh quyết định):

| Tệp `.puml` cũ | Số hoạt động | Số nhánh quyết định | Đánh giá |
| :--- | :---: | :---: | :--- |
| `docs/diagrams/activity/AD01_DANG_NHAP.puml` | 11 | 1 | Trùng quy ước tên — hợp nhất vào bộ 8 sơ đồ chuẩn |
| `docs/diagrams/activity/AD01_REGISTER.puml` | 30 | 4 | Quá dài / thiên kỹ thuật — thay bằng bản nghiệp vụ đơn giản |
| `docs/diagrams/activity/AD02_DANG_KY_TAI_KHOAN.puml` | 12 | 1 | Trùng quy ước tên — hợp nhất vào bộ 8 sơ đồ chuẩn |
| `docs/diagrams/activity/AD02_LOGIN.puml` | 30 | 11 | Quá dài / thiên kỹ thuật — thay bằng bản nghiệp vụ đơn giản |
| `docs/diagrams/activity/AD03_PASSWORD_RESET.puml` | 30 | 2 | Quá dài / thiên kỹ thuật — thay bằng bản nghiệp vụ đơn giản |
| `docs/diagrams/activity/AD03_TIM_KIEM_LOC_SAN_PHAM.puml` | 12 | 1 | Trùng quy ước tên — hợp nhất vào bộ 8 sơ đồ chuẩn |
| `docs/diagrams/activity/AD04_PROFILE_ADDRESS.puml` | 26 | 5 | Quá dài / thiên kỹ thuật — thay bằng bản nghiệp vụ đơn giản |
| `docs/diagrams/activity/AD04_QUAN_LY_GIO_HANG.puml` | 10 | 1 | Trùng quy ước tên — hợp nhất vào bộ 8 sơ đồ chuẩn |
| `docs/diagrams/activity/AD05_DAT_HANG_COD.puml` | 15 | 1 | Quá dài / thiên kỹ thuật — thay bằng bản nghiệp vụ đơn giản |
| `docs/diagrams/activity/AD05_SEARCH_PRODUCT.puml` | 21 | 4 | Quá dài / thiên kỹ thuật — thay bằng bản nghiệp vụ đơn giản |
| `docs/diagrams/activity/AD06_CART_MANAGEMENT.puml` | 26 | 9 | Quá dài / thiên kỹ thuật — thay bằng bản nghiệp vụ đơn giản |
| `docs/diagrams/activity/AD06_HUY_DON_HANG_KHACH_HANG.puml` | 15 | 1 | Quá dài / thiên kỹ thuật — thay bằng bản nghiệp vụ đơn giản |
| `docs/diagrams/activity/AD07_WISHLIST_MANAGEMENT.puml` | 19 | 4 | Quá dài / thiên kỹ thuật — thay bằng bản nghiệp vụ đơn giản |
| `docs/diagrams/activity/AD07_XU_LY_DON_HANG_ADMIN.puml` | 12 | 3 | Trùng quy ước tên — hợp nhất vào bộ 8 sơ đồ chuẩn |
| `docs/diagrams/activity/AD08_CHECKOUT_COD.puml` | 51 | 9 | Quá dài / thiên kỹ thuật — thay bằng bản nghiệp vụ đơn giản |
| `docs/diagrams/activity/AD08_QUAN_LY_TON_KHO.puml` | 14 | 1 | Quá dài / thiên kỹ thuật — thay bằng bản nghiệp vụ đơn giản |
| `docs/diagrams/activity/AD09_ORDER_TRACKING.puml` | 19 | 3 | Quá dài / thiên kỹ thuật — thay bằng bản nghiệp vụ đơn giản |
| `docs/diagrams/activity/AD09_QUAN_LY_DANH_MUC_SAN_PHAM.puml` | 10 | 1 | Trùng quy ước tên — hợp nhất vào bộ 8 sơ đồ chuẩn |
| `docs/diagrams/activity/AD10_CUSTOMER_CANCEL_ORDER.puml` | 26 | 3 | Quá dài / thiên kỹ thuật — thay bằng bản nghiệp vụ đơn giản |
| `docs/diagrams/activity/AD10_QUAN_LY_SO_DIA_CHI.puml` | 12 | 2 | Trùng quy ước tên — hợp nhất vào bộ 8 sơ đồ chuẩn |
| `docs/diagrams/activity/AD11_ADMIN_ORDER_PROCESSING.puml` | 32 | 7 | Quá dài / thiên kỹ thuật — thay bằng bản nghiệp vụ đơn giản |
| `docs/diagrams/activity/AD11_QUEN_MAT_KHAU.puml` | 14 | 1 | Quá dài / thiên kỹ thuật — thay bằng bản nghiệp vụ đơn giản |
| `docs/diagrams/activity/AD12_INVENTORY_MANAGEMENT.puml` | 21 | 5 | Quá dài / thiên kỹ thuật — thay bằng bản nghiệp vụ đơn giản |
| `docs/diagrams/activity/AD13_CATALOG_MANAGEMENT.puml` | 30 | 5 | Quá dài / thiên kỹ thuật — thay bằng bản nghiệp vụ đơn giản |
| `docs/diagrams/activity/AD14_VOUCHER_MANAGEMENT.puml` | 18 | 3 | Quá dài / thiên kỹ thuật — thay bằng bản nghiệp vụ đơn giản |
| `docs/diagrams/activity/AD15_REVENUE_REPORT.puml` | 14 | 1 | Quá dài / thiên kỹ thuật — thay bằng bản nghiệp vụ đơn giản |
| `docs/diagrams/activity/AD16_CUSTOMER_MANAGEMENT.puml` | 15 | 3 | Quá dài / thiên kỹ thuật — thay bằng bản nghiệp vụ đơn giản |
| `docs/diagrams/activity/ad-01-auth.puml` | 23 | 8 | Quá dài / thiên kỹ thuật — thay bằng bản nghiệp vụ đơn giản |
| `docs/diagrams/activity/ad-02-checkout-cod.puml` | 27 | 4 | Quá dài / thiên kỹ thuật — thay bằng bản nghiệp vụ đơn giản |
| `docs/diagrams/activity/ad-03-order-processing.puml` | 26 | 2 | Quá dài / thiên kỹ thuật — thay bằng bản nghiệp vụ đơn giản |
| `docs/diagrams/activity/ad-04-order-cancellation.puml` | 21 | 3 | Quá dài / thiên kỹ thuật — thay bằng bản nghiệp vụ đơn giản |
| `docs/diagrams/activity/ad-05-inventory-adjustment.puml` | 19 | 2 | Quá dài / thiên kỹ thuật — thay bằng bản nghiệp vụ đơn giản |
