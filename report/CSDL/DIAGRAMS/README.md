# Thư mục Mã nguồn Sơ đồ (`diagrams/`)

Thư mục `report/ASSETS/CSDL/{erd,diagrams}/` lưu toàn bộ **13 file nguồn PlantUML (`.puml`)** được biên soạn theo cấu trúc schema thực tế của VAMOS STORE (SQL Server 2025, `29` bảng / `248` cột / `37` FK sau Migrations `001`–`010`), kiến trúc kết nối thực tế trong `src/`, và bộ sơ đồ lý thuyết nền tảng.

## Danh sách file nguồn PlantUML

| STT | File nguồn (`.puml`) | Ảnh PNG đã render trong `report/ASSETS/CSDL/` | Phạm vi nội dung |
| :-: | :--- | :--- | :--- |
| 1 | [ERD_TONG_QUAN.puml](../../ASSETS/CSDL/erd/ERD_TONG_QUAN.puml) | `H02_ERD_OVERVIEW.png` | Toàn bộ **29 bảng** phân theo 6 nhóm (`3 + 7 + 2 + 9 + 7 + 1`, `37` FK) |
| 2 | [ERD_TAI_KHOAN.puml](../../ASSETS/CSDL/erd/ERD_TAI_KHOAN.puml) | `H03_ERD_ACCOUNT.png` | Nhóm 1: Tài khoản, phân quyền & địa chỉ (`3` bảng) |
| 3 | [ERD_SAN_PHAM_KHO_HANG.puml](../../ASSETS/CSDL/erd/ERD_SAN_PHAM_KHO_HANG.puml) | `H04_ERD_PRODUCT_INVENTORY.png` | Nhóm 2 (`7` bảng sản phẩm) & Nhóm 3 (`2` bảng kho hàng & banner) = `9` bảng + tham chiếu `users` |
| 4 | [ERD_GIO_HANG_DON_HANG.puml](../../ASSETS/CSDL/erd/ERD_GIO_HANG_DON_HANG.puml) | `H05_ERD_CART_ORDER.{svg,png}` | Nhóm 4: Giỏ hàng, Wishlist, voucher, đơn hàng & SePay (`9` bảng gồm `sepay_transactions`, `15` FK + 3 tham chiếu) |
| 5 | [ERD_VAMOS_CLUB.puml](../../ASSETS/CSDL/erd/ERD_VAMOS_CLUB.puml) | `H11_ERD_VAMOS_CLUB.png` | Nhóm 5: VAMOS CLUB, Loyalty & Review-to-Earn (`7` bảng + tham chiếu liên nhóm) |
| 6 | [DATABASE_LAYER_ARCHITECTURE.puml](../../ASSETS/CSDL/diagrams/DATABASE_LAYER_ARCHITECTURE.puml) | `H06_DATABASE_ARCHITECTURE.png` | Kiến trúc phân tầng truy cập dữ liệu thực tế (`src/`) |
| 7 | [DATABASE_CONNECTION_FLOW.puml](../../ASSETS/CSDL/diagrams/DATABASE_CONNECTION_FLOW.puml) | `H07_DATABASE_CONNECTION_FLOW.png` | Tuần tự 9 bước khởi tạo pool, `db-guard.js`, `@param`, transaction & shutdown |
| 8 | [THEORY_DB_DBMS_ERD.puml](../../ASSETS/CSDL/diagrams/THEORY_DB_DBMS_ERD.puml) | `H12_THEORY_DB_DBMS_ERD.png` | Lý thuyết tương tác Ứng dụng – DBMS và 3 mức ERD (Conceptual / Logical / Physical) |
| 9 | [THEORY_CARDINALITY_PK_FK.puml](../../ASSETS/CSDL/diagrams/THEORY_CARDINALITY_PK_FK.puml) | `H13_THEORY_CARDINALITY_PK_FK.png` | Lý thuyết quan hệ `1-1`, `1-N`, `N-N` & toàn vẹn tham chiếu `PK/FK/ON DELETE` |
| 10 | [THEORY_NORMALIZATION_SNAPSHOT.puml](../../ASSETS/CSDL/diagrams/THEORY_NORMALIZATION_SNAPSHOT.puml) | `H14_THEORY_NORMALIZATION_SNAPSHOT.png` | Lý thuyết chuẩn hóa `1NF–3NF` và ranh giới Snapshot / Balance Cache có chủ đích |
| 11 | [THEORY_ACID_TRANSACTION.puml](../../ASSETS/CSDL/diagrams/THEORY_ACID_TRANSACTION.puml) | `H15_THEORY_ACID_TRANSACTION.png` | Luồng Transaction ACID (`BEGIN -> UPDLOCK/ROWLOCK -> COMMIT / ROLLBACK`) |
| 12 | [THEORY_POOL_DAO_HYBRID.puml](../../ASSETS/CSDL/diagrams/THEORY_POOL_DAO_HYBRID.puml) | `H16_THEORY_POOL_DAO_HYBRID.png` | Lý thuyết Connection Pool, Driver, DAO/Repository và mô hình Hybrid của VAMOS STORE |
| 13 | [ERD_TOAN_HE_THONG_DAY_DU.puml](../../ASSETS/CSDL/erd/ERD_TOAN_HE_THONG_DAY_DU.puml) | `H17_ERD_FULL_ALL_TABLES.{svg,png}` | Physical ERD đầy đủ toàn hệ thống: tất cả **29 bảng, 248 cột**, kiểu T-SQL & **37 khóa ngoại** (Migrations `001`–`010`) |

## Ghi chú về công cụ render

- Máy môi trường kiểm toán không cài `plantuml.jar` và `graphviz` (`dot`) ngoại tuyến.
- Để bảo đảm độ phân giải cao (`2x` DPI), không cắt chữ và giữ đồng nhất thực thể/PK/FK/cardinality như file `.puml`, toàn bộ ảnh `.png` trong `report/ASSETS/CSDL/` được kết xuất từ bản vẽ vector HTML/SVG bằng Chromium (`@playwright/test`) bám sát đặc tả các file `.puml` và metadata từ SQL Server.
- Người đọc có thể mở lại bất kỳ file `.puml` nào bằng extension **PlantUML** trong VS Code hoặc PlantUML CLI nếu cần chỉnh sửa về sau.
