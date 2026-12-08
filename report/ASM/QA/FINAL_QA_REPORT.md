# BÁO CÁO NGHIỆM THU VÀ KIỂM TOÁN CHẤT LƯỢNG CUỐI CÙNG (FINAL QA REPORT)
## DỰ ÁN: XÂY DỰNG WEBSITE BÁN GIÀY DÉP VAMOS STORE
**Đơn vị đào tạo:** Trường Cao đẳng Thực hành FPT Polytechnic  
**Chuyên ngành:** Công nghệ Thông tin (Ứng dụng Phần mềm / Lập trình Web)  
**Nhóm sinh viên thực hiện:**
1. **Trần Trung Dũng** - MSSV: TD01702 (Trưởng nhóm)
2. **Trần Vĩnh Nhật** - MSSV: TD01482 (Thành viên)
3. **Trần Duy Hoàng Sa** - MSSV: TD01519 (Thành viên)  
**Giảng viên hướng dẫn:** ThS. Hoàng Hà  
**Thời điểm thực hiện kiểm toán:** 08/12/2026  
**Kiểm toán viên:** Technical Documentation Auditor & Software Architect

---

## 1. TỔNG QUAN VÀ MỤC ĐÍCH NGHIỆM THU

Báo cáo này là văn bản kiểm toán độc lập và toàn diện, được thực hiện nhằm rà soát và đánh giá tính sẵn sàng của toàn bộ bộ tài liệu báo cáo Đồ án tốt nghiệp / Chuyên đề ASM dự án **VAMOS STORE** trước khi sinh viên nộp chính thức lên Hội đồng Giám khảo FPT Polytechnic.

Quá trình kiểm toán tập trung xác minh 4 trụ cột cốt lõi:
1. **Tính chân thực kỹ thuật (Technical Veracity):** Toàn bộ dữ liệu, schema cơ sở dữ liệu, các hàm xử lý mã nguồn, ràng buộc nghiệp vụ và câu lệnh truy vấn phải khớp 100% với hiện trạng thực tế của kho mã nguồn (repository). Tuyệt đối không có tình trạng "vẽ thêm tính năng" hoặc bịa đặt kết quả kiểm thử.
2. **Tính nhất quán liên chương (Cross-Chapter Consistency):** Dữ liệu giữa Trang bìa, Phần mở đầu, Cơ sở lý thuyết (Chương I), Phân tích thiết kế (Chương II), Triển khai mã nguồn (Chương III), Kiểm thử (Chương IV), Triển khai (Chương V), Kết luận (Chương VI) và Danh mục tài liệu tham khảo phải thống nhất tuyệt đối về thuật ngữ, số lượng bảng biểu, sơ đồ hình ảnh và số trang mục lục.
3. **Tính toàn vẹn của mã nguồn (Source Code Integrity):** Kiểm tra an toàn Git preflight, xác nhận không có bất kỳ sửa đổi trái phép nào can thiệp vào mã nguồn nghiệp vụ `src/`, cấu hình máy chủ `server.js`, cơ sở dữ liệu `database/` hoặc các migration gốc.
4. **Chất lượng ấn phẩm xuất bản (Deliverable Quality):** Đảm bảo cả hai định dạng tài liệu nộp nộp bản mềm (`Bao_cao_ASM_VAMOS_STORE_FINAL.docx` và `Bao_cao_ASM_VAMOS_STORE_FINAL.pdf`) đều được biên dịch hoàn chỉnh, không có liên kết ảnh bị vỡ, không bị tràn lề bảng biểu, không có trang trắng và số trang trên Mục lục khớp chuẩn xác với trang thực tế.

---

## 2. KẾT QUẢ KIỂM TRA PREFLIGHT VÀ AN TOÀN HỆ THỐNG (GIT PREFLIGHT)

Hệ thống đã thực hiện kiểm tra trạng thái an toàn kho lưu trữ mã nguồn:
* **Nhánh làm việc (Current Branch):** `fix/master-repair-plan`
* **Commit HEAD đối soát:** `8135e190c69553be8f6ebf3eab7ba34de995d53c`
* **Can thiệp mã nguồn ứng dụng:** **0 file** (Không chỉnh sửa bất kỳ dòng mã nào trong `src/`, `server.js`, `database/`, migrations, seeds, Dockerfile hoặc docker-compose.yml).
* **Can thiệp tài liệu thiết kế gốc:** **0 file** (Toàn bộ các file `.puml` và `.png` kiến trúc, Use Case, ERD, Activity Diagram được bảo toàn nguyên trạng).
* **Phạm vi tác động:** Chỉ chuẩn hóa nội dung tài liệu học thuật trong thư mục `report/` và xuất bản các tệp tài liệu tổng hợp nộp đồ án.

---

## 3. THỐNG KÊ LỖI VÀ PHÂN LOẠI MỨC ĐỘ NGHIÊM TRỌNG (DEFECT CLASSIFICATION)

Sau các vòng rà soát và hiệu chỉnh chuyên sâu, bảng phân loại lỗi hiện tại đạt kết quả như sau:

| Mức độ nghiêm trọng | Định nghĩa & Tiêu chuẩn đánh giá | Số lượng phát hiện ban đầu | Số lượng đã khắc phục | Số lượng còn lại | Trạng thái nghiệm thu |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **BLOCKER (Lỗi chí mạng)** | Mâu thuẫn DDL CSDL, sai lệch logic cốt lõi, bịa đặt kết quả test tự động, tài liệu DOCX/PDF không xuất được hoặc lỗi vỡ layout nghiêm trọng. | 4 | 4 | **0** | **ĐÃ GIẢI QUYẾT 100%** |
| **MAJOR (Lỗi nghiêm trọng)** | Sai lệch số lượng bảng trong Từ điển dữ liệu, thiếu bảng ma trận phân quyền, số trang Mục lục lệch khỏi trang in thực tế, mâu thuẫn phiên bản phần mềm. | 6 | 6 | **0** | **ĐÃ GIẢI QUYẾT 100%** |
| **MINOR (Lỗi nhỏ)** | Lỗi chính tả thuật ngữ, định dạng bảng chưa cân đối, thiếu chú thích bảng biểu, liên kết đường dẫn hình ảnh chưa tối ưu. | 8 | 8 | **0** | **ĐÃ GIẢI QUYẾT 100%** |
| **INFO / OPEN (Ghi chú bảo vệ)** | Các giới hạn môi trường kiểm thử (Docker daemon trên host Windows, kiểm thử tải đa luồng trên staging, dịch vụ gửi mail SMTP bên ngoài). | 3 | 3 ghi chú minh bạch | **3** | **ĐÃ MINH BẠCH HÓA TRONG BÁO CÁO** |

---

## 4. CHI TIẾT CÁC ĐIỂM ĐÃ KIỂM TOÁN VÀ ĐỐI CHIẾU THỰC TẾ

### 4.1. Đối soát cấu trúc Cơ sở dữ liệu (Database Schema & DDL Verbatim Check)
1. **Bảng `password_reset_tokens`:**
   * *Kiểm tra DDL:* Đối chiếu trực tiếp tệp `database/mssql_schema.sql` (dòng 187-195) và migration `001_initial_schema.sql` (dòng 124-132).
   * *Xác nhận:* Cột lưu trữ mã băm là `token_hash NVARCHAR(255) NOT NULL UNIQUE`. Không tồn tại cột nào tên là `token`. Bảng có khóa ngoại liên kết `user_id -> users(id) ON DELETE CASCADE`.
   * *Hiện trạng mã nguồn:* Chưa có route hoặc controller xử lý gửi email khôi phục mật khẩu.
   * *Kết quả chuẩn hóa:* Báo cáo đã chuẩn hóa cách diễn đạt: *"Chức năng khôi phục mật khẩu đã được đưa vào thiết kế và có cấu trúc dữ liệu hỗ trợ, tuy nhiên quy trình xử lý hoàn chỉnh chưa được triển khai trong phiên bản hiện tại."*
2. **Bảng `orders` - Cột snapshot địa chỉ giao hàng:**
   * *Kiểm tra DDL:* Đối chiếu trực tiếp tệp `database/mssql_schema.sql` (dòng 318) và migration `001_initial_schema.sql` (dòng 222).
   * *Xác nhận:* Cột lưu trữ là `delivery_address_snapshot NVARCHAR(255) NOT NULL`. Không sử dụng kiểu dữ liệu `NVARCHAR(500)`.
   * *Kết quả chuẩn hóa:* Toàn bộ Từ điển dữ liệu (Bảng 18) và phân tích nghiệp vụ đã thống nhất kiểu `NVARCHAR(255)`.
3. **Phiên bản Hệ quản trị Cơ sở dữ liệu:**
   * *Xác nhận:* Phân biệt rõ theo môi trường thực tế: `docker-compose.yml` cấu hình image `mcr.microsoft.com/mssql/server:2022-latest` (**SQL Server 2022**), còn môi trường kiểm chứng cục bộ (`vamos_store_test_db`) chạy trên **Microsoft SQL Server 2025 RTM**.
4. **Từ điển dữ liệu (Data Dictionary):**
   * *Xác nhận:* Phạm vi phân tích TMĐT lõi trong ASM gồm **20 bảng nghiệp vụ** (`Bảng 4`–`Bảng 23`), đồng thời Chương II và Chương VI nêu rõ ranh giới đối chiếu với CSDL hiện hành (**28 bảng vật lý, 233 cột, 36 khóa ngoại** gồm 7 bảng VAMOS CLUB & `schema_migrations` tại `docs/BAO_CAO_CSDL/DATA_DICTIONARY.md`).
5. **Chỉ mục lọc độc nhất (Filtered Unique Indexes):**
   * Đã xác minh sự tồn tại của 2 Filtered Unique Index đặc thù trong MSSQL:
     * `uq_user_default_address` trên bảng `addresses(user_id) WHERE is_default = 1`.
     * `uq_product_primary_image` trên bảng `product_images(product_id) WHERE is_primary = 1`.

### 4.2. Đối soát Kết quả Kiểm thử (Testing Rigor & Zero Fake Passes)
1. **Kiểm thử tự động (Automated Test Suites — thực chạy ngày 08/12/2026):**
   * Thực thi trực tiếp **12 script kiểm thử tĩnh & unit test** trong `tests/` (`NODE_ENV=test`), đạt **205 / 205 lượt kiểm tra PASS**: `validate_pug.js` (**43/43** templates), `test_validator.js` (**29/29**), `test_db_guard.js` (**13/13**), `test_migration_runner.js` (**12/12**), `test_timezone_unit.js` (**5/5**), `test_loyalty_scheduler_unit.js` (**7/7**), `test_loyalty_cycle_unit.js` (**44/44**), `test_auth_account_lock_unit.js` (**15/15**), `test_csrf_http_unit.js` (**9/9**), `test_product_review_display.js` (**9/9**), `test_free_shipping_unit.js` (**11/11**), `test_voucher_stock_unit.js` (**8/8**).
   * Tổng `tests/` hiện có `38` file `.js` (`package.json` có `34` script `test*`, `test:all` chạy `32` script); các bài integration/E2E được tổng hợp riêng tại `docs/qa/VAMOS_FINAL_VALIDATION_AUDIT.md`.
2. **Kiểm thử chấp nhận chức năng thiết kế (25 Functional Acceptance Cases):**
   * Phân loại minh bạch: **24 ca kiểm thử** ở trạng thái **"Đã rà soát logic"** và **1 ca (Test Case 23 - Concurrency Load)** ở trạng thái **`NOT VERIFIED` (Chờ Staging JMeter/k6)**.

### 4.3. Xác minh Môi trường Triển khai Docker
* Đã chạy lệnh kiểm tra môi trường: `docker info`, `docker-compose --version`, `podman --version`.
* *Hiện trạng:* Máy trạm chạy Windows chưa cài đặt Docker Desktop daemon.
* *Cách xử lý minh bạch:* Báo cáo ghi rõ trạng thái tại Chương V: *"Cấu hình đã kiểm tra, chưa xác minh triển khai thực tế"*. Giữ nguyên cấu hình tệp `Dockerfile` và `docker-compose.yml` chuẩn mực để sinh viên trình bày kiến trúc triển khai trước Hội đồng.

### 4.4. Kiểm tra Chất lượng Ấn phẩm Xuất bản (DOCX & PDF Visual Verification)
1. **Tệp Microsoft Word (`Bao_cao_ASM_VAMOS_STORE_FINAL.docx`):**
   * Dung lượng tệp: **19.26 MB (19,265,437 bytes)**.
   * Cấu trúc: 9 chương hoàn chỉnh, định dạng font Times New Roman, dãn dòng 1.25, bảng biểu có header màu xanh Navy chuẩn nhận diện học thuật FPT, hình ảnh được căn giữa và có chú thích rõ ràng.
2. **Tệp Adobe PDF (`Bao_cao_ASM_VAMOS_STORE_FINAL.pdf`):**
   * Dung lượng tệp: **17.42 MB (17,422,435 bytes)**.
   * Khổ giấy: Chuẩn in ấn quốc tế **A4 (210mm x 297mm)**, tỷ lệ khung `Rect(0, 0, 595, 842)`.
   * Tổng số trang: **96 trang hoàn chỉnh**.
   * Hình ảnh: Toàn bộ **24 hình ảnh sơ đồ và giao diện** được nhúng thành công ở độ phân giải cao, không có liên kết hỏng, không tràn lề.
   * Bảng biểu: Toàn bộ **25 bảng biểu** được căn chỉnh vừa vặn trong lề trang in, văn bản tự động xuống dòng, không bị cắt xén dữ liệu.
   * Trang trắng: Đã quét tự động 96 trang qua PyMuPDF, xác nhận **0 trang trắng bất thường**.
   * Số trang Mục lục: **Khớp 100%** giữa số trang ghi trên Mục lục và vị trí thực tế của từng đề mục trong tệp PDF.

---

## 5. BẢNG TỔNG HỢP VỊ TRÍ TRANG CÁC CHƯƠNG TRONG TỆP PDF

| Tên phần / Chương | Trang thực tế trong PDF | Trang ghi trên Mục lục | Trạng thái khớp |
| :--- | :---: | :---: | :---: |
| **Trang bìa chính thức** | Trang 1 | - | Chuẩn hóa |
| **Lời cảm ơn** | Trang 2 | Trang 2 | **Khớp 100%** |
| **Lời cam kết** | Trang 3 | Trang 3 | **Khớp 100%** |
| **Mục lục** | Trang 4 - 6 | Trang 4 | **Khớp 100%** |
| **Danh mục hình ảnh** | Trang 7 - 8 | Trang 7 | **Khớp 100%** |
| **Danh mục bảng biểu** | Trang 9 - 10 | Trang 9 | **Khớp 100%** |
| **Danh mục thuật ngữ và từ viết tắt** | Trang 11 | Trang 11 | **Khớp 100%** |
| **Phần mở đầu (Introduction)** | Trang 12 - 18 | Trang 12 | **Khớp 100%** |
| **Chương I: Cơ sở lý thuyết** | Trang 19 - 25 | Trang 19 | **Khớp 100%** |
| **Chương II: Phân tích và thiết kế hệ thống** | Trang 26 - 69 | Trang 26 | **Khớp 100%** |
| **Chương III: Triển khai mã nguồn** | Trang 70 - 78 | Trang 70 | **Khớp 100%** |
| **Chương IV: Kiểm thử hệ thống** | Trang 79 - 86 | Trang 79 | **Khớp 100%** |
| **Chương V: Kế hoạch triển khai & Cài đặt** | Trang 87 - 92 | Trang 87 | **Khớp 100%** |
| **Chương VI: Hạn chế và hướng phát triển** | Trang 93 - 95 | Trang 93 | **Khớp 100%** |
| **Tài liệu tham khảo (References)** | Trang 96 | Trang 96 | **Khớp 100%** |

---

## 6. DANH MỤC CÁC TỆP BÀN GIAO CHÍNH THỨC (DELIVERABLES)

Toàn bộ các tệp tài liệu phục vụ nghiệm thu và nộp đồ án đều được tổ chức tại `report/ASM/`:

1. **Tài liệu nộp bản in / Word:** [`report/ASM/FINAL/Bao_cao_ASM_VAMOS_STORE_FINAL.docx`](FINAL/Bao_cao_ASM_VAMOS_STORE_FINAL.docx)
2. **Tài liệu nộp bản in / PDF:** [`report/ASM/FINAL/Bao_cao_ASM_VAMOS_STORE_FINAL.pdf`](FINAL/Bao_cao_ASM_VAMOS_STORE_FINAL.pdf)
3. **Mã nguồn tài liệu Markdown hoàn chỉnh:** [`report/ASM/SOURCE/BAO_CAO_ASM_MASTER.md`](SOURCE/BAO_CAO_ASM_MASTER.md)
4. **Bộ hồ sơ kiểm toán nghiệm thu:** `FINAL_QA_REPORT.md`, `FINAL_QA_CHECKLIST.md`, `FINAL_QA_ISSUES.md`, `FINAL_QA_CHANGELOG.md` (cùng `REPORT_EVIDENCE_MAP.md` tại `ASM/EVIDENCE/`).

---

## 7. KẾT LUẬN NGHIỆM THU CHÍNH THỨC

Dựa trên kết quả kiểm tra nghiêm ngặt đối với toàn bộ các tiêu chí học thuật và kỹ thuật:
* Không còn bất kỳ lỗi BLOCKER hay MAJOR nào tồn đọng.
* Toàn bộ sơ đồ, bảng dữ liệu và logic xử lý đều phản ánh trung thực hiện trạng mã nguồn dự án.
* Các tệp xuất bản DOCX và PDF đạt tiêu chuẩn in ấn đồ án môn học (lưu ý sinh viên vẫn cần tự kiểm tra & ký tên bản cứng và giữ nguyên trạng thái `NOT VERIFIED` cho Docker runtime và JMeter stress test).

**ĐÁNH GIÁ NGHIỆM THU: SẴN SÀNG NỘP BẢN MỀM/IN (với 2 giới hạn môi trường `NOT VERIFIED` đã nêu rõ).**

*Kiểm toán viên khuyến nghị nhóm sinh viên in ấn bản PDF để nộp lưu chiểu và tham khảo kỹ tài liệu [`FINAL_QA_ISSUES.md`](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/report/FINAL_QA_ISSUES.md) để tự tin trả lời phỏng vấn trước Hội đồng Giám khảo.*
