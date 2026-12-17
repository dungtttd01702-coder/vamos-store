# HỒ SƠ BÁO CÁO THIẾT KẾ VÀ KẾT NỐI CƠ SỞ DỮ LIỆU — VAMOS STORE

Thư mục `report/CSDL/` tập trung toàn bộ hồ sơ học thuật, tài liệu kiểm toán đối chiếu 4 nguồn, từ điển dữ liệu **29 bảng (`6` nhóm: `3 + 7 + 2 + 9 + 7 + 1`) / 248 cột**, mã nguồn sơ đồ `.puml`, bộ **17 hình ảnh minh họa (`H01`–`H17`)** và ấn phẩm báo cáo **FINAL** (`.md`, `.docx`, `.pdf`) phục vụ sinh viên **VAMOS STORE** báo cáo và bảo vệ đồ án trước giảng viên.

---

## 1. Cấu trúc tài liệu

| Thành phần | Mô tả nội dung |
| :--- | :--- |
| [`BAO_CAO_CSDL_VAMOS_STORE.md`](BAO_CAO_CSDL_VAMOS_STORE.md) | Báo cáo chính hoàn chỉnh (7 chương: Cơ sở lý thuyết CSDL/ERD/Chuẩn hóa/ACID/Pool, phân tích **29 bảng**, kết nối Node.js & SePay, đối chiếu 4 nguồn, đề xuất nâng cấp & 20 câu hỏi phản biện) |
| [`BAO_CAO_CSDL_VAMOS_STORE_FINAL.docx`](../FINAL/BAO_CAO_CSDL_VAMOS_STORE_FINAL.docx) | Bản Word **FINAL** định dạng chuẩn A4, mục lục & danh mục 17 hình tự động, `H05`, `H11`, `H17` & Phụ lục A trình bày trên trang ngang A4, lặp tiêu đề bảng |
| [`BAO_CAO_CSDL_VAMOS_STORE_FINAL.pdf`](../FINAL/BAO_CAO_CSDL_VAMOS_STORE_FINAL.pdf) | Bản PDF **FINAL (`64` trang)** xuất trực tiếp từ Word qua Word COM và kiểm tra trực quan `64/64` trang |
| [`DATA_DICTIONARY.md`](DATA_DICTIONARY.md) | Từ điển dữ liệu đầy đủ **29 bảng / 248 cột / 49 PK-UQ / 37 FK / 60 CHECK / 68 Indexes / 10 Migrations** |
| [`DOI_CHIEU_ERD_SCHEMA.md`](DOI_CHIEU_ERD_SCHEMA.md) | Bảng đối chiếu chéo **4 nguồn** (ERD cũ – Migrations `001–010` – DB test thực tế – Mã nguồn `src/`) |
| [`DATABASE_VERIFICATION.md`](DATABASE_VERIFICATION.md) | Nhật ký kiểm chứng Read-Only trên `vamos_store_test_db` & giới hạn chưa xác minh |
| [`DANH_MUC_HINH_ANH.md`](DANH_MUC_HINH_ANH.md) | Danh mục chỉ mục **17 hình ảnh minh họa (`H01`–`H17`)** |
| [`REFERENCES.md`](REFERENCES.md) | Danh sách tài liệu tham khảo lý thuyết & bản đồ tệp chứng cứ trong repo |
| [`diagrams/`](../DIAGRAMS/README.md) | `13` mã nguồn `.puml` đồng bộ với schema T-SQL thực tế và các sơ đồ lý thuyết |
| [`images/`](../../ASSETS/CSDL/diagrams/) | Tập trung 17 ảnh PNG (`H01_...` .. `H17_...`) và 4 SVG vector (`H04`, `H05`, `H11`, `H17`) |

---

## 2. Thứ tự đọc khuyến nghị cho sinh viên chuẩn bị bảo vệ

1. **Nắm bức tranh tổng quan & phân nhóm:** Xem [`DANH_MUC_HINH_ANH.md`](DANH_MUC_HINH_ANH.md) cùng `Hình 01`, `Hình 02` (`29` bảng theo `6` nhóm `3 + 7 + 2 + 9 + 7 + 1`) và `Hình 12–16` (nền tảng lý thuyết).
2. **Hiểu sâu lý thuyết gắn với bài toán thực tế:** Đọc **Chương 1–4** trong [`BAO_CAO_CSDL_VAMOS_STORE.md`](BAO_CAO_CSDL_VAMOS_STORE.md) để nắm rõ ngoại lệ 1NF ở `reviews.quick_tags`, phân biệt 3NF với Snapshot/Balance Cache, hành vi `ON DELETE NO ACTION` trong `37` FK, vai trò `UPDLOCK`/`ROWLOCK`, `sepay_transactions` (Migration `010`), giới hạn Pool theo tiến trình và cơ chế `db-guard.js`.
3. **Tra cứu chi tiết từng bảng & cột:** Mở [`DATA_DICTIONARY.md`](DATA_DICTIONARY.md) hoặc Phụ lục A trong bản Word/PDF FINAL.
4. **Nắm điểm lệch tài liệu lịch sử & hạn chế trung thực:** Đọc [`DOI_CHIEU_ERD_SCHEMA.md`](DOI_CHIEU_ERD_SCHEMA.md) và [`DATABASE_VERIFICATION.md`](DATABASE_VERIFICATION.md) để trả lời thuyết phục về `Lab 2`, `password_reset_tokens`, `MemoryStore` và mô hình Hybrid MVC.
5. **Luyện thuyết trình & phản biện:** Thực hành theo **Chương 7 (Kịch bản 5p/10p & Bộ 20 câu hỏi Hỏi–Đáp)** ở cuối báo cáo.
