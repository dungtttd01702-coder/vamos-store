# FINAL FULL DOCUMENT AUDIT — ERD REDESIGNED VERSION (VAMOS STORE JAV102)

**Kết luận phát hành:** **`FINAL ERD RELEASE – PASS`**  
**Ngày kiểm định:** 17/12/2026  
**Chế độ kiểm định:** **READ-ONLY AUDIT** *(không sửa DOCX, PDF, source code, database, ảnh, hay báo cáo cũ)*  
**Tài liệu kiểm định chính:**
- `report/ASM/FINAL/Bao_cao_ASM_VAMOS_STORE_ERD_REDESIGNED.docx`
- `report/ASM/FINAL/Bao_cao_ASM_VAMOS_STORE_ERD_REDESIGNED.pdf`

---

## I. CHECKSUM SHA-256 TRƯỚC & SAU KIỂM ĐỊNH (BẤT BIẾN 100%)

| Tệp kiểm tra | Dung lượng (bytes) | SHA-256 Trước Kiểm Định | SHA-256 Sau Kiểm Định | Trạng thái |
|---|---:|---|---|---|
| `Bao_cao_ASM_VAMOS_STORE_ERD_REDESIGNED.docx` | `9,291,273` | `FDE5F4D819148CCB8A4E7B90A3EDEF97B2EDBC5DB91C640CFD1E17DE5A27213F` | `FDE5F4D819148CCB8A4E7B90A3EDEF97B2EDBC5DB91C640CFD1E17DE5A27213F` | **KHỚP 100%** |
| `Bao_cao_ASM_VAMOS_STORE_ERD_REDESIGNED.pdf` | `6,375,949` | `815630E168A6DD973A1780C321C5820E9951D19B4F2928BBCABB45B1CE8AD084` | `815630E168A6DD973A1780C321C5820E9951D19B4F2928BBCABB45B1CE8AD084` | **KHỚP 100%** |
| `Bao_cao_ASM_VAMOS_STORE_RELEASE_CANDIDATE.docx` | `8,463,300` | `FA8834C386020A7404DF72417754186A1B3FB41658BE1B0E6AB9DC4FF28C57EC` | `FA8834C386020A7404DF72417754186A1B3FB41658BE1B0E6AB9DC4FF28C57EC` | **KHỚP 100%** |
| `Bao_cao_ASM_VAMOS_STORE_RELEASE_CANDIDATE.pdf` | `6,456,062` | `965481D54157950DD5C7668FBFBE653DF3815547A85FBA5F7EDB3368EB76D056` | `965481D54157950DD5C7668FBFBE653DF3815547A85FBA5F7EDB3368EB76D056` | **KHỚP 100%** |

- **Tổng số trang vật lý:** **`90` trang** (`trang 1` bìa không đánh số + `footer 1–89` liên tục ở `trang 2–90`).
- **Trang Landscape:** `5` trang (`trang 19` [footer 18 — `Hình 3`], `trang 33` [footer 32 — `Hình 9`], `trang 34` [footer 33 — `Hình 10`], `trang 35` [footer 34 — `Hình 11`], `trang 36` [footer 35 — `Hình 12`]).
- **Kiểm tra tự động toàn văn (`PyMuPDF`):** `0` trang trống (`Empty pages: []`), `0` sai lệch footer (`Footer mismatches: []`), `0` ký tự lỗi Unicode (`\ufffd`), `0` lỗi LaTeX sót.

---

## II. MANIFEST KIỂM TRA TRỰC QUAN TOÀN BỘ 90/90 TRANG PDF

Toàn bộ PDF được render mới thành 90 PNG (`144 DPI`, tại `scratch/final_erd_audit_90_pages/page_001.png`–`page_090.png`) và kiểm tra trực quan độc lập theo 4 nhóm không bỏ sót trang nào:

### Nhóm 1 — Trang `001–023` (`23/23 PASS`)

| Trang | Footer | Nội dung chính | Trạng thái | Ghi chú |
|---|---:|---|---|---|
| `page_001` | `none` | Trang bìa FPT Polytechnic, đồ án VAMOS STORE JAV102 | **PASS** | Viền khung đôi cân đối, không số footer |
| `page_002` | `1` | `LỜI CẢM ƠN` | **PASS** | Căn lề và footer chuẩn |
| `page_003` | `2` | `CAM KẾT` (Trần Trung Dũng, mốc 08/12 & SePay 13/12/2026) | **PASS** | Chữ ký và bố cục rõ ràng |
| `page_004` | `3` | `MỤC LỤC` (phần 1: Mở đầu – Chương II.3.3) | **PASS** | Leader dots chuẩn, khớp số trang |
| `page_005` | `4` | `MỤC LỤC` (phần 2: 3.4 – Chương V.2) | **PASS** | Thẳng hàng, khớp số trang |
| `page_006` | `5` | `MỤC LỤC` (phần 3: Chương V.3 – Phụ lục) | **PASS** | Ngắt trang sạch trước Mục lục hình ảnh |
| `page_007` | `6` | `MỤC LỤC HÌNH ẢNH` (`Hình 1–37`, `Hình 11` thống nhất tr. 34) | **PASS** | Vừa gọn 1 trang, khớp toàn bộ footer |
| `page_008` | `7` | `MỤC LỤC BẢNG BIỂU` (`Bảng 1–38`) | **PASS** | Căn chỉnh và chấm dẫn chuẩn |
| `page_009` | `8` | `MỤC LỤC BẢNG BIỂU` (`Bảng 39–56`) | **PASS** | Thẳng hàng, khớp trang cuối `Bảng 56` (89) |
| `page_010` | `9` | `DANH SÁCH THUẬT NGỮ & TỪ VIẾT TẮT` (`Bảng 1` dòng 1–13) | **PASS** | Bảng và font Unicode sắc nét |
| `page_011` | `10` | `Bảng 1` tiếp theo (dòng 14–17) + caption | **PASS** | Lặp header bảng chuẩn |
| `page_012` | `11` | `PHẦN MỞ ĐẦU`: Mục 1–3 | **PASS** | Phân cấp tiêu đề sạch |
| `page_013` | `12` | `PHẦN MỞ ĐẦU`: Mục 3–5 | **PASS** | Inline code (`src/routes/...`, `bcryptjs`) rõ nét |
| `page_014` | `13` | `Bảng 2` công nghệ, `Bảng 3` kế hoạch (I.1–I.3) | **PASS** | Bảng không tràn lề |
| `page_015` | `14` | `Bảng 3` tiếp theo (II.4–V.16) + caption | **PASS** | Lặp header, ngắt dòng gọn |
| `page_016` | `15` | `CHƯƠNG I`, Mục 1, `Hình 1` (Client-Server), Mục 2 | **PASS** | MINOR: có tiêu đề trong ảnh + caption dưới ảnh |
| `page_017` | `16` | Mục 2–4 (Express.js, khái niệm MVC/Hybrid MVC) | **PASS** | Bố cục và inline code sạch |
| `page_018` | `17` | `Hình 2: Mô hình kiến trúc MVC` + Nguyên lý | **PASS** | Sơ đồ rõ nét |
| `page_019` | `18` | Trang ngang (`Landscape`): `Hình 3` Request Flow Hybrid MVC | **PASS** | Footer ngang đúng vị trí; MINOR: tiêu đề kép trong/ngoài ảnh |
| `page_020` | `19` | Mục 4 (phân loại 10 Controller), `Hình 4`, Mục 5 | **PASS** | Khớp 100% 10 controller giữa văn bản và `Hình 4` |
| `page_021` | `20` | Mục 5–7 (Pug, Tailwind CSS, SQL Server) | **PASS** | Trình bày sạch |
| `page_022` | `21` | Mục 7–9 (Session, Bcrypt, Docker) | **PASS** | Số liệu SQL đậm rõ |
| `page_023` | `22` | Mục 9 (Hạn chế, Lý do lựa chọn, Áp dụng thực tế) | **PASS** | Kết Chương I sạch |

### Nhóm 2 — Trang `024–045` (`22/22 PASS`)

| Trang | Footer | Nội dung chính | Trạng thái | Ghi chú |
|---|---:|---|---|---|
| `page_024` | `23` | `CHƯƠNG II`, Mục 1.1–1.3 (Guest, Customer, Admin) | **PASS** | Sạch, đủ lề |
| `page_025` | `24` | Mục 1.3–1.4, `Bảng 4` phân quyền, Mục 2.1 Use Case | **PASS** | Bảng rõ nét |
| `page_026` | `25` | `Hình 5: Sơ đồ Use Case tổng quát` (`UC01–UC18`) | **PASS** | MINOR: tiêu đề trong ảnh + caption |
| `page_027` | `26` | `Hình 6` & `Hình 7` Use Case chi tiết | **PASS** | Đường nối và nhãn `<<include>>`/`<<extend>>` rõ |
| `page_028` | `27` | Đặc tả `UC01–UC07` | **PASS** | Không cắt chữ |
| `page_029` | `28` | Đặc tả `UC07–UC14, UC16` | **PASS** | Bố cục ổn định |
| `page_030` | `29` | Đặc tả `UC10–UC18` | **PASS** | Cân đối |
| `page_031` | `30` | `Bảng 5` truy vết 18 Use Case ↔ Route/Controller, Mục 2.2 | **PASS** | Bảng 18 dòng đầy đủ |
| `page_032` | `31` | `Hình 8` (Sitemap), phân khu truy cập, Mục 2.3 giới thiệu ERD (29 bảng/248 cột/37 FK) | **PASS** | MINOR: tiêu đề kép trong/ngoài `Hình 8` |
| `page_033` | `32` | **Trang ngang ERD** — `Hình 9` Full Physical ERD (`29 bảng / 248 cột / 37 FK`) | **PASS** | Đủ 29 hộp bảng + Legend; footer ngang `32` chuẩn; MINOR: chữ cột nhỏ do mật độ 29 bảng/1 trang (đọc rõ khi zoom) |
| `page_034` | `33` | **Trang ngang ERD** — `Hình 10` Catalog, Inventory & Banner (`9 bảng + 1 ref`) | **PASS** | Footer ngang `33` chuẩn; MINOR: nhãn `fk_inv_trans_user` chạm nhẹ viền trái khung Zone 3 (không đè bảng hay header) |
| `page_035` | `34` | **Trang ngang ERD** — `Hình 11` Giỏ hàng, Wishlist, Voucher, Đơn hàng & SePay (`9 bảng + 3 ref, 15 FK`) | **PASS** | Chân trang hiển thị đúng `84 cột & 15 FK Nhóm 4`; không đè chữ; footer ngang `34` chuẩn; MINOR: nhãn hộp ghi `Tham chiếu N2` |
| `page_036` | `35` | **Trang ngang ERD** — `Hình 12` VAMOS CLUB & Review (`7 bảng + 4 ref, 12 FK`) | **PASS** | Đầy đủ 74 cột + 12 FK, không chồng nhãn; footer ngang `35` chuẩn |
| `page_037` | `36` | Giải thích quan hệ (`1:1`, `1:N`, `N:N`), toàn vẹn Migration 010, `Bảng 6` (`users`) | **PASS** | Quay lại trang dọc (`Portrait`) mượt mà |
| `page_038` | `37` | `Bảng 6` tiếp theo, `Bảng 7` (`addresses`) | **PASS** | Lặp header chuẩn |
| `page_039` | `38` | `Bảng 8` (`password_reset_tokens`), `Bảng 9`, `Bảng 10` | **PASS** | Sạch sẽ |
| `page_040` | `39` | `Bảng 10` tiếp, `Bảng 11`, `Bảng 12`, `Bảng 13` | **PASS** | Lặp header chuẩn |
| `page_041` | `40` | `Bảng 13` tiếp, `Bảng 14` (`product_images`) | **PASS** | Sạch sẽ |
| `page_042` | `41` | `Bảng 15` (`product_variants`), `Bảng 16` (`inventory_transactions`) | **PASS** | Đủ cột và kiểu SQL |
| `page_043` | `42` | `Bảng 16` tiếp, `Bảng 17` (`banners`), `Bảng 18` (`carts`) | **PASS** | Lặp header chuẩn |
| `page_044` | `43` | `Bảng 18` tiếp, `Bảng 19` (`cart_items`), `Bảng 20` (`wishlist_items`) | **PASS** | Lặp header chuẩn |
| `page_045` | `44` | `Bảng 21` (`vouchers`), `voucher_usages` phần 1 | **PASS** | Ngắt bảng sạch |

### Nhóm 3 — Trang `046–068` (`23/23 PASS`)

| Trang | Footer | Nội dung chính | Trạng thái | Ghi chú |
|---|---:|---|---|---|
| `page_046` | `45` | `Bảng 22` (`voucher_usages` tiếp), `Bảng 23` (`orders` phần 1) | **PASS** | Sạch |
| `page_047` | `46` | `Bảng 23` tiếp, `Bảng 24` (`order_items` phần 1) | **PASS** | Sạch |
| `page_048` | `47` | `Bảng 24` tiếp, `Bảng 25`, Mục 2.3.5, `Bảng 26` (`reviews`) | **PASS** | Sạch |
| `page_049` | `48` | `Bảng 26` tiếp, `Bảng 27` (`review_media`) | **PASS** | Sạch |
| `page_050` | `49` | `Bảng 27` tiếp, `Bảng 28` (`user_points_wallets`) | **PASS** | Sạch |
| `page_051` | `50` | `Bảng 29` (`point_transactions`), `Bảng 30` (`loyalty_point_batches`) | **PASS** | MINOR: `>` / `0).` xuống dòng nhẹ trong ô mô tả |
| `page_052` | `51` | `Bảng 30` tiếp, `Bảng 31` (`point_reward_rules`) | **PASS** | Sạch |
| `page_053` | `52` | `Bảng 31` tiếp, `Bảng 32` (`voucher_redemptions`) | **PASS** | Sạch |
| `page_054` | `53` | `Bảng 32` tiếp, `Bảng 33` (`schema_migrations`), mở đầu Mục `2.4. Activity Diagram` | **PASS** | Ngắt trang trước `Hình 13` |
| `page_055` | `54` | `Hình 13` + Giải thích, `Hình 14` + Giải thích, `Hình 15` + Caption | **PASS** | Đoạn giải thích `Hình 15` nối sang đầu tr. 56 |
| `page_056` | `55` | Giải thích `Hình 15`, `Hình 16` + Caption + Giải thích (**MAJ-03 PASS**) | **PASS** | Giữ trọn cặp `Hình 16 → Caption → Giải thích` |
| `page_057` | `56` | `Hình 17` + Caption + Giải thích, `Hình 18` + Caption + Giải thích (**MAJ-03 PASS**) | **PASS** | MINOR: thuyết minh `Hình 17` nhắc thêm `UC18` trong ngoặc (`UC09, UC10, UC18`) còn caption ghi `(UC09, UC10)` |
| `page_058` | `57` | Mục 3, `Hình 19` (Trang chủ), `Bảng 34` | **PASS** | Ảnh thật rõ nét |
| `page_059` | `58` | Mục 3.2, `Hình 20` (Sản phẩm), `Bảng 35` | **PASS** | Ảnh viewport cắt tự nhiên ở hàng 2 |
| `page_060` | `59` | Mục 3.3, `Hình 21` (Chi tiết sản phẩm), `Bảng 36` | **PASS** | Sạch |
| `page_061` | `60` | Mục 3.4, `Hình 22` (Tìm kiếm & lọc), `Bảng 37` | **PASS** | Sạch |
| `page_062` | `61` | Mục 3.5, `Hình 23` (Giỏ hàng), `Bảng 38` | **PASS** | Sạch |
| `page_063` | `62` | Mục 3.6, `Hình 24` (Checkout COD & SePay), `Bảng 39` | **PASS** | Ảnh `/checkout` thật đầy đủ phương thức thanh toán |
| `page_064` | `63` | Mục 3.7, `Hình 25` (Lịch sử đơn), `Bảng 40` | **PASS** | Sạch |
| `page_065` | `64` | Mục 3.8, `Hình 26` (Login **MAJ-04 PASS** — `Tích điểm 3%`), `Hình 27` (Register), `Bảng 41` | **PASS** | MINOR: banner `Hình 27` trên UI ghi `Silver · Gold · Platinum` (nhãn tiếp thị UI) so với tier DB `MEMBER/SILVER/GOLD/VIP` |
| `page_066` | `65` | `Bảng 41` tiếp, Mục 3.9, `Hình 28`, `Bảng 42` | **PASS** | Sạch |
| `page_067` | `66` | Mục 3.10, `Hình 29` (Admin Dashboard), `Bảng 43` | **PASS** | Sạch |
| `page_068` | `67` | Mục 3.11, `Hình 30` (Admin Sản phẩm & SKU), `Bảng 44` | **PASS** | Sạch |

### Nhóm 4 — Trang `069–090` (`22/22 PASS`)

| Trang | Footer | Nội dung chính | Trạng thái | Ghi chú |
|---|---:|---|---|---|
| `page_069` | `68` | Mục 3.12, `Hình 31` (Admin Orders), `Bảng 45` | **PASS** | Sạch, không còn nhãn debug |
| `page_070` | `69` | Mục 3.13, `Hình 32` (Admin Inventory), `Bảng 46` | **PASS** | Giao diện thật `/admin/inventory` |
| `page_071` | `70` | Mục 3.14, `Hình 33` (Admin Vouchers), `Bảng 47` | **PASS** | Giao diện thật `/admin/vouchers` |
| `page_072` | `71` | Mục 3.15, `Hình 34` (VAMOS CLUB), `Bảng 48` | **PASS** | Sạch |
| `page_073` | `72` | Mục 3.16, `Hình 35` (VietQR SePay) & `Hình 36` (Admin Order Detail) | **PASS** | MINOR: mép dưới ảnh `Hình 35` cắt nhẹ dòng cuối bước 3 trong khung viewport gốc |
| `page_074` | `73` | `Hình 37` (Đánh giá nhận điểm VAMOS CLUB) | **PASS** | Kết Chương II trước ngắt trang Chương III |
| `page_075` | `74` | `CHƯƠNG III`: Cấu trúc mã nguồn & Kết nối CSDL | **PASS** | Khối cây thư mục sắc nét |
| `page_076` | `75` | Chương III: `getPool()` & 3.1 Đăng ký/Đăng nhập | **PASS** | Không lộ mật khẩu hay connection string |
| `page_077` | `76` | Chương III: 3.1 tiếp, 3.2 Tìm kiếm/Lọc | **PASS** | Sạch |
| `page_078` | `77` | Chương III: 3.3 Giỏ hàng, 3.4 COD & Voucher, 3.5 Hủy đơn | **PASS** | Sạch |
| `page_079` | `78` | Chương III: 3.6–3.8 Admin, VAMOS CLUB, SePay `BANK_TRANSFER` | **PASS** | Sạch |
| `page_080` | `79` | Chương III: 3.8–3.9 Expiration & Late Payment | **PASS** | Sạch |
| `page_081` | `80` | `CHƯƠNG IV`: Kiểm thử (Mục tiêu, Môi trường, Phương pháp 1–4) | **PASS** | Sạch |
| `page_082` | `81` | Chương IV: Phương pháp 5–6, `Bảng 49`, `Bảng 50` | **PASS** | Sạch |
| `page_083` | `82` | Chương IV: `Bảng 51`, `Bảng 52` (STT 17 CSRF = `HTTP 403`) | **PASS** | Khớp script `test_csrf_http_unit.js` & `TC23 = NOT VERIFIED` |
| `page_084` | `83` | Chương IV: `Bảng 53` & `Bảng 54` | **PASS** | MINOR: dòng tổng `Bảng 53` ngắt `(08/12:` / `205/205)` |
| `page_085` | `84` | Chương IV: `Bảng 55` & Mục 6 Đánh giá/Giới hạn | **PASS** | Kết Chương IV sạch |
| `page_086` | `85` | `CHƯƠNG V`: Triển khai thực tế & Biến môi trường (`SEPAY_*`) | **PASS** | Chỉ tên biến môi trường, không lộ secret |
| `page_087` | `86` | Chương V: 6–8 (Chạy ứng dụng, Docker Compose, Kế hoạch VPS) | **PASS** | Trung thực trạng thái `NOT VERIFIED` runtime |
| `page_088` | `87` | `CHƯƠNG VI`: Hạn chế, Hướng phát triển, Kết luận | **PASS** | Cân đối đủ trang |
| `page_089` | `88` | `TÀI LIỆU THAM KHẢO` (12 mục) | **PASS** | Sạch sẽ |
| `page_090` | `89` | `PHỤ LỤC: ĐẶC TẢ MIGRATION 010` — `Bảng 56` (`sepay_transactions`, 14 cột) | **PASS** | MINOR: ô `DEFAULT SYSUTCDATETIME()` sát mép phải nhưng không bị cắt mất chữ |

**Tổng kết kiểm tra trực quan:** **`90 / 90` trang PASS (`0` FAIL)**.

---

## III. XÁC NHẬN ĐỐI CHIẾU 4 SƠ ĐỒ ERD VỚI SCHEMA SQL (`mssql_schema.sql` & Migrations `001–010`)

Kiểm tra tự động qua trình phân tích XML trên cả 4 file `.svg` kết hợp đối chiếu trực tiếp `database/mssql_schema.sql` và `canonical_schema_29.json`:

| Tiêu chí đối chiếu | Kết quả thực tế xác minh | Đánh giá |
|---|---|---|
| **Tổng số bảng & cột hệ thống** | `29` bảng vật lý, `248` cột vật lý (`0` bảng thiếu, `0` bảng dư, `0` cột thiếu/dư, khớp cả `schema_migrations.checksum`) | **PASS** |
| **Khóa chính (PK)** | Đủ `29` PK Clustered Index; `user_points_wallets.user_id` gắn đúng badge `PK/FK` quan hệ 1–1 | **PASS** |
| **Khóa ngoại (FK) & `ON DELETE`** | Đủ `37` FK: `22 NO ACTION` (`#1E3A5F`), `13 CASCADE` (`#0284C7`), `2 SET NULL` (`#D97706`) trên `Hinh_09_erd_full.svg` | **PASS** |
| **CHECK / UNIQUE / Filtered Indexes** | Legend ghi chính xác `60 CHECK`, `20 Unique Constraints + 6 Unique Indexes (5 Filtered)` = `26` | **PASS** |
| **`Hình 9` (`Hinh_09_erd_full.svg`)** | `main = 29/29`, `missing = ∅`, `extra = ∅`, `col_diffs = []`, `fk_paths = 37` | **PASS** |
| **`Hình 10` (`Hinh_10_erd_catalog.svg`)** | `main = 9/9` (`categories..banners`), `refs = 1/1` (`users`), `col_diffs = []`, `fk_paths = 8` | **PASS** |
| **`Hình 11` (`Hinh_11_erd_orders_sepay.svg`)** | `main = 9/9` (`carts..sepay_transactions`, đủ `orders.payment_code` & `84` cột Nhóm 4), `refs = 3/3` (`users`, `products`, `product_variants` — không đếm trùng vào 29 bảng), `col_diffs = []`, `fk_paths = 15` | **PASS** |
| **`Hình 12` (`Hinh_12_erd_vamos_club.svg`)** | `main = 7/7` (`reviews..voucher_redemptions`, `74` cột), `refs = 4/4` (`users`, `orders`, `products`, `vouchers`), `col_diffs = []`, `fk_paths = 12` | **PASS** |

---

## IV. XÁC MINH LẠI 4 LỖI MAJOR TỪ BẢN KIỂM ĐỊNH TRƯỚC

| Mã lỗi | Nội dung kiểm tra trên bản `ERD_REDESIGNED` | Kết quả xác minh trực tiếp |
|---|---|---|
| **MAJ-01** | `Hình 4` & phân loại Hybrid MVC 10 Controller | **PASS** — `page_020` (footer 19) phân loại khớp 100% lệnh `require()` trong `src/controllers/*.js` (`Home/Product/Wishlist` → 3 tầng Repo; `Loyalty/Sepay` → Service; `Checkout/Account/Admin` → Service + `database.js`; `Auth/Cart` → `database.js`). |
| **MAJ-02** | `Hình 11` ERD Orders / SePay | **PASS** — Đã hợp nhất thành 01 sơ đồ `Landscape` tr. `35` (footer 34), hiển thị đủ 9 bảng chính + 3 khối tham chiếu + 15 FK + 84 cột + đầy đủ thuộc tính Migration 010, không có đường nối đè nhãn FK. |
| **MAJ-03** | Vị trí giải thích `Hình 16–18` | **PASS** — Trên `page_056–057` (footer 55–56), từng cặp tuân thủ đúng thứ tự `Hình N → Caption Hình N → Giải thích Hình N` (không còn dồn 3 hình rồi mới tới 3 đoạn giải thích). |
| **MAJ-04** | `login.pug` & `Hình 26` hiển thị tích điểm 3% | **PASS** — `src/views/pages/auth/login.pug:26-27` ghi *"Tích điểm 3% — Cộng 3% giá trị hàng hóa khi đơn hoàn tất"*, khớp công thức `Math.floor(eligible * 0.03)` chỉ áp dụng khi `order_status === 'COMPLETED' && payment_status === 'PAID'` tại `src/services/loyalty.service.js:382-393`; `Hình 26` tại `page_065` hiển thị đúng ảnh chụp thực tế mới. |

---

## V. ĐỐI CHIẾU WORD COM XUẤT TẠM (DOCX ↔ PDF) & MỤC LỤC

1. **Xuất thử DOCX sang file tạm bằng Word COM (`scratch/temp_final_audit_copy.docx` → `scratch/temp_final_audit_parity.pdf`):**
   - Số trang PDF bàn giao: **`90`** | Số trang PDF xuất thử mới: **`90`**.
   - Sai lệch nội dung văn bản từng trang (`text_diffs`): **`0`**.
   - Sai lệch kích thước/khổ trang từng trang (`dim_diffs`): **`0`**.
2. **Kiểm tra đồng bộ Mục lục / Hình ảnh / Bảng biểu (`185` mục):**
   - `TOC`: `92/92` khớp.
   - `LOF`: `37/37` khớp (`Hình 11` là 1 mục duy nhất tại trang `34`).
   - `LOT`: `56/56` khớp (`Bảng 56` tại trang `89`).
   - Tổng sai lệch (`mismatches`): **`0 / 185`**.

---

## VI. KIỂM TRA HỒ SƠ BÀN GIAO (`ERD_REDESIGN_REPORT.md` & `FINAL_REMEDIATION_REPORT.md`)

- **`report/ASM/FINAL/ERD_REDESIGN_REPORT.md`:** Nhất quán 100% với tệp `Bao_cao_ASM_VAMOS_STORE_ERD_REDESIGNED.*` hiện hành (đúng SHA-256, dung lượng, `90` trang vật lý, `29 bảng / 248 cột / 37 FK`, Nhóm 4 = `84` cột, `185/185` mục lục khớp, giữ nguyên danh sách `NOT VERIFIED`).
- **`report/ASM/FINAL/FINAL_REMEDIATION_REPORT.md` (hồ sơ giai đoạn trước, chỉ đọc — không sửa):**
  - Dòng `101` vẫn tồn tại con số cũ **`0/158 sai lệch`** thay vì tổng số chính xác **`185`** mục (`92 + 37 + 56`, bản thân dòng 24 của file đó đã ghi đúng `185 mục`).
  - Phản ánh đúng bối cảnh lịch sử của bản `Bao_cao_ASM_VAMOS_STORE_REMEDIATED.*` trước khi tách `Hình 11` ở `RELEASE_CANDIDATE` và thiết kế lại ERD ở bản `ERD_REDESIGNED` hiện tại; khuyến nghị cập nhật chú thích mốc thời gian hoặc thay `0/158` → `0/185` nếu cần giữ `FINAL_REMEDIATION_REPORT.md` làm tài liệu lưu trữ đối chiếu.

---

## VII. DANH SÁCH LỖI MINOR CÒN LẠI (KHÔNG ẢNH HƯỞNG CHẤT LƯỢNG NỘP BÀI)

| Mã | Mức độ | Vị trí PDF | Mô tả ngắn |
|---|---|---|---|
| **MIN-01** | MINOR | Tr. 16, 19, 26, 27, 32 | Một số sơ đồ kiến trúc/Use Case/Sitemap cũ (`Hình 1, 3, 5–8`) có tiêu đề nằm bên trong ảnh PNG đồng thời có caption in nghiêng ngay bên dưới. |
| **MIN-02** | MINOR | Tr. 20, 33 (`Hình 4, 9`) | Cỡ chữ bên trong hộp chi tiết tương đối nhỏ (`~6–7pt` quy đổi) do nhồi 29 bảng/10 controller trên 1 trang; vẫn đọc sắc nét khi phóng to bản PDF vector/300+ DPI. |
| **MIN-03** | MINOR | Tr. 34 (`Hình 10`) | Nhãn `fk_inv_trans_user (NO ACTION)` cắt ngang nhẹ đường viền mảnh bên trái của khung Zone 3 (không chạm hộp bảng hay tiêu đề nhóm). |
| **MIN-04** | MINOR | Tr. 35 (`Hình 11`), Tr. 57 (`Hình 17`), Tr. 65 (`Hình 27`) | `Hình 11` viết tắt khối tham chiếu `product_variants (Tham chiếu N2)`; thuyết minh `Hình 17` nhắc thêm `UC18` trong ngoặc (`UC09, UC10, UC18`) so với tiêu đề `(UC09, UC10)`; banner quảng bá trên UI `Hình 27` ghi `Silver · Gold · Platinum` trong khi tier DB là `MEMBER, SILVER, GOLD, VIP`. |
| **MIN-05** | MINOR | Tr. 73 (`Hình 35`), Tr. 90 (`Bảng 56`) | Ảnh chụp `Hình 35` cắt sát mép dưới bước 3 trong khung trình duyệt lúc chụp; ô `DEFAULT SYSUTCDATETIME()` dòng `created_at` của `Bảng 56` sát viền phải nhưng vẫn hiển thị đủ ký tự. |
| **MIN-06** | MINOR | `FINAL_REMEDIATION_REPORT.md:101` | Còn sót chuỗi lịch sử `0/158` trong báo cáo remediation vòng trước (mâu thuẫn với số đếm thực tế `185` mục). |

---

## VIII. CÁC HẠNG MỤC `NOT VERIFIED` ĐƯỢC GIỮ NGUYÊN TRUNG THỰC

1. **TC23 — Load test 100 người dùng đồng thời:** Chưa chạy kiểm thử tải thực tế (giữ `NOT VERIFIED` ở `Bảng 51` & Chương IV.6).
2. **Docker Compose Runtime:** Đã đọc/rà soát file cấu hình tĩnh, chưa dựng chạy trên Docker Daemon thực tế (`NOT VERIFIED` ở `Bảng 3` & Chương V.7).
3. **Cloud VPS, Tên miền HTTPS công khai & SePay Live Webhook / Giao dịch tiền thật:** Mới xác minh `localhost:3000` + `vamos_store_test_db` + Mock Webhook có chữ ký HMAC (`NOT VERIFIED` ở `Bảng 55` & Chương V.1–2).
4. **Chức năng Quên mật khẩu (`UC03`):** Có bảng `password_reset_tokens` và thiết kế giao diện, chưa có runtime SMTP gửi email (`Designed Only / NOT IMPLEMENTED` tại `Bảng 5` & Chương VI.1).
5. **Test tự động CRUD `/admin/products`, `/admin/categories`, `/admin/vouchers`, `/admin/dashboard`:** Chưa có script test tự động riêng ngoài `ADMIN-01..11` và bộ Selenium Banner (`NOT COVERED BY AUTOMATION` tại Chương IV.3.1).

---

## IX. KẾT LUẬN KIỂM ĐỊNH CUỐI CÙNG

- **Kết luận chính thức:** **`FINAL ERD RELEASE – PASS`**
- **Cơ sở kết luận:** Đã kiểm chứng đầy đủ bằng bằng chứng độc lập trong đợt read-only này gồm: **90/90 trang PNG render trực tiếp đều PASS**, **0 CRITICAL / 0 MAJOR**, **4/4 sơ đồ ERD khớp 100% SQL Server schema (`29 bảng / 248 cột / 29 PK / 37 FK / 60 CHECK / 26 Unique`)**, **4/4 lỗi MAJOR trước đó (`MAJ-01..04`) duy trì PASS**, **Word COM xuất tạm khớp 0 sai lệch trên 90/90 trang**, **`185/185` mục lục chính xác**, và **SHA-256 trước/sau kiểm định bất biến tuyệt đối**.
