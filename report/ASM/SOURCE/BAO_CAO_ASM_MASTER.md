# LỜI CẢM ƠN

Lời đầu tiên, chúng em xin gửi lời cảm ơn chân thành đến Ban Giám hiệu, quý Thầy Cô Bộ môn Công nghệ Thông tin – Trường Cao đẳng Thực hành FPT Polytechnic Đà Nẵng đã tận tình truyền đạt kiến thức chuyên môn, kỹ năng lập trình và kinh nghiệm thực tiễn trong suốt quá trình chúng em học tập tại trường.

Đặc biệt, nhóm chúng em xin bày tỏ lòng biết ơn sâu sắc đến Giảng viên hướng dẫn **ThS. Hoàng Hà**, người đã theo sát, định hướng phương pháp phân tích thiết kế hệ thống và góp ý chi tiết để nhóm hoàn thiện đề tài **"Xây dựng Website VAMOS STORE"** trong môn học **Dự án Java (JAV102)**.

Chúng em cũng xin gửi lời cảm ơn đến gia đình và bạn bè đã luôn động viên, hỗ trợ và đồng hành cùng nhóm trong suốt thời gian thực hiện đồ án.

Dù đã nỗ lực hoàn thiện sản phẩm và tài liệu với tinh thần nghiêm túc, báo cáo khó tránh khỏi những thiếu sót nhất định. Nhóm rất mong nhận được ý kiến nhận xét từ Giảng viên và Hội đồng để hoàn thiện hệ thống ngày càng tốt hơn.

*Chúng em xin chân thành cảm ơn!*

<!-- PAGEBREAK -->

# CAM KẾT

Thay mặt nhóm thực hiện đề tài, tôi – **Trần Trung Dũng** (MSSV: TD01702), trưởng nhóm, xin cam kết:

1. Báo cáo dự án với đề tài **"Xây dựng Website VAMOS STORE"** là kết quả nghiên cứu, phân tích, thiết kế và cài đặt của các thành viên trong nhóm (Trần Trung Dũng, Trần Vĩnh Nhật, Trần Duy Hoàng Sa) dưới sự hướng dẫn trực tiếp của Giảng viên **ThS. Hoàng Hà**.
2. Toàn bộ nội dung, sơ đồ thiết kế, ảnh chụp giao diện thực tế, mã nguồn minh họa và kết quả kiểm thử trình bày trong báo cáo phản ánh trung thực trạng thái thực tế của hệ thống VAMOS STORE tính đến ngày **08/12/2026**, không sao chép trái phép từ bất kỳ công trình nào khác.
3. Các tài liệu kỹ thuật, thư viện mã nguồn mở và công cụ được tham khảo đều được trích dẫn rõ ràng trong phần Tài liệu tham khảo.

Nếu có vi phạm, tôi xin hoàn toàn chịu trách nhiệm trước Nhà trường và Bộ môn.

*Đà Nẵng, ngày 08 tháng 12 năm 2026*  
**Đại diện nhóm sinh viên thực hiện**  
*(Trưởng nhóm)*

**Trần Trung Dũng**

<!-- PAGEBREAK -->

# MỤC LỤC

<!-- TOC_START -->
* **LỜI CẢM ƠN** ... 1
* **CAM KẾT** ... 2
* **MỤC LỤC** ... 3
* **MỤC LỤC HÌNH ẢNH** ... 6
* **MỤC LỤC BẢNG BIỂU** ... 7
* **DANH SÁCH THUẬT NGỮ & TỪ VIẾT TẮT** ... 9
* **PHẦN MỞ ĐẦU** ... 11
  * 1. PHÂN TÍCH HIỆN TRẠNG ... 11
  * 2. MỤC ĐÍCH CỦA SẢN PHẨM ... 11
  * 3. MỤC TIÊU HỆ THỐNG ... 11
  * 4. TÍNH NĂNG CƠ BẢN CỦA HỆ THỐNG ... 12
  * 5. ĐỐI TƯỢNG SỬ DỤNG ... 12
  * 6. CÔNG NGHỆ DÙNG ĐỂ PHÁT TRIỂN DỰ ÁN ... 13
  * 7. LẬP KẾ HOẠCH DỰ ÁN ... 13
* **CHƯƠNG I: CƠ SỞ LÝ THUYẾT** ... 16
  * 1. MÔ HÌNH CLIENT - SERVER ... 16
  * 2. NGÔN NGỮ JAVASCRIPT VÀ NODE.JS ... 18
  * 3. FRAMEWORK EXPRESS.JS ... 18
  * 4. MÔ HÌNH MVC VÀ KIẾN TRÚC HYBRID MVC ... 19
  * 5. TEMPLATE ENGINE PUG ... 20
  * 6. CSS FRAMEWORK TAILWIND CSS ... 21
  * 7. CƠ SỞ DỮ LIỆU MICROSOFT SQL SERVER ... 21
  * 8. CƠ CHẾ XÁC THỰC SESSION VÀ BẢO MẬT BCRYPT ... 21
  * 9. CÔNG NGHỆ DOCKER VÀ DOCKER COMPOSE ... 22
* **CHƯƠNG II: PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG** ... 23
  * 1. PHÂN TÍCH NGHIỆP VỤ ... 23
    * 1.1. Nghiệp vụ của Khách vãng lai (Guest) ... 23
    * 1.2. Nghiệp vụ của Khách hàng thành viên (Customer) ... 23
    * 1.3. Nghiệp vụ của Quản trị viên (Admin) ... 23
    * 1.4. Ma trận phân quyền các tác nhân ... 24
  * 2. THIẾT KẾ HỆ THỐNG ... 25
    * 2.1. Use Case ... 25
    * 2.2. Sitemap ... 29
    * 2.3. Mô hình thực thể quan hệ (ERD) ... 30
    * 2.4. Activity Diagram ... 58
  * 3. THIẾT KẾ GIAO DIỆN VÀ ĐẶC TẢ ... 60
    * 3.1. Trang chủ ... 61
    * 3.2. Cửa hàng sản phẩm ... 62
    * 3.3. Chi tiết sản phẩm ... 63
    * 3.4. Tìm kiếm và lọc sản phẩm ... 64
    * 3.5. Giỏ hàng ... 65
    * 3.6. Đặt hàng COD ... 66
    * 3.7. Lịch sử đơn hàng ... 67
    * 3.8. Đăng nhập và Đăng ký ... 68
    * 3.9. Trang quản lý tài khoản ... 69
    * 3.10. Admin Dashboard ... 70
    * 3.11. Quản lý sản phẩm và biến thể ... 71
    * 3.12. Quản lý đơn hàng ... 72
    * 3.13. Quản lý kho ... 73
    * 3.14. Quản lý voucher ... 74
    * 3.15. Giao diện VAMOS CLUB, ví điểm, đổi thưởng và đánh giá sản phẩm ... 75
* **CHƯƠNG III: TRIỂN KHAI MÃ NGUỒN** ... 77
  * 1. CẤU TRÚC MÃ NGUỒN ... 77
  * 2. KẾT NỐI CƠ SỞ DỮ LIỆU ... 77
  * 3. TRIỂN KHAI CÁC CHỨC NĂNG CHÍNH ... 78
    * 3.1. Đăng ký và Đăng nhập ... 78
    * 3.2. Tìm kiếm, Lọc sản phẩm và Quản lý biến thể SKU ... 79
    * 3.3. Giỏ hàng ... 79
    * 3.4. Đặt hàng COD và Tính toán Voucher ... 79
    * 3.5. Hủy đơn và Hoàn kho tự động ... 80
    * 3.6. Admin quản lý Đơn hàng, Sản phẩm và Tồn kho ... 80
    * 3.7. Voucher và Hệ thống VAMOS CLUB (Loyalty & Review-to-Earn) ... 80
* **CHƯƠNG IV: KIỂM THỬ** ... 82
  * 1. MỤC TIÊU KIỂM THỬ ... 82
  * 2. MÔI TRƯỜNG KIỂM THỬ ... 82
  * 3. PHƯƠNG PHÁP KIỂM THỬ ... 82
  * 4. BỘ TEST CASE THEO TỪNG CHỨC NĂNG ... 82
    * 4.1. Chức năng Đăng ký và Đăng nhập ... 82
    * 4.2. Chức năng Tìm kiếm, Lọc và Giỏ hàng ... 83
    * 4.3. Chức năng Đặt hàng COD, Voucher và Hủy đơn hoàn kho ... 84
    * 4.4. Chức năng VAMOS CLUB và Quản trị Admin ... 85
  * 5. KẾT QUẢ KIỂM THỬ ... 85
  * 6. ĐÁNH GIÁ CHẤT LƯỢNG VÀ GIỚI HẠN ... 86
* **CHƯƠNG V: TRIỂN KHAI** ... 88
  * 1. TÊN MIỀN ... 88
  * 2. VPS ... 88
  * 3. CẤU HÌNH MÔI TRƯỜNG ... 88
  * 4. HƯỚNG DẪN CÀI ĐẶT ... 88
  * 5. CẤU HÌNH SQL SERVER ... 88
  * 6. CHẠY ỨNG DỤNG ... 88
  * 7. TRIỂN KHAI DOCKER COMPOSE ... 89
  * 8. KẾ HOẠCH TRIỂN KHAI CLOUD VPS (DỰ KIẾN) ... 89
* **CHƯƠNG VI: HẠN CHẾ VÀ HƯỚNG PHÁT TRIỂN** ... 90
  * 1. HẠN CHẾ HIỆN TẠI ... 90
  * 2. HƯỚNG PHÁT TRIỂN TƯƠNG LAI ... 90
  * 3. KẾT LUẬN ... 90
* **TÀI LIỆU THAM KHẢO** ... 91
<!-- TOC_END -->

<!-- PAGEBREAK -->

# MỤC LỤC HÌNH ẢNH

<!-- LOF_START -->
* Hình 1: Mô hình Client - Server trong ứng dụng web ... 17
* Hình 2: Mô hình kiến trúc MVC ... 19
* Hình 3: Luồng xử lý một Request trong kiến trúc ứng dụng ... 19
* Hình 4: Cấu trúc tầng thực tế trong VAMOS STORE ... 20
* Hình 5: Sơ đồ Use Case tổng quát VAMOS STORE ... 25
* Hình 6: Sơ đồ Use Case chi tiết Đặt hàng COD ... 26
* Hình 7: Sơ đồ Use Case chi tiết Quản trị Admin ... 26
* Hình 8: Sơ đồ điều hướng màn hình (Sitemap) VAMOS STORE ... 30
* Hình 9: Mô hình thực thể quan hệ tổng thể (28 bảng vật lý) - VAMOS STORE ... 31
* Hình 10: Sơ đồ ERD phân hệ Sản phẩm và Kho hàng ... 31
* Hình 11: Sơ đồ ERD phân hệ Giỏ hàng, Đơn hàng và Khuyến mãi ... 32
* Hình 12: Sơ đồ ERD phân hệ VAMOS CLUB và Review-to-Earn ... 32
* Hình 13: Sơ đồ hoạt động - Đăng ký và Đăng nhập ... 58
* Hình 14: Sơ đồ hoạt động - Quản lý giỏ hàng ... 58
* Hình 15: Sơ đồ hoạt động - Đặt hàng COD ... 59
* Hình 16: Sơ đồ hoạt động - Xử lý đơn hàng Admin ... 59
* Hình 17: Sơ đồ hoạt động - Hủy đơn hàng và Hoàn kho tự động ... 60
* Hình 18: Sơ đồ hoạt động - Điều chỉnh tồn kho Admin ... 60
* Hình 19: Giao diện Trang chủ VAMOS STORE ... 61
* Hình 20: Giao diện Cửa hàng sản phẩm ... 62
* Hình 21: Giao diện Chi tiết sản phẩm ... 63
* Hình 22: Giao diện Tìm kiếm và lọc sản phẩm theo từ khóa ... 64
* Hình 23: Giao diện Giỏ hàng trực tuyến ... 65
* Hình 24: Giao diện Đặt hàng COD ... 66
* Hình 25: Giao diện Lịch sử đơn hàng của khách hàng ... 67
* Hình 26: Giao diện Đăng nhập tài khoản ... 68
* Hình 27: Giao diện Đăng ký tài khoản ... 68
* Hình 28: Giao diện Quản lý hồ sơ tài khoản khách hàng ... 69
* Hình 29: Giao diện Admin Dashboard tổng quan ... 70
* Hình 30: Giao diện Quản lý sản phẩm và biến thể SKU ... 71
* Hình 31: Giao diện Admin Quản lý đơn hàng ... 72
* Hình 32: Giao diện Quản lý tồn kho và Thẻ kho ... 73
* Hình 33: Giao diện Quản lý mã giảm giá (Voucher) ... 74
* Hình 34: Giao diện VAMOS CLUB — Ví điểm và Đổi Voucher ... 75
<!-- LOF_END -->

<!-- PAGEBREAK -->

# MỤC LỤC BẢNG BIỂU

<!-- LOT_START -->
* Bảng 1: Danh sách thuật ngữ và từ viết tắt ... 10
* Bảng 2: Tổng hợp công nghệ sử dụng trong dự án VAMOS STORE ... 13
* Bảng 3: Lập kế hoạch dự án VAMOS STORE ... 15
* Bảng 4: Ma trận phân quyền các tác nhân trong VAMOS STORE ... 24
* Bảng 5: Đối chiếu Use Case với Route và Controller thực tế ... 29
* Bảng 6: Thực thể `users` ... 34
* Bảng 7: Thực thể `addresses` ... 35
* Bảng 8: Thực thể `password_reset_tokens` ... 35
* Bảng 9: Thực thể `categories` ... 36
* Bảng 10: Thực thể `brands` ... 36
* Bảng 11: Thực thể `sizes` ... 37
* Bảng 12: Thực thể `colors` ... 37
* Bảng 13: Thực thể `products` ... 38
* Bảng 14: Thực thể `product_images` ... 39
* Bảng 15: Thực thể `product_variants` ... 40
* Bảng 16: Thực thể `inventory_transactions` ... 41
* Bảng 17: Thực thể `banners` ... 42
* Bảng 18: Thực thể `carts` ... 42
* Bảng 19: Thực thể `cart_items` ... 43
* Bảng 20: Thực thể `wishlist_items` ... 43
* Bảng 21: Thực thể `vouchers` ... 44
* Bảng 22: Thực thể `voucher_usages` ... 45
* Bảng 23: Thực thể `orders` ... 47
* Bảng 24: Thực thể `order_items` ... 48
* Bảng 25: Thực thể `order_status_histories` ... 49
* Bảng 26: Thực thể `reviews` ... 50
* Bảng 27: Thực thể `review_media` ... 51
* Bảng 28: Thực thể `user_points_wallets` ... 52
* Bảng 29: Thực thể `point_transactions` ... 53
* Bảng 30: Thực thể `loyalty_point_batches` ... 54
* Bảng 31: Thực thể `point_reward_rules` ... 56
* Bảng 32: Thực thể `voucher_redemptions` ... 57
* Bảng 33: Thực thể `schema_migrations` ... 57
* Bảng 34: Đặc tả giao diện Trang chủ ... 61
* Bảng 35: Đặc tả giao diện Cửa hàng sản phẩm ... 62
* Bảng 36: Đặc tả giao diện Chi tiết sản phẩm ... 63
* Bảng 37: Đặc tả giao diện Tìm kiếm và lọc sản phẩm ... 64
* Bảng 38: Đặc tả giao diện Giỏ hàng ... 65
* Bảng 39: Đặc tả giao diện Đặt hàng COD ... 66
* Bảng 40: Đặc tả giao diện Lịch sử đơn hàng ... 67
* Bảng 41: Đặc tả giao diện Đăng nhập và Đăng ký ... 69
* Bảng 42: Đặc tả giao diện Quản lý tài khoản ... 70
* Bảng 43: Đặc tả giao diện Admin Dashboard ... 70
* Bảng 44: Đặc tả giao diện Quản lý sản phẩm và biến thể ... 71
* Bảng 45: Đặc tả giao diện Quản lý đơn hàng ... 72
* Bảng 46: Đặc tả giao diện Quản lý kho ... 74
* Bảng 47: Đặc tả giao diện Quản lý voucher ... 75
* Bảng 48: Đặc tả giao diện VAMOS CLUB và Review-to-Earn ... 76
* Bảng 49: Bộ Test Case chức năng Đăng ký và Đăng nhập ... 83
* Bảng 50: Bộ Test Case chức năng Tìm kiếm, Lọc và Giỏ hàng ... 84
* Bảng 51: Bộ Test Case chức năng Đặt hàng COD, Voucher và Hủy đơn ... 84
* Bảng 52: Bộ Test Case chức năng VAMOS CLUB, Bảo mật và Admin ... 85
* Bảng 53: Tổng hợp kết quả kiểm thử tự động đã thực thi thực tế ... 86
<!-- LOT_END -->

<!-- PAGEBREAK -->

# DANH SÁCH THUẬT NGỮ & TỪ VIẾT TẮT

| STT | THUẬT NGỮ | MÔ TẢ |
| :-: | :--- | :--- |
| 1 | **ACID** | Atomicity, Consistency, Isolation, Durability – Bộ tính chất đảm bảo an toàn giao dịch CSDL. |
| 2 | **API** | Application Programming Interface – Giao diện lập trình ứng dụng. |
| 3 | **ASM** | Assignment – Báo cáo đồ án môn học theo chuẩn FPT Polytechnic. |
| 4 | **Bcrypt** | Thuật toán băm mật khẩu một chiều có kèm muối (salt) chống tấn công dò mật khẩu. |
| 5 | **COD** | Cash On Delivery – Phương thức thanh toán tiền mặt khi nhận hàng. |
| 6 | **CSRF** | Cross-Site Request Forgery – Tấn công giả mạo yêu cầu từ trang web khác. |
| 7 | **DDL / DML** | Data Definition Language / Data Manipulation Language – Ngôn ngữ định nghĩa / thao tác dữ liệu SQL. |
| 8 | **ERD** | Entity Relationship Diagram – Sơ đồ thực thể quan hệ cơ sở dữ liệu. |
| 9 | **FEFO** | First Expired, First Out – Nguyên tắc trừ điểm hết hạn sớm nhất trước trong VAMOS CLUB. |
| 10 | **FK / PK** | Foreign Key / Primary Key – Khóa ngoại / Khóa chính trong bảng quan hệ. |
| 11 | **MVC** | Model - View - Controller – Mô hình kiến trúc tách biệt dữ liệu, giao diện và điều khiển. |
| 12 | **RBAC** | Role-Based Access Control – Kiểm soát truy cập dựa trên vai trò (`Guest`, `Customer`, `Admin`). |
| 13 | **SKU** | Stock Keeping Unit – Mã định danh biến thể sản phẩm duy nhất theo `(Sản phẩm, Size, Màu)`. |
| 14 | **SSR** | Server-Side Rendering – Kỹ thuật kết xuất HTML tại máy chủ trước khi trả về trình duyệt. |
| 15 | **UI / UX** | User Interface / User Experience – Giao diện và trải nghiệm người dùng. |
| 16 | **UPDLOCK / ROWLOCK** | Khóa bi quan mức dòng trong SQL Server dùng chống bán vượt tồn kho (overselling). |
| 17 | **VAMOS CLUB** | Phân hệ khách hàng thân thiết, ví điểm, đổi voucher và Review-to-Earn của VAMOS STORE. |

*Bảng 1: Danh sách thuật ngữ và từ viết tắt*

<!-- PAGEBREAK -->

# PHẦN MỞ ĐẦU

## 1. PHÂN TÍCH HIỆN TRẠNG

Trong bối cảnh thương mại điện tử phát triển mạnh mẽ, nhu cầu mua sắm giày dép trực tuyến ngày càng tăng cao ở nhiều nhóm khách hàng từ học sinh, sinh viên đến người đi làm. Tuy nhiên, việc kinh doanh giày dép qua website đặt ra nhiều bài toán nghiệp vụ đặc thù so với các sản phẩm thông thường:

- **Quản lý đa biến thể theo kích cỡ và màu sắc (Size × Màu sắc):** Mỗi mẫu giày thường có nhiều kích cỡ (từ 36 đến 45) và nhiều phối màu. Nếu không quản lý chi tiết theo từng mã biến thể (SKU), cửa hàng dễ gặp sai lệch số lượng tồn kho thực tế giữa các cỡ giày.
- **Nguy cơ bán vượt tồn kho (Overselling):** Khi nhiều khách hàng cùng đặt mua một biến thể có số lượng tồn ít tại cùng thời điểm, hệ thống thiếu cơ chế khóa giao dịch đồng thời có thể ghi nhận đơn hàng vượt quá số lượng thực tế trong kho.
- **Biến động giá bán và tính toàn vẹn lịch sử đơn hàng:** Giá khuyến mãi có thể thay đổi theo từng chiến dịch. Nếu chi tiết đơn hàng chỉ tham chiếu trực tiếp đến giá hiện hành của sản phẩm mà không lưu bản sao dữ liệu (snapshot), lịch sử doanh thu và hóa đơn cũ sẽ bị sai lệch khi giá bán thay đổi.
- **Quy trình thanh toán COD và kiểm soát trạng thái đơn hàng:** Hình thức thanh toán khi nhận hàng (COD) đòi hỏi chuỗi trạng thái rõ ràng từ lúc chờ xác nhận (`PENDING`) đến hoàn tất (`COMPLETED`) hoặc hủy hoàn kho (`CANCELLED`) kèm nhật ký kiểm toán.

Từ các yêu cầu thực tiễn đó, nhóm xây dựng website thương mại điện tử kinh doanh giày dép **VAMOS STORE** nhằm chuẩn hóa trải nghiệm mua sắm cho khách hàng và quy trình vận hành kho, đơn hàng, khuyến mãi cho quản trị viên.

## 2. MỤC ĐÍCH CỦA SẢN PHẨM

- **Đối với khách hàng:** Cung cấp kênh mua sắm giày dép trực tuyến trực quan, hỗ trợ tìm kiếm và lọc sản phẩm theo danh mục, giới tính, kích cỡ, màu sắc, khoảng giá; hiển thị chính xác tình trạng tồn kho theo từng Size/Màu; hỗ trợ giỏ hàng, sổ địa chỉ, đặt hàng COD, áp dụng voucher và tích điểm đổi quà qua phân hệ **VAMOS CLUB**.
- **Đối với quản trị viên cửa hàng:** Cung cấp cổng quản trị tập trung để quản lý danh mục, thương hiệu, sản phẩm, ma trận biến thể SKU, điều chỉnh tồn kho có lưu vết thẻ kho, xử lý đơn hàng theo máy trạng thái, quản lý mã giảm giá, banner và tài khoản khách hàng.

## 3. MỤC TIÊU HỆ THỐNG

- **Mục tiêu chức năng:**
  - Phân tách rõ quyền hạn cho 3 tác nhân: Khách vãng lai (`Guest`), Khách hàng (`Customer`) và Quản trị viên (`Admin`).
  - Triển khai đầy đủ luồng mua sắm khép kín: Duyệt danh mục $\rightarrow$ Chọn biến thể SKU $\rightarrow$ Giỏ hàng $\rightarrow$ Đặt hàng COD $\rightarrow$ Theo dõi / Hủy đơn $\rightarrow$ VAMOS CLUB (Review-to-Earn, ví điểm, đổi voucher).
  - Triển khai đầy đủ nghiệp vụ quản trị trên 30 endpoints quản trị trong `src/routes/admin.routes.js`.
- **Mục tiêu phi chức năng:**
  - Bảo mật xác thực bằng `express-session` và băm mật khẩu `bcryptjs`; chống CSRF; phòng chống SQL Injection bằng truy vấn tham số hóa trên `mssql`.
  - Đảm bảo tính toàn vẹn giao dịch (ACID) khi đặt hàng, hủy đơn hoàn kho và đổi điểm thưởng thông qua Transaction và khóa bi quan `UPDLOCK, ROWLOCK`.
  - Giao diện đáp ứng (responsive) trên máy tính và thiết bị di động với Pug SSR và Tailwind CSS.

## 4. TÍNH NĂNG CƠ BẢN CỦA HỆ THỐNG

- **Nhóm chức năng Khách vãng lai (`Guest`):** Xem trang chủ, banner, danh mục nổi bật; tìm kiếm trực tiếp (`live-search`) và lọc đa tiêu chí; xem chi tiết sản phẩm, bảng size và đánh giá; đăng ký và đăng nhập tài khoản. *(Lưu ý: Chức năng quên mật khẩu hiện mới có thiết kế bảng `password_reset_tokens` và liên kết giao diện, chưa triển khai luồng gửi email runtime).*
- **Nhóm chức năng Khách hàng (`Customer`):** Quản lý hồ sơ cá nhân và sổ địa chỉ (tối đa 1 địa chỉ mặc định); quản lý giỏ hàng cá nhân và danh sách yêu thích (`wishlist_items`); đặt hàng COD có áp dụng voucher giảm giá / miễn phí vận chuyển; xem lịch sử đơn hàng và tự hủy đơn khi ở trạng thái `PENDING`; tham gia **VAMOS CLUB** (xem ví điểm, hạng thành viên, lô điểm FEFO, đổi điểm lấy voucher và viết đánh giá sản phẩm kèm ảnh/video khi đơn đã `COMPLETED`).
- **Nhóm chức năng Quản trị viên (`Admin`):** Dashboard thống kê doanh thu thực tế (`COMPLETED` + `PAID`), cảnh báo biến thể sắp hết hàng (`stock_quantity <= 5`); CRUD danh mục, thương hiệu, sản phẩm, ảnh sản phẩm, biến thể SKU, voucher và banner; điều chỉnh tồn kho kèm lý do vào `inventory_transactions`; xử lý đơn hàng theo máy trạng thái; quản lý và khóa/mở khóa tài khoản khách hàng.

## 5. ĐỐI TƯỢNG SỬ DỤNG

Hệ thống VAMOS STORE chuẩn hóa **3 nhóm đối tượng sử dụng**:
1. **Khách vãng lai (`Guest`):** Người truy cập chưa đăng nhập, xem thông tin và tìm kiếm sản phẩm.
2. **Khách hàng (`Customer`):** Người dùng đã đăng nhập, thực hiện mua hàng COD, quản lý tài khoản và sử dụng các tính năng VAMOS CLUB.
3. **Quản trị viên (`Admin`):** Người quản lý cửa hàng, thực hiện toàn bộ nghiệp vụ vận hành danh mục, kho, đơn hàng, voucher và người dùng. *(Hệ thống không tách vai trò Nhân viên riêng).*

## 6. CÔNG NGHỆ DÙNG ĐỂ PHÁT TRIỂN DỰ ÁN

| Hạng mục | Công nghệ lựa chọn | Vai trò trong hệ thống VAMOS STORE |
| :--- | :--- | :--- |
| **Ngôn ngữ lập trình** | JavaScript (ES6+) | Phát triển toàn bộ logic Backend (Node.js) và tương tác Frontend. |
| **Nền tảng thực thi** | Node.js (v20.x / v24.x) | Môi trường thực thi JavaScript phía máy chủ. |
| **Web Framework** | Express.js 4.x | Định tuyến HTTP, Middleware xác thực/bảo mật và điều phối Controller. |
| **Kiến trúc phần mềm** | Hybrid MVC | Kết hợp 3 tầng (`Home`, `Product`, `Wishlist`), Service (`Loyalty`/`Review`), hỗn hợp Service+DB (`Checkout`/`Account`/`Admin`) và 2 tầng trực tiếp (`Auth`/`Cart`). |
| **Template Engine** | Pug 3.x | Kết xuất HTML phía máy chủ (Server-Side Rendering) với 43 file `.pug`. |
| **CSS Framework** | Tailwind CSS 3.x | Thiết kế giao diện responsive cho Desktop, Tablet và Mobile. |
| **Hệ quản trị CSDL** | Microsoft SQL Server | Lưu trữ dữ liệu quan hệ với **28 bảng vật lý** (27 bảng nghiệp vụ + `schema_migrations`), chạy trên SQL Server 2022 (Docker) / 2025 RTM (kiểm thử cục bộ). |
| **Driver & Bảo mật** | `mssql`, `express-session`, `bcryptjs` | Connection Pool, Transaction, Session cookie và băm mật khẩu an toàn. |
| **Container hóa** | Docker & Docker Compose | Đóng gói dịch vụ `app`, `loyalty-worker` và `mssql` (đã kiểm tra cấu hình). |

*Bảng 2: Tổng hợp công nghệ sử dụng trong dự án VAMOS STORE*

## 7. LẬP KẾ HOẠCH DỰ ÁN

Kế hoạch thực hiện dự án môn học **Dự án Java (JAV102)** được phân công cho 3 thành viên từ ngày **03/11/2026** đến **15/12/2026**. Tính đến thời điểm lập báo cáo (**08/12/2026**), các giai đoạn I–IV đã hoàn thành; giai đoạn V và bảo vệ là **kế hoạch dự kiến**.

| STT | Hạng mục | Người làm | Bắt đầu | Kết thúc | Kết quả |
| :-: | :--- | :--- | :---: | :---: | :--- |
| **I** | **Phân tích yêu cầu** | | | | |
| 1 | Khảo sát bài toán kinh doanh giày dép trực tuyến | Cả nhóm | 03/11/2026 | 05/11/2026 | Hoàn thành |
| 2 | Phân tích tác nhân (`Guest`, `Customer`, `Admin`) | Trần Trung Dũng | 06/11/2026 | 07/11/2026 | Hoàn thành |
| 3 | Xây dựng danh mục Use Case và quy tắc nghiệp vụ | Trần Vĩnh Nhật, Trần Trung Dũng | 07/11/2026 | 08/11/2026 | Hoàn thành |
| **II** | **Thiết kế ứng dụng** | | | | |
| 4 | Thiết kế sơ đồ Use Case tổng quát và chi tiết | Trần Vĩnh Nhật | 09/11/2026 | 10/11/2026 | Hoàn thành |
| 5 | Thiết kế sơ đồ màn hình (Sitemap) | Trần Duy Hoàng Sa | 10/11/2026 | 11/11/2026 | Hoàn thành |
| 6 | Thiết kế cơ sở dữ liệu (ERD) và Từ điển dữ liệu | Trần Trung Dũng | 11/11/2026 | 13/11/2026 | Hoàn thành |
| 7 | Thiết kế Activity Diagram cho các luồng nghiệp vụ | Trần Vĩnh Nhật | 12/11/2026 | 14/11/2026 | Hoàn thành |
| 8 | Thiết kế giao diện và đặc tả thành phần | Trần Duy Hoàng Sa | 13/11/2026 | 15/11/2026 | Hoàn thành |
| **III** | **Thực hiện dự án** | | | | |
| 9 | Khởi tạo cấu trúc mã nguồn và CSDL SQL Server | Trần Trung Dũng | 16/11/2026 | 18/11/2026 | Hoàn thành |
| 10 | Phát triển phân hệ Xác thực, Hồ sơ và Địa chỉ | Trần Trung Dũng | 19/11/2026 | 24/11/2026 | Hoàn thành |
| 11 | Phát triển phân hệ Sản phẩm, Biến thể SKU và Lọc | Trần Vĩnh Nhật | 19/11/2026 | 26/11/2026 | Hoàn thành |
| 12 | Phát triển Giỏ hàng, Voucher, Đặt hàng COD & VAMOS CLUB | Trần Trung Dũng | 25/11/2026 | 30/11/2026 | Hoàn thành |
| 13 | Phát triển phân hệ Admin (Đơn hàng, Kho, Voucher, Banner) | Trần Duy Hoàng Sa | 26/11/2026 | 02/12/2026 | Hoàn thành |
| **IV** | **Kiểm thử** | | | | |
| 14 | Xây dựng kịch bản kiểm thử và chạy Unit/Static Test | Cả nhóm | 03/12/2026 | 08/12/2026 | Hoàn thành (205/205 checks) |
| **V** | **Triển khai & Bảo vệ (Dự kiến)** | | | | |
| 15 | Đóng gói Docker Compose trên môi trường mục tiêu | Trần Duy Hoàng Sa | 09/12/2026 | 11/12/2026 | Dự kiến |
| 16 | Hoàn thiện báo cáo, rà soát và bảo vệ đồ án | Cả nhóm | 11/12/2026 | 17/12/2026 | Dự kiến |

*Bảng 3: Lập kế hoạch dự án VAMOS STORE*

<!-- PAGEBREAK -->

# CHƯƠNG I: CƠ SỞ LÝ THUYẾT

## 1. MÔ HÌNH CLIENT - SERVER

- **Khái niệm:** Client - Server là mô hình kiến trúc mạng phân tán chia hệ thống thành hai thành phần: máy khách (Client) gửi yêu cầu dịch vụ và máy chủ (Server) tiếp nhận, xử lý nghiệp vụ, truy xuất dữ liệu và trả kết quả phản hồi qua giao thức HTTP/HTTPS.
- **Nguyên lý hoạt động:** Trình duyệt phía Client gửi HTTP Request tới địa chỉ máy chủ. Express Server tiếp nhận Request, thực thi kiểm tra phiên, truy vấn SQL Server, kết xuất HTML thông qua Pug và trả HTTP Response về trình duyệt hiển thị.

![Hình 1: Mô hình Client - Server trong ứng dụng web](images/hinh_01_client_server.png)

*Hình 1: Mô hình Client - Server trong ứng dụng web*

- **Ưu điểm và hạn chế:**
  - *Ưu điểm:* Tập trung hóa dữ liệu và logic nghiệp vụ tại máy chủ, dễ kiểm soát bảo mật, đồng bộ dữ liệu trên mọi thiết bị truy cập.
  - *Hạn chế:* Máy chủ có thể bị quá tải nếu lượng truy cập đồng thời tăng cao mà chưa có cơ chế cân bằng tải hoặc tối ưu truy vấn.
- **Lý do lựa chọn:** Phù hợp với hệ thống thương mại điện tử cần bảo mật giá bán, tồn kho và quy trình thanh toán COD ở phía máy chủ.
- **Áp dụng thực tế trong VAMOS STORE:** Ứng dụng chạy theo cơ chế Server-Side Rendering (SSR) tại cổng `3000` (`server.js`), xử lý toàn bộ nghiệp vụ mua hàng, kho và quản trị trên Server trước khi trả HTML về trình duyệt.

## 2. NGÔN NGỮ JAVASCRIPT VÀ NODE.JS

- **Khái niệm:** JavaScript (chuẩn ES6+) là ngôn ngữ lập trình thông dịch bậc cao, hỗ trợ lập trình hướng đối tượng và bất đồng bộ (`Promise`, `async/await`). Node.js là môi trường thực thi JavaScript phía máy chủ xây dựng trên V8 Engine.
- **Nguyên lý hoạt động:** Node.js vận hành theo cơ chế đơn luồng kết hợp vòng lặp sự kiện (Event Loop) và I/O bất đồng bộ không phong tỏa (Non-blocking I/O), cho phép tiếp nhận nhiều kết nối đồng thời trong khi chờ phản hồi từ CSDL.
- **Ưu điểm và hạn chế:**
  - *Ưu điểm:* Dùng chung một ngôn ngữ JavaScript cho cả Backend và Frontend, hệ sinh thái `npm` phong phú, xử lý tác vụ I/O web nhanh.
  - *Hạn chế:* Không phù hợp cho các tác vụ tính toán CPU nặng kéo dài trên luồng chính; cần xử lý lỗi bất đồng bộ chặt chẽ.
- **Lý do lựa chọn:** Đội ngũ phát triển quen thuộc với hệ sinh thái JavaScript, giúp rút ngắn thời gian xây dựng cả server Express và các script tương tác DOM phía trình duyệt.
- **Áp dụng thực tế trong VAMOS STORE:** Toàn bộ tầng xử lý Backend (`src/controllers/`, `src/services/`, `src/repositories/`), worker chạy nền (`src/workers/loyalty.worker.js`) và tập lệnh kiểm thử (`tests/`) được viết bằng JavaScript trên nền Node.js.

## 3. FRAMEWORK EXPRESS.JS

- **Khái niệm:** Express.js là web framework tối giản và linh hoạt dành cho Node.js, cung cấp bộ công cụ xây dựng ứng dụng web SSR và REST API.
- **Nguyên lý hoạt động:** Mỗi yêu cầu HTTP đi qua chuỗi Middleware tuần tự (`helmet`, `session`, `csrf`, `auth`) trước khi được bộ định tuyến (`Router`) chuyển tới hàm Controller tương ứng.
- **Ưu điểm và hạn chế:**
  - *Ưu điểm:* Nhẹ, dễ cấu hình, hỗ trợ Middleware linh hoạt và tích hợp trực tiếp với các Template Engine như Pug.
  - *Hạn chế:* Không áp đặt sẵn cấu trúc thư mục cố định, đòi hỏi nhóm phát triển tự quy ước phân lớp rõ ràng.
- **Lý do lựa chọn:** Phù hợp với quy mô đồ án web thương mại điện tử, cho phép kiểm soát chặt chẽ từng tầng bảo mật và luồng xử lý.
- **Áp dụng thực tế trong VAMOS STORE:** `src/app.js` cấu hình 11 tệp định tuyến trong `src/routes/` (gồm khu vực công khai, tài khoản khách hàng, VAMOS CLUB và 30 endpoints quản trị trong `admin.routes.js`).

## 4. MÔ HÌNH MVC VÀ KIẾN TRÚC HYBRID MVC

- **Khái niệm:** MVC (Model - View - Controller) là mẫu kiến trúc chia tách ứng dụng thành ba phần: Model (dữ liệu và logic nghiệp vụ), View (giao diện hiển thị) và Controller (tiếp nhận yêu cầu và điều phối).

![Hình 2: Mô hình kiến trúc MVC](images/hinh_02_mvc.png)

*Hình 2: Mô hình kiến trúc MVC*

- **Nguyên lý hoạt động:** Client gửi yêu cầu tới Route/Controller. Controller gọi tầng nghiệp vụ hoặc truy xuất dữ liệu từ CSDL, sau đó truyền dữ liệu sang View (Pug) để kết xuất giao diện HTML trả về cho người dùng.

![Hình 3: Luồng xử lý một Request trong kiến trúc ứng dụng](images/hinh_03_mvc_flow.png)

*Hình 3: Luồng xử lý một Request trong kiến trúc ứng dụng*

- **Ưu điểm và hạn chế:**
  - *Ưu điểm:* Tách biệt giao diện khỏi logic xử lý, dễ bảo trì và phân công công việc giữa các thành viên.
  - *Hạn chế:* Nếu không kiểm soát tốt, Controller dễ phình to hoặc truy xuất CSDL không đồng nhất giữa các phân hệ.
- **Lý do lựa chọn:** Đáp ứng tốt yêu cầu tách biệt giao diện Pug và logic SQL Server trong Node.js/Express.
- **Áp dụng thực tế trong VAMOS STORE (Hybrid MVC):** Hệ thống thực tế vận hành theo kiến trúc **Hybrid MVC** phù hợp độ phức tạp từng phân hệ (không đồng nhất 5 tầng ở mọi route):
  - **Mô hình 3 tầng (`Controller -> Service -> Repository -> DB`):** `HomeController`, `ProductController`, `WishlistController`.
  - **Mô hình qua Service (`Controller -> Service -> DB`):** `LoyaltyController` (`LoyaltyService`, `ReviewService`).
  - **Mô hình hỗn hợp (`Controller -> Service` kết hợp `database.js`):** `CheckoutController`, `AccountController`, `AdminController`.
  - **Mô hình 2 tầng trực tiếp (`Controller -> DB`):** `AuthController`, `CartController`.

![Hình 4: Cấu trúc tầng thực tế trong VAMOS STORE](images/hinh_04_mvc_layers.png)

*Hình 4: Cấu trúc tầng thực tế trong VAMOS STORE*

## 5. TEMPLATE ENGINE PUG

- **Khái niệm:** Pug là Template Engine hỗ trợ kết xuất HTML phía máy chủ dựa trên cú pháp thụt lề gọn nhẹ, loại bỏ thẻ đóng mở rườm rà.
- **Nguyên lý hoạt động:** Express truyền dữ liệu JSON từ Controller vào tệp `.pug`. Bộ biên dịch Pug thực hiện nội suy biến, vòng lặp, điều kiện và kế thừa layout (`extends`, `block`, `include`) để sinh mã HTML hoàn chỉnh.
- **Ưu điểm và hạn chế:**
  - *Ưu điểm:* Tái sử dụng bố cục header/footer/sidebar dễ dàng, tự động escape dữ liệu xuất ra (`#{}`) giúp hạn chế lỗi XSS.
  - *Hạn chế:* Nhạy cảm với lỗi thụt lề khoảng trắng/tab nếu không có bước kiểm tra cú pháp tự động.
- **Lý do lựa chọn:** Hỗ trợ SSR nhanh, thân thiện với SEO trang sản phẩm giày và tích hợp tự nhiên với Express.js.
- **Áp dụng thực tế trong VAMOS STORE:** Hệ thống sử dụng **43 tệp `.pug`** trong `src/views/` (gồm layouts, partials và các trang Guest, Customer, Admin), được kiểm tra cú pháp 100% bằng `tests/validate_pug.js`.

## 6. CSS FRAMEWORK TAILWIND CSS

- **Khái niệm:** Tailwind CSS là CSS Framework theo hướng Utility-First, cung cấp các lớp CSS nguyên tử để thiết kế giao diện trực tiếp trên HTML/Pug.
- **Nguyên lý hoạt động:** Công cụ Tailwind CLI quét toàn bộ tệp `.pug` và `.js` để biên dịch ra tệp CSS tối giản chỉ chứa các lớp thực sự được sử dụng.
- **Ưu điểm và hạn chế:**
  - *Ưu điểm:* Xây dựng giao diện responsive nhanh với các breakpoint (`sm`, `md`, `lg`), đồng bộ bảng màu và khoảng cách.
  - *Hạn chế:* Chuỗi class trên thẻ HTML có thể dài nếu không gom nhóm component hợp lý.
- **Lý do lựa chọn:** Giúp nhóm thiết kế nhanh các giao diện cửa hàng, giỏ hàng, bảng quản trị Admin và màn hình VAMOS CLUB trên cả Desktop và Mobile.
- **Áp dụng thực tế trong VAMOS STORE:** Biên dịch từ `src/public/css/input.css` sang `src/public/css/style.css`, phục vụ toàn bộ layout storefront và trang quản trị.

## 7. CƠ SỞ DỮ LIỆU MICROSOFT SQL SERVER

- **Khái niệm:** Microsoft SQL Server là hệ quản trị cơ sở dữ liệu quan hệ (RDBMS) hỗ trợ chuẩn T-SQL, giao dịch ACID, khóa mức dòng và chỉ mục nâng cao.
- **Nguyên lý hoạt động:** Dữ liệu được tổ chức thành các bảng có khóa chính (PK), khóa ngoại (FK), ràng buộc kiểm tra (CHECK) và chỉ mục (Index). Các truy vấn được thực thi thông qua Connection Pool và Transaction để đảm bảo tính nhất quán.
- **Ưu điểm và hạn chế:**
  - *Ưu điểm:* Cơ chế khóa bi quan (`UPDLOCK, ROWLOCK`) và `Filtered Unique Index` rất mạnh cho bài toán giữ tồn kho và dữ liệu duy nhất có điều kiện.
  - *Hạn chế:* Tiêu tốn tài nguyên bộ nhớ nhiều hơn các hệ CSDL nhẹ khi chạy container cục bộ.
- **Lý do lựa chọn:** Phù hợp với bài toán quản lý tồn kho giày theo biến thể SKU, lưu vết thẻ kho và xử lý giao dịch đặt hàng COD an toàn.
- **Áp dụng thực tế trong VAMOS STORE:** Schema chính thức gồm **28 bảng vật lý** (233 cột, 36 FK, 58 CHECK, 62 Indexes), triển khai trên SQL Server 2022 trong `docker-compose.yml` và kiểm thử trên SQL Server 2025 RTM cục bộ.

## 8. CƠ CHẾ XÁC THỰC SESSION VÀ BẢO MẬT BCRYPT

- **Khái niệm:** Session-based Authentication lưu trạng thái phiên đăng nhập ở phía máy chủ và cấp cho trình duyệt một `Session ID` qua cookie bảo mật (`HttpOnly`, `SameSite`). Bcrypt là hàm băm mật khẩu một chiều có tích hợp muối ngẫu nhiên (salt).
- **Nguyên lý hoạt động:** Khi đăng ký, mật khẩu gốc được băm bằng `bcryptjs` (`salt rounds = 10`) trước khi lưu vào `users.password_hash`. Khi đăng nhập thành công, hệ thống tạo mới/tái sinh session (`req.session.regenerate`) để chống tấn công Session Fixation.
- **Ưu điểm và hạn chế:**
  - *Ưu điểm:* Máy chủ chủ động thu hồi phiên ngay khi khóa tài khoản (`status = 'locked'`) hoặc đăng xuất; mật khẩu không thể giải mã ngược.
  - *Hạn chế:* Cần lưu trữ session tập trung (hoặc store phù hợp) nếu mở rộng chạy nhiều máy chủ song song.
- **Lý do lựa chọn:** Đơn giản, an toàn cho ứng dụng SSR đa trang và hỗ trợ kiểm soát quyền tức thì theo vai trò `CUSTOMER` / `ADMIN`.
- **Áp dụng thực tế trong VAMOS STORE:** Cấu hình trong `src/middlewares/auth.middleware.js`, `src/middlewares/csrf.middleware.js` và `src/controllers/auth.controller.js`.

## 9. CÔNG NGHỆ DOCKER VÀ DOCKER COMPOSE

- **Khái niệm:** Docker là nền tảng đóng gói ứng dụng và môi trường phụ thuộc thành các Container độc lập; Docker Compose cho phép định nghĩa và khởi chạy đồng thời nhiều container qua tệp YAML.
- **Nguyên lý hoạt động:** `Dockerfile` đóng gói mã nguồn Node.js theo mô hình multi-stage (`builder` và `runner` chạy bằng user `node` không đặc quyền). `docker-compose.yml` điều phối các dịch vụ `app`, `loyalty-worker` và `mssql` kết nối qua mạng nội bộ.
- **Ưu điểm và hạn chế:**
  - *Ưu điểm:* Đồng nhất môi trường giữa máy phát triển và máy chủ triển khai, tách biệt dịch vụ web, worker nền và CSDL.
  - *Hạn chế:* Cần cài đặt Docker Engine và cấu hình biến môi trường đầy đủ trước khi khởi chạy.
- **Lý do lựa chọn:** Giúp chuẩn hóa quá trình đóng gói ứng dụng Node.js + SQL Server 2022 + Worker chạy nền VAMOS CLUB.
- **Áp dụng thực tế trong VAMOS STORE:** Đã cấu hình sẵn `Dockerfile` và `docker-compose.yml` trong thư mục gốc dự án (tuy nhiên quá trình chạy Docker thực tế trên máy hiện tại chưa được kiểm chứng do chưa cài Docker CLI).

<!-- PAGEBREAK -->

# CHƯƠNG II: PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG

## 1. PHÂN TÍCH NGHIỆP VỤ

Hệ thống VAMOS STORE phân tách rõ nghiệp vụ theo 3 tác nhân chính (`Guest`, `Customer`, `Admin`) phù hợp với hệ thống định tuyến và middleware phân quyền trong mã nguồn.

### 1.1. Nghiệp vụ của Khách vãng lai (Guest)

- **Duyệt trang chủ và sản phẩm:** Xem banner sự kiện, sản phẩm nổi bật, sản phẩm mới nhất và danh mục giày.
- **Tìm kiếm và lọc đa tiêu chí:** Tìm theo từ khóa (`q` / live-search), lọc theo danh mục (`cat`), đối tượng (`gender`), kích cỡ (`size`), màu sắc (`color`), khoảng giá (`minPrice`, `maxPrice`) và sắp xếp.
- **Xem chi tiết sản phẩm:** Xem thư viện ảnh, bảng quy đổi size, tình trạng tồn kho từng biến thể Size × Màu sắc và các đánh giá đã được duyệt.
- **Đăng ký và đăng nhập:** Đăng ký tài khoản mới (tự động tạo giỏ hàng 1:1 và ví điểm VAMOS CLUB) hoặc đăng nhập bằng email và mật khẩu. *(Chức năng quên mật khẩu hiện mới có thiết kế bảng `password_reset_tokens` và liên kết giao diện, chưa triển khai luồng gửi email runtime).*

### 1.2. Nghiệp vụ của Khách hàng thành viên (Customer)

- **Kế thừa quyền Guest:** Xem, tìm kiếm, lọc và xem chi tiết sản phẩm.
- **Quản lý hồ sơ và sổ địa chỉ:** Cập nhật thông tin cá nhân, đổi mật khẩu, thêm/sửa/xóa địa chỉ nhận hàng và đặt địa chỉ mặc định.
- **Quản lý giỏ hàng và yêu thích:** Thêm biến thể SKU vào giỏ hàng cá nhân (`carts`/`cart_items`), cập nhật số lượng (tối đa 10 đôi/mặt hàng bán lẻ), xóa sản phẩm; thêm/bỏ sản phẩm yêu thích (`wishlist_items`).
- **Đặt hàng thanh toán COD:** Chọn địa chỉ giao hàng, áp dụng voucher (giảm %, giảm tiền hoặc miễn phí vận chuyển), kiểm tra tổng tiền và xác nhận đặt hàng.
- **Theo dõi và hủy đơn hàng:** Xem lịch sử đơn hàng, chi tiết snapshot đơn hàng và tự hủy đơn khi trạng thái còn `PENDING` (hệ thống tự động hoàn tồn kho và lượt dùng voucher).
- **VAMOS CLUB và Review-to-Earn:** Xem số dư điểm, hạng thành viên theo chu kỳ 12 tháng, lô điểm hết hạn FEFO 365 ngày; đổi điểm lấy voucher (`point_reward_rules`, `voucher_redemptions`); viết đánh giá sản phẩm kèm ảnh/video sau khi đơn đạt `COMPLETED` để nhận thưởng 100–300 điểm.

### 1.3. Nghiệp vụ của Quản trị viên (Admin)

- **Bảng điều khiển (Dashboard):** Theo dõi doanh thu thực tế (đơn `COMPLETED` và `PAID`), số lượng đơn theo trạng thái, Top sản phẩm bán chạy và cảnh báo biến thể sắp hết hàng (`stock_quantity <= 5`).
- **Quản lý danh mục, thương hiệu và banner:** Thêm, sửa, bật/tắt hiển thị danh mục, thương hiệu và banner trang chủ.
- **Quản lý sản phẩm và biến thể SKU:** Tạo/sửa sản phẩm cha, quản lý ảnh sản phẩm (`is_primary = 1`), cấu hình ma trận biến thể `Size × Color × SKU`.
- **Quản lý tồn kho (Thẻ kho):** Điều chỉnh tăng/giảm số lượng tồn theo từng SKU kèm lý do bắt buộc và ghi nhận vào `inventory_transactions`.
- **Vận hành đơn hàng:** Chuyển đổi trạng thái đơn hàng theo máy trạng thái (`PENDING -> CONFIRMED -> PROCESSING -> SHIPPING -> COMPLETED` hoặc `CANCELLED` kèm hoàn kho tự động).
- **Quản lý voucher và khách hàng:** Tạo/cập nhật mã giảm giá, theo dõi lượt sử dụng; xem danh sách khách hàng và khóa/mở khóa tài khoản `CUSTOMER` (chặn khóa tài khoản `ADMIN`).

### 1.4. Ma trận phân quyền các tác nhân

| Phân hệ / Nghiệp vụ | Khách vãng lai (Guest) | Khách hàng (Customer) | Quản trị viên (Admin) |
| :--- | :---: | :---: | :---: |
| Xem trang chủ, tìm kiếm, lọc sản phẩm | Cho phép | Cho phép | Cho phép |
| Xem chi tiết sản phẩm, kiểm tra tồn kho SKU | Cho phép | Cho phép | Cho phép |
| Đăng ký / Đăng nhập tài khoản | Cho phép | Cho phép | Cho phép |
| Quản lý giỏ hàng & Danh sách yêu thích | Không | Toàn quyền | Không |
| Quản lý hồ sơ cá nhân & Sổ địa chỉ | Không | Toàn quyền (Cá nhân) | Không |
| Đặt hàng COD & Áp dụng Voucher | Không | Toàn quyền | Không |
| Theo dõi & Hủy đơn hàng ở trạng thái `PENDING` | Không | Đơn cá nhân | Toàn bộ đơn hàng |
| VAMOS CLUB (Ví điểm, Đổi quà, Review-to-Earn) | Không | Toàn quyền (Cá nhân) | Xem/Cấu hình |
| Quản lý Danh mục, Thương hiệu, Banner, Sản phẩm, SKU | Không | Không | Toàn quyền |
| Quản lý Tồn kho, Xử lý đơn hàng, Voucher, Khách hàng | Không | Không | Toàn quyền |

*Bảng 4: Ma trận phân quyền các tác nhân trong VAMOS STORE*

## 2. THIẾT KẾ HỆ THỐNG

### 2.1. Use Case

Hệ thống VAMOS STORE gồm **14 Use Case nghiệp vụ cốt lõi (`UC01`–`UC14`)** cùng phân hệ mở rộng **VAMOS CLUB (`UC-LOY-01`, `UC-LOY-02`)**:

![Hình 5: Sơ đồ Use Case tổng quát VAMOS STORE](images/hinh_05_use_case_tong_quat.png)

*Hình 5: Sơ đồ Use Case tổng quát VAMOS STORE*

![Hình 6: Sơ đồ Use Case chi tiết Đặt hàng COD](images/hinh_06_use_case_mua_hang.png)

*Hình 6: Sơ đồ Use Case chi tiết Đặt hàng COD*

![Hình 7: Sơ đồ Use Case chi tiết Quản trị Admin](report/HO_SO_BAO_CAO_PHAN_TICH_THIET_KE_VAMOS_STORE/02_HINH_ANH_BAO_CAO/01_USE_CASE/03_USE_CASE_QUAN_TRI_ADMIN.png)

*Hình 7: Sơ đồ Use Case chi tiết Quản trị Admin*

#### Đặc tả các Use Case trọng tâm và đối chiếu mã nguồn

- **UC01 & UC02 – Đăng ký và Đăng nhập (`auth.routes.js` $
ightarrow$ `AuthController`):**
  - *Actor:* `Guest`.
  - *Tiền điều kiện:* Người dùng chưa đăng nhập; tài khoản không ở trạng thái `locked` (đối với đăng nhập).
  - *Luồng chính:* Nhập họ tên, email, mật khẩu $
ightarrow$ Kiểm tra hợp lệ (`validator.js`) $
ightarrow$ Băm mật khẩu (`bcryptjs`) / Đối chiếu hash $
ightarrow$ Tạo/tái sinh Session (`req.session.regenerate`) và khởi tạo giỏ hàng + ví điểm nếu đăng ký mới.
  - *Luồng thay thế / Ngoại lệ:* Email đã tồn tại (HTTP 400); sai mật khẩu hoặc tài khoản bị khóa (tăng `failed_login_attempts`, khóa tạm thời nếu vượt ngưỡng); trả về trang đăng nhập kèm thông báo lỗi.
  - *Hậu điều kiện:* Phiên làm việc hợp lệ được lưu trên máy chủ, điều hướng về trang chủ hoặc `/admin`.
- **UC05 & UC06 – Tìm kiếm, Lọc sản phẩm và Quản lý giỏ hàng (`product.routes.js`, `cart.routes.js` $
ightarrow$ `ProductController`, `CartController`):**
  - *Actor:* `Guest` (UC05), `Customer` (UC06).
  - *Tiền điều kiện:* Với UC06, người dùng đã đăng nhập với vai trò `CUSTOMER` và biến thể còn tồn kho (`stock_quantity > 0`).
  - *Luồng chính:* Lọc sản phẩm qua `ProductService`/`ProductRepository` $
ightarrow$ Chọn Size/Màu $
ightarrow$ Thêm vào giỏ (`cart_items`), kiểm tra không vượt tồn kho và giới hạn bán lẻ.
  - *Ngoại lệ:* Biến thể hết hàng hoặc vượt tồn kho $
ightarrow$ từ chối thêm và hiển thị cảnh báo.
  - *Hậu điều kiện:* Dòng sản phẩm được cập nhật vào `cart_items`.
- **UC07 – Đặt hàng COD (`checkout.routes.js` $
ightarrow$ `CheckoutController` + `OrderService`):**
  - *Actor:* `Customer`.
  - *Tiền điều kiện:* Đã đăng nhập `CUSTOMER`, giỏ hàng có ít nhất 1 sản phẩm hợp lệ, có địa chỉ nhận hàng.
  - *Luồng chính:* Chọn địa chỉ $
ightarrow$ Áp mã voucher (tùy chọn) $
ightarrow$ Mở Transaction SQL Server $
ightarrow$ Khóa dòng biến thể (`WITH (UPDLOCK, ROWLOCK)`) $
ightarrow$ Kiểm tra tồn kho và trừ kho $
ightarrow$ Tạo bản ghi `orders`, `order_items` (lưu snapshot), `order_status_histories`, `inventory_transactions`, `voucher_usages` $
ightarrow$ Xóa `cart_items` $
ightarrow$ Commit.
  - *Ngoại lệ:* Hết hàng đồng thời hoặc voucher hết lượt $
ightarrow$ Rollback toàn bộ Transaction, thông báo lỗi.
  - *Hậu điều kiện:* Đơn hàng mới ở trạng thái `PENDING`, tồn kho đã trừ chính xác.
- **UC08 & UC09 – Theo dõi và Hủy đơn hàng (`account.routes.js` $
ightarrow$ `AccountController` + `OrderService`):**
  - *Actor:* `Customer`.
  - *Luồng chính:* Xem danh sách/chi tiết đơn hàng $
ightarrow$ Nếu `order_status = 'PENDING'`, khách có thể nhấn Hủy đơn $
ightarrow$ Transaction cập nhật `CANCELLED`, hoàn trả `stock_quantity` và lượt dùng voucher.
  - *Ngoại lệ:* Đơn đã chuyển sang `CONFIRMED` trở đi $
ightarrow$ từ chối hủy (HTTP 400).
- **UC10–UC14 – Quản trị vận hành Admin (`admin.routes.js` $
ightarrow$ `AdminController` + `OrderService`):**
  - *Actor:* `Admin` (`requireAdmin`).
  - *Luồng chính:* Quản lý sản phẩm/SKU (`UC10`), điều chỉnh tồn kho kèm lý do kiểm toán (`UC11`), chuyển trạng thái đơn hàng theo máy trạng thái chuẩn hoặc hủy hoàn kho (`UC12`), quản lý voucher (`UC13`), quản lý tài khoản và banner (`UC14`).
- **UC-LOY-01 & UC-LOY-02 – VAMOS CLUB và Review-to-Earn (`loyalty.routes.js` $
ightarrow$ `LoyaltyController` + `LoyaltyService` + `ReviewService`):**
  - *Actor:* `Customer`.
  - *Luồng chính:* Đổi điểm lấy voucher theo nguyên tắc trừ lô điểm hết hạn sớm nhất (FEFO 365 ngày) trong Transaction; gửi đánh giá kèm tối đa 5 ảnh cho đơn `COMPLETED` để nhận thưởng điểm vào `user_points_wallets`.

| Mã UC | Tên Use Case | Tác nhân | Route thực tế | Controller / Service |
| :---: | :--- | :--- | :--- | :--- |
| UC01 | Đăng ký tài khoản | Guest | `GET/POST /auth/register` | `AuthController` |
| UC02 | Đăng nhập / Đăng xuất | Guest, Customer, Admin | `GET/POST /auth/login`, `POST /auth/logout` | `AuthController` |
| UC03 | Khôi phục mật khẩu | Guest | *Chỉ mới thiết kế DDL* | *Chưa triển khai runtime* |
| UC04 | Quản lý hồ sơ & Địa chỉ | Customer | `/account/profile`, `/account/addresses` | `AccountController` |
| UC05 | Xem, tìm kiếm & lọc sản phẩm | Guest, Customer | `GET /`, `GET /products`, `/products/:slug` | `HomeController`, `ProductController`, `ProductService` |
| UC06 | Quản lý giỏ hàng & Yêu thích | Customer | `/cart/*`, `/wishlist/*` | `CartController`, `WishlistController` |
| UC07 | Đặt hàng COD & Áp voucher | Customer | `GET/POST /checkout`, `/checkout/success/:id` | `CheckoutController`, `OrderService` |
| UC08 | Tra cứu & Theo dõi đơn hàng | Customer | `GET /account/orders`, `/account/orders/:id` | `AccountController` |
| UC09 | Hủy đơn hàng (`PENDING`) | Customer | `POST /account/orders/:id/cancel` | `AccountController`, `OrderService` |
| UC10–UC14 | Quản trị Sản phẩm, Kho, Đơn, Voucher, User, Banner | Admin | `/admin/*` (30 endpoints) | `AdminController`, `OrderService` |
| UC-LOY | Ví điểm VAMOS CLUB & Đánh giá nhận điểm | Customer | `/account/rewards`, `/account/orders/:id/reviews` | `LoyaltyController`, `LoyaltyService`, `ReviewService` |

*Bảng 5: Đối chiếu Use Case với Route và Controller thực tế*

### 2.2. Sitemap

Sơ đồ điều hướng màn hình của VAMOS STORE được phân tách theo 3 phân khu truy cập rõ ràng:

![Hình 8: Sơ đồ điều hướng màn hình (Sitemap) VAMOS STORE](images/hinh_08_sitemap.png)

*Hình 8: Sơ đồ điều hướng màn hình (Sitemap) VAMOS STORE*

- **Phân khu Guest (Công khai):** Gồm Trang chủ (`/`), Cửa hàng sản phẩm (`/products`), Chi tiết sản phẩm (`/products/:slug`), Trang thông tin (`/about`, `/categories`, `/promotions`, `/policy`), Đăng nhập (`/auth/login`) và Đăng ký (`/auth/register`).
- **Phân khu Customer (Bảo vệ bởi `requireCustomer`):** Gồm Giỏ hàng (`/cart`), Đặt hàng COD (`/checkout`, `/checkout/success/:orderCode`), Hồ sơ cá nhân (`/account/profile`), Sổ địa chỉ (`/account/addresses`), Danh sách yêu thích (`/account/wishlist`), Lịch sử & chi tiết đơn hàng (`/account/orders`, `/account/orders/:id`) và Trung tâm VAMOS CLUB (`/account/rewards`).
- **Phân khu Admin (Bảo vệ bởi `requireAdmin`):** Gồm Dashboard (`/admin`), Quản lý sản phẩm & SKU (`/admin/products`), Danh mục & Thương hiệu (`/admin/categories`), Tồn kho & Lịch sử thẻ kho (`/admin/inventory`, `/admin/inventory/history`), Đơn hàng (`/admin/orders`, `/admin/orders/:id`), Voucher (`/admin/vouchers`), Khách hàng (`/admin/customers`, `/admin/customers/:id`) và Banner (`/admin/banners`).

### 2.3. Mô hình thực thể quan hệ (ERD)

Cơ sở dữ liệu VAMOS STORE được thiết kế trên Microsoft SQL Server gồm **20 bảng thương mại điện tử lõi** ở giai đoạn phân tích ban đầu và mở rộng hoàn chỉnh lên **28 bảng vật lý (233 cột, 36 khóa ngoại, 58 ràng buộc CHECK, 62 chỉ mục)** sau khi tích hợp phân hệ VAMOS CLUB, Review-to-Earn và bảng quản trị migration (`schema_migrations`).

![Hình 9: Mô hình thực thể quan hệ tổng thể (28 bảng vật lý) - VAMOS STORE](docs/BAO_CAO_CSDL/images/H17_ERD_FULL_ALL_TABLES.png)

*Hình 9: Mô hình thực thể quan hệ tổng thể (28 bảng vật lý) - VAMOS STORE*

![Hình 10: Sơ đồ ERD phân hệ Tài khoản, Sản phẩm - Kho hàng và Đơn hàng](docs/BAO_CAO_CSDL/images/H04_ERD_PRODUCT_INVENTORY.png)

*Hình 10: Sơ đồ ERD phân hệ Sản phẩm và Kho hàng*

![Hình 11: Sơ đồ ERD phân hệ Giỏ hàng, Đơn hàng và Khuyến mãi](docs/BAO_CAO_CSDL/images/H05_ERD_CART_ORDER.png)

*Hình 11: Sơ đồ ERD phân hệ Giỏ hàng, Đơn hàng và Khuyến mãi*

![Hình 12: Sơ đồ ERD phân hệ VAMOS CLUB và Review-to-Earn](docs/BAO_CAO_CSDL/images/H11_ERD_VAMOS_CLUB.png)

*Hình 12: Sơ đồ ERD phân hệ VAMOS CLUB và Review-to-Earn*

**Giải thích quan hệ và ràng buộc toàn vẹn:**
- **Quan hệ 1 : 1 (`users` – `carts`, `users` – `user_points_wallets`):** Mỗi khách hàng có tối đa 1 giỏ hàng (`UNIQUE(user_id)`) và 1 ví điểm (`PK = FK = user_id`).
- **Quan hệ 1 : N:** Một sản phẩm có nhiều ảnh (`product_images`) và nhiều biến thể (`product_variants`); một đơn hàng có nhiều dòng chi tiết (`order_items`) và lịch sử trạng thái (`order_status_histories`); một ví điểm có nhiều giao dịch (`point_transactions`) và lô điểm (`loyalty_point_batches`).
- **Quan hệ N : N:** Thể hiện thông qua các bảng trung gian như `product_variants` (liên kết `products` × `sizes` × `colors` kèm `UQ(product_id, size_id, color_id)`), `wishlist_items` (`users` × `products`), `voucher_usages` (`vouchers` × `users`).
- **Toàn vẹn dữ liệu:** Sử dụng 36 khóa ngoại (`13 CASCADE`, `21 NO ACTION`, `2 SET NULL`), 58 ràng buộc `CHECK` (giá bán `sale_price < base_price`, `stock_quantity >= 0`, `quantity > 0`, enum trạng thái) và 6 `Filtered Unique Index` (chỉ 1 địa chỉ mặc định/user, chỉ 1 ảnh chính/sản phẩm).

Dưới đây là đặc tả chi tiết **đầy đủ 28 bảng vật lý** trích từ từ điển dữ liệu thực tế (`DATA_DICTIONARY.md`):

#### 2.3.1. Nhóm Tài khoản, Phân quyền và Sổ địa chỉ (3 bảng)

**Thực thể `users`:** Lưu trữ thông tin tài khoản khách hàng và quản trị viên (`CUSTOMER`, `ADMIN`) kèm mật khẩu băm Bcrypt.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng định danh người dùng. |
| `full_name` | `NVARCHAR(100)` | NOT NULL |  | Họ và tên đầy đủ của người dùng. |
| `email` | `NVARCHAR(150)` | NOT NULL | **UQ** | Địa chỉ email đăng nhập duy nhất. |
| `password_hash` | `NVARCHAR(255)` | NOT NULL |  | Chuỗi băm mật khẩu an toàn bằng Bcrypt (`bcryptjs`). |
| `phone` | `NVARCHAR(20)` | NULL |  | Số điện thoại cá nhân (tùy chọn `NULL`). |
| `role` | `NVARCHAR(20)` | NOT NULL |  | Vai trò phân quyền hệ thống: `CUSTOMER` hoặc `ADMIN`. (Mặc định: `'CUSTOMER'`) |
| `status` | `NVARCHAR(20)` | NOT NULL |  | Trạng thái tài khoản: `active` hoặc `locked`. (Mặc định: `'active'`) |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm đăng ký tài khoản (UTC). (Mặc định: `sysutcdatetime()`) |
| `updated_at` | `DATETIME2` | NOT NULL |  | Thời điểm cập nhật hồ sơ cuối cùng (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 6: Thực thể `users`*

**Thực thể `addresses`:** Sổ địa chỉ giao hàng của từng khách hàng; có filtered unique index đảm bảo tối đa 1 địa chỉ mặc định.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng định danh bản ghi địa chỉ. |
| `user_id` | `INT` | NOT NULL | **FK** -> `users.id` (`ON DELETE CASCADE`) | Khóa ngoại tham chiếu `users.id` (chủ sở hữu địa chỉ). |
| `recipient_name` | `NVARCHAR(100)` | NOT NULL |  | Họ và tên người nhận hàng tại địa chỉ này. |
| `phone` | `NVARCHAR(20)` | NOT NULL |  | Số điện thoại liên hệ khi giao hàng. |
| `province` | `NVARCHAR(100)` | NOT NULL |  | Tỉnh / Thành phố. |
| `district` | `NVARCHAR(100)` | NOT NULL |  | Quận / Huyện. |
| `ward` | `NVARCHAR(100)` | NOT NULL |  | Phường / Xã. |
| `detail_address` | `NVARCHAR(255)` | NOT NULL |  | Số nhà, tên đường hoặc chi tiết địa chỉ cụ thể. |
| `is_default` | `BIT` | NOT NULL |  | Cờ đánh dấu địa chỉ mặc định (`1` = mặc định); tối đa 1 bản ghi/user nhờ filtered unique index. (Mặc định: `0`) |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm tạo bản ghi theo giờ UTC (`SYSUTCDATETIME()`). (Mặc định: `sysutcdatetime()`) |
| `updated_at` | `DATETIME2` | NOT NULL |  | Thời điểm cập nhật cuối cùng theo giờ UTC. (Mặc định: `sysutcdatetime()`) |

*Bảng 7: Thực thể `addresses`*

**Thực thể `password_reset_tokens`:** Lưu token đặt lại mật khẩu dạng hash (`SHA-256`), hiện tồn tại trong schema nhưng chưa gắn mã xử lý runtime.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của yêu cầu đặt lại mật khẩu. |
| `user_id` | `INT` | NOT NULL | **FK** -> `users.id` (`ON DELETE CASCADE`) | Khóa ngoại tham chiếu `users.id` (`ON DELETE CASCADE`). |
| `token_hash` | `NVARCHAR(255)` | NOT NULL | **UQ** | Mã token khôi phục đã băm (chỉ lưu hash, không lưu plaintext). |
| `expires_at` | `DATETIME2` | NOT NULL |  | Thời điểm hết hạn token (UTC). |
| `used_at` | `DATETIME2` | NULL |  | Thời điểm token đã được sử dụng (`NULL` nếu chưa dùng). |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm sinh token (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 8: Thực thể `password_reset_tokens`*

#### 2.3.2. Nhóm Danh mục và Sản phẩm Giày dép (7 bảng)

**Thực thể `categories`:** Phân loại dòng giày (Sneaker, Running, Boots, Accessories...) phục vụ điều hướng và lọc catalog.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng định danh danh mục. |
| `name` | `NVARCHAR(100)` | NOT NULL |  | Tên danh mục giày dép (duy nhất). |
| `slug` | `NVARCHAR(120)` | NOT NULL | **UQ** | Định danh URL duy nhất của danh mục. |
| `description` | `NVARCHAR(MAX)` | NULL |  | Mô tả danh mục sản phẩm. |
| `is_active` | `BIT` | NOT NULL |  | Cờ kích hoạt hiển thị danh mục (`1` = hoạt động). (Mặc định: `1`) |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm tạo danh mục (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 9: Thực thể `categories`*

**Thực thể `brands`:** Thương hiệu giày (Nike, Adidas, New Balance...) gán tùy chọn qua khóa ngoại `ON DELETE SET NULL`.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng định danh thương hiệu. |
| `name` | `NVARCHAR(100)` | NOT NULL |  | Tên thương hiệu giày (duy nhất). |
| `slug` | `NVARCHAR(120)` | NOT NULL | **UQ** | Chuỗi định danh thân thiện URL của thương hiệu (duy nhất). |
| `description` | `NVARCHAR(MAX)` | NULL |  | Mô tả chi tiết về thương hiệu. |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm tạo bản ghi thương hiệu (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 10: Thực thể `brands`*

**Thực thể `sizes`:** Bảng tra chuẩn kích cỡ giày (`36`–`43`...) kèm `display_order` để sắp xếp thứ tự hiển thị.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng định danh kích cỡ giày. |
| `size_name` | `NVARCHAR(20)` | NOT NULL | **UQ** | Tên kích cỡ duy nhất (VD: `38`, `39`, `40`, `41`). |
| `display_order` | `INT` | NOT NULL |  | Số thứ tự dùng để sắp xếp kích cỡ tăng dần trên giao diện. (Mặc định: `0`) |

*Bảng 11: Thực thể `sizes`*

**Thực thể `colors`:** Bảng tra màu sắc sản phẩm kèm mã màu `hex_code` phục vụ hiển thị swatch.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng định danh màu sắc. |
| `color_name` | `NVARCHAR(50)` | NOT NULL | **UQ** | Tên màu sắc (duy nhất, ví dụ: Trắng, Đen). |
| `hex_code` | `NVARCHAR(10)` | NULL |  | Mã màu HEX phục vụ hiển thị nút chọn màu trên UI. |

*Bảng 12: Thực thể `colors`*

**Thực thể `products`:** Thông tin gốc sản phẩm giày (SPU), giá niêm yết, giá khuyến mãi (`sale_price < base_price`), giới tính mục tiêu.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của sản phẩm giày. |
| `category_id` | `INT` | NOT NULL | **FK** -> `categories.id` (`ON DELETE NO_ACTION`) | Khóa ngoại bắt buộc trỏ tới `categories.id`. |
| `brand_id` | `INT` | NULL | **FK** -> `brands.id` (`ON DELETE SET_NULL`) | Khóa ngoại tùy chọn trỏ tới `brands.id` (`ON DELETE SET NULL`). |
| `product_code` | `NVARCHAR(50)` | NOT NULL | **UQ** | Mã sản phẩm nội bộ duy nhất (SPU Code). |
| `name` | `NVARCHAR(200)` | NOT NULL |  | Tên sản phẩm hiển thị trên cửa hàng. |
| `slug` | `NVARCHAR(255)` | NOT NULL | **UQ** | Định danh URL SEO duy nhất của sản phẩm. |
| `description` | `NVARCHAR(MAX)` | NULL |  | Nội dung mô tả chi tiết sản phẩm (`NVARCHAR(MAX)`). |
| `gender_target` | `NVARCHAR(20)` | NOT NULL |  | Nhóm giới tính mục tiêu (`MEN`, `WOMEN`, `UNISEX`, `KIDS`). (Mặc định: `'UNISEX'`) |
| `base_price` | `DECIMAL(12,0)` | NOT NULL |  | Giá niêm yết gốc (`DECIMAL(12,0) >= 0`). |
| `sale_price` | `DECIMAL(12,0)` | NULL |  | Giá giảm khuyến mãi (nếu có phải `< base_price` và `>= 0`). |
| `status` | `NVARCHAR(20)` | NOT NULL |  | Trạng thái xuất bản sản phẩm (`active`, `inactive`, `draft`). (Mặc định: `'active'`) |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm tạo sản phẩm (UTC). (Mặc định: `sysutcdatetime()`) |
| `updated_at` | `DATETIME2` | NOT NULL |  | Thời điểm cập nhật thông tin sản phẩm gần nhất (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 13: Thực thể `products`*

**Thực thể `product_images`:** Danh sách ảnh theo sản phẩm; filtered unique index `uq_product_primary_image` đảm bảo 1 ảnh chính (`is_primary = 1`).

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của ảnh sản phẩm. |
| `product_id` | `INT` | NOT NULL | **FK** -> `products.id` (`ON DELETE CASCADE`) | Khóa ngoại tham chiếu `products.id` (`ON DELETE CASCADE`). |
| `image_url` | `NVARCHAR(1000)` | NOT NULL |  | Đường dẫn tới tệp ảnh sản phẩm. |
| `is_primary` | `BIT` | NOT NULL |  | Đánh dấu ảnh đại diện chính; filtered unique index cho phép tối đa 1 ảnh chính mỗi sản phẩm. (Mặc định: `0`) |
| `display_order` | `INT` | NOT NULL |  | Thứ tự sắp xếp trong thư viện ảnh sản phẩm. (Mặc định: `0`) |

*Bảng 14: Thực thể `product_images`*

**Thực thể `product_variants`:** Biến thể SKU cụ thể theo `(product_id, size_id, color_id)`, quản lý tồn kho `stock_quantity >= 0`.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của biến thể SKU. |
| `product_id` | `INT` | NOT NULL | **FK** -> `products.id` (`ON DELETE CASCADE`) | Khóa ngoại tham chiếu sản phẩm cha `products.id` (`ON DELETE CASCADE`). |
| `size_id` | `INT` | NOT NULL | **FK** -> `sizes.id` (`ON DELETE NO_ACTION`) | Khóa ngoại tham chiếu kích cỡ `sizes.id`. |
| `color_id` | `INT` | NOT NULL | **FK** -> `colors.id` (`ON DELETE NO_ACTION`) | Khóa ngoại tham chiếu màu sắc `colors.id`. |
| `sku` | `NVARCHAR(100)` | NOT NULL | **UQ** | Mã lưu kho duy nhất toàn hệ thống cho từng tổ hợp sản phẩm-size-màu. |
| `stock_quantity` | `INT` | NOT NULL |  | Số lượng tồn kho hiện tại (`CHECK stock_quantity >= 0`). (Mặc định: `0`) |
| `status` | `NVARCHAR(20)` | NOT NULL |  | Trạng thái kinh doanh của biến thể (`active` hoặc `inactive`). (Mặc định: `'active'`) |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm tạo biến thể (UTC). (Mặc định: `sysutcdatetime()`) |
| `updated_at` | `DATETIME2` | NOT NULL |  | Thời điểm cập nhật biến thể gần nhất (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 15: Thực thể `product_variants`*

#### 2.3.3. Nhóm Kho hàng và Nội dung Trang chủ (2 bảng)

**Thực thể `inventory_transactions`:** Sổ nhật ký biến động tồn kho từng biến thể (`old_quantity`, `new_quantity`, `change_quantity`, `reason`) phục vụ truy vết kiểm toán.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của bản ghi lịch sử kho. |
| `variant_id` | `INT` | NOT NULL | **FK** -> `product_variants.id` (`ON DELETE NO_ACTION`) | Khóa ngoại trỏ tới biến thể `product_variants.id`. |
| `user_id` | `INT` | NOT NULL | **FK** -> `users.id` (`ON DELETE NO_ACTION`) | Khóa ngoại trỏ tới `users.id` (người mua gây trừ kho hoặc admin nhập/điều chỉnh). |
| `old_quantity` | `INT` | NOT NULL |  | Số lượng tồn kho trước khi giao dịch (`>= 0`). |
| `new_quantity` | `INT` | NOT NULL |  | Số lượng tồn kho sau khi giao dịch (`>= 0`). |
| `change_quantity` | `INT` | NOT NULL |  | Độ biến động tồn kho (âm khi xuất bán, dương khi hoàn kho/nhập kho). |
| `reason` | `NVARCHAR(255)` | NOT NULL |  | Lý do thay đổi tồn kho (mã đơn hàng, hủy đơn, điều chỉnh thủ công). |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm ghi nhận biến động kho (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 16: Thực thể `inventory_transactions`*

**Thực thể `banners`:** Dữ liệu slide banner quảng cáo trên trang chủ, sắp xếp theo `display_order`.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của banner trang chủ. |
| `title` | `NVARCHAR(150)` | NOT NULL |  | Tiêu đề hiển thị hoặc mô tả ngắn của banner. |
| `image_url` | `NVARCHAR(1000)` | NOT NULL |  | Đường dẫn ảnh banner (local `/images/...` hoặc URL hợp lệ). |
| `link_url` | `NVARCHAR(255)` | NULL |  | Đường dẫn đích khi người dùng nhấp vào banner (có thể NULL). |
| `display_order` | `INT` | NOT NULL |  | Thứ tự sắp xếp hiển thị trên slider trang chủ. (Mặc định: `0`) |
| `is_active` | `BIT` | NOT NULL |  | Trạng thái bật/tắt hiển thị banner (`1` = hiển thị). (Mặc định: `1`) |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm tạo banner (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 17: Thực thể `banners`*

#### 2.3.4. Nhóm Giỏ hàng, Yêu thích, Khuyến mãi và Đơn hàng COD (8 bảng)

**Thực thể `carts`:** Giỏ hàng lưu bền vững theo từng người dùng (quan hệ `1 : 0..1` với `users` qua `UNIQUE(user_id)`).

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của giỏ hàng. |
| `user_id` | `INT` | NOT NULL | **FK** -> `users.id` (`ON DELETE CASCADE`), **UQ** | Khóa ngoại tham chiếu duy nhất tới `users.id` (mỗi user tối đa 1 giỏ). |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm khởi tạo giỏ hàng (UTC). (Mặc định: `sysutcdatetime()`) |
| `updated_at` | `DATETIME2` | NOT NULL |  | Thời điểm giỏ hàng có thay đổi gần nhất (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 18: Thực thể `carts`*

**Thực thể `cart_items`:** Chi tiết sản phẩm biến thể trong giỏ hàng; chặn trùng biến thể bằng `UQ(cart_id, variant_id)` và `quantity > 0`.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của dòng sản phẩm trong giỏ. |
| `cart_id` | `INT` | NOT NULL | **FK** -> `carts.id` (`ON DELETE CASCADE`) | Khóa ngoại tham chiếu `carts.id` (`ON DELETE CASCADE`). |
| `variant_id` | `INT` | NOT NULL | **FK** -> `product_variants.id` (`ON DELETE NO_ACTION`) | Khóa ngoại tham chiếu `product_variants.id` (`ON DELETE NO ACTION`). |
| `quantity` | `INT` | NOT NULL |  | Số lượng sản phẩm chọn mua (`CHECK quantity > 0`). (Mặc định: `1`) |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm thêm sản phẩm vào giỏ (UTC). (Mặc định: `sysutcdatetime()`) |
| `updated_at` | `DATETIME2` | NOT NULL |  | Thời điểm cập nhật số lượng gần nhất (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 19: Thực thể `cart_items`*

**Thực thể `wishlist_items`:** Danh sách sản phẩm yêu thích của khách hàng (bổ sung ở Migration `004`), chặn trùng theo `(user_id, product_id)`.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của mục yêu thích. |
| `user_id` | `INT` | NOT NULL | **FK** -> `users.id` (`ON DELETE CASCADE`) | Khóa ngoại tham chiếu `users.id` (`ON DELETE CASCADE`). |
| `product_id` | `INT` | NOT NULL | **FK** -> `products.id` (`ON DELETE CASCADE`) | Khóa ngoại tham chiếu `products.id` (`ON DELETE CASCADE`). |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm nhấn yêu thích sản phẩm (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 20: Thực thể `wishlist_items`*

**Thực thể `vouchers`:** Mã giảm giá hỗ trợ 3 loại: `percentage`, `fixed_amount` và `free_shipping` (Migration `007`).

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của mã khuyến mãi. |
| `code` | `NVARCHAR(50)` | NOT NULL | **UQ** | Mã nhập giảm giá duy nhất (VD: `WELCOME10`). |
| `name` | `NVARCHAR(100)` | NOT NULL |  | Tên chương trình khuyến mãi mô tả cho voucher. |
| `discount_type` | `NVARCHAR(20)` | NOT NULL |  | Kiểu giảm: `percentage`, `fixed_amount`, hoặc `free_shipping` (Migration `007`). |
| `discount_value` | `DECIMAL(12,0)` | NOT NULL |  | Giá trị giảm (% hoặc số tiền VNĐ, `> 0`). |
| `min_order_value` | `DECIMAL(12,0)` | NOT NULL |  | Giá trị đơn tối thiểu để đủ điều kiện áp dụng (`>= 0`). (Mặc định: `0`) |
| `max_discount_amount` | `DECIMAL(12,0)` | NULL |  | Số tiền giảm tối đa (dùng cho voucher phần trăm hoặc freeship). |
| `start_date` | `DATETIME2` | NOT NULL |  | Thời điểm bắt đầu hiệu lực mã (UTC). |
| `end_date` | `DATETIME2` | NOT NULL |  | Thời điểm kết thúc hiệu lực mã (`>= start_date`). |
| `usage_limit` | `INT` | NOT NULL |  | Tổng lượt sử dụng tối đa cho phép (`>= 0`). (Mặc định: `0`) |
| `used_count` | `INT` | NOT NULL |  | Số lượt đã sử dụng thực tế (`>= 0`). (Mặc định: `0`) |
| `is_active` | `BIT` | NOT NULL |  | Trạng thái bật/tắt hiệu lực mã (`1` = đang kích hoạt). (Mặc định: `1`) |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm tạo mã khuyến mãi (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 21: Thực thể `vouchers`*

**Thực thể `voucher_usages`:** Lịch sử dùng voucher gắn chặt `(voucher_id, user_id)` bằng `UNIQUE` constraint để chống dùng lặp 1 mã (Rule Q8).

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của lượt sử dụng voucher. |
| `voucher_id` | `INT` | NOT NULL | **FK** -> `vouchers.id` (`ON DELETE NO_ACTION`) | Khóa ngoại trỏ tới `vouchers.id` (`ON DELETE NO ACTION`). |
| `user_id` | `INT` | NOT NULL | **FK** -> `users.id` (`ON DELETE NO_ACTION`) | Khóa ngoại trỏ tới `users.id` (`ON DELETE NO ACTION`). |
| `order_id` | `INT` | NOT NULL | **FK** -> `orders.id` (`ON DELETE CASCADE`) | Khóa ngoại trỏ tới `orders.id` (`ON DELETE CASCADE`). |
| `used_at` | `DATETIME2` | NOT NULL |  | Thời điểm áp dụng voucher vào đơn hàng (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 22: Thực thể `voucher_usages`*

**Thực thể `orders`:** Đơn hàng COD và các cột lưu snapshot thông tin đơn hàng tại thời điểm đặt hàng (người nhận, địa chỉ, voucher, `shipping_discount_amount` Migration `007`).

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của đơn hàng. |
| `order_code` | `NVARCHAR(50)` | NOT NULL | **UQ** | Mã đơn hàng hiển thị duy nhất (VD: `VM2026...`). |
| `user_id` | `INT` | NOT NULL | **FK** -> `users.id` (`ON DELETE NO_ACTION`) | Khóa ngoại trỏ tới khách hàng đặt mua `users.id` (`ON DELETE NO ACTION`). |
| `recipient_name_snapshot` | `NVARCHAR(100)` | NOT NULL |  | Tên người nhận hàng lưu snapshot tại thời điểm đặt. |
| `recipient_phone_snapshot` | `NVARCHAR(20)` | NOT NULL |  | Số điện thoại nhận hàng lưu snapshot. |
| `delivery_address_snapshot` | `NVARCHAR(255)` | NOT NULL |  | Địa chỉ giao hàng đầy đủ lưu snapshot. |
| `subtotal` | `DECIMAL(12,0)` | NOT NULL |  | Tổng tiền hàng trước giảm giá và phí vận chuyển (`>= 0`). |
| `discount_amount` | `DECIMAL(12,0)` | NOT NULL |  | Số tiền giảm giá trên giá trị hàng hóa từ voucher (`>= 0`). (Mặc định: `0`) |
| `shipping_fee` | `DECIMAL(12,0)` | NOT NULL |  | Phí vận chuyển gốc trước ưu đãi miễn phí ship (`>= 0`). (Mặc định: `0`) |
| `total_amount` | `DECIMAL(12,0)` | NOT NULL |  | Tổng thanh toán cuối cùng khách phải trả (`>= 0`). |
| `voucher_id` | `INT` | NULL | **FK** -> `vouchers.id` (`ON DELETE SET_NULL`) | Khóa ngoại tùy chọn trỏ tới `vouchers.id` (`ON DELETE SET NULL`). |
| `voucher_code_snapshot` | `NVARCHAR(50)` | NULL |  | Mã voucher lưu vết ngay cả khi voucher bị xóa hoặc đổi tên về sau. |
| `payment_method` | `NVARCHAR(20)` | NOT NULL |  | Phương thức thanh toán, hiện hệ thống ràng buộc cố định `COD`. (Mặc định: `'COD'`) |
| `payment_status` | `NVARCHAR(20)` | NOT NULL |  | Trạng thái thu tiền (`UNPAID`, `PAID`). (Mặc định: `'UNPAID'`) |
| `order_status` | `NVARCHAR(20)` | NOT NULL |  | Trạng thái xử lý đơn (`PENDING`, `CONFIRMED`, `PROCESSING`, `SHIPPING`, `COMPLETED`, `CANCELLED`). (Mặc định: `'PENDING'`) |
| `customer_note` | `NVARCHAR(500)` | NULL |  | Ghi chú của khách hàng khi đặt hàng. |
| `admin_note` | `NVARCHAR(500)` | NULL |  | Ghi chú nội bộ của quản trị viên. |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm tạo đơn hàng (UTC). (Mặc định: `sysutcdatetime()`) |
| `updated_at` | `DATETIME2` | NOT NULL |  | Thời điểm cập nhật đơn hàng cuối cùng (UTC). (Mặc định: `sysutcdatetime()`) |
| `shipping_discount_amount` | `DECIMAL(12,0)` | NOT NULL |  | Số tiền hỗ trợ phí vận chuyển thực tế (Migration `007`, ràng buộc `<= shipping_fee`). (Mặc định: `0`) |

*Bảng 23: Thực thể `orders`*

**Thực thể `order_items`:** Chi tiết dòng hàng tại thời điểm đặt mua, lưu snapshot tên, SKU, size, màu, đơn giá để không bị thay đổi theo biến động catalog.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của dòng chi tiết đơn hàng. |
| `order_id` | `INT` | NOT NULL | **FK** -> `orders.id` (`ON DELETE CASCADE`) | Khóa ngoại tham chiếu `orders.id` (`ON DELETE CASCADE`). |
| `product_variant_id` | `INT` | NOT NULL | **FK** -> `product_variants.id` (`ON DELETE NO_ACTION`) | Khóa ngoại tham chiếu `product_variants.id` (`ON DELETE NO ACTION`). |
| `product_name_snapshot` | `NVARCHAR(200)` | NOT NULL |  | Tên sản phẩm được đóng băng tại thời điểm đặt hàng. |
| `sku_snapshot` | `NVARCHAR(100)` | NOT NULL |  | Mã SKU biến thể tại thời điểm đặt hàng. |
| `size_snapshot` | `NVARCHAR(20)` | NOT NULL |  | Tên kích cỡ giày tại thời điểm đặt hàng. |
| `color_snapshot` | `NVARCHAR(50)` | NOT NULL |  | Tên màu sắc tại thời điểm đặt hàng. |
| `unit_price` | `DECIMAL(12,0)` | NOT NULL |  | Đơn giá áp dụng tại thời điểm đặt (`sale_price` nếu có, ngược lại `base_price`). |
| `quantity` | `INT` | NOT NULL |  | Số lượng mua (`CHECK quantity > 0`). |
| `line_total` | `DECIMAL(12,0)` | NOT NULL |  | Thành tiền dòng hàng (`unit_price * quantity >= 0`). |

*Bảng 24: Thực thể `order_items`*

**Thực thể `order_status_histories`:** Lịch sử chuyển trạng thái đơn hàng (`PENDING -> CONFIRMED -> PROCESSING -> SHIPPING -> COMPLETED/CANCELLED`).

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của nhật ký trạng thái đơn. |
| `order_id` | `INT` | NOT NULL | **FK** -> `orders.id` (`ON DELETE CASCADE`) | Khóa ngoại tham chiếu `orders.id` (`ON DELETE CASCADE`). |
| `changed_by` | `INT` | NOT NULL | **FK** -> `users.id` (`ON DELETE NO_ACTION`) | Khóa ngoại trỏ tới `users.id` người thực hiện chuyển trạng thái. |
| `previous_status` | `NVARCHAR(50)` | NULL |  | Trạng thái trước khi chuyển (`NULL` khi mới tạo đơn). |
| `new_status` | `NVARCHAR(50)` | NOT NULL |  | Trạng thái mới được áp dụng. |
| `note` | `NVARCHAR(255)` | NULL |  | Ghi chú nghiệp vụ kèm theo bước chuyển trạng thái. |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm chuyển trạng thái (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 25: Thực thể `order_status_histories`*

#### 2.3.5. Nhóm Hệ thống VAMOS CLUB và Review-to-Earn (7 bảng)

**Thực thể `reviews`:** Đánh giá sản phẩm đã mua (`COMPLETED`), gắn duy nhất theo `(order_id, product_id)` (`uq_reviews_order_product`), cộng 100–300 điểm.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của đánh giá sản phẩm. |
| `user_id` | `INT` | NOT NULL | **FK** -> `users.id` (`ON DELETE NO_ACTION`) | Khóa ngoại trỏ tới người viết đánh giá `users.id`. |
| `order_id` | `INT` | NOT NULL | **FK** -> `orders.id` (`ON DELETE NO_ACTION`) | Khóa ngoại trỏ tới đơn hàng đã hoàn thành `orders.id`. |
| `product_id` | `INT` | NOT NULL | **FK** -> `products.id` (`ON DELETE NO_ACTION`) | Khóa ngoại trỏ tới sản phẩm được đánh giá `products.id`. |
| `rating` | `INT` | NOT NULL |  | Điểm đánh giá từ 1 đến 5 sao (`CHECK rating BETWEEN 1 AND 5`). |
| `comment` | `NVARCHAR(2000)` | NULL |  | Nội dung nhận xét chi tiết của khách hàng. |
| `quick_tags` | `NVARCHAR(500)` | NULL |  | Các nhãn chọn nhanh dạng JSON/chuỗi phân tách (VD: êm chân, đúng size). |
| `points_earned` | `INT` | NOT NULL |  | Số điểm thưởng Review-to-Earn được cấp (`100` chữ, `200` kèm ảnh, `300` kèm ảnh+video). (Mặc định: `100`) |
| `status` | `NVARCHAR(20)` | NOT NULL |  | Trạng thái kiểm duyệt (`PENDING`, `APPROVED`, `REJECTED`, `HIDDEN`). (Mặc định: `'APPROVED'`) |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm gửi đánh giá (UTC). (Mặc định: `sysutcdatetime()`) |
| `updated_at` | `DATETIME2` | NOT NULL |  | Thời điểm cập nhật/kiểm duyệt đánh giá cuối (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 26: Thực thể `reviews`*

**Thực thể `review_media`:** Ảnh/Video đính kèm đánh giá để nhận thưởng điểm cao hơn (`200`–`300` điểm), kiểm soát `file_size > 0`.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của tệp media đính kèm đánh giá. |
| `review_id` | `INT` | NOT NULL | **FK** -> `reviews.id` (`ON DELETE CASCADE`) | Khóa ngoại tham chiếu `reviews.id` (`ON DELETE CASCADE`). |
| `media_type` | `NVARCHAR(20)` | NOT NULL |  | Loại tệp (`IMAGE` hoặc `VIDEO`). (Mặc định: `'IMAGE'`) |
| `media_url` | `NVARCHAR(500)` | NOT NULL |  | Đường dẫn tệp media đã lưu an toàn sau kiểm tra MIME/magic bytes. |
| `original_filename` | `NVARCHAR(255)` | NULL |  | Tên tệp gốc đã chuẩn hóa (không tin cậy trực tiếp trên đường dẫn disk). |
| `file_size` | `INT` | NOT NULL |  | Dung lượng tệp tính theo byte (`> 0`). |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm tải lên media (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 27: Thực thể `review_media`*

**Thực thể `user_points_wallets`:** Ví điểm 1-1 (`PK = FK = user_id`), lưu số dư khả dụng, điểm tích lũy trọn đời và chu kỳ xếp hạng 12 tháng (Migration `006`).

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `user_id` | `INT` | NOT NULL | **PK**, **FK** -> `users.id` (`ON DELETE CASCADE`) | Khóa chính kiêm khóa ngoại `1-1` trỏ tới `users.id` (`ON DELETE CASCADE`). |
| `available_points` | `INT` | NOT NULL |  | Số dư điểm hiện có thể dùng để đổi thưởng (`>= 0`). (Mặc định: `0`) |
| `lifetime_earned_points` | `INT` | NOT NULL |  | Tổng điểm tích lũy trọn đời (`>= 0`). (Mặc định: `0`) |
| `lifetime_redeemed_points` | `INT` | NOT NULL |  | Tổng điểm đã sử dụng để đổi quà (`>= 0`). (Mặc định: `0`) |
| `tier_code` | `NVARCHAR(20)` | NOT NULL |  | Hạng thành viên hiện tại (`MEMBER`, `SILVER`, `GOLD`, `VIP`). (Mặc định: `'MEMBER'`) |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm mở ví điểm (UTC). (Mặc định: `sysutcdatetime()`) |
| `updated_at` | `DATETIME2` | NOT NULL |  | Thời điểm cập nhật ví điểm gần nhất (UTC). (Mặc định: `sysutcdatetime()`) |
| `cycle_anchor_at` | `DATETIME2` | NULL |  | Mốc neo bắt đầu chu kỳ xếp hạng 12 tháng đầu tiên (Migration `006`). |
| `cycle_number` | `INT` | NOT NULL |  | Số thứ tự chu kỳ xét hạng hiện tại (`0` nếu chưa kích hoạt chu kỳ, `>= 1` nếu đang chạy). (Mặc định: `0`) |
| `cycle_start_at` | `DATETIME2` | NULL |  | Ngày bắt đầu chu kỳ xét hạng hiện hành (UTC). |
| `cycle_end_at` | `DATETIME2` | NULL |  | Ngày kết thúc chu kỳ xét hạng hiện hành (`> cycle_start_at`). |
| `qualifying_points_cycle` | `INT` | NOT NULL |  | Điểm xét hạng tích lũy trong chu kỳ 12 tháng hiện tại (`>= 0`). (Mặc định: `0`) |

*Bảng 28: Thực thể `user_points_wallets`*

**Thực thể `point_transactions`:** Sổ cái ghi nhận lịch sử giao dịch điểm (`balance_after >= 0`, `amount <> 0`), có `uq_point_tx_idempotency` chống cộng/trừ trùng.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của dòng sổ cái giao dịch điểm. |
| `user_id` | `INT` | NOT NULL | **FK** -> `users.id` (`ON DELETE NO_ACTION`) | Khóa ngoại tham chiếu `users.id` chủ tài khoản. |
| `transaction_type` | `NVARCHAR(30)` | NOT NULL |  | Loại biến động: `REVIEW_REWARD`, `ORDER_PURCHASE`, `VOUCHER_REDEMPTION`, `REWARD_REVERSAL`, `ADMIN_ADJUSTMENT`, `POINT_EXPIRATION`. |
| `amount` | `INT` | NOT NULL |  | Số điểm biến động (dương khi cộng, âm khi trừ; `CHECK amount <> 0`). |
| `balance_after` | `INT` | NOT NULL |  | Số dư khả dụng ngay sau giao dịch này (`>= 0`), dùng để đối soát sổ cái. |
| `reference_type` | `NVARCHAR(50)` | NULL |  | Loại đối tượng phát sinh nghiệp vụ (VD: `ORDER`, `REVIEW`, `REDEMPTION`, `EXPIRATION`). |
| `reference_id` | `NVARCHAR(100)` | NULL |  | Mã định danh bản ghi nghiệp vụ liên kết. |
| `description` | `NVARCHAR(500)` | NOT NULL |  | Diễn giải chi tiết giao dịch điểm cho người dùng và kiểm toán. |
| `idempotency_key` | `NVARCHAR(100)` | NULL |  | Khóa chống xử lý trùng (unique trên giá trị khác `NULL` qua filtered index). |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm phát sinh giao dịch điểm (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 29: Thực thể `point_transactions`*

**Thực thể `loyalty_point_batches`:** Các lô điểm có hạn 365 ngày (Migration `006`), trừ điểm theo thứ tự hết hạn sớm nhất (FEFO).

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của lô điểm VAMOS CLUB. |
| `user_id` | `INT` | NOT NULL | **FK** -> `users.id` (`ON DELETE NO_ACTION`) | Khóa ngoại tham chiếu `users.id` sở hữu lô điểm. |
| `transaction_id` | `INT` | NOT NULL | **FK** -> `point_transactions.id` (`ON DELETE NO_ACTION`), **UQ** | Khóa ngoại trỏ duy nhất tới giao dịch cộng điểm gốc `point_transactions.id`. |
| `initial_points` | `INT` | NOT NULL |  | Tổng số điểm ban đầu của lô (`> 0`). |
| `remaining_points` | `INT` | NOT NULL |  | Số điểm còn lại chưa tiêu/hết hạn (`0 <= remaining_points <= initial_points`). |
| `expires_at` | `DATETIME2` | NOT NULL |  | Thời điểm hết hạn của lô điểm (thường sau `365` ngày từ ngày cộng). |
| `status` | `NVARCHAR(20)` | NOT NULL |  | Trạng thái lô: `ACTIVE`, `EXHAUSTED` (đã dùng hết) hoặc `EXPIRED` (hết hạn). (Mặc định: `'ACTIVE'`) |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm tạo lô điểm (UTC). (Mặc định: `sysutcdatetime()`) |
| `updated_at` | `DATETIME2` | NOT NULL |  | Thời điểm khấu trừ/cập nhật trạng thái lô cuối cùng (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 30: Thực thể `loyalty_point_batches`*

**Thực thể `point_reward_rules`:** Danh mục quy tắc đổi quà (`VOUCHER`, `FREE_SHIPPING`, `PHYSICAL_GIFT`) có cấu hình điểm và tồn kho ưu đãi.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của quy tắc đổi thưởng VAMOS CLUB. |
| `title` | `NVARCHAR(200)` | NOT NULL |  | Tên gói quà hoặc ưu đãi hiển thị trên trang đổi điểm. |
| `description` | `NVARCHAR(500)` | NULL |  | Mô tả điều kiện và quyền lợi của gói đổi thưởng. |
| `reward_type` | `NVARCHAR(30)` | NOT NULL |  | Loại phần thưởng: `VOUCHER`, `FREE_SHIPPING`, hoặc `PHYSICAL_GIFT`. (Mặc định: `'VOUCHER'`) |
| `points_required` | `INT` | NOT NULL |  | Số điểm cần tiêu để đổi gói thưởng này (`> 0`). |
| `discount_type` | `NVARCHAR(20)` | NOT NULL |  | Kiểu giảm giá khi sinh voucher (`fixed_amount`, `percentage`, `free_shipping`). (Mặc định: `'fixed_amount'`) |
| `discount_value` | `DECIMAL(12,0)` | NOT NULL |  | Giá trị giảm của phần thưởng (`>= 0`). (Mặc định: `0`) |
| `min_order_amount` | `DECIMAL(12,0)` | NOT NULL |  | Giá trị đơn hàng tối thiểu để áp dụng ưu đãi (`>= 0`). (Mặc định: `0`) |
| `max_discount_amount` | `DECIMAL(12,0)` | NULL |  | Trần giảm tối đa cho voucher phần trăm hoặc freeship (có thể `NULL`). |
| `target_product_id` | `INT` | NULL | **FK** -> `products.id` (`ON DELETE NO_ACTION`) | Khóa ngoại tùy chọn tới `products.id` (`ON DELETE NO ACTION`) nếu là quà vật phẩm. |
| `voucher_valid_days` | `INT` | NOT NULL |  | Số ngày hiệu lực của mã voucher sinh ra sau khi đổi điểm (`> 0`, mặc định `30`). (Mặc định: `30`) |
| `stock_quantity` | `INT` | NOT NULL |  | Số lượng suất ưu đãi còn lại (`>= 0`). (Mặc định: `0`) |
| `is_active` | `BIT` | NOT NULL |  | Trạng thái cho phép đổi (`1` = đang mở). (Mặc định: `1`) |
| `sort_order` | `INT` | NOT NULL |  | Thứ tự ưu tiên hiển thị trong catalog đổi thưởng. (Mặc định: `0`) |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm tạo quy tắc (UTC). (Mặc định: `sysutcdatetime()`) |
| `updated_at` | `DATETIME2` | NOT NULL |  | Thời điểm cập nhật quy tắc gần nhất (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 31: Thực thể `point_reward_rules`*

**Thực thể `voucher_redemptions`:** Lịch sử khách hàng đổi điểm lấy mã voucher cá nhân (`AVAILABLE`, `USED`, `EXPIRED`, `REVOKED`).

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng của lượt đổi điểm lấy voucher. |
| `user_id` | `INT` | NOT NULL | **FK** -> `users.id` (`ON DELETE NO_ACTION`) | Khóa ngoại trỏ tới người dùng thực hiện đổi điểm `users.id`. |
| `reward_rule_id` | `INT` | NOT NULL | **FK** -> `point_reward_rules.id` (`ON DELETE NO_ACTION`) | Khóa ngoại trỏ tới quy tắc đổi thưởng `point_reward_rules.id`. |
| `voucher_id` | `INT` | NOT NULL | **FK** -> `vouchers.id` (`ON DELETE NO_ACTION`) | Khóa ngoại trỏ duy nhất tới mã `vouchers.id` vừa được sinh cho người dùng. |
| `points_spent` | `INT` | NOT NULL |  | Số điểm đã tiêu cho lượt đổi thưởng (`> 0`). |
| `status` | `NVARCHAR(20)` | NOT NULL |  | Trạng thái phiếu đổi thưởng (`AVAILABLE`, `USED`, `EXPIRED`, `REVOKED`). (Mặc định: `'AVAILABLE'`) |
| `redeemed_at` | `DATETIME2` | NOT NULL |  | Thời điểm hoàn tất đổi điểm (UTC). (Mặc định: `sysutcdatetime()`) |
| `used_at` | `DATETIME2` | NULL |  | Thời điểm mã voucher sinh ra được dùng trong một đơn hàng. |
| `created_at` | `DATETIME2` | NOT NULL |  | Thời điểm tạo bản ghi đổi thưởng (UTC). (Mặc định: `sysutcdatetime()`) |

*Bảng 32: Thực thể `voucher_redemptions`*

#### 2.3.6. Nhóm Quản trị phiên bản CSDL (1 bảng)

**Thực thể `schema_migrations`:** Nhật ký thực thi migration tuần tự (`001`–`009`) kèm SHA-256 `checksum` 64 ký tự (Migration `008`) chống sai lệch schema.

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Ràng buộc | Mô tả |
| :--- | :--- | :-: | :--- | :--- |
| `id` | `INT IDENTITY(1,1)` | NOT NULL | **PK** | Khóa chính tự tăng thứ tự thực thi migration. |
| `version` | `VARCHAR(50)` | NOT NULL | **UQ** | Tên phiên bản migration duy nhất (VD: `001_initial_schema`). |
| `description` | `NVARCHAR(255)` | NOT NULL |  | Mô tả tóm tắt nội dung file SQL đã chạy. |
| `applied_at` | `DATETIME2` | NOT NULL |  | Thời điểm áp dụng migration vào CSDL (UTC). (Mặc định: `sysutcdatetime()`) |
| `checksum` | `VARCHAR(64)` | NULL |  | Mã băm SHA-256 (64 ký tự hex) của file `.sql` nhằm phát hiện trôi/sửa trái phép migration (Migration `008`). |

*Bảng 33: Thực thể `schema_migrations`*

### 2.4. Activity Diagram

Các sơ đồ hoạt động dưới đây mô tả chi tiết luồng xử lý nghiệp vụ giữa Người dùng và Hệ thống:

![Hình 13: Sơ đồ hoạt động - Đăng ký và Đăng nhập](report/HO_SO_BAO_CAO_PHAN_TICH_THIET_KE_VAMOS_STORE/02_HINH_ANH_BAO_CAO/03_ACTIVITY_DIAGRAM/AD02_DANG_NHAP.png)

*Hình 13: Sơ đồ hoạt động - Đăng ký và Đăng nhập*

- **Giải thích luồng Đăng ký / Đăng nhập:** Người dùng nhập thông tin $
ightarrow$ Hệ thống kiểm tra định dạng hợp lệ và đối chiếu email trong CSDL $
ightarrow$ Nếu đăng ký thành công, băm mật khẩu bằng `bcryptjs`, tạo bản ghi `users`, `carts`, `user_points_wallets` $
ightarrow$ Nếu đăng nhập thành công, tái sinh session và phân hướng theo vai trò `CUSTOMER` hoặc `ADMIN`.

![Hình 14: Sơ đồ hoạt động - Quản lý giỏ hàng](docs/diagrams/activity/AD06_CART_MANAGEMENT.png)

*Hình 14: Sơ đồ hoạt động - Quản lý giỏ hàng*

- **Giải thích luồng Quản lý giỏ hàng:** Khách hàng chọn Size/Màu $
ightarrow$ Kiểm tra đăng nhập $
ightarrow$ Hệ thống kiểm tra tồn kho biến thể (`stock_quantity`) và giới hạn số lượng $
ightarrow$ Thêm mới hoặc cộng dồn vào `cart_items`.

![Hình 15: Sơ đồ hoạt động - Đặt hàng COD](report/HO_SO_BAO_CAO_PHAN_TICH_THIET_KE_VAMOS_STORE/02_HINH_ANH_BAO_CAO/03_ACTIVITY_DIAGRAM/AD08_DAT_HANG_COD.png)

*Hình 15: Sơ đồ hoạt động - Đặt hàng COD*

- **Giải thích luồng Đặt hàng COD:** Khách hàng chọn địa chỉ nhận hàng và nhập voucher (tùy chọn) $
ightarrow$ Hệ thống mở Transaction SQL Server, khóa dòng biến thể bằng `UPDLOCK, ROWLOCK`, kiểm tra lại tồn kho và điều kiện voucher, trừ kho, lưu snapshot vào `orders` / `order_items`, xóa giỏ hàng và Commit.

![Hình 16: Sơ đồ hoạt động - Xử lý đơn hàng Admin](report/HO_SO_BAO_CAO_PHAN_TICH_THIET_KE_VAMOS_STORE/02_HINH_ANH_BAO_CAO/03_ACTIVITY_DIAGRAM/AD11_XU_LY_DON_HANG_ADMIN.png)

*Hình 16: Sơ đồ hoạt động - Xử lý đơn hàng Admin*

![Hình 17: Sơ đồ hoạt động - Hủy đơn hàng và Hoàn kho tự động](report/HO_SO_BAO_CAO_PHAN_TICH_THIET_KE_VAMOS_STORE/02_HINH_ANH_BAO_CAO/03_ACTIVITY_DIAGRAM/AD10_HUY_DON_HANG_KHACH_HANG.png)

*Hình 17: Sơ đồ hoạt động - Hủy đơn hàng và Hoàn kho tự động*

![Hình 18: Sơ đồ hoạt động - Điều chỉnh tồn kho Admin](report/HO_SO_BAO_CAO_PHAN_TICH_THIET_KE_VAMOS_STORE/02_HINH_ANH_BAO_CAO/03_ACTIVITY_DIAGRAM/AD12_QUAN_LY_TON_KHO.png)

*Hình 18: Sơ đồ hoạt động - Điều chỉnh tồn kho Admin*

- **Giải thích luồng Vận hành đơn & Tồn kho:** Admin chỉ được chuyển trạng thái đơn hàng theo các bước hợp lệ trong máy trạng thái (`OrderService`). Khi đơn bị hủy (`PENDING` bởi Customer hoặc `PENDING`/`CONFIRMED`/`PROCESSING` bởi Admin), hệ thống hoàn trả `stock_quantity` và ghi nhật ký vào `inventory_transactions`. Khi Admin kiểm kê kho thủ công, hệ thống bắt buộc nhập lý do trước khi lưu thẻ kho.

## 3. THIẾT KẾ GIAO DIỆN VÀ ĐẶC TẢ

Toàn bộ giao diện dưới đây là **ảnh chụp màn hình thực tế** từ ứng dụng VAMOS STORE đang vận hành trên server Node.js/Pug/Tailwind CSS.

### 3.1. Trang chủ

![Hình 19: Giao diện Trang chủ VAMOS STORE](docs/qa/screenshots/desktop-01-home.png)

*Hình 19: Giao diện Trang chủ VAMOS STORE*

| Giao diện | Trang chủ (`/`) |
| :--- | :--- |
| **Mô tả** | Màn hình chính giới thiệu thương hiệu, slider banner chiến dịch, danh mục giày và sản phẩm nổi bật/mới nhất. |
| **Truy cập** | Guest, Customer, Admin |

| Mục | Loại component | Mô tả |
| :--- | :--- | :--- |
| Thanh điều hướng & Tìm kiếm | Header / Search Input | Điều hướng tới Cửa hàng, Giới thiệu, Khuyến mãi, Giỏ hàng, Tài khoản và ô tìm kiếm nhanh (`live-search`). |
| Banner Slider | Image Carousel | Hiển thị các banner đang bật (`banners.is_active = 1`) sắp xếp theo `display_order`. |
| Lưới sản phẩm nổi bật | Product Card Grid | Hiển thị ảnh chính, tên giày, giá niêm yết/giá khuyến mãi và liên kết tới chi tiết sản phẩm. |

*Bảng 34: Đặc tả giao diện Trang chủ* (Liên hệ: `UC05`)

### 3.2. Cửa hàng sản phẩm

![Hình 20: Giao diện Cửa hàng sản phẩm](docs/qa/screenshots/desktop-02-catalog.png)

*Hình 20: Giao diện Cửa hàng sản phẩm*

| Giao diện | Cửa hàng sản phẩm (`/products`) |
| :--- | :--- |
| **Mô tả** | Danh mục toàn bộ sản phẩm giày kèm thanh lọc đa tiêu chí và phân trang. |
| **Truy cập** | Guest, Customer, Admin |

| Mục | Loại component | Mô tả |
| :--- | :--- | :--- |
| Bộ lọc bên trái | Filter Sidebar | Lọc theo danh mục (`cat`), đối tượng (`gender`), size (`size`), màu (`color`) và khoảng giá. |
| Thanh sắp xếp | Select Dropdown | Sắp xếp theo mới nhất, giá tăng dần, giá giảm dần hoặc tên A–Z. |
| Danh sách sản phẩm | Product Grid & Pagination | Hiển thị lưới sản phẩm phù hợp điều kiện lọc kèm phân trang. |

*Bảng 35: Đặc tả giao diện Cửa hàng sản phẩm* (Liên hệ: `UC05`)

### 3.3. Chi tiết sản phẩm

![Hình 21: Giao diện Chi tiết sản phẩm](docs/qa/screenshots/desktop-03-detail.png)

*Hình 21: Giao diện Chi tiết sản phẩm*

| Giao diện | Chi tiết sản phẩm (`/products/:slug`) |
| :--- | :--- |
| **Mô tả** | Hiển thị thông tin chi tiết đôi giày, thư viện ảnh, chọn Size × Màu sắc, tồn kho SKU và đánh giá từ khách hàng. |
| **Truy cập** | Guest, Customer, Admin |

| Mục | Loại component | Mô tả |
| :--- | :--- | :--- |
| Bộ sưu tập ảnh | Image Gallery | Chuyển đổi ảnh góc chụp chi tiết của sản phẩm (`product_images`). |
| Chọn Màu sắc & Size | Variant Selector | Cập nhật tức thời mã SKU, giá bán và số lượng tồn kho còn lại của biến thể tương ứng. |
| Thêm vào giỏ / Yêu thích | Action Buttons | Gửi yêu cầu `POST /cart/add` hoặc `POST /wishlist/toggle`. |
| Đánh giá khách hàng | Review List | Hiển thị điểm sao trung bình và các đánh giá đã duyệt kèm ảnh (`reviews`, `review_media`). |

*Bảng 36: Đặc tả giao diện Chi tiết sản phẩm* (Liên hệ: `UC05`, `UC06`, `UC-LOY-02`)

### 3.4. Tìm kiếm và lọc sản phẩm

![Hình 22: Giao diện Tìm kiếm và lọc sản phẩm theo từ khóa](report/ASM/EVIDENCE/ui_screenshots/ui_04_search_filter.png)

*Hình 22: Giao diện Tìm kiếm và lọc sản phẩm theo từ khóa*

| Giao diện | Tìm kiếm và lọc sản phẩm (`/products?q=...`) |
| :--- | :--- |
| **Mô tả** | Hiển thị kết quả tìm kiếm theo từ khóa kết hợp giữ trạng thái bộ lọc hiện hành. |
| **Truy cập** | Guest, Customer, Admin |

| Mục | Loại component | Mô tả |
| :--- | :--- | :--- |
| Ô tìm kiếm từ khóa | Search Input + Live Search | Gợi ý nhanh qua `/products/live-search` và lọc toàn trang khi nhấn Enter. |
| Nhãn tiêu chí đang lọc | Active Filter Tags | Hiển thị từ khóa hoặc điều kiện lọc đang áp dụng kèm nút xóa nhanh bộ lọc. |

*Bảng 37: Đặc tả giao diện Tìm kiếm và lọc sản phẩm* (Liên hệ: `UC05`)

### 3.5. Giỏ hàng

![Hình 23: Giao diện Giỏ hàng trực tuyến](docs/qa/screenshots/desktop-06-cart.png)

*Hình 23: Giao diện Giỏ hàng trực tuyến*

| Giao diện | Giỏ hàng (`/cart`) |
| :--- | :--- |
| **Mô tả** | Danh sách các biến thể giày khách hàng đã chọn kèm điều chỉnh số lượng và tạm tính. |
| **Truy cập** | Customer (đã đăng nhập) |

| Mục | Loại component | Mô tả |
| :--- | :--- | :--- |
| Danh sách dòng hàng | Cart Item Table | Hiển thị ảnh, tên, Size, Màu, đơn giá và tồn kho hiện có của từng SKU. |
| Tăng/Giảm số lượng & Xóa | Quantity Control / Button | Cập nhật `cart_items.quantity` (tối đa 10 đôi/SKU bán lẻ) hoặc xóa dòng hàng. |
| Nút Tiến hành đặt hàng | Primary Button | Điều hướng sang trang thanh toán COD (`/checkout`). |

*Bảng 38: Đặc tả giao diện Giỏ hàng* (Liên hệ: `UC06`)

### 3.6. Đặt hàng COD

![Hình 24: Giao diện Đặt hàng COD](docs/qa/screenshots/desktop-09-checkout.png)

*Hình 24: Giao diện Đặt hàng COD*

| Giao diện | Đặt hàng COD (`/checkout`) |
| :--- | :--- |
| **Mô tả** | Màn hình xác nhận địa chỉ nhận hàng, áp dụng mã giảm giá và hoàn tất đơn hàng COD. |
| **Truy cập** | Customer |

| Mục | Loại component | Mô tả |
| :--- | :--- | :--- |
| Sổ địa chỉ nhận hàng | Address Radio / Form | Chọn từ địa chỉ đã lưu (`addresses`) hoặc nhập thông tin giao hàng mới. |
| Ô nhập Voucher | Text Input + Apply Button | Kiểm tra mã giảm giá qua `/checkout/apply-voucher` và cập nhật số tiền giảm. |
| Tóm tắt đơn hàng & Đặt hàng | Summary Panel + Submit | Hiển thị tạm tính, giảm giá, phí vận chuyển, tổng thanh toán và gửi `POST /checkout`. |

*Bảng 39: Đặc tả giao diện Đặt hàng COD* (Liên hệ: `UC07`)

### 3.7. Lịch sử đơn hàng

![Hình 25: Giao diện Lịch sử đơn hàng của khách hàng](docs/qa/screenshots/desktop-10-account-orders.png)

*Hình 25: Giao diện Lịch sử đơn hàng của khách hàng*

| Giao diện | Lịch sử đơn hàng (`/account/orders`) |
| :--- | :--- |
| **Mô tả** | Danh sách các đơn hàng đã đặt của khách hàng kèm mã đơn, ngày đặt, tổng tiền và trạng thái hiện tại. |
| **Truy cập** | Customer |

| Mục | Loại component | Mô tả |
| :--- | :--- | :--- |
| Bảng đơn hàng | Order Table + Status Badge | Hiển thị trạng thái (`PENDING`, `CONFIRMED`, `PROCESSING`, `SHIPPING`, `COMPLETED`, `CANCELLED`). |
| Xem chi tiết / Hủy đơn | Action Links / Button | Mở trang chi tiết snapshot đơn hàng; cho phép hủy đơn khi trạng thái còn `PENDING`. |

*Bảng 40: Đặc tả giao diện Lịch sử đơn hàng* (Liên hệ: `UC08`, `UC09`)

### 3.8. Đăng nhập và Đăng ký

![Hình 26: Giao diện Đăng nhập tài khoản](docs/qa/screenshots/desktop-04-login.png)

*Hình 26: Giao diện Đăng nhập tài khoản*

![Hình 27: Giao diện Đăng ký tài khoản](docs/qa/screenshots/desktop-05-register.png)

*Hình 27: Giao diện Đăng ký tài khoản*

| Giao diện | Đăng nhập (`/auth/login`) & Đăng ký (`/auth/register`) |
| :--- | :--- |
| **Mô tả** | Biểu mẫu xác thực tài khoản và tạo tài khoản khách hàng mới. |
| **Truy cập** | Guest |

| Mục | Loại component | Mô tả |
| :--- | :--- | :--- |
| Form Đăng nhập | Email + Password + CSRF Token | Gửi `POST /auth/login`; có liên kết `/auth/forgot-password` (chưa kích hoạt runtime). |
| Form Đăng ký | Full Name + Email + Password + Confirm | Gửi `POST /auth/register`, băm mật khẩu bằng Bcrypt và khởi tạo giỏ hàng + ví điểm. |

*Bảng 41: Đặc tả giao diện Đăng nhập và Đăng ký* (Liên hệ: `UC01`, `UC02`)

### 3.9. Trang quản lý tài khoản

![Hình 28: Giao diện Quản lý hồ sơ tài khoản khách hàng](report/ASM/EVIDENCE/ui_screenshots/ui_09_account_profile.png)

*Hình 28: Giao diện Quản lý hồ sơ tài khoản khách hàng*

| Giao diện | Quản lý tài khoản (`/account/profile`) |
| :--- | :--- |
| **Mô tả** | Cho phép khách hàng cập nhật họ tên, số điện thoại và điều hướng tới Sổ địa chỉ, Yêu thích, Đơn hàng, VAMOS CLUB. |
| **Truy cập** | Customer |

| Mục | Loại component | Mô tả |
| :--- | :--- | :--- |
| Menu tài khoản | Account Sidebar | Liên kết nhanh tới Hồ sơ, Sổ địa chỉ, Đơn hàng, Yêu thích và VAMOS CLUB. |
| Form cập nhật thông tin | Profile Form | Gửi `POST /account/profile` cập nhật họ tên và số điện thoại đã kiểm tra hợp lệ. |

*Bảng 42: Đặc tả giao diện Quản lý tài khoản* (Liên hệ: `UC04`)

### 3.10. Admin Dashboard

![Hình 29: Giao diện Admin Dashboard tổng quan](docs/qa/screenshots/desktop-11-admin-dashboard.png)

*Hình 29: Giao diện Admin Dashboard tổng quan*

| Giao diện | Admin Dashboard (`/admin`) |
| :--- | :--- |
| **Mô tả** | Bảng điều khiển tổng quan hiển thị doanh thu thực tế, đơn hàng theo trạng thái và cảnh báo tồn kho thấp. |
| **Truy cập** | Admin |

| Mục | Loại component | Mô tả |
| :--- | :--- | :--- |
| Thẻ thống kê KPI | Metric Cards | Tổng doanh thu (`COMPLETED` + `PAID`), tổng đơn hàng, sản phẩm đang bán, khách hàng. |
| Cảnh báo tồn kho thấp | Alert Table | Liệt kê các biến thể SKU có `stock_quantity <= 5` cần nhập bổ sung. |

*Bảng 43: Đặc tả giao diện Admin Dashboard* (Liên hệ: `UC10`–`UC14`)

### 3.11. Quản lý sản phẩm và biến thể

![Hình 30: Giao diện Quản lý sản phẩm và biến thể SKU](docs/qa/screenshots/desktop-12-admin-products.png)

*Hình 30: Giao diện Quản lý sản phẩm và biến thể SKU*

| Giao diện | Quản lý sản phẩm và biến thể (`/admin/products`) |
| :--- | :--- |
| **Mô tả** | Danh sách sản phẩm giày kèm thao tác tạo mới, chỉnh sửa thông tin, quản lý ảnh và biến thể SKU. |
| **Truy cập** | Admin |

| Mục | Loại component | Mô tả |
| :--- | :--- | :--- |
| Bảng sản phẩm | Admin Product Table | Hiển thị tên, mã SP, danh mục, giá niêm yết/giá sale, tổng tồn kho và trạng thái. |
| Nút Thêm / Sửa / Bật-tắt | Action Controls | Điều hướng tới biểu mẫu cấu hình sản phẩm và ma trận Size × Màu × SKU. |

*Bảng 44: Đặc tả giao diện Quản lý sản phẩm và biến thể* (Liên hệ: `UC10`)

### 3.12. Quản lý đơn hàng

![Hình 31: Giao diện Admin Quản lý đơn hàng](docs/qa/screenshots/desktop-13-admin-orders.png)

*Hình 31: Giao diện Admin Quản lý đơn hàng*

| Giao diện | Quản lý đơn hàng (`/admin/orders`) |
| :--- | :--- |
| **Mô tả** | Trung tâm vận hành đơn hàng, lọc theo trạng thái và chuyển bước xử lý theo máy trạng thái. |
| **Truy cập** | Admin |

| Mục | Loại component | Mô tả |
| :--- | :--- | :--- |
| Bộ lọc trạng thái | Status Tabs / Filter | Lọc nhanh đơn `PENDING`, `CONFIRMED`, `PROCESSING`, `SHIPPING`, `COMPLETED`, `CANCELLED`. |
| Bảng đơn hàng & Chi tiết | Order List + Action Link | Xem snapshot sản phẩm và thực hiện chuyển trạng thái hoặc hủy đơn kèm hoàn kho. |

*Bảng 45: Đặc tả giao diện Quản lý đơn hàng* (Liên hệ: `UC12`)

### 3.13. Quản lý kho

![Hình 32: Giao diện Quản lý tồn kho và Thẻ kho](report/HO_SO_BAO_CAO_PHAN_TICH_THIET_KE_VAMOS_STORE/02_HINH_ANH_BAO_CAO/06_UI_ADMIN/05_TON_KHO_THE_KHO.png)

*Hình 32: Giao diện Quản lý tồn kho và Thẻ kho*

| Giao diện | Quản lý kho (`/admin/inventory`) |
| :--- | :--- |
| **Mô tả** | Tra cứu tồn kho chi tiết theo từng mã SKU và điều chỉnh số lượng tồn có ghi nhận lịch sử kiểm toán. |
| **Truy cập** | Admin |

| Mục | Loại component | Mô tả |
| :--- | :--- | :--- |
| Bảng tồn kho SKU | Inventory Table | Hiển thị SKU, sản phẩm, Size, Màu sắc và số lượng tồn hiện tại. |
| Form điều chỉnh kho | Stock Adjust Modal/Form | Nhập số lượng mới và lý do bắt buộc để ghi vào `inventory_transactions`. |

*Bảng 46: Đặc tả giao diện Quản lý kho* (Liên hệ: `UC11`)

### 3.14. Quản lý voucher

![Hình 33: Giao diện Quản lý mã giảm giá (Voucher)](report/HO_SO_BAO_CAO_PHAN_TICH_THIET_KE_VAMOS_STORE/02_HINH_ANH_BAO_CAO/06_UI_ADMIN/06_VOUCHER.png)

*Hình 33: Giao diện Quản lý mã giảm giá (Voucher)*

| Giao diện | Quản lý voucher (`/admin/vouchers`) |
| :--- | :--- |
| **Mô tả** | Tạo mới, chỉnh sửa và theo dõi lượt sử dụng của các mã giảm giá. |
| **Truy cập** | Admin |

| Mục | Loại component | Mô tả |
| :--- | :--- | :--- |
| Danh sách Voucher | Voucher Table | Hiển thị mã code, loại giảm (`percentage`, `fixed_amount`, `free_shipping`), hạn mức và trạng thái. |
| Form tạo / sửa Voucher | Voucher Form | Cấu hình thời gian hiệu lực, đơn tối thiểu, giảm tối đa và giới hạn lượt dùng. |

*Bảng 47: Đặc tả giao diện Quản lý voucher* (Liên hệ: `UC13`)

### 3.15. Giao diện VAMOS CLUB, ví điểm, đổi thưởng và đánh giá sản phẩm

![Hình 34: Giao diện VAMOS CLUB — Ví điểm và Đổi Voucher](report/ASM/EVIDENCE/ui_screenshots/ui_15_vamos_club_rewards.png)

*Hình 34: Giao diện VAMOS CLUB — Ví điểm và Đổi Voucher*

| Giao diện | VAMOS CLUB Rewards (`/account/rewards`) |
| :--- | :--- |
| **Mô tả** | Trung tâm khách hàng thân thiết hiển thị hạng thành viên, số dư điểm khả dụng, lô điểm sắp hết hạn, danh mục đổi voucher và lịch sử giao dịch điểm. Ngoài ra, nút đánh giá sản phẩm để nhận điểm thưởng (Review-to-Earn) được tích hợp trực tiếp tại trang chi tiết đơn hàng đã hoàn tất (`/account/orders/:id`). |
| **Truy cập** | Customer |

| Mục | Loại component | Mô tả |
| :--- | :--- | :--- |
| Thẻ Ví điểm & Hạng | Loyalty Wallet Card | Hiển thị `available_points`, `lifetime_points`, hạng hiện tại và ngày kết thúc chu kỳ 12 tháng. |
| Danh sách quy tắc đổi quà | Reward Rules Grid | Liệt kê các voucher/ưu đãi từ `point_reward_rules` kèm nút Đổi điểm (`POST /account/rewards/redeem`). |
| Lịch sử giao dịch & Đánh giá | Ledger Table & Review Modal | Theo dõi biến động điểm (`point_transactions`) và gửi đánh giá kèm ảnh khi đơn `COMPLETED`. |

*Bảng 48: Đặc tả giao diện VAMOS CLUB và Review-to-Earn* (Liên hệ: `UC-LOY-01`, `UC-LOY-02`)

<!-- PAGEBREAK -->

# CHƯƠNG III: TRIỂN KHAI MÃ NGUỒN

## 1. CẤU TRÚC MÃ NGUỒN

Mã nguồn dự án VAMOS STORE được tổ chức theo mô hình **Hybrid MVC** với giao diện kết xuất phía máy chủ (Pug + Tailwind CSS) và tầng xử lý Node.js/Express tách bạch theo các thư mục chức năng:

- **Frontend (Views & Static Assets):**
```text
src/
├── public/
│   ├── css/ (input.css, style.css)
│   ├── images/ (logos, banners, placeholders)
│   └── js/ (main.js - xử lý tương tác UI, live-search, variant selector)
└── views/
    ├── layouts/ (main.pug, admin.pug)
    ├── partials/ (header.pug, footer.pug, product-card.pug)
    └── pages/ (home.pug, auth/, products/, cart/, checkout/, account/, admin/, info/, errors/)
```

- **Backend (Routes, Middlewares, Controllers, Services, Repositories, Database):**
```text
src/
├── app.js (Khởi tạo Express, Helmet, Session, CSRF, gắn 11 route modules)
├── config/ (app.config.js, database.js, db-guard.js)
├── middlewares/ (auth.middleware.js, csrf.middleware.js, error.middleware.js, upload.middleware.js)
├── routes/ (home, auth, product, cart, checkout, account, wishlist, loyalty, admin, info, index)
├── controllers/ (auth, home, product, cart, checkout, account, wishlist, loyalty, admin)
├── services/ (product.service.js, order.service.js, wishlist.service.js, loyalty.service.js, review.service.js, loyaltyScheduler.service.js)
├── repositories/ (product.repository.js, wishlist.repository.js)
├── jobs/ & workers/ (loyalty.worker.js - xử lý tác vụ nền VAMOS CLUB)
└── utils/ (validator.js, dateTime.js)
database/
├── mssql_schema.sql (Schema nền tảng)
└── migrations/ (001_initial_schema.sql ... 009_standardize_utc_timestamp_defaults.sql)
```

## 2. KẾT NỐI CƠ SỞ DỮ LIỆU

- **Cấu hình SQL Server & Connection Pool:** Hệ thống sử dụng thư viện `mssql` (driver Tedious) kết hợp `db-guard.js` để kiểm tra môi trường CSDL trước khi khởi tạo Pool kết nối, ngăn chặn tuyệt đối việc kịch bản test ghi nhầm vào CSDL phát triển.
- **Biến môi trường:** Thông tin kết nối (`DB_SERVER`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`) được nạp từ `.env` thông qua `src/config/app.config.js`.
- **Truy vấn tham số hóa & Quản lý Transaction:** Mọi truy vấn sử dụng `.input('param', sql.Type, value)` để chống SQL Injection; các nghiệp vụ ghi đồng thời (đặt hàng, hủy đơn, đổi điểm) bọc trong `new sql.Transaction(pool)` kèm `begin()`, `commit()`, `rollback()` và cơ chế kiểm tra lỗi kết nối.

```javascript
// src/config/database.js — Khởi tạo MSSQL Connection Pool kèm Database Guard
async function getPool() {
  if (isClosing) {
    throw new Error('[MSSQL Pool]: Cannot acquire connection, pool is closing.');
  }
  if (!pool) {
    validateDatabaseConnection(config.db, process.env.NODE_ENV);
    pool = await sql.connect(config.db);

    const dbCheck = await pool.request().query('SELECT DB_NAME() AS current_db');
    const actualDb = dbCheck.recordset[0]?.current_db?.toLowerCase();
    const expectedDb = config.db.database?.toLowerCase();
    if (actualDb && expectedDb && actualDb !== expectedDb) {
      await pool.close();
      pool = null;
      throw new Error(`[DATABASE GUARD BLOCKED]: Runtime database mismatch.`);
    }
  }
  return pool;
}
```

## 3. TRIỂN KHAI CÁC CHỨC NĂNG CHÍNH

### 3.1. Đăng ký và Đăng nhập

- **Mô tả nghiệp vụ:** Kiểm tra tính hợp lệ của họ tên, email, mật khẩu; băm mật khẩu bằng `bcryptjs` (`salt = 10`) khi đăng ký và tự động tạo giỏ hàng (`carts`) + ví điểm (`user_points_wallets`); tái sinh Session khi đăng nhập thành công; khóa tạm thời nếu đăng nhập sai liên tiếp nhiều lần.
- **Đường dẫn file thực tế:** `src/routes/auth.routes.js`, `src/controllers/auth.controller.js`, `src/middlewares/auth.middleware.js`, `src/utils/validator.js`.

```javascript
// src/controllers/auth.controller.js — Xác thực và tái sinh Session chống Session Fixation
const isMatch = await bcrypt.compare(password, user.password_hash);
if (!isMatch) {
  await recordFailedLoginAttempt(user.id);
  return res.status(401).render('pages/auth/login', { error: 'Email hoặc mật khẩu không chính xác.' });
}
await resetFailedLoginAttempts(user.id);
req.session.regenerate((err) => {
  if (err) return next(err);
  req.session.user = { id: user.id, full_name: user.full_name, email: user.email, role: user.role };
  return res.redirect(user.role === 'ADMIN' ? '/admin' : '/');
});
```

- **Giải thích & Kết quả:** Hàm kiểm tra mật khẩu băm bằng `bcrypt.compare`, đặt lại bộ đếm sai mật khẩu nếu hợp lệ, gọi `req.session.regenerate` để đổi `Session ID` mới và điều hướng đúng phân khu Admin hoặc Storefront.

### 3.2. Tìm kiếm, Lọc sản phẩm và Quản lý biến thể SKU

- **Mô tả nghiệp vụ:** Hỗ trợ lọc đa tiêu chí (`cat`, `gender`, `size`, `color`, `minPrice`, `maxPrice`, `q`, `sort`) kèm phân trang và gợi ý tìm kiếm trực tiếp (`live-search`). Ở trang chi tiết sản phẩm, mỗi biến thể tương ứng một mã SKU duy nhất `(product_id, size_id, color_id)` kèm số lượng tồn thực tế.
- **Đường dẫn file thực tế:** `src/routes/product.routes.js`, `src/controllers/product.controller.js`, `src/services/product.service.js`, `src/repositories/product.repository.js`.

```javascript
// src/controllers/product.controller.js — Chuẩn hóa tham số lọc giá an toàn trước khi gọi Service
let cleanMinPrice = minPrice !== undefined && minPrice !== '' ? Number.parseFloat(minPrice) : null;
let cleanMaxPrice = maxPrice !== undefined && maxPrice !== '' ? Number.parseFloat(maxPrice) : null;
if (cleanMinPrice !== null && (Number.isNaN(cleanMinPrice) || cleanMinPrice < 0)) cleanMinPrice = 0;
if (cleanMinPrice !== null && cleanMaxPrice !== null && cleanMinPrice > cleanMaxPrice) {
  [cleanMinPrice, cleanMaxPrice] = [cleanMaxPrice, cleanMinPrice];
}
const [catalogData, categories] = await Promise.all([
  productService.getCatalog({ cat, gender: normalizedGender, size, sale, minPrice: cleanMinPrice, maxPrice: cleanMaxPrice, q, sort, page }),
  productService.getActiveCategories(),
]);
```

- **Giải thích & Kết quả:** Controller chuẩn hóa tham số lọc đầu vào, gọi song song `ProductService` và `ProductRepository` để truy xuất danh sách sản phẩm và danh mục hoạt động, đảm bảo phản hồi nhanh trên `/products`.

### 3.3. Giỏ hàng

- **Mô tả nghiệp vụ:** Lưu giỏ hàng bền vững theo từng tài khoản `CUSTOMER` trong `carts` và `cart_items`, kiểm tra tồn kho thực tế của biến thể trước khi thêm hoặc cập nhật số lượng (tối đa 10 đôi/mặt hàng bán lẻ).
- **Đường dẫn file thực tế:** `src/routes/cart.routes.js`, `src/controllers/cart.controller.js`.
- **Kết quả:** Khách hàng thêm/sửa/xóa sản phẩm trong giỏ chính xác, badge số lượng trên Header cập nhật đồng bộ với `cart_items`.

### 3.4. Đặt hàng COD và Tính toán Voucher

- **Mô tả nghiệp vụ:** Toàn bộ luồng đặt hàng COD được thực thi trong một SQL Server Transaction nguyên tử: khóa dòng tồn kho bằng `WITH (UPDLOCK, ROWLOCK)` chống bán vượt tồn kho, tính toán giá và voucher bằng số nguyên VND (`calculateOrderPricing`), tạo `orders` + `order_items` (lưu snapshot), trừ kho, ghi `inventory_transactions` và làm rỗng giỏ hàng.
- **Đường dẫn file thực tế:** `src/routes/checkout.routes.js`, `src/controllers/checkout.controller.js`, `src/services/order.service.js`.

```javascript
// src/services/order.service.js — Tính tiền và chiết khấu Voucher (VND nguyên)
if (voucher.discount_type === 'free_shipping') {
  const capSource = voucher.max_discount_amount ?? voucher.discount_value ?? 0;
  shippingDiscountAmount = Math.min(cleanShippingFee, Math.max(0, Math.round(Number(capSource))));
} else if (voucher.discount_type === 'fixed_amount') {
  discountAmount = Math.min(Math.max(0, Math.round(Number(voucher.discount_value || 0))), cleanSubtotal);
} else if (voucher.discount_type === 'percentage') {
  const calc = Math.round((cleanSubtotal * Number(voucher.discount_value || 0)) / 100);
  const capped = voucher.max_discount_amount ? Math.min(calc, Math.round(Number(voucher.max_discount_amount))) : calc;
  discountAmount = Math.min(Math.max(0, capped), cleanSubtotal);
}
```

- **Giải thích & Kết quả:** Đảm bảo không phát sinh sai số dấu phẩy động và hỗ trợ đủ 3 loại voucher (`percentage`, `fixed_amount`, `free_shipping`).

### 3.5. Hủy đơn và Hoàn kho tự động

- **Mô tả nghiệp vụ:** Chỉ cho phép chuyển sang trạng thái `CANCELLED` khi đơn ở trạng thái hợp lệ (`PENDING` đối với Customer; `PENDING` hoặc `CONFIRMED` đối với Admin theo `VALID_TRANSITIONS`). Khi hủy, Transaction tự động cộng trả `stock_quantity`, ghi `inventory_transactions` (`ORDER_CANCELLED_RESTOCK`), ghi `order_status_histories` và hoàn lượt voucher nếu có.
- **Đường dẫn file thực tế:** `src/services/order.service.js`, `src/controllers/account.controller.js`, `src/controllers/admin.controller.js`.

### 3.6. Admin quản lý Đơn hàng, Sản phẩm và Tồn kho

- **Mô tả nghiệp vụ:** Bộ 30 endpoints quản trị trong `src/routes/admin.routes.js` cho phép Admin theo dõi Dashboard, CRUD sản phẩm/biến thể/danh mục/voucher/banner, điều chỉnh tồn kho kèm lý do kiểm toán và chuyển trạng thái đơn hàng theo `VALID_TRANSITIONS`.
- **Đường dẫn file thực tế:** `src/routes/admin.routes.js`, `src/controllers/admin.controller.js`, `src/services/order.service.js`.

### 3.7. Voucher và Hệ thống VAMOS CLUB (Loyalty & Review-to-Earn)

- **Mô tả nghiệp vụ:** Khách hàng có đơn hàng `COMPLETED` được viết đánh giá (tối đa 5 ảnh qua `reviewUploadMiddleware`) để nhận 100–300 điểm vào `user_points_wallets` và tạo lô điểm `loyalty_point_batches` có hạn 365 ngày. Khi đổi điểm lấy voucher (`POST /account/rewards/redeem`), `LoyaltyService` khóa ví và trừ điểm theo thứ tự lô hết hạn sớm nhất (FEFO), đồng thời ghi sổ cái `point_transactions` chống trùng lặp (`uq_point_tx_idempotency`).
- **Đường dẫn file thực tế:** `src/routes/loyalty.routes.js`, `src/controllers/loyalty.controller.js`, `src/services/loyalty.service.js`, `src/services/review.service.js`, `src/workers/loyalty.worker.js`.

<!-- PAGEBREAK -->

# CHƯƠNG IV: KIỂM THỬ

## 1. MỤC TIÊU KIỂM THỬ

- Xác minh tính đúng đắn của các luồng nghiệp vụ cốt lõi: đăng ký, đăng nhập, phân quyền, tìm kiếm/lọc, giỏ hàng, đặt hàng COD, áp voucher, hủy đơn hoàn kho và VAMOS CLUB.
- Xác minh tính toàn vẹn giao dịch CSDL (ACID) và cơ chế bảo vệ chống bán vượt tồn kho (`UPDLOCK, ROWLOCK`).
- Xác minh cơ chế bảo mật phía máy chủ: phân quyền `Guest` / `Customer` / `Admin`, CSRF, khóa tài khoản khi đăng nhập sai nhiều lần và cô lập môi trường DB test (`db-guard.js`).

## 2. MÔI TRƯỜNG KIỂM THỬ

- **Hệ điều hành:** Windows 11 (máy trạm phát triển & kiểm thử).
- **Runtime & Framework:** Node.js v24.21.0 (`NODE_ENV=test`), Express.js 4.x, Pug 3.x.
- **Cơ sở dữ liệu kiểm thử:** Microsoft SQL Server 2025 RTM (`17.0.1000.7`) trên database tách biệt `vamos_store_test_db`.
- **Trình duyệt kiểm tra giao diện:** Google Chrome / Chromium (Desktop `1440×900` và Mobile).

## 3. PHƯƠNG PHÁP KIỂM THỬ

Hệ thống phân định rõ 6 cấp độ/loại hình kiểm thử:
1. **Test Case thiết kế (Acceptance Test Cases):** 25 ca kiểm thử chức năng thiết kế bao phủ UC01–UC14.
2. **Unit Test & Static Check:** Kiểm thử hàm nghiệp vụ độc lập, tiền kiểm dữ liệu (`validator.js`), `db-guard.js`, `migration_runner`, tính tiền/voucher, FEFO/chu kỳ Loyalty, khóa đăng nhập và biên dịch 43 template Pug.
3. **Integration Test:** Kiểm thử tương tác giữa Controller/Service với `vamos_store_test_db` (có trong `tests/`, tổng repo có 38 tệp `.js` và 34 script `test*` trong `package.json`).
4. **E2E / UI Test:** Kiểm thử luồng giao diện thực tế qua Chromium/Playwright.
5. **Manual Test:** Rà soát thao tác trực tiếp trên trình duyệt cho từng chức năng chính.
6. **Load / Concurrency Test:** Kiểm thử tranh chấp đặt hàng đồng thời (`Test Case 23` — hiện ghi nhận `NOT VERIFIED`).

## 4. BỘ TEST CASE THEO TỪNG CHỨC NĂNG

### 4.1. Chức năng Đăng ký và Đăng nhập

| STT | Tình huống kiểm thử | Dữ liệu đầu vào | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
| :-: | :--- | :--- | :--- | :--- | :-: |
| 1 | Đăng ký thông tin hợp lệ | Họ tên, email mới, mật khẩu $\ge$ 6 ký tự | Tạo user `CUSTOMER`, băm Bcrypt, tạo giỏ hàng & ví điểm | Tạo user và chuyển hướng trang chủ khi kiểm tra live UI | Pass |
| 2 | Đăng ký với email đã tồn tại | Email đã có trong `users` | Từ chối tạo mới, báo lỗi trùng email | Logic `AuthController` + `UQ(email)` chặn trùng | Pass |
| 3 | Bỏ trống trường bắt buộc hoặc sai định dạng email | Email thiếu `@` hoặc mật khẩu `< 6` ký tự | Hiển thị lỗi validation, không ghi DB | Kiểm chứng qua `test_validator.js` (29/29) | Pass |
| 4 | Đăng nhập đúng tài khoản Customer / Admin | Email + mật khẩu hợp lệ | Cấp session mới (`regenerate`), điều hướng `/` hoặc `/admin` | Đúng theo logic kiểm thử | Pass |
| 5 | Đăng nhập sai mật khẩu vượt ngưỡng / tài khoản `locked` | Sai mật khẩu liên tiếp hoặc `status = 'locked'` | Khóa tạm thời / từ chối đăng nhập | Kiểm chứng qua `test_auth_account_lock_unit.js` (15/15) | Pass |
| 6 | Customer truy cập URL `/admin/*` | Session role `CUSTOMER` | Trả về `403 Forbidden` | Middleware `requireAdmin` chặn đúng | Pass |

*Bảng 49: Bộ Test Case chức năng Đăng ký và Đăng nhập*

### 4.2. Chức năng Tìm kiếm, Lọc và Giỏ hàng

| STT | Tình huống kiểm thử | Dữ liệu đầu vào | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
| :-: | :--- | :--- | :--- | :--- | :-: |
| 7 | Tìm kiếm sản phẩm theo từ khóa | `GET /products?q=Nike` | Trả danh sách sản phẩm khớp từ khóa | Chụp và kiểm chứng trực tiếp trên UI live | Pass |
| 8 | Lọc theo giá không hợp lệ hoặc đảo `minPrice > maxPrice` | `minPrice = 1000000`, `maxPrice = 500000` | Tự hoán đổi khoảng giá hợp lệ và lọc đúng | `ProductController.index` chuẩn hóa đúng | Pass |
| 9 | Thêm biến thể còn hàng vào giỏ | Biến thể `stock_quantity > 0`, số lượng 1 | Lưu vào `cart_items`, cập nhật badge | Đúng với logic `CartController` | Pass |
| 10 | Chọn biến thể hết hàng (`stock = 0`) hoặc vượt giới hạn | Số lượng `> 10` hoặc `stock = 0` | Vô hiệu hóa nút mua / từ chối vượt giới hạn | Đúng với validation giỏ hàng | Pass |

*Bảng 50: Bộ Test Case chức năng Tìm kiếm, Lọc và Giỏ hàng*

### 4.3. Chức năng Đặt hàng COD, Voucher và Hủy đơn hoàn kho

| STT | Tình huống kiểm thử | Dữ liệu đầu vào | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
| :-: | :--- | :--- | :--- | :--- | :-: |
| 11 | Đặt hàng COD hợp lệ có áp dụng Voucher | Địa chỉ hợp lệ + voucher `percentage` / `fixed_amount` / `free_shipping` | Tạo `orders` (`PENDING`), lưu snapshot `order_items`, trừ kho, xóa giỏ | Kiểm chứng tính tiền qua `test_free_shipping_unit.js` (11/11) & `test_voucher_stock_unit.js` (8/8) | Pass |
| 12 | Khách hàng tự hủy đơn khi `order_status = 'PENDING'` | `POST /account/orders/:id/cancel` | Chuyển `CANCELLED`, cộng hoàn `stock_quantity`, ghi thẻ kho | Đúng với `OrderService` | Pass |
| 13 | Khách hàng hủy đơn khi đã `CONFIRMED` / `SHIPPING` | Đơn ở trạng thái `CONFIRMED` | Từ chối hủy theo `VALID_TRANSITIONS` | Máy trạng thái chặn thao tác không hợp lệ | Pass |
| 14 | Hai khách hàng đặt đồng thời đôi giày cuối (`stock = 1`) | 2 request đồng thời cùng SKU | 1 đơn thành công, 1 đơn báo hết hàng nhờ `UPDLOCK, ROWLOCK` | Chưa thực thi kiểm thử tải đồng thời trên môi trường chạy thật | **NOT VERIFIED** |

*Bảng 51: Bộ Test Case chức năng Đặt hàng COD, Voucher và Hủy đơn*

### 4.4. Chức năng VAMOS CLUB và Quản trị Admin

| STT | Tình huống kiểm thử | Dữ liệu đầu vào | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
| :-: | :--- | :--- | :--- | :--- | :-: |
| 15 | Đổi điểm VAMOS CLUB theo nguyên tắc FEFO 365 ngày | `POST /account/rewards/redeem` | Trừ lô điểm hết hạn sớm nhất trước, tạo `voucher_redemptions` | Kiểm chứng qua `test_loyalty_cycle_unit.js` (44/44) & `test_loyalty_scheduler_unit.js` (7/7) | Pass |
| 16 | Đánh giá sản phẩm nhận điểm (Review-to-Earn) | Đơn `COMPLETED`, gửi đánh giá kèm ảnh | Hiển thị đánh giá đã duyệt và cộng điểm ví | Kiểm chứng hiển thị qua `test_product_review_display.js` (9/9) | Pass |
| 17 | Bảo vệ CSRF trên các biểu mẫu POST | Request POST thiếu/sai CSRF token | Từ chối request hợp lệ | Kiểm chứng qua `test_csrf_http_unit.js` (9/9) | Pass |
| 18 | Cô lập môi trường DB và Migration Checksum | Cấu hình DB & migrations `001`–`009` | Chặn ghi nhầm DB và xác minh SHA-256 | Kiểm chứng qua `test_db_guard.js` (13/13) & `test_migration_runner.js` (12/12) | Pass |

*Bảng 52: Bộ Test Case chức năng VAMOS CLUB, Bảo mật và Admin*

## 5. KẾT QUẢ KIỂM THỬ

Tại thời điểm rà soát **08/12/2026** (`NODE_ENV=test`), nhóm đã thực thi trực tiếp **12 script kiểm thử tĩnh và unit test** đạt **`205 / 205` lượt kiểm tra PASS (0 lỗi)**:

| STT | Bộ kiểm thử đã chạy thực tế | Loại kiểm thử | Lệnh thực thi | Kết quả |
| :-: | :--- | :--- | :--- | :---: |
| 1 | `validate_pug.js` | Static Template Check | `node tests/validate_pug.js` | **43 / 43 Pass** |
| 2 | `test_validator.js` | Unit Test | `node tests/test_validator.js` | **29 / 29 Pass** |
| 3 | `test_db_guard.js` | Unit Test | `node tests/test_db_guard.js` | **13 / 13 Pass** |
| 4 | `test_migration_runner.js` | Unit Test | `node tests/test_migration_runner.js` | **12 / 12 Pass** |
| 5 | `test_timezone_unit.js` | Unit Test | `node tests/test_timezone_unit.js` | **5 / 5 Pass** |
| 6 | `test_loyalty_scheduler_unit.js` | Unit Test | `node tests/test_loyalty_scheduler_unit.js` | **7 / 7 Pass** |
| 7 | `test_loyalty_cycle_unit.js` | Unit Test | `node tests/test_loyalty_cycle_unit.js` | **44 / 44 Pass** |
| 8 | `test_auth_account_lock_unit.js` | Unit Test | `node tests/test_auth_account_lock_unit.js` | **15 / 15 Pass** |
| 9 | `test_csrf_http_unit.js` | Unit Test | `node tests/test_csrf_http_unit.js` | **9 / 9 Pass** |
| 10 | `test_product_review_display.js` | Unit Test | `node tests/test_product_review_display.js` | **9 / 9 Pass** |
| 11 | `test_free_shipping_unit.js` | Unit Test | `node tests/test_free_shipping_unit.js` | **11 / 11 Pass** |
| 12 | `test_voucher_stock_unit.js` | Unit Test | `node tests/test_voucher_stock_unit.js` | **8 / 8 Pass** |
| — | **Tổng cộng đã xác minh thực tế** | **12 scripts** | `NODE_ENV=test` | **205 / 205 Pass** |

*Bảng 53: Tổng hợp kết quả kiểm thử tự động đã thực thi thực tế*

## 6. ĐÁNH GIÁ CHẤT LƯỢNG VÀ GIỚI HẠN

- **Điểm đạt:** Logic tiền tệ, voucher, bảo mật CSRF/Session/Lockout, Database Guard, Migration SHA-256, chu kỳ VAMOS CLUB và toàn bộ 43 giao diện Pug đều vượt qua kiểm tra tự động không có lỗi.
- **Giới hạn kiểm thử:** Ca kiểm thử tranh chấp đồng thời (`Test Case 23` / STT 14) và toàn bộ bộ Integration/E2E trên môi trường tải cao chưa được chạy thực nghiệm nên được giữ trung thực ở trạng thái `NOT VERIFIED`.

<!-- PAGEBREAK -->

# CHƯƠNG V: TRIỂN KHAI

Chương này trình bày trung thực trạng thái triển khai thực tế của hệ thống VAMOS STORE, phân biệt rõ ba mức độ: **Đã kiểm chứng thực tế**, **Đã kiểm tra cấu hình** và **Kế hoạch dự kiến**.

## 1. TÊN MIỀN

- **Trạng thái thực tế:** **Chưa đăng ký tên miền riêng.** Hệ thống hiện tại vận hành trên môi trường máy cục bộ tại địa chỉ `http://localhost:3000`. Không sử dụng ảnh chụp giả hoặc khai báo tên miền thương mại chưa tồn tại.

## 2. VPS

- **Trạng thái thực tế:** **Chưa thuê và triển khai trên Cloud VPS.** Toàn bộ quá trình chạy ứng dụng và kiểm thử được thực hiện trên máy trạm Windows 11 cục bộ kết nối tới Microsoft SQL Server tại `127.0.0.1:1433`.

## 3. CẤU HÌNH MÔI TRƯỜNG

- **Trạng thái:** **Đã kiểm tra cấu hình** qua `.env.example` và `src/config/app.config.js`.
- Các biến môi trường bắt buộc gồm: `NODE_ENV`, `PORT` (`3000`), `DB_SERVER`, `DB_PORT` (`1433`), `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `SESSION_SECRET`. Toàn bộ giá trị nhạy cảm được tách khỏi mã nguồn.

## 4. HƯỚNG DẪN CÀI ĐẶT

- **Trạng thái:** **Đã kiểm chứng thực tế** trên máy trạm Windows (Node.js v24.21.0):
```bash
# 1. Cài đặt các gói phụ thuộc
npm install

# 2. Biên dịch CSS Tailwind từ input.css sang style.css
npm run build:css
```

## 5. CẤU HÌNH SQL SERVER

- **Trạng thái:** **Đã kiểm chứng thực tế** trên Microsoft SQL Server 2025 RTM cục bộ (`vamos_store_db` cho môi trường phát triển và `vamos_store_test_db` cho kiểm thử).
- Hệ thống áp dụng tuần tự 9 tệp migration (`001`–`009`) trong `database/migrations/` kèm kiểm tra mã băm SHA-256 qua bảng `schema_migrations`, tạo đủ 28 bảng vật lý (233 cột, 36 khóa ngoại).

## 6. CHẠY ỨNG DỤNG

- **Trạng thái:** **Đã kiểm chứng thực tế.**
- Lệnh khởi chạy máy chủ web:
```bash
node server.js
```
- Khi khởi động thành công, server lắng nghe tại `http://localhost:3000`, kết nối thành công tới `127.0.0.1:1433/vamos_store_db` và phục vụ đầy đủ các trang Storefront, Tài khoản Customer, VAMOS CLUB và Admin Portal.

## 7. TRIỂN KHAI DOCKER COMPOSE

- **Trạng thái:** **Đã kiểm tra cấu hình (`Dockerfile` và `docker-compose.yml`); chưa xác minh chạy thực tế (`NOT VERIFIED`)** do máy trạm hiện tại chưa cài đặt Docker CLI/Daemon.
- `Dockerfile` sử dụng kiến trúc multi-stage từ image `node:20-alpine` (`builder` biên dịch Tailwind CSS, `runner` chạy bằng user `node` không đặc quyền tại cổng `3000`).
- `docker-compose.yml` điều phối 3 dịch vụ: `app` (Express Web Server), `loyalty-worker` (chạy nền theo profile `loyalty-worker`) và `mssql` (`mcr.microsoft.com/mssql/server:2022-latest`), bắt buộc truyền `${DB_PASSWORD:?...}` và `${SESSION_SECRET:?...}` qua biến môi trường.

## 8. KẾ HOẠCH TRIỂN KHAI CLOUD VPS (DỰ KIẾN)

Trong giai đoạn đưa hệ thống ra môi trường Internet (Production), nhóm hoạch định quy trình triển khai dự kiến gồm các bước:
1. Thuê Cloud VPS (Ubuntu Server LTS) và cấu hình tường lửa (chỉ mở cổng `80`, `443`, `22`).
2. Đăng ký tên miền và trỏ bản ghi DNS (`A Record`) về địa chỉ IP của VPS.
3. Cài đặt Docker & Docker Compose hoặc Node.js + PM2 để duy trì tiến trình `app` và `loyalty-worker` tự khởi động khi reboot.
4. Cấu hình Nginx làm Reverse Proxy chuyển tiếp lưu lượng HTTPS tới cổng `3000` và cấp chứng chỉ SSL miễn phí qua Let's Encrypt (`certbot`).
5. Thiết lập sao lưu định kỳ cơ sở dữ liệu SQL Server và theo dõi log hệ thống.

<!-- PAGEBREAK -->

# CHƯƠNG VI: HẠN CHẾ VÀ HƯỚNG PHÁT TRIỂN

## 1. HẠN CHẾ HIỆN TẠI

Qua quá trình xây dựng, đối chiếu mã nguồn và kiểm thử thực tế, hệ thống VAMOS STORE phiên bản hiện tại vẫn còn một số hạn chế:

1. **Chức năng khôi phục mật khẩu (UC03) chưa hoàn thiện:** Schema đã có bảng `password_reset_tokens` và giao diện đăng nhập có liên kết `/auth/forgot-password`, nhưng chưa triển khai route xử lý và dịch vụ gửi email SMTP runtime.
2. **Chưa tích hợp cổng thanh toán trực tuyến và API giao vận:** Hiện mới hỗ trợ thanh toán tiền mặt khi nhận hàng (COD) và biểu phí vận chuyển nội bộ; chưa kết nối VNPAY/MoMo hoặc API GHN/GHTK.
3. **Chưa kiểm thử tải và tranh chấp đồng thời trên môi trường thật:** Ca kiểm thử đặt hàng đồng thời (`Test Case 23`) mới được rà soát ở mức logic truy vấn `UPDLOCK, ROWLOCK`, chưa chạy tải thực tế (`NOT VERIFIED`).
4. **Triển khai Docker và Production chưa được xác minh trên môi trường thật:** `Dockerfile` và `docker-compose.yml` mới được kiểm tra về cấu hình; ứng dụng hiện mới chạy xác minh trên `localhost:3000`.

## 2. HƯỚNG PHÁT TRIỂN TƯƠNG LAI

1. **Hoàn thiện dịch vụ Email & Quên mật khẩu:** Tích hợp SMTP/Nodemailer để gửi email xác thực đặt lại mật khẩu và thông báo trạng thái đơn hàng.
2. **Tích hợp thanh toán điện tử & đơn vị vận chuyển:** Bổ sung cổng thanh toán VNPAY/VietQR kèm webhook IPN và kết nối API tính phí vận chuyển, tạo vận đơn tự động.
3. **Kiểm thử tải & Triển khai Production:** Thực hiện benchmark với công cụ kiểm thử tải (k6/Artillery) cho luồng đặt hàng đồng thời, chạy kiểm thử toàn trình trên Docker Compose và triển khai lên Cloud VPS có HTTPS.
4. **Mở rộng hệ thống VAMOS CLUB:** Bổ sung thông báo nhắc điểm sắp hết hạn qua email, đa dạng hóa quà tặng vật lý và gợi ý sản phẩm cá nhân hóa theo lịch sử mua hàng.

## 3. KẾT LUẬN

Đề tài **"Xây dựng Website VAMOS STORE"** đã hoàn thành mục tiêu xây dựng một hệ thống thương mại điện tử kinh doanh giày dép hoàn chỉnh trên nền tảng Node.js, Express.js, Pug, Tailwind CSS và Microsoft SQL Server. Hệ thống giải quyết được các bài toán cốt lõi gồm quản lý biến thể Size × Màu × SKU, đặt hàng COD theo giao dịch ACID kèm snapshot dữ liệu, máy trạng thái đơn hàng, thẻ kho kiểm toán và phân hệ khách hàng thân thiết VAMOS CLUB. Toàn bộ tài liệu phân tích thiết kế, cơ sở dữ liệu 28 bảng và kết quả kiểm thử tự động (`205/205` lượt kiểm tra) đã được đối chiếu đồng bộ với mã nguồn thực tế.

<!-- PAGEBREAK -->

# TÀI LIỆU THAM KHẢO

1. **Node.js Foundation.** *Node.js Documentation*. Truy cập tại: https://nodejs.org/docs/latest/api/
2. **Express.js.** *Express - Node.js web application framework*. Truy cập tại: https://expressjs.com/
3. **Pug.** *Pug Template Engine Documentation*. Truy cập tại: https://pugjs.org/api/getting-started.html
4. **Tailwind Labs.** *Tailwind CSS Documentation*. Truy cập tại: https://tailwindcss.com/docs/installation
5. **Microsoft Corporation.** *SQL Server Technical Documentation & T-SQL Reference (Transactions, Table Hints)*. Truy cập tại: https://learn.microsoft.com/en-us/sql/sql-server/
6. **Tedious / node-mssql.** *Microsoft SQL Server client for Node.js*. Truy cập tại: https://www.npmjs.com/package/mssql
7. **Bcrypt.js.** *Optimized bcrypt in JavaScript*. Truy cập tại: https://www.npmjs.com/package/bcryptjs
8. **Docker Inc.** *Docker & Docker Compose Documentation*. Truy cập tại: https://docs.docker.com/
9. **Object Management Group (OMG).** *Unified Modeling Language (UML) Specification*. Truy cập tại: https://www.omg.org/spec/UML/
10. **Trường Cao đẳng Thực hành FPT Polytechnic.** *Giáo trình Phân tích và Thiết kế Hệ thống Thông tin; Tài liệu hướng dẫn trình bày Báo cáo Đồ án Tốt nghiệp (07.01.16- BM/FPL/HDCV/FE)*.
