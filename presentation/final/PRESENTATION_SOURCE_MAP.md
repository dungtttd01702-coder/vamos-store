# PRESENTATION SOURCE MAP — VAMOS STORE (15 SLIDES)

Tài liệu đối chiếu toàn bộ nguồn dữ liệu, mã nguồn và hình ảnh thực tế đã sử dụng trong `VAMOS_STORE_FINAL_PRESENTATION.pptx`.

---

## 1. Nguồn tài liệu & Mã nguồn đối chiếu
| Hạng mục | Tệp nguồn chính thức trong Workspace | Ghi chú kiểm chứng |
|---|---|---|
| Thông tin môn học, lớp, GVHD | `report/ASM/FINAL/Bao_cao_ASM_VAMOS_STORE_ERD_REDESIGNED.docx`, `report/ASM/ARCHIVE/20261121_analysis_design/FINAL/BAO_CAO_PHAN_TICH_VA_THIET_KE_VAMOS_STORE.docx` | Môn `JAV102` (Dự án Java), Lớp `SD22341`, GVHD `ThS. Hoàng Hà`, `12/2026`. |
| Phân công thành viên | `report/ASM/FINAL/Bao_cao_ASM_VAMOS_STORE_ERD_REDESIGNED.docx` (Bảng 0 & Bảng 3), `git shortlog -sn --all` | Xác minh vai trò `Trần Trung Dũng` và `Trần Vĩnh Nhật`; 3 thành viên `Nguyễn Trọng Nghĩa`, `Nguyễn Đình Hải`, `Nguyễn Ngọc Bảo Duy` dùng dòng vai trò chỉnh sửa được (không bịa phân công). |
| Kiến trúc & Công nghệ | `README.md`, `package.json`, `src/app.js`, `src/controllers/*` (10), `src/services/*` (7), `src/routes/*` (13), `src/middlewares/*` (6), `src/workers/*` (4) | Node.js `v24.x`, Express `4.21`, Pug `3.0` (44 templates), Tailwind `3.4`, MSSQL, Redis 7, Docker. |
| Cơ sở dữ liệu (Slide 09) | `report/CSDL/SOURCE/DATA_DICTIONARY.md`, `database/migrations/001`–`010` | Xác minh **29 bảng**, **248 cột**, **29 PK**, **37 FK**, **60 CHECK**, **10 migrations**. Không dùng ảnh ERD cũ (ghi 28 bảng/36 FK) mà dựng sơ đồ native PowerPoint cập nhật đủ Migration `010`. |
| SePay TEST MODE & VAMOS CLUB | `docs/PR_1_DESCRIPTION.md`, `docs/qa/SEPAY_AND_REGRESSION_TEST_REPORT.md`, `src/services/loyalty.service.js`, `src/jobs/processLoyaltyCycle.js`, `src/jobs/expireSePayOrders.js` | Xác minh giao dịch mô phỏng TEST MODE `61424`, ghi rõ **chưa xác minh SePay LIVE Production**. |
| Kiểm thử, CI/CD & Code Review | `docs/PR_1_DESCRIPTION.md`, `docs/qa/SEPAY_AND_REGRESSION_TEST_REPORT.md`, `docs/audit/FINAL CODE REVIEW REPORT.md`, `01-UNIT-TESTING/target/surefire-reports/`, `02-SELENIUM-AUTOMATION/target/surefire-reports/` | Regression `118/118`, Pug `44/44`, SePay `16+19+10+3`, Migrations `12+4`, Voucher/Browser `9+11`, JUnit `34m/79i` (`PASS WITH LIMITATIONS`), Selenium `30m/37i` local, GitHub Actions (`4/4`, `2/2`, `1/1`), SonarCloud Quality Gate `A`, trạng thái `CONDITIONAL GO`. |

---

## 2. Nguồn hình ảnh thực tế đã sử dụng (100% tài sản thật trong Workspace)
| Slide | Tệp ảnh gốc trong Repository | Mục đích & Xử lý |
|---|---|---|
| Slide 01 | `src/public/images/products/vamos-stride-x1.png` | Ảnh sản phẩm giày thật VAMOS Stride X1 trên trang bìa (crop lề trắng giữ nguyên tỷ lệ). |
| Slide 10 | `docs/qa/screenshots/desktop-01-home.png` | Screenshot thật Trang chủ VAMOS STORE. |
| Slide 10 | `docs/qa/screenshots/desktop-02-catalog.png` | Screenshot thật Danh mục & Bộ lọc 40 sản phẩm. |
| Slide 10 | `docs/qa/screenshots/desktop-03-detail.png` | Screenshot thật Chi tiết sản phẩm & chọn biến thể Size/Màu. |
| Slide 11 | `report/ASSETS/ASM/screenshots/sepay/01_cart_desktop_1440.png` | Screenshot thật Giỏ hàng (crop phần nội dung trên, loại footer trống). |
| Slide 11 | `report/ASSETS/ASM/screenshots/sepay/04_checkout_bank_transfer_1440.png` | Screenshot thật Trang Thanh toán COD & SePay QR (crop khu vực form & thanh toán). |
| Slide 11 | `report/ASSETS/ASM/screenshots/sepay/08_order_detail_paid_1440.png` | Screenshot thật Chi tiết đơn hàng 5 bước & lịch sử trạng thái. |
| Slide 11 | `docs/qa/screenshots/desktop-07-wishlist.png` | Screenshot thật Sản phẩm yêu thích (Wishlist) & hạng thành viên. |
| Slide 12 | `docs/qa/screenshots/desktop-11-admin-dashboard.png` | Screenshot thật Admin Dashboard KPI. |
| Slide 12 | `docs/qa/screenshots/desktop-12-admin-products.png` | Screenshot thật Admin Quản lý sản phẩm & SKU. |
| Slide 12 | `docs/qa/screenshots/desktop-13-admin-orders.png` | Screenshot thật Admin Điều phối đơn hàng State Machine. |
| Slide 13 | `report/ASSETS/ASM/screenshots/sepay/05_payment_qr_unpaid_1440.png` | Screenshot thật màn hình SePay **TEST MODE – KHÔNG CHUYỂN TIỀN THẬT** (không chứa tài khoản ngân hàng thật hay secret). |

---

## 3. Nội dung để Placeholder có thể chỉnh sửa sau
- **Slide 02 (`OUR TEAM`):** Vai trò chi tiết của 3 thành viên `Nguyễn Trọng Nghĩa`, `Nguyễn Đình Hải`, `Nguyễn Ngọc Bảo Duy` để dòng `[Cập nhật theo phân công nhóm]` vì không có bảng phân công riêng cho 3 thành viên này trong tài liệu kho lưu trữ.
- **Speaker Notes (`SPEAKER_NOTES.md`):** Mục "Người trình bày gợi ý" ở các slide 03, 04, 06, 10, 11, 12 để `[Chỉnh sửa nếu cần]` để nhóm tự chốt phân chia nói trước buổi bảo vệ.
