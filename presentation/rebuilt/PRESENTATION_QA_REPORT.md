# PRESENTATION QA REPORT — VAMOS STORE (JAV102)

> **Bộ slide được kiểm định:**
> - `presentation/rebuilt/VAMOS_STORE_FINAL_PRESENTATION.pptx`
> - `presentation/rebuilt/VAMOS_STORE_FINAL_PRESENTATION.pdf`
> - `presentation/rebuilt/SPEAKER_NOTES.md`
> - `presentation/rebuilt/PRESENTATION_SOURCE_MAP.md`
>
> **Ngày kiểm định:** 14/12/2026  
> **Đối chiếu mã nguồn:** Commit `ffa8f0cc4430dd6496bed41c752d81c3e9f7b415`  
> **Công cụ xuất PDF:** Microsoft PowerPoint COM (`Version 16.0`, `SaveAs(..., 32)`)  
> **Kết luận cuối cùng:** **`PASS — READY FOR PRESENTATION`**

---

## 1. Bảng tổng hợp kiểm định theo tiêu chí

| Hạng mục kiểm định | Kết quả | Bằng chứng xác minh thực tế |
| :--- | :---: | :--- |
| **Cấu trúc & số lượng slide** | **PASS** | Đúng **15 slide**, tỷ lệ 16:9 widescreen (`13.333 × 7.5 in`), không thiếu hoặc thừa slide. |
| **Chính xác thông tin dự án & thành viên** | **PASS** | Đúng 3 thành viên: **Trần Trung Dũng** (Trưởng nhóm), **Trần Vĩnh Nhật**, **Trần Duy Hoàng Sa**; GVHD **ThS. Hoàng Hà**; môn **Dự án Java (JAV102)**; **FPT Polytechnic Đà Nẵng**. Không bịa mã lớp; 0 lần xuất hiện tên 5 thành viên của môn SOF309 (`Nguyễn Trọng Nghĩa`, `Nguyễn Đình Hải`, `Nguyễn Ngọc Bảo Duy`). |
| **Typography & Tiếng Việt** | **PASS** | Toàn bộ 15 slide dùng font hệ thống Windows đã cài sẵn **`Segoe UI`** (`installed = True`), không bị thay thế font khi mở PowerPoint/xuất PDF, không vỡ dấu tiếng Việt. |
| **Chỉnh sửa trực tiếp (Native Editable)** | **PASS** | Sơ đồ Use Case (Slide 05), Lưu đồ đặt hàng 2 nhánh (Slide 06), Kiến trúc 7 tầng (Slide 08), Core ERD 9 thực thể (Slide 09) và Bảng kiểm thử (Slide 14) đều là khối hình/bảng PowerPoint gốc chỉnh sửa được trực tiếp. |
| **Đúng chuẩn UML Use Case (Slide 05)** | **PASS** | `Customer` kế thừa `Guest` bằng mũi tên đầu tam giác rỗng hướng lên `Guest`; `Admin` là tác nhân độc lập bên phải; toàn bộ đường nối sạch, không cắt ngang chữ hay hình elip. |
| **Hình ảnh, tỷ lệ & vệ sinh tài sản** | **PASS** | Toàn bộ ảnh chụp giữ đúng tỷ lệ gốc (không bóp méo), khung viền ôm sát không viền đen thừa. Đã loại `logo.png` (bị lỗi), `desktop-01-home.png` (banner cũ 2025) và `ui_04_search_filter.png` (trạng thái 0 sản phẩm). |
| **Bảo mật & Trung thực phạm vi** | **PASS** | Không lộ `.env`, API Key, Webhook Secret, QR hay số tài khoản ngân hàng thật. Slide 04, 13, 14, 15 ghi rõ SePay mới kiểm thử ở **TEST MODE**, dự án **chưa triển khai Production** và **chưa xác minh SePay LIVE**, Selenium mới biên dịch trên CI. |
| **Đồng bộ Speaker Notes** | **PASS** | Cả 15/15 slide đều có lời thuyết trình tự nhiên bằng tiếng Việt nhúng trực tiếp trong PPTX và khớp với `SPEAKER_NOTES.md` (~12–13 phút). |
| **Xuất PDF qua Microsoft PowerPoint COM** | **PASS** | `VAMOS_STORE_FINAL_PRESENTATION.pdf` xuất trực tiếp từ PowerPoint COM, đúng **15 trang**, toàn bộ 15 trang đã kết xuất PNG 150 DPI để kiểm định trực quan. |
| **Bảo toàn workspace** | **PASS** | Không ghi đè `presentation/final/`, không sửa source code ứng dụng, không sửa `.env`, database hay các báo cáo ASM/CSDL. |

---

## 2. Nhật ký kiểm định trực quan 15 slide (3 vòng Visual QA)

Toàn bộ 15 trang PDF xuất từ Microsoft PowerPoint được kết xuất sang ảnh PNG 150 DPI và kiểm tra độc lập từng slide:

### Vòng 1 (Toàn bộ 15 slide — 11/15 CLEAN, 4 lỗi phát hiện)
- **Đạt chuẩn ngay (11 slide):** Slide `04`, `05`, `06`, `07`, `08`, `09`, `11`, `12`, `13`, `14`, `15`.
- **Phát hiện cần sửa (4 slide + 2 tinh chỉnh thẩm mỹ):**
  1. **Slide 03 (Nghiêm trọng):** Tiêu đề phụ cột trái xuống dòng chữ `"dép"` và đè trực tiếp lên dòng đầu đoạn văn bên dưới; 3 ảnh giày còn viền trắng thừa/thanh tối trong khung.
  2. **Slide 02 (Trung bình):** Chữ viết tắt `TD` và `TN` trong vòng tròn avatar bị xuống thành 2 dòng (`T/D`, `T/N`) do lề mặc định của khung hình tròn.
  3. **Slide 01 (Nhẹ):** Ảnh `vamos-air-wave-v1.png` có viền trắng gốc lệch ở cạnh trái và cạnh trên.
  4. **Slide 10 (Nhẹ — nội dung ảnh):** Ảnh góc dưới phải `ui_04_search_filter.png` hiển thị màn hình tìm kiếm trống (`0 SẢN PHẨM`); 3 khung ảnh có viền đen dư hai bên.
  5. **Slide 12 & Slide 15 (Tinh chỉnh):** Slide 12 bổ sung chú thích rõ cho ảnh quản lý đơn hàng và cắt gọn phần đầu; Slide 15 đồng nhất ký hiệu đầu dòng `▪` giữa hai khung trên.

### Vòng 2 (Kiểm tra lại 8 slide sau sửa — 6/8 CLEAN, 2 chi tiết nhỏ còn lại)
- **Xác nhận CLEAN:** Slide `01`, `02`, `10` (thay bằng Wishlist Retina cắt gọn phần đầu 16:10, 3 sản phẩm thật, loại hoàn toàn footer `© 2025`), `11`, `12`, `13`.
- **Còn 2 chi tiết nhỏ:**
  1. **Slide 03:** Ảnh `vamos-retro-classic-1988.png` vẫn còn dải trắng hình chữ L ở mép trái/trên và cao hơn ảnh `Air Wave V1` bên cạnh.
  2. **Slide 15:** Ký hiệu đầu dòng giữa hai thẻ trên chưa đồng nhất hoàn toàn về hiển thị.

### Vòng 3 (Tinh chỉnh cuối & Xác minh — 15/15 CLEAN)
- Cắt chính xác vùng nền studio `(65, 26, 474, 256)` cho `vamos-retro-classic-1988.png` (tỷ lệ `1.778`, trùng khít tỷ lệ `1.774` của `Air Wave V1`), loại bỏ 100% dải trắng chữ L và cân bằng tuyệt đối chiều cao 2 khung ảnh dưới.
- Tách run riêng cho ký hiệu `▪` trong `add_bullets()` và đồng nhất ký hiệu đầu dòng ở cả 2 thẻ Slide 15.
- Xuất lại PDF qua PowerPoint COM và xác nhận trực quan vòng 3: **Slide 03 CLEAN, Slide 15 CLEAN → Tổng cộng 15/15 slide CLEAN.**

---

## 3. Các hạng mục chưa xác minh / nằm ngoài phạm vi kiểm thử

Để đảm bảo trung thực tuyệt đối khi bảo vệ trước giảng viên, bộ slide và báo cáo QA này ghi nhận rõ các nội dung **chưa được xác minh**:
1. **Triển khai hạ tầng Production thực tế:** Chưa có VPS/server, tên miền, HTTPS TLS thực tế, SQL Server Production và lịch chạy tự động các worker trên Production.
2. **Giao dịch SePay LIVE end-to-end:** Toàn bộ kiểm thử SePay được thực hiện ở môi trường cô lập và **SePay TEST MODE**; chưa thực hiện giao dịch ngân hàng LIVE trên Production.
3. **Selenium E2E trên GitHub Actions CI:** Nhánh `Advanced Testing CI` (`#49192975437`) chạy 49/49 JUnit 5 PASS; phần Selenium được kiểm chứng biên dịch thành công (`compile`), chưa thực thi phiên trình duyệt Selenium E2E trực tiếp trên CI.
4. **Luồng gửi email quên mật khẩu:** Bảng `password_reset_tokens` đã có trong thiết kế CSDL nhưng chưa tích hợp dịch vụ gửi email runtime.

---

## 4. Các điểm nhóm cần thống nhất nhanh trước giờ bảo vệ

1. **Phân chia người nói thực tế:** Hiện `SPEAKER_NOTES.md` gợi ý chia Dũng (Slide 1–4, 7–9, 13–15), Nhật (Slide 5–6), Sa (Slide 10–12). Nhóm có thể điều chỉnh lại slide phụ trách (ví dụ chuyển Slide 7 hoặc 14 cho Nhật/Sa để thời lượng nói cân bằng hơn giữa 3 người).
2. **Kịch bản demo trực tiếp (Live Demo):** Thống nhất trước máy chiếu/laptop chạy server local (cổng 3000 hoặc 3001) và chuẩn bị sẵn 1 tài khoản Customer + 1 tài khoản Admin mẫu nếu giảng viên yêu cầu mở website thực tế sau phần slide.
3. **Bản trình chiếu dự phòng:** Mang theo cả hai file `VAMOS_STORE_FINAL_PRESENTATION.pptx` (chạy hiệu ứng/Speaker Notes trên Presenter View) và `VAMOS_STORE_FINAL_PRESENTATION.pdf` (dự phòng máy phòng học thiếu PowerPoint).

---

## 5. Kết luận nghiệm thu

**VERDICT: `PASS — READY FOR PRESENTATION`**

Toàn bộ 15 slide, file PDF xuất từ Microsoft PowerPoint, lời thuyết trình đồng bộ và ánh xạ nguồn dữ liệu đều đã được kiểm định kỹ thuật và trực quan đầy đủ, chính xác với dự án VAMOS STORE thực tế và sẵn sàng sử dụng cho buổi bảo vệ môn JAV102.
