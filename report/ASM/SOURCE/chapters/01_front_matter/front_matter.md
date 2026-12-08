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
* **MỤC LỤC HÌNH ẢNH** ... 5
* **MỤC LỤC BẢNG BIỂU** ... 6
* **DANH SÁCH THUẬT NGỮ & TỪ VIẾT TẮT** ... 8
* **PHẦN MỞ ĐẦU** ... 10
  * 1. PHÂN TÍCH HIỆN TRẠNG ... 10
  * 2. MỤC ĐÍCH CỦA SẢN PHẨM ... 10
  * 3. MỤC TIÊU HỆ THỐNG ... 10
  * 4. TÍNH NĂNG CƠ BẢN CỦA HỆ THỐNG ... 11
  * 5. ĐỐI TƯỢNG SỬ DỤNG ... 11
  * 6. CÔNG NGHỆ DÙNG ĐỂ PHÁT TRIỂN DỰ ÁN ... 11
  * 7. LẬP KẾ HOẠCH DỰ ÁN ... 12
* **CHƯƠNG I: CƠ SỞ LÝ THUYẾT** ... 15
  * 1. MÔ HÌNH CLIENT - SERVER ... 15
  * 2. NGÔN NGỮ JAVASCRIPT VÀ NODE.JS ... 17
  * 3. FRAMEWORK EXPRESS.JS ... 17
  * 4. MÔ HÌNH MVC VÀ KIẾN TRÚC HYBRID MVC ... 18
  * 5. TEMPLATE ENGINE PUG ... 19
  * 6. CSS FRAMEWORK TAILWIND CSS ... 19
  * 7. CƠ SỞ DỮ LIỆU MICROSOFT SQL SERVER ... 20
  * 8. CƠ CHẾ XÁC THỰC SESSION VÀ BẢO MẬT BCRYPT ... 20
  * 9. CÔNG NGHỆ DOCKER VÀ DOCKER COMPOSE ... 21
* **CHƯƠNG II: PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG** ... 22
  * 1. PHÂN TÍCH NGHIỆP VỤ ... 22
    * 1.1. Nghiệp vụ của Khách vãng lai (Guest) ... 22
    * 1.2. Nghiệp vụ của Khách hàng thành viên (Customer) ... 22
    * 1.3. Nghiệp vụ của Quản trị viên (Admin) ... 22
    * 1.4. Ma trận phân quyền các tác nhân ... 23
  * 2. THIẾT KẾ HỆ THỐNG ... 23
    * 2.1. Use Case ... 23
    * 2.2. Sitemap ... 28
    * 2.3. Mô hình thực thể quan hệ (ERD) ... 28
    * 2.4. Activity Diagram ... 51
  * 3. THIẾT KẾ GIAO DIỆN VÀ ĐẶC TẢ ... 54
    * 3.1. Trang chủ ... 55
    * 3.2. Cửa hàng sản phẩm ... 56
    * 3.3. Chi tiết sản phẩm ... 57
    * 3.4. Tìm kiếm và lọc sản phẩm ... 58
    * 3.5. Giỏ hàng ... 59
    * 3.6. Đặt hàng COD ... 60
    * 3.7. Lịch sử đơn hàng ... 61
    * 3.8. Đăng nhập và Đăng ký ... 62
    * 3.9. Trang quản lý tài khoản ... 63
    * 3.10. Admin Dashboard ... 64
    * 3.11. Quản lý sản phẩm và biến thể ... 65
    * 3.12. Quản lý đơn hàng ... 66
    * 3.13. Quản lý kho ... 67
    * 3.14. Quản lý voucher ... 68
    * 3.15. Giao diện VAMOS CLUB, ví điểm, đổi thưởng và đánh giá sản phẩm ... 69
* **CHƯƠNG III: TRIỂN KHAI MÃ NGUỒN** ... 71
  * 1. CẤU TRÚC MÃ NGUỒN ... 71
  * 2. KẾT NỐI CƠ SỞ DỮ LIỆU ... 71
  * 3. TRIỂN KHAI CÁC CHỨC NĂNG CHÍNH ... 72
    * 3.1. Đăng ký và Đăng nhập ... 72
    * 3.2. Tìm kiếm, Lọc sản phẩm và Quản lý biến thể SKU ... 72
    * 3.3. Giỏ hàng ... 73
    * 3.4. Đặt hàng COD và Tính toán Voucher ... 73
    * 3.5. Hủy đơn và Hoàn kho tự động ... 74
    * 3.6. Admin quản lý Đơn hàng, Sản phẩm và Tồn kho ... 74
    * 3.7. Voucher và Hệ thống VAMOS CLUB (Loyalty & Review-to-Earn) ... 74
* **CHƯƠNG IV: KIỂM THỬ** ... 75
  * 1. MỤC TIÊU KIỂM THỬ ... 75
  * 2. MÔI TRƯỜNG KIỂM THỬ ... 75
  * 3. PHƯƠNG PHÁP KIỂM THỬ ... 75
  * 4. BỘ TEST CASE THEO TỪNG CHỨC NĂNG ... 75
    * 4.1. Chức năng Đăng ký và Đăng nhập ... 75
    * 4.2. Chức năng Tìm kiếm, Lọc và Giỏ hàng ... 76
    * 4.3. Chức năng Đặt hàng COD, Voucher và Hủy đơn hoàn kho ... 77
    * 4.4. Chức năng VAMOS CLUB và Quản trị Admin ... 77
  * 5. KẾT QUẢ KIỂM THỬ ... 78
  * 6. ĐÁNH GIÁ CHẤT LƯỢNG VÀ GIỚI HẠN ... 79
* **CHƯƠNG V: TRIỂN KHAI** ... 80
  * 1. TÊN MIỀN ... 80
  * 2. VPS ... 80
  * 3. CẤU HÌNH MÔI TRƯỜNG ... 80
  * 4. HƯỚNG DẪN CÀI ĐẶT ... 80
  * 5. CẤU HÌNH SQL SERVER ... 80
  * 6. CHẠY ỨNG DỤNG ... 80
  * 7. TRIỂN KHAI DOCKER COMPOSE ... 81
  * 8. KẾ HOẠCH TRIỂN KHAI CLOUD VPS (DỰ KIẾN) ... 81
* **CHƯƠNG VI: HẠN CHẾ VÀ HƯỚNG PHÁT TRIỂN** ... 82
  * 1. HẠN CHẾ HIỆN TẠI ... 82
  * 2. HƯỚNG PHÁT TRIỂN TƯƠNG LAI ... 82
  * 3. KẾT LUẬN ... 82
* **TÀI LIỆU THAM KHẢO** ... 83
<!-- TOC_END -->

<!-- PAGEBREAK -->

# MỤC LỤC HÌNH ẢNH

<!-- LOF_START -->
* Hình 1: Mô hình Client - Server trong ứng dụng web ... 16
* Hình 2: Mô hình kiến trúc MVC ... 18
* Hình 3: Luồng xử lý một Request trong kiến trúc ứng dụng ... 18
* Hình 4: Cấu trúc tầng thực tế trong VAMOS STORE ... 19
* Hình 5: Sơ đồ Use Case tổng quát VAMOS STORE ... 24
* Hình 6: Sơ đồ Use Case chi tiết Đặt hàng COD ... 24
* Hình 7: Sơ đồ Use Case chi tiết Quản trị Admin ... 25
* Hình 8: Sơ đồ điều hướng màn hình (Sitemap) VAMOS STORE ... 28
* Hình 9: Mô hình thực thể quan hệ tổng thể (28 bảng vật lý) - VAMOS STORE ... 29
* Hình 10: Sơ đồ ERD phân hệ Sản phẩm và Kho hàng ... 29
* Hình 11: Sơ đồ ERD phân hệ Giỏ hàng, Đơn hàng và Khuyến mãi ... 30
* Hình 12: Sơ đồ ERD phân hệ VAMOS CLUB và Review-to-Earn ... 30
* Hình 13: Sơ đồ hoạt động - Đăng ký và Đăng nhập ... 52
* Hình 14: Sơ đồ hoạt động - Quản lý giỏ hàng ... 52
* Hình 15: Sơ đồ hoạt động - Đặt hàng COD ... 53
* Hình 16: Sơ đồ hoạt động - Xử lý đơn hàng Admin ... 53
* Hình 17: Sơ đồ hoạt động - Hủy đơn hàng và Hoàn kho tự động ... 54
* Hình 18: Sơ đồ hoạt động - Điều chỉnh tồn kho Admin ... 54
* Hình 19: Giao diện Trang chủ VAMOS STORE ... 55
* Hình 20: Giao diện Cửa hàng sản phẩm ... 56
* Hình 21: Giao diện Chi tiết sản phẩm ... 57
* Hình 22: Giao diện Tìm kiếm và lọc sản phẩm theo từ khóa ... 58
* Hình 23: Giao diện Giỏ hàng trực tuyến ... 59
* Hình 24: Giao diện Đặt hàng COD ... 60
* Hình 25: Giao diện Lịch sử đơn hàng của khách hàng ... 61
* Hình 26: Giao diện Đăng nhập tài khoản ... 62
* Hình 27: Giao diện Đăng ký tài khoản ... 62
* Hình 28: Giao diện Quản lý hồ sơ tài khoản khách hàng ... 63
* Hình 29: Giao diện Admin Dashboard tổng quan ... 64
* Hình 30: Giao diện Quản lý sản phẩm và biến thể SKU ... 65
* Hình 31: Giao diện Admin Quản lý đơn hàng ... 66
* Hình 32: Giao diện Quản lý tồn kho và Thẻ kho ... 67
* Hình 33: Giao diện Quản lý mã giảm giá (Voucher) ... 68
* Hình 34: Giao diện VAMOS CLUB — Ví điểm và Đổi Voucher ... 69
<!-- LOF_END -->

<!-- PAGEBREAK -->

# MỤC LỤC BẢNG BIỂU

<!-- LOT_START -->
* Bảng 1: Danh sách thuật ngữ và từ viết tắt ... 9
* Bảng 2: Tổng hợp công nghệ sử dụng trong dự án VAMOS STORE ... 12
* Bảng 3: Lập kế hoạch dự án VAMOS STORE ... 14
* Bảng 4: Ma trận phân quyền các tác nhân trong VAMOS STORE ... 23
* Bảng 5: Đối chiếu Use Case với Route và Controller thực tế ... 28
* Bảng 6: Thực thể `users` ... 31
* Bảng 7: Thực thể `addresses` ... 32
* Bảng 8: Thực thể `password_reset_tokens` ... 33
* Bảng 9: Thực thể `categories` ... 33
* Bảng 10: Thực thể `brands` ... 34
* Bảng 11: Thực thể `sizes` ... 34
* Bảng 12: Thực thể `colors` ... 34
* Bảng 13: Thực thể `products` ... 35
* Bảng 14: Thực thể `product_images` ... 36
* Bảng 15: Thực thể `product_variants` ... 37
* Bảng 16: Thực thể `inventory_transactions` ... 37
* Bảng 17: Thực thể `banners` ... 38
* Bảng 18: Thực thể `carts` ... 38
* Bảng 19: Thực thể `cart_items` ... 39
* Bảng 20: Thực thể `wishlist_items` ... 39
* Bảng 21: Thực thể `vouchers` ... 40
* Bảng 22: Thực thể `voucher_usages` ... 41
* Bảng 23: Thực thể `orders` ... 43
* Bảng 24: Thực thể `order_items` ... 43
* Bảng 25: Thực thể `order_status_histories` ... 44
* Bảng 26: Thực thể `reviews` ... 45
* Bảng 27: Thực thể `review_media` ... 46
* Bảng 28: Thực thể `user_points_wallets` ... 47
* Bảng 29: Thực thể `point_transactions` ... 48
* Bảng 30: Thực thể `loyalty_point_batches` ... 48
* Bảng 31: Thực thể `point_reward_rules` ... 50
* Bảng 32: Thực thể `voucher_redemptions` ... 51
* Bảng 33: Thực thể `schema_migrations` ... 51
* Bảng 34: Đặc tả giao diện Trang chủ ... 55
* Bảng 35: Đặc tả giao diện Cửa hàng sản phẩm ... 56
* Bảng 36: Đặc tả giao diện Chi tiết sản phẩm ... 57
* Bảng 37: Đặc tả giao diện Tìm kiếm và lọc sản phẩm ... 58
* Bảng 38: Đặc tả giao diện Giỏ hàng ... 59
* Bảng 39: Đặc tả giao diện Đặt hàng COD ... 60
* Bảng 40: Đặc tả giao diện Lịch sử đơn hàng ... 61
* Bảng 41: Đặc tả giao diện Đăng nhập và Đăng ký ... 63
* Bảng 42: Đặc tả giao diện Quản lý tài khoản ... 63
* Bảng 43: Đặc tả giao diện Admin Dashboard ... 64
* Bảng 44: Đặc tả giao diện Quản lý sản phẩm và biến thể ... 65
* Bảng 45: Đặc tả giao diện Quản lý đơn hàng ... 66
* Bảng 46: Đặc tả giao diện Quản lý kho ... 68
* Bảng 47: Đặc tả giao diện Quản lý voucher ... 69
* Bảng 48: Đặc tả giao diện VAMOS CLUB và Review-to-Earn ... 70
* Bảng 49: Bộ Test Case chức năng Đăng ký và Đăng nhập ... 76
* Bảng 50: Bộ Test Case chức năng Tìm kiếm, Lọc và Giỏ hàng ... 76
* Bảng 51: Bộ Test Case chức năng Đặt hàng COD, Voucher và Hủy đơn ... 77
* Bảng 52: Bộ Test Case chức năng VAMOS CLUB, Bảo mật và Admin ... 78
* Bảng 53: Tổng hợp kết quả kiểm thử tự động đã thực thi thực tế ... 79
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
