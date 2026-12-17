# HỒ SƠ BÁO CÁO CƠ SỞ DỮ LIỆU (`report/CSDL/`)

> Thuộc hệ thống báo cáo tập trung tại [`report/README.md`](../README.md) · Hình ảnh, SVG & mã nguồn `.puml` hiện hành của CSDL nằm tại [`../ASSETS/CSDL/`](../ASSETS/CSDL/) (xem danh mục trong [`ASSET_INDEX.md`](../ASSETS/ASSET_INDEX.md)).

---

## 1. Bản Chính thức Duy nhất (`FINAL/`)

- **Tệp chính thức:** [`FINAL/BAO_CAO_CSDL_VAMOS_STORE_FINAL.pdf`](FINAL/BAO_CAO_CSDL_VAMOS_STORE_FINAL.pdf) · [`.docx`](FINAL/BAO_CAO_CSDL_VAMOS_STORE_FINAL.docx) (**`64` trang**, xuất qua Microsoft Word COM & kiểm định trực quan đủ **`64/64` trang PASS**).
- **Nội dung & Số liệu đã xác minh (`17/12/2026` Read-Only trên `vamos_store_test_db`):**
  - Đồng bộ 100% từ trang bìa, 7 chương nội dung, 17 hình minh họa (làm mới 11 hình `H01..H06`, `H08`, `H11..H13`, `H17`), đến Phụ lục A (`29` bảng / `248` cột), Phụ lục B và Phụ lục C.
  - Chính xác: **`29` bảng** (`6` nhóm `3 + 7 + 2 + 9 + 7 + 1`), **`248` cột**, **`49` PK/UQ (`29` PK + `20` UQ)**, **`37` FK (`13 CASCADE`, `22 NO ACTION`, `2 SET NULL`)**, **`60` CHECK**, **`80` DEFAULT**, **`68` Indexes** (**`8` Filtered Indexes**: `5` Filtered UQ + `3` Filtered Non-Unique) và **`10` Migrations (`001`–`010`)**.
- **Thư mục `WORKING/`:** Hiện trống sạch (`SYNC_DRAFT` đã được lưu trữ vào `ARCHIVE/20261213_sync_draft/`).

---

## 2. Tài liệu Nguồn, Từ điển Dữ liệu & Sơ đồ (`SOURCE/` & `DIAGRAMS/`)

| Tệp | Nội dung chính |
|---|---|
| [`SOURCE/DATA_DICTIONARY.md`](SOURCE/DATA_DICTIONARY.md) | Từ điển dữ liệu đầy đủ **29 bảng / 248 cột / 37 FK / 60 CHECK / 10 Migrations** |
| [`SOURCE/BAO_CAO_CSDL_VAMOS_STORE.md`](SOURCE/BAO_CAO_CSDL_VAMOS_STORE.md) | Báo cáo CSDL nguồn Markdown đồng bộ hoàn toàn 29 bảng & Migration 010 SePay |
| [`SOURCE/DOI_CHIEU_ERD_SCHEMA.md`](SOURCE/DOI_CHIEU_ERD_SCHEMA.md) | Đối chiếu chéo ERD – Migrations (`001–010`) – SQL Server – Code |
| [`SOURCE/DATABASE_VERIFICATION.md`](SOURCE/DATABASE_VERIFICATION.md) | Nhật ký kiểm chứng Read-Only (`17/12/2026`) trên `vamos_store_test_db` |
| [`SOURCE/DANH_MUC_HINH_ANH.md`](SOURCE/DANH_MUC_HINH_ANH.md) | Danh mục 17 hình minh họa (`H01`–`H17`) trong `report/ASSETS/CSDL/diagrams/` |
| [`SOURCE/REFERENCES.md`](SOURCE/REFERENCES.md) | Tài liệu tham khảo lý thuyết & mã nguồn CSDL |
| [`DIAGRAMS/README.md`](DIAGRAMS/README.md) | Chỉ mục 13 file PlantUML & 17 PNG/SVG CSDL tại `report/ASSETS/CSDL/` |

---

## 3. Kho Lưu trữ Lịch sử (`ARCHIVE/`)

- [`ARCHIVE/20261213_sync_draft/BAO_CAO_CSDL_VAMOS_STORE_SYNC_DRAFT.pdf`](ARCHIVE/20261213_sync_draft/BAO_CAO_CSDL_VAMOS_STORE_SYNC_DRAFT.pdf) · [`.docx`](ARCHIVE/20261213_sync_draft/BAO_CAO_CSDL_VAMOS_STORE_SYNC_DRAFT.docx) — Bản nháp `61` trang (`13/12/2026`) trước khi đồng bộ bìa, Phụ lục A và 11 hình `29` bảng.
- [`ARCHIVE/20261201_28_tables/BAO_CAO_CSDL_VAMOS_STORE.pdf`](ARCHIVE/20261201_28_tables/BAO_CAO_CSDL_VAMOS_STORE.pdf) · [`.docx`](ARCHIVE/20261201_28_tables/BAO_CAO_CSDL_VAMOS_STORE.docx) — Bản baseline `57` trang (`01/12/2026`, mốc `28 bảng / 233 cột / 36 FK` trước Migration 010).
