# ERD REDESIGN REPORT — VAMOS STORE JAV102 ASM

**Trạng thái:** **COMPLETE — VISUALLY & SCHEMA VERIFIED**  
**Ngày hoàn thành:** 17/12/2026  
**Workspace:** `c:\Users\Admin\Desktop\Project JAVA102`  
**DOCX đầu vào (chỉ đọc, không ghi đè):** `report/ASM/FINAL/Bao_cao_ASM_VAMOS_STORE_RELEASE_CANDIDATE.docx` (`SHA-256: FA8834C386020A7404DF72417754186A1B3FB41658BE1B0E6AB9DC4FF28C57EC`, `91` trang PDF)  
**DOCX đầu ra mới:** `report/ASM/FINAL/Bao_cao_ASM_VAMOS_STORE_ERD_REDESIGNED.docx` (`9,291,273` bytes, `SHA-256: FDE5F4D819148CCB8A4E7B90A3EDEF97B2EDBC5DB91C640CFD1E17DE5A27213F`)  
**PDF đầu ra mới:** `report/ASM/FINAL/Bao_cao_ASM_VAMOS_STORE_ERD_REDESIGNED.pdf` (`6,375,949` bytes, `SHA-256: 815630E168A6DD973A1780C321C5820E9951D19B4F2928BBCABB45B1CE8AD084`, **`90` trang vật lý**, footer `1–89`)  

---

## 1. Ảnh ERD cũ được chọn làm mẫu tham khảo

Hệ thống sơ đồ tham khảo được đối chiếu trực tiếp từ thư mục `docs/BAO_CAO_CSDL/images/`:

| Hình tham khảo | Đường dẫn | Vai trò tham khảo |
|---|---|---|
| **H17** (Full ERD bản CSDL 28 bảng cũ) | `docs/BAO_CAO_CSDL/images/H17_ERD_FULL_ALL_TABLES.png` | Hình mẫu chính cho bố cục phân vùng 6 nhóm màu pastel, header Deep Navy, bảng chi tiết cột/PK/FK, footer nguồn và khối Chú giải Crow's Foot (`Hình 9` mới) |
| **H04** (Catalog & Inventory cũ) | `docs/BAO_CAO_CSDL/images/H04_PRODUCT_INVENTORY.png` | Hình mẫu bố trí phân hệ Danh mục – Sản phẩm – Tồn kho kèm nhãn FK trên nền trắng (`Hình 10` mới) |
| **H05** (Cart & Order cũ) | `docs/BAO_CAO_CSDL/images/H05_ERD_CART_ORDER.png` | Hình mẫu bố trí luồng Giỏ hàng – Voucher – Đơn hàng với thực thể tham chiếu liên nhóm (`Hình 11` mới) |
| **H11** (VAMOS CLUB cũ) | `docs/BAO_CAO_CSDL/images/H11_ERD_VAMOS_CLUB.png` | Hình mẫu phân hệ VAMOS CLUB, ví điểm, lô điểm và Review-to-Earn (`Hình 12` mới) |

> **Lưu ý dữ liệu:** Ảnh cũ trong `docs/BAO_CAO_CSDL/images/` phản ánh schema lịch sử (`28 bảng / 233 cột / 36 FK`). Toàn bộ số liệu và cấu trúc cột trong lần thiết kế lại này được trích xuất trực tiếp từ schema hiện hành (`29 bảng / 248 cột / 37 FK`, bổ sung `orders.payment_code` và bảng `sepay_transactions` từ Migration 010).

---

## 2. Những đặc điểm thiết kế được kế thừa và nâng cấp

1. **Khung kiến trúc chuẩn tài liệu kỹ thuật:**
   - Thanh tiêu đề gradient Deep Navy (`#0F2942 → #1E4976`) kèm badge tổng hợp góc phải (`FULL PHYSICAL ERD • 29 TABLES`, `GROUPS 2 & 3`, `GROUP 4`, `GROUP 5`) và thanh footer nguồn SQL/PUML.
2. **Phân vùng màu Pastel theo nhóm nghiệp vụ:**
   - Nhóm 1 Tài khoản & Địa chỉ (`#EFF6FF` / `#1E40AF`), Nhóm 2 Danh mục & Sản phẩm (`#ECFDF5` / `#047857`), Nhóm 3 Kho & Banner (`#F0F9FF` / `#0369A1`), Nhóm 4 Giỏ hàng, Wishlist, Voucher, Đơn hàng & SePay (`#FFF1F2` / `#BE123C`), Nhóm 5 VAMOS CLUB & Review (`#FEFCE8` / `#B45309`), Nhóm 6 Quản trị Schema (`#F1F5F9` / `#334155`), Khối tham chiếu liên nhóm (`#F8FAFC` / `#475569`).
3. **Thẻ bảng (Entity Card) đầy đủ 100% metadata SQL Server:**
   - Thanh tiêu đề màu nhóm kèm tên bảng chính xác và badge số cột (`X cols`).
   - Đầy đủ **248 cột vật lý** (không lược bỏ bất kỳ cột nào): ký hiệu `*` (`NOT NULL`) / `o` (`NULLable`), huy hiệu màu `PK` (vàng), `FK` (xanh dương), `PK/FK` (cam cho `user_points_wallets`), kiểu dữ liệu SQL Server (`INT [ID]`, `NVARCHAR(...)`, `DECIMAL(12,0)`, `DATETIME2`, `BIT`), và footer hiển thị ràng buộc `UQ`, `Filtered UQ`, `CK`.
4. **Định tuyến vuông góc A* & Crow's Foot chống chồng nhãn:**
   - Mã hóa màu hành vi `ON DELETE`: Navy `#1E3A5F` (`NO ACTION`, 22 FK), Sky Blue `#0284C7` (`CASCADE`, 13 FK), Amber `#D97706` (`SET NULL`, 2 FK).
   - Các sơ đồ phân hệ (`Hình 10–12`) sử dụng nhãn pill nền trắng 2 dòng (`tên_fk` + `(ON DELETE)`) nằm trong hành lang trống được kiểm tra va chạm tự động; `0` nhãn chồng đè lên bảng hoặc thanh tiêu đề nhóm.
5. **Hợp nhất `Hình 11` và chuẩn hóa Landscape toàn bộ phần ERD:**
   - `Hình 11` trước đó bị tách thành `Phần 1/2` và `Phần 2/2` trong bản `RELEASE_CANDIDATE`; lần thiết kế này khôi phục **01 sơ đồ `Hình 11` thống nhất** gồm đầy đủ **9 bảng Nhóm 4 + 3 thực thể tham chiếu + 15 FK** (thể hiện trọn vẹn luồng `Giỏ hàng → Đặt hàng → Thanh toán SePay → Lịch sử trạng thái & Voucher`).
   - Cả **4 sơ đồ ERD (`Hình 9–12`)** được đặt trên **4 trang A4 Landscape liên tiếp** (trang PDF `33–36`, footer `32–35`) với kích thước `9.70" – 10.15"`, giúp chữ thuộc tính và đường nối đọc rõ khi xem hoặc in.

---

## 3. Số liệu Schema đã xác minh từ nguồn chính thức

Nguồn đối chiếu duy nhất: `database/mssql_schema.sql` và chuỗi 10 file `database/migrations/001_*.sql` đến `010_add_sepay_payments.sql`.

| Chỉ tiêu | Trước Migration 010 (Lịch sử) | Schema Hiện hành (001–010) | Kết quả đối chiếu |
|---|---:|---:|---|
| Số bảng vật lý | 28 | **29** | Khớp 100% (0 thiếu, 0 dư) |
| Tổng số cột | 233 | **248** | Khớp 100% (`+1` `orders.payment_code`, `+14` `sepay_transactions`) |
| Khóa chính (PK Clustered) | 28 | **29** | Khớp 100% |
| Khóa ngoại (FK) | 36 (`21 NA / 13 CAS / 2 SN`) | **37** (`22 NA / 13 CAS / 2 SN`) | Khớp 100% (`+1` `fk_sepay_transactions_order`) |
| Ràng buộc CHECK | 58 | **60** | Khớp 100% |
| Unique Enforcement | 24 | **26** (`20 UQ Constraints + 6 Unique Indexes`, gồm `5 Filtered UQ`) | Khớp 100% |

---

## 4. Danh sách đầy đủ 29 bảng theo 6 phân hệ

| Nhóm nghiệp vụ | Số bảng | Số cột | Danh sách bảng & số cột vật lý |
|---|---:|---:|---|
| **1. Tài khoản, Phân quyền & Địa chỉ** | 3 | 26 | `users` (9), `addresses` (11), `password_reset_tokens` (6) |
| **2. Danh mục & Sản phẩm** | 7 | 44 | `categories` (6), `brands` (5), `sizes` (3), `colors` (3), `products` (13), `product_images` (5), `product_variants` (9) |
| **3. Kho hàng & Nội dung Trang chủ** | 2 | 15 | `inventory_transactions` (8), `banners` (7) |
| **4. Giỏ hàng, Wishlist, Voucher, Đơn hàng & SePay** | 9 | 84 | `carts` (4), `cart_items` (6), `wishlist_items` (4), `vouchers` (13), `voucher_usages` (5), `orders` (21), `order_items` (10), `order_status_histories` (7), `sepay_transactions` (14) |
| **5. VAMOS CLUB, Loyalty & Review-to-Earn** | 7 | 74 | `reviews` (11), `review_media` (7), `user_points_wallets` (12), `point_transactions` (10), `loyalty_point_batches` (9), `point_reward_rules` (16), `voucher_redemptions` (9) |
| **6. Quản trị Schema** | 1 | 5 | `schema_migrations` (5) |
| **TỔNG CỘNG** | **29** | **248** | Khớp chính xác `26 + 44 + 15 + 84 + 74 + 5 = 248` cột |

---

## 5. Các sơ đồ đã tạo và đường dẫn nguồn / ảnh

| Hình trong báo cáo | Phạm vi thực thể | Kích thước SVG / PNG | File nguồn & ảnh (đều nằm trong `report/images/remediated_20261217/`) |
|---|---|---|---|
| **Hình 9** (PDF tr. 33 / footer 32) | Toàn hệ thống: **29 bảng**, **248 cột**, **37 FK**, khối Legend chi tiết | `3050×1854` → `4575×2781` px | `Hinh_09_erd_full.puml` · `Hinh_09_erd_full.svg` · `Hinh_09_erd_full.png` |
| **Hình 10** (PDF tr. 34 / footer 33) | Nhóm 2 & 3: **9 bảng chính** (`categories`..`banners`) + ref `users`, **8 FK** | `1860×1134` → `3348×2041` px | `Hinh_10_erd_catalog.puml` · `Hinh_10_erd_catalog.svg` · `Hinh_10_erd_catalog.png` |
| **Hình 11** (PDF tr. 35 / footer 34) | Nhóm 4 hợp nhất: **9 bảng chính** (`carts`..`sepay_transactions`) + 3 ref (`users`, `products`, `product_variants`), **15 FK** | `3030×1182` → `4545×1773` px | `Hinh_11_erd_orders_sepay.puml` · `Hinh_11_erd_orders_sepay.svg` · `Hinh_11_erd_orders_sepay.png` |
| **Hình 12** (PDF tr. 36 / footer 35) | Nhóm 5 VAMOS CLUB: **7 bảng chính** + 4 ref (`users`, `orders`, `products`, `vouchers`), **12 FK** | `3005×962` → `4508×1443` px | `Hinh_12_erd_vamos_club.puml` · `Hinh_12_erd_vamos_club.svg` · `Hinh_12_erd_vamos_club.png` |

---

## 6. Kết quả kiểm tra trực quan & tính toàn vẹn báo cáo

1. **Kiểm tra SVG/PNG độc lập (`build_erd_redesign.py` + `read_file` từng ảnh):**
   - `0` cảnh báo chồng lấp thẻ bảng (`[BOX WARNING]`).
   - `0` nhãn FK rơi vào fallback (`[LABEL FALLBACK]`); mọi nhãn đều nằm hoàn toàn trong hành lang trắng, không che tên bảng, tên cột hay thanh tiêu đề nhóm.
2. **Kiểm tra PDF xuất qua Microsoft Word COM (`verify_erd_redesign_pdf.py` + kiểm tra trực quan):**
   - Tổng số trang vật lý: **`90` trang** (`0` trang trống, `0` lỗi Unicode `\ufffd`, `0` lỗi LaTeX).
   - Các trang Landscape: `[19 (Hình 3), 33 (Hình 9), 34 (Hình 10), 35 (Hình 11), 36 (Hình 12)]`, toàn bộ footer `1–89` liên tục (`0` mismatch).
   - Đối chiếu **185/185** mục trong `MỤC LỤC`, `MỤC LỤC HÌNH ẢNH` (`Hình 1–37`, không còn `Hình 11 (Phần 1/2)`/`(Phần 2/2)`), và `MỤC LỤC BẢNG BIỂU` (`Bảng 1–56`): **`0` sai lệch số trang**.
   - Kiểm tra trực quan trực tiếp `page_007` (LOF), `page_032–037` (Sitemap + 4 ERD Landscape + Giải thích quan hệ) và subagent kiểm tra độc lập toàn bộ `page_004–009` + `page_054–090`: **PASS 100%**, giữ nguyên `Hình 1–8`, `Hình 13–18` (Activity Diagram đã giản lược), `Hình 19–37` (Screenshots), toàn bộ bảng biểu và `Bảng 56` ở trang `90`.

---

## 7. Danh sách tệp thay đổi, tệp mới và sao lưu an toàn

- **Tệp bàn giao mới:**
  - `report/ASM/FINAL/Bao_cao_ASM_VAMOS_STORE_ERD_REDESIGNED.docx`
  - `report/ASM/FINAL/Bao_cao_ASM_VAMOS_STORE_ERD_REDESIGNED.pdf`
  - `report/ASM/FINAL/ERD_REDESIGN_REPORT.md`
- **Tài nguyên ERD được cập nhật tại `report/images/remediated_20261217/`:**
  - `Hinh_09_erd_full.{puml,svg,png}`
  - `Hinh_10_erd_catalog.{puml,svg,png}`
  - `Hinh_11_erd_orders_sepay.{puml,svg,png}`
  - `Hinh_12_erd_vamos_club.{puml,svg,png}`
- **Thư mục sao lưu gốc (không sửa/xóa):**
  - `backups/phase_erd_redesign_20261217/` (chứa bản sao `Bao_cao_ASM_VAMOS_STORE_RELEASE_CANDIDATE.*` và `Hinh_09..12*` trước khi chỉnh sửa)
- **Tài nguyên được giữ nguyên hoàn toàn (không chỉnh sửa):**
  - `report/ASM/FINAL/Bao_cao_ASM_VAMOS_STORE_RELEASE_CANDIDATE.docx` và `.pdf`
  - Toàn bộ mã nguồn `src/`, `database/`, `tests/`
  - Toàn bộ `Hình 1–8`, `Hình 13–18`, `Hình 19–37` và các chương nội dung không thuộc phần ERD.
