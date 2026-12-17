# WORKSPACE CLEANUP & DIAGRAM SIMPLIFICATION — FINAL REPORT
## Dự án VAMOS STORE (JAV102)

- **Thời điểm hoàn tất:** 2026-12-15
- **Workspace:** `C:\Users\Admin\Desktop\dự án JAV`
- **Git HEAD:** `ffa8f0c` (branch `assignment/advanced-testing`, không commit/push, không sửa mã nguồn nghiệp vụ hay database production).

---

## 1. Cấu trúc thư mục trước và sau dọn dẹp

### Trước dọn dẹp
- Thư mục gốc tồn đọng các tệp tạm/log (`claude-debug.log`, `latest`) và thư mục `scratch/` (`39` script/ảnh render tạm quá trình build báo cáo).
- `docs/diagrams/activity/` chứa **59 tệp** (`32 .puml` + `27 .png`) với 3 quy ước đặt tên chồng chéo (`AD01_REGISTER`, `AD01_DANG_NHAP`, `ad-01-auth`) và nhiều sơ đồ quá dài/thiên kỹ thuật (lên đến `51` hoạt động, `11` nhánh quyết định).
- `docs/stitch/images/` còn `2` ảnh tham khảo bên thứ ba Biti's.
- Chưa có cây thư mục tổng hợp chuẩn cho riêng tài liệu **JAV102**.

### Sau dọn dẹp
- Đã tạo cây tài liệu chuẩn **`docs/JAV102/`** (`01_REQUIREMENTS/{SRS,USE_CASES,BUSINESS_RULES}`, `02_DESIGN/{ARCHITECTURE,USE_CASE_DIAGRAMS,ACTIVITY_DIAGRAMS/{source,exports},SEQUENCE_DIAGRAMS,ERD}`, `03_GUIDES`, `04_REPORTS`, `ASSET_INDEX.md`, `README.md`) kèm README điều hướng từng thư mục (`0` broken links).
- `docs/diagrams/activity/` và `docs/JAV102/02_DESIGN/ACTIVITY_DIAGRAMS/` chỉ còn đúng **8 sơ đồ Activity Diagram nghiệp vụ đơn giản hóa** với tên thống nhất (`ACTIVITY_*.puml`, `.png`, `.svg`) + `README.md`.
- Đã loại bỏ `scratch/`, `claude-debug.log`, `latest` và 2 ảnh Biti's khỏi thư mục làm việc chính (toàn bộ đã sao lưu kèm SHA-256 trước khi xóa).
- Giữ nguyên tách biệt `docs/assignment/` (SOF309) và `docs/BAO_CAO_CSDL/` (CSDL).

---

## 2. Danh sách 8 Activity Diagrams đã đơn giản hóa (100% kiểm tra trực quan CLEAN)

Mỗi sơ đồ chỉ mô tả nghiệp vụ cơ bản bằng tiếng Việt (Initial Node → 6–8 hoạt động chính → 1–2 Decision Node → Final Node, 2 swimlane rõ ràng, không trộn SQL/Controller/Service/Middleware), có đủ `.puml`, `.png` và `.svg` tại `docs/JAV102/02_DESIGN/ACTIVITY_DIAGRAMS/`:

| # | Mã sơ đồ chuẩn | Nghiệp vụ tương ứng | Hoạt động | Nhánh quyết định | Kiểm tra trực quan |
| :---: | :--- | :--- | :---: | :---: | :---: |
| 1 | `ACTIVITY_AUTH_LOGIN_REGISTER` | Đăng nhập & Đăng ký tài khoản | 7 | 1 | **CLEAN** |
| 2 | `ACTIVITY_BROWSE_SEARCH_PRODUCT` | Xem & Tìm kiếm sản phẩm | 6 | 1 | **CLEAN** |
| 3 | `ACTIVITY_SELECT_VARIANT_ADD_CART` | Chọn biến thể & Thêm vào giỏ hàng | 7 | 1 | **CLEAN** |
| 4 | `ACTIVITY_PLACE_ORDER_COD` | Đặt hàng thanh toán khi nhận hàng (COD) | 8 | 1 | **CLEAN** |
| 5 | `ACTIVITY_MANAGE_ORDER` | Quản lý & Xử lý đơn hàng (Admin) | 7 | 2 | **CLEAN** |
| 6 | `ACTIVITY_MANAGE_PRODUCT` | Quản lý sản phẩm & Biến thể (Admin) | 6 | 1 | **CLEAN** |
| 7 | `ACTIVITY_MANAGE_INVENTORY` | Quản lý tồn kho (Admin) | 7 | 1 | **CLEAN** |
| 8 | `ACTIVITY_MANAGE_VOUCHER` | Quản lý mã giảm giá / Voucher (Admin) | 6 | 1 | **CLEAN** |

---

## 3. Những sơ đồ cũ đã loại khỏi thư mục chính

- **59 tệp** (`32 .puml` + `27 .png`) trong `docs/diagrams/activity/` trước đây (gồm bộ `AD01`–`AD16` tiếng Anh quá chi tiết kỹ thuật tới 51 hoạt động, bộ `AD01`–`AD11` tiếng Việt và bộ `ad-01`–`ad-05` trùng lặp) đã được sao lưu đầy đủ tại `backups/workspace_cleanup_20261215/docs/diagrams/activity/` và thay thế bằng bộ 8 sơ đồ chuẩn hóa.

---

## 4. Danh sách hình ảnh đã phân loại

Chi tiết toàn bộ phân loại (`LOGO_AND_BRANDING`, `PRODUCT_IMAGES`, `BANNERS`, `UI_SCREENSHOTS`, `DIAGRAM_EXPORTS`, `REPORT_IMAGES`, `TEST_EVIDENCE`, `TEMPORARY_IMAGES`) nằm tại [`docs/JAV102/ASSET_INDEX.md`](./JAV102/ASSET_INDEX.md).
- Toàn bộ **9 tệp tài nguyên web** trong `src/public/images/` được giữ nguyên tuyệt đối, không di chuyển.
- Toàn bộ ảnh nhúng trong báo cáo ASM, PowerPoint 15 slide, báo cáo CSDL (`H01`–`H17`) và bằng chứng kiểm thử SOF309 (`50` baseline + `50` Retest) được bảo toàn 100%.

---

## 5. File đã xóa khỏi thư mục làm việc & Lý do (tổng `103` tệp — 100% đã sao lưu trước)

| Nhóm đã xóa | Số tệp | Lý do đã xác minh |
| :--- | :---: | :--- |
| `docs/diagrams/activity/*` (bản cũ — `32 .puml` + `27 .png` + `2 .md`: `ACTIVITY_DIAGRAM_AUDIT.md`, `ACTIVITY_DIAGRAM_INDEX.md`) | **61** | Phiên bản Activity Diagram cũ/trùng/quá chi tiết kỹ thuật, đã thay bằng 8 sơ đồ chuẩn hóa tại nguồn duy nhất `docs/JAV102/02_DESIGN/ACTIVITY_DIAGRAMS/` |
| `scratch/*` (thư mục build tạm ở gốc) | **39** | Script và ảnh tạm sinh ra trong quá trình dựng báo cáo/render cũ, không thuộc sản phẩm |
| `docs/stitch/images/08_..._bitis_*.png`, `09_..._bitis_*.png` | **2** | Ảnh tham khảo bên thứ ba (Biti's), không phải tài nguyên chính thức VAMOS STORE (đã gỡ link trong `docs/stitch/README.md`) |
| `claude-debug.log`, `latest` | **2** | Tệp log/tạm tại thư mục gốc (`0` tham chiếu) |
| **Tổng cộng thực tế đã xóa khỏi workspace (Phase 5)** | **104** | **Giải trình chênh lệch 102/103 ở bản ghi trước:** Bảng tóm tắt cũ ghi `59` (chỉ đếm `.puml`+`.png`) và bỏ sót `2` tệp Markdown (`ACTIVITY_DIAGRAM_AUDIT.md`, `ACTIVITY_DIAGRAM_INDEX.md`) trong `docs/diagrams/activity/`. Đối chiếu trực tiếp từ `backups/workspace_cleanup_20261215/BACKUP_SHA256_MANIFEST.md` (`105` tệp sao lưu trừ `1` tệp `docs/stitch/README.md` giữ lại sau khi sửa) cho số chính xác là **`61 + 39 + 2 + 2 = 104` tệp đã xóa**. |
| *(Bổ sung Phase 10 — Hợp nhất nguồn duy nhất)* `docs/diagrams/activity/ACTIVITY_*.{puml,png}` | **16** | Bản sao trùng SHA-256 đã gỡ để giữ duy nhất nguồn chính tại `docs/JAV102/02_DESIGN/ACTIVITY_DIAGRAMS/` (`docs/diagrams/activity/` chỉ giữ `README.md` trỏ về nguồn chính) |

---

## 6. File được giữ lại

- **Mã nguồn & CSDL:** 100% `src/`, `server.js`, `database/`, `tests/`, `01-UNIT-TESTING/`, `02-SELENIUM-AUTOMATION/`.
- **Báo cáo & Slide chính thức:** `report/ASM/FINAL/` (96 trang, `35` ảnh), `presentation/rebuilt/` (15 slide), `docs/BAO_CAO_CSDL/` (61 trang), `docs/assignment/` (SOF309).
- **3 gói ZIP bài nộp LMS:** `JAV102_FINAL_SUBMISSION.zip`, `SOF309_FINAL_SUBMISSION.zip`, `CSDL_FINAL_SUBMISSION.zip` giữ nguyên 100% SHA-256 (do không có tệp nào trong gói `JAV102_FINAL_SUBMISSION.zip` bị ảnh hưởng bởi đợt dọn dẹp).
- **Backups:** Toàn bộ `12` thư mục backup cũ + thư mục backup mới `backups/workspace_cleanup_20261215/`.

---

## 7. Backup và SHA-256

- **Thư mục sao lưu:** `backups/workspace_cleanup_20261215/` (**105 tệp**).
- **Bảng kiểm kê SHA-256 đầy đủ từng tệp:** `backups/workspace_cleanup_20261215/BACKUP_SHA256_MANIFEST.md`.

---

## 8. Đường dẫn tài liệu đã cập nhật & đồng bộ

- Tạo mới `docs/WORKSPACE_CLEANUP_INVENTORY.md`, `docs/JAV102/` (`36` tệp gồm 8 sơ đồ × 3 định dạng `.puml/.png/.svg`, `ASSET_INDEX.md` và `11` tệp `README.md`).
- Đồng bộ `docs/JAV102/` sang `SCHOOL_SUBJECTS/JAV102/PROJECT_DOCUMENTATION/JAV102_ORGANIZED/` (`36` tệp).
- Cập nhật tham chiếu trong `DEFENSE_KIT/JAV102/FILE_LOCATIONS.md` và `DEFENSE_KIT/FILE_INDEX.md`.
- Cập nhật `docs/stitch/README.md` và `docs/diagrams/activity/README.md`.

---

## 9. Kết quả kiểm tra sau dọn dẹp (Phase 7)

| Hạng mục kiểm tra | Kết quả thực tế |
| :--- | :---: |
| Biên dịch 44 template Pug (`node tests/validate_pug.js`) | **44/44 PASS** |
| Kiểm tra liên kết Markdown trong `docs/JAV102/` & `docs/diagrams/activity/` | **0 broken links** |
| Kiểm tra báo cáo ASM PDF & PowerPoint | **ASM `96` trang / `35` ảnh OK · PPTX `15` slide OK** |
| Kiểm tra trực quan 8 Activity Diagram PNG mới | **8/8 CLEAN** (tiếng Việt sắc nét, 0 chồng mũi tên, đúng swimlane) |
| Kiểm tra cô lập SOF309 & CSDL | **100% nguyên vẹn** |
| Kiểm tra 3 gói ZIP bài nộp LMS | **3/3 SHA-256 không đổi (`JAV102_ZIP_AFFECTED_FILES = []`)** |
| Kiểm tra `git status --short src/` | **Không thay đổi mã nguồn ngoài kế hoạch** |

---

## 10. Cập nhật Phase 10 — Tích hợp Activity Diagram vào ASM & Hợp nhất nguồn duy nhất

### A. Đối chiếu trực quan 6 Activity Diagram trong báo cáo ASM (`report/ASM/FINAL/Bao_cao_ASM_VAMOS_STORE_SYNC_DRAFT.{docx,pdf}`)

| Hình trong ASM | Trang PDF | Nghiệp vụ | Kiểm tra trực quan bản trước Phase 10 | Hành động Phase 10 |
| :--- | :---: | :--- | :--- | :--- |
| **Hình 13** | 59 | Đăng ký và Đăng nhập | Đã là sơ đồ 2 swimlane gọn, dễ đọc | Giữ nguyên (không sửa thừa) |
| **Hình 14** | **59** | **Quản lý giỏ hàng** | **Sơ đồ cũ `AD04 - CART MANAGEMENT` quá rộng, chữ siêu nhỏ không đọc được** | **Đã thay bằng `ACTIVITY_SELECT_VARIANT_ADD_CART.png` — xác nhận trực quan CLEAN** |
| **Hình 15** | 60 | Đặt hàng COD | Đã là sơ đồ 2 swimlane gọn, dễ đọc | Giữ nguyên |
| **Hình 16** | 60 | Xử lý đơn hàng Admin | Đã là sơ đồ 2 swimlane gọn, dễ đọc | Giữ nguyên |
| **Hình 17** | 61 | Hủy đơn hàng & Hoàn kho | Đã là sơ đồ 2 swimlane gọn, dễ đọc | Giữ nguyên |
| **Hình 18** | 61 | Điều chỉnh tồn kho Admin | Đã là sơ đồ 2 swimlane gọn, dễ đọc | Giữ nguyên |

- **Xuất lại PDF ASM bằng Microsoft Word COM:** Giữ nguyên **96 trang**, **`0` trang trắng**, không dịch chuyển số trang mục lục/danh mục hình (`Hình 13–14` vẫn ở trang `59`, `Hình 15–16` ở trang `60`, `Hình 17–18` ở trang `61`).

### B. Vị trí lưu trữ chính thức duy nhất cho Activity Diagrams
- **Nguồn chính thức duy nhất:** `docs/JAV102/02_DESIGN/ACTIVITY_DIAGRAMS/` (`source/`: `8 .puml`, `exports/`: `8 .png` + `8 .svg`).
- **`docs/diagrams/activity/`:** Đã đối chiếu SHA-256 khớp 100%, gỡ `16` bản sao trùng, chỉ giữ duy nhất `README.md` trỏ bằng liên kết tương đối về nguồn chính thức (`0` broken links).

### C. Đóng gói lại riêng gói nộp JAV102 & Bảo toàn backup
- Do báo cáo ASM DOCX/PDF đã cập nhật **Hình 14**, đã sao lưu toàn bộ bản trước chỉnh sửa (DOCX, PDF và ZIP JAV102 cũ) kèm SHA-256 tại `backups/phase10_asm_activity_20261215/BACKUP_SHA256_MANIFEST.md`.
- Đồng bộ ASM mới vào `SCHOOL_SUBJECTS/JAV102/ASM/FINAL/` và `submission/JAV102/01_REPORT/ASM_REPORT.{docx,pdf}`, tạo lại riêng **`submission/JAV102_FINAL_SUBMISSION.zip`**:
  - **Số tệp:** `197` · **Dung lượng:** `15,893,530 bytes` (**15.16 MB**)
  - **SHA-256 mới:** `00a1113e31c01d664ccec90eb92c6d6f3d67ff5f488f4cab2e3af1c3700ac833`
  - **Xác minh giải nén:** `CRC_OK = True`, `SHA_MISMATCH = 0` (`197/197` tệp khớp tuyệt đối).
- **Hai gói `SOF309_FINAL_SUBMISSION.zip` và `CSDL_FINAL_SUBMISSION.zip`:** SHA-256 giữ nguyên **100% không đổi**.

### D. Ghi nhận còn tồn tại (ngoài phạm vi thay hình)
- Ảnh trùng SHA-256 trong thư mục lịch sử `labs/` và `report/` vẫn giữ nguyên để không ảnh hưởng hồ sơ Lab cũ; 3 thư mục rỗng runtime trong `src/public/` giữ nguyên cho upload.
- Trong văn bản giải thích xung quanh trang 59–60 của ASM còn ký tự `$` / `ightarrow` từ quá trình chuyển đổi LaTeX cũ (nằm ngoài hình sơ đồ, không sửa trong đợt thay hình này).
