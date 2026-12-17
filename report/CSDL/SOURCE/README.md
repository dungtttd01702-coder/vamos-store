# HỒ SƠ BÁO CÁO THIẾT KẾ VÀ KẾT NỐI CƠ SỞ DỮ LIỆU — VAMOS STORE

Thư mục `docs/BAO_CAO_CSDL/` tập trung toàn bộ hồ sơ học thuật, tài liệu kiểm toán đối chiếu 4 nguồn, từ điển dữ liệu **28 bảng (`6` nhóm: `3 + 7 + 2 + 8 + 7 + 1`) / 233 cột**, mã nguồn sơ đồ `.puml`, bộ **17 hình ảnh minh họa (`H01`–`H17`)** và ấn phẩm báo cáo hoàn chỉnh (`.md`, `.docx`, `.pdf`) phục vụ sinh viên **VAMOS STORE** báo cáo và bảo vệ đồ án trước giảng viên.

---

## 1. Cấu trúc thư mục

| Thành phần | Mô tả nội dung |
| :--- | :--- |
| [`BAO_CAO_CSDL_VAMOS_STORE.md`](BAO_CAO_CSDL_VAMOS_STORE.md) | Báo cáo chính hoàn chỉnh (7 chương: Cơ sở lý thuyết CSDL/ERD/Chuẩn hóa/ACID/Pool, phân tích 28 bảng, kết nối Node.js, đối chiếu 4 nguồn, đề xuất nâng cấp & 20 câu hỏi phản biện) |
| [`BAO_CAO_CSDL_VAMOS_STORE.docx`](BAO_CAO_CSDL_VAMOS_STORE.docx) | Bản Word định dạng chuẩn A4, mục lục & danh mục hình tự động, Phụ lục A Data Dictionary trình bày trên trang ngang A4, lặp tiêu đề bảng |
| [`BAO_CAO_CSDL_VAMOS_STORE.pdf`](BAO_CAO_CSDL_VAMOS_STORE.pdf) | Bản PDF xuất trực tiếp từ Word sau khi cập nhật mục lục và đánh số trang |
| [`DATA_DICTIONARY.md`](DATA_DICTIONARY.md) | Từ điển dữ liệu đầy đủ **28 bảng / 233 cột / 47 PK-UQ / 36 FK / 58 CHECK / 62 Indexes** |
| [`DOI_CHIEU_ERD_SCHEMA.md`](DOI_CHIEU_ERD_SCHEMA.md) | Bảng đối chiếu chéo **4 nguồn** (ERD cũ – Migrations `001–009` – DB test thực tế – Mã nguồn `src/`) |
| [`DATABASE_VERIFICATION.md`](DATABASE_VERIFICATION.md) | Nhật ký kiểm chứng Read-Only trên `vamos_store_test_db` & giới hạn chưa xác minh |
| [`DANH_MUC_HINH_ANH.md`](DANH_MUC_HINH_ANH.md) | Danh mục chỉ mục **17 hình ảnh minh họa (`H01`–`H17`)** |
| [`REFERENCES.md`](REFERENCES.md) | Danh sách tài liệu tham khảo lý thuyết & bản đồ tệp chứng cứ trong repo |
| [`diagrams/`](diagrams/README.md) | `13` mã nguồn `.puml` đồng bộ với schema T-SQL thực tế và các sơ đồ lý thuyết |
| [`images/`](images/) | Tập trung 17 ảnh PNG độ phân giải 2x DPI (`H01_...` .. `H17_...`) |

---

## 2. Thứ tự đọc khuyến nghị cho sinh viên chuẩn bị bảo vệ

1. **Nắm bức tranh tổng quan & phân nhóm:** Xem [`DANH_MUC_HINH_ANH.md`](DANH_MUC_HINH_ANH.md) cùng `Hình 01`, `Hình 02` (`28` bảng theo `6` nhóm `3 + 7 + 2 + 8 + 7 + 1`) và `Hình 12–16` (nền tảng lý thuyết).
2. **Hiểu sâu lý thuyết gắn với bài toán thực tế:** Đọc **Chương 1–4** trong [`BAO_CAO_CSDL_VAMOS_STORE.md`](BAO_CAO_CSDL_VAMOS_STORE.md) để nắm rõ ngoại lệ 1NF ở `reviews.quick_tags`, phân biệt 3NF với Snapshot/Balance Cache, hành vi `ON DELETE NO ACTION`, vai trò `UPDLOCK`/`ROWLOCK`, giới hạn Pool theo tiến trình và cơ chế `db-guard.js`.
3. **Tra cứu chi tiết từng bảng & cột:** Mở [`DATA_DICTIONARY.md`](DATA_DICTIONARY.md) hoặc Phụ lục A trong bản Word/PDF.
4. **Nắm điểm lệch tài liệu lịch sử & hạn chế trung thực:** Đọc [`DOI_CHIEU_ERD_SCHEMA.md`](DOI_CHIEU_ERD_SCHEMA.md) và [`DATABASE_VERIFICATION.md`](DATABASE_VERIFICATION.md) để trả lời thuyết phục về `Lab 2`, `password_reset_tokens`, `MemoryStore` và mô hình Hybrid MVC.
5. **Luyện thuyết trình & phản biện:** Thực hành theo **Chương 7 (Kịch bản 5p/10p & Bộ 20 câu hỏi Hỏi–Đáp)** ở cuối báo cáo.
