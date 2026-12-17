# LỜI THUYẾT TRÌNH (SPEAKER NOTES) — VAMOS STORE FINAL PRESENTATION

> **Dự án:** VAMOS STORE — MOVE YOUR WAY  
> **Môn học:** Dự án Java (`JAV102`) — Lớp `SD22341` — FPT Polytechnic Đà Nẵng  
> **Giảng viên hướng dẫn:** ThS. Hoàng Hà  
> **Thời lượng dự kiến:** 12–15 phút (~45–60 giây / slide)  
> **Lưu ý phân công người trình bày:** Chỉ gán sẵn những phần có bằng chứng phân công trong báo cáo ASM gốc (`Trần Trung Dũng`, `Trần Vĩnh Nhật`); các slide còn lại để `[Chỉnh sửa nếu cần]` để 5 thành viên chủ động phân chia trước buổi bảo vệ.

---

## Slide 01 — Trang bìa — VAMOS STORE
- **Người trình bày gợi ý:** Trần Trung Dũng (Trưởng nhóm)
- **Thời lượng dự kiến:** ~45–60 giây

Kính chào Thầy Hoàng Hà và hội đồng đánh giá. Em là Trần Trung Dũng, đại diện nhóm 5 sinh viên lớp SD22341, Trường Cao đẳng Thực hành FPT Polytechnic Đà Nẵng. Hôm nay nhóm xin trình bày báo cáo dự án cuối môn Dự án Java (JAV102) với đề tài: Website Thương mại Điện tử Giày Dép VAMOS STORE — khẩu hiệu MOVE YOUR WAY. Đây là sản phẩm phần mềm được xây dựng thực tế với đầy đủ giao diện khách hàng, cổng quản trị Admin, cơ sở dữ liệu 29 bảng trên SQL Server, tích hợp SePay Test Mode và quy trình kiểm thử tự động. Sau đây, em xin giới thiệu đội ngũ thực hiện dự án ở slide tiếp theo.

## Slide 02 — Our Team — Giới thiệu thành viên nhóm
- **Người trình bày gợi ý:** Trần Trung Dũng (Trưởng nhóm)
- **Thời lượng dự kiến:** ~45–60 giây

Nhóm dự án gồm 5 thành viên: Trần Trung Dũng (Trưởng nhóm), Nguyễn Trọng Nghĩa, Nguyễn Đình Hải, Trần Vĩnh Nhật và Nguyễn Ngọc Bảo Duy. Trong quá trình thực hiện, nhóm phân công rõ từ khâu khảo sát nghiệp vụ, xây dựng Use Case, thiết kế cơ sở dữ liệu, lập trình giao diện – backend đến kiểm thử chất lượng. (Lưu ý: Các thành viên có dòng vai trò chờ cập nhật sẽ tự giới thiệu ngắn phần đóng góp thực tế của mình tại buổi bảo vệ). Tiếp theo, nhóm xin trình bày tổng quan bài toán và lý do lựa chọn đề tài VAMOS STORE.

## Slide 03 — Tổng quan dự án — Lý do chọn đề tài
- **Người trình bày gợi ý:** Thành viên nhóm [Chỉnh sửa nếu cần]
- **Thời lượng dự kiến:** ~45–60 giây

Tại sao nhóm chọn xây dựng website thương mại điện tử giày dép? Khác với hàng hóa đơn giản, mỗi mẫu giày có hàng chục tổ hợp kích cỡ và màu sắc. Khách hàng thường gặp khó khăn khi không biết đúng size của mình còn hàng hay không, trong khi chủ cửa hàng dễ gặp lỗi bán vượt tồn kho hoặc khó theo dõi tiến trình giao hàng. VAMOS STORE giải quyết trực tiếp bài toán này bằng ma trận biến thể SKU, cơ chế trừ kho nguyên tử trong SQL Transaction, hỗ trợ cả COD lẫn chuyển khoản QR SePay và cổng Admin quản trị tập trung. Ở slide tiếp theo, nhóm sẽ trình bày cụ thể mục tiêu và phạm vi các đối tượng người dùng của hệ thống.

## Slide 04 — Mục tiêu & Phạm vi dự án
- **Người trình bày gợi ý:** Thành viên nhóm [Chỉnh sửa nếu cần]
- **Thời lượng dự kiến:** ~45–60 giây

Mục tiêu của nhóm là xây dựng một hệ thống hoạt động nhất quán từ giao diện đến cơ sở dữ liệu, đảm bảo dữ liệu tồn kho và đơn hàng không bị sai lệch. Về phạm vi người dùng, hệ thống tách bạch rõ 3 tác nhân được kiểm soát chặt ở phía máy chủ thông qua middleware requireAuth và requireAdmin: Khách vãng lai có thể xem hàng và tạo giỏ tạm; Khách hàng thành viên được đặt hàng, lưu Wishlist và tham gia tích điểm VAMOS CLUB; còn Quản trị viên vận hành trên Admin Portal riêng biệt và bị cô lập khỏi luồng giỏ hàng mua sắm. Tiếp theo là sơ đồ Use Case tổng quát của ba nhóm tác nhân này.

## Slide 05 — Phân tích nghiệp vụ — Use Case tổng quát
- **Người trình bày gợi ý:** Trần Vĩnh Nhật / Thành viên nhóm
- **Thời lượng dự kiến:** ~45–60 giây

Sơ đồ Use Case tổng quát tóm gọn 3 nhóm chức năng chính đã được cài đặt đầy đủ trong hệ thống. Ở phía trái, Guest có thể duyệt danh mục, tìm kiếm, xem biến thể size/màu và tạo tài khoản. Customer kế thừa toàn bộ khả năng xem hàng và có thêm 6 nhóm nghiệp vụ trọng tâm gồm quản lý hồ sơ, giỏ hàng tự động gộp, đặt hàng đa phương thức, theo dõi đơn, Wishlist và tích điểm VAMOS CLUB. Ở phía phải, Admin thao tác các chức năng quản trị sản phẩm, đơn hàng, kho, khách hàng, voucher và banner. Tiếp theo, nhóm xin trình bày luồng hoạt động chính của quy trình mua hàng.

## Slide 06 — Quy trình mua hàng
- **Người trình bày gợi ý:** Thành viên nhóm [Chỉnh sửa nếu cần]
- **Thời lượng dự kiến:** ~45–60 giây

Slide này mô tả hành trình đặt hàng hoàn chỉnh từ lúc khách truy cập đến khi hoàn tất đơn. Khách vãng lai có thể chọn biến thể size, màu và thêm vào giỏ hàng lưu trong Session; khi đăng nhập, hệ thống tự động gộp giỏ vào cơ sở dữ liệu. Tại bước tạo đơn, hệ thống dùng khóa dòng UPDLOCK trong SQL Transaction để trừ kho nguyên tử và lưu snapshot giá bất biến. Từ đây quy trình rẽ hai nhánh rõ ràng: với COD, Admin duyệt và thu tiền khi giao hàng mới chuyển sang COMPLETED và PAID; còn với BANK_TRANSFER SePay, đơn hàng chỉ chuyển sang PAID khi nhận được Webhook đã xác thực hợp lệ, còn nếu quá 15 phút chưa thanh toán, worker nền sẽ tự hủy đơn và hoàn kho. Để hiện thực hóa quy trình này, nhóm đã chọn bộ công nghệ trình bày ở slide tiếp theo.

## Slide 07 — Technology Stack — Công nghệ sử dụng
- **Người trình bày gợi ý:** Trần Trung Dũng / Thành viên nhóm
- **Thời lượng dự kiến:** ~45–60 giây

Về ngăn xếp công nghệ thực tế, backend của VAMOS STORE chạy trên Node.js phiên bản 24 và Express 4.21, tích hợp sẵn bcryptjs, chống CSRF và rate limiting. Giao diện sử dụng Pug SSR với 44 template kết hợp Tailwind CSS 3.4 để tối ưu tốc độ tải trang và hỗ trợ chế độ sáng tối cũng như song ngữ Việt – Anh. Tầng dữ liệu sử dụng Microsoft SQL Server 2025 với driver mssql, truy vấn tham số hóa 100% và cơ chế migration có SHA-256 checksum. Về hạ tầng và kiểm thử, hệ thống tích hợp Redis 7 lưu session bền vững, đóng gói Docker, chạy CI tự động bằng GitHub Actions, quét chất lượng mã bằng SonarCloud và kiểm thử bằng Playwright cùng bộ test tự động. Tiếp theo, nhóm sẽ trình bày sơ đồ kiến trúc hệ thống thể hiện cách các thành phần này kết nối với nhau.

## Slide 08 — System Architecture — Kiến trúc hệ thống
- **Người trình bày gợi ý:** Trần Trung Dũng
- **Thời lượng dự kiến:** ~45–60 giây

Kiến trúc của VAMOS STORE tuân theo mô hình Hybrid MVC kết hợp Service Layer và Background Workers độc lập. Một request từ trình duyệt đi qua lớp Middleware bảo mật gồm Session, chống CSRF, rate limiting và kiểm tra quyền, sau đó vào 13 module Routes, 10 Controllers và 7 Services trước khi truy cập SQL Server và Redis. Riêng đường dẫn Webhook của SePay được đăng ký trước tầng JSON và CSRF với express.raw để giữ nguyên raw body phục vụ kiểm tra chữ ký HMAC-SHA256. Ở góc phải dưới, hai worker chạy nền là sepayExpirationWorker và loyaltyWorker dùng khóa ứng dụng sp_getapplock trên SQL Server để đảm bảo an toàn khi mở rộng nhiều tiến trình. Tiếp theo, nhóm xin trình bày thiết kế cơ sở dữ liệu chi tiết với 29 bảng.

## Slide 09 — Database Design — Thiết kế cơ sở dữ liệu
- **Người trình bày gợi ý:** Trần Trung Dũng
- **Thời lượng dự kiến:** ~45–60 giây

Cơ sở dữ liệu VAMOS STORE vận hành trên Microsoft SQL Server 2025 với tổng cộng 29 bảng vật lý, 248 cột, 29 khóa chính, 37 khóa ngoại và 60 ràng buộc CHECK, được quản lý bằng 10 tệp migration có kiểm tra SHA-256. Để dễ theo dõi, 29 bảng được chia thành 6 nhóm nghiệp vụ rõ ràng: Tài khoản và địa chỉ, Sản phẩm và biến thể SKU, Giỏ hàng và kiểm toán kho, Đơn hàng kèm snapshot bất biến, bảng sepay_transactions ở Migration 010 phục vụ đối soát giao dịch chuyển khoản, và hệ thống Voucher cùng VAMOS CLUB. Đặc biệt, toàn bộ lược đồ giữa môi trường phát triển và môi trường kiểm thử đã được xác minh khớp 100%. Tiếp theo, nhóm xin giới thiệu giao diện thực tế của website.

## Slide 10 — Customer Experience — Giao diện Website
- **Người trình bày gợi ý:** Thành viên nhóm [Chỉnh sửa nếu cần]
- **Thời lượng dự kiến:** ~45–60 giây

Đây là ba ảnh chụp giao diện thực tế đang vận hành của VAMOS STORE. Bên trái là Trang chủ nổi bật với khối Hero sản phẩm, thanh tìm kiếm realtime và các cam kết dịch vụ. Góc trên bên phải là trang Danh mục 40 sản phẩm kèm bộ lọc theo danh mục, giới tính, kích cỡ EU và khoảng giá. Góc dưới bên phải là trang Chi tiết sản phẩm cho phép khách chọn màu sắc, kích cỡ và cảnh báo tức thì nếu biến thể đã tạm hết hàng. Toàn bộ giao diện đã được kiểm thử responsive trên cả Desktop, Tablet và Mobile. Tiếp theo là các chức năng chuyên sâu dành cho khách hàng.

## Slide 11 — Customer Features — Chức năng khách hàng
- **Người trình bày gợi ý:** Thành viên nhóm [Chỉnh sửa nếu cần]
- **Thời lượng dự kiến:** ~45–60 giây

Sau khi đăng nhập tài khoản thành viên, khách hàng sử dụng đầy đủ 4 nhóm chức năng chính minh họa bằng ảnh chụp thật trên slide. Thứ nhất là Giỏ hàng với thanh tiến độ miễn phí vận chuyển từ 500.000đ và ô áp dụng mã giảm giá. Thứ hai là trang Thanh toán kiểm tra định dạng số điện thoại và cho phép chọn COD hoặc chuyển khoản QR SePay. Thứ ba là trang Chi tiết đơn hàng hiển thị tiến độ 5 bước, trạng thái thanh toán và lịch sử thay đổi trạng thái minh bạch. Cuối cùng là khu vực tài khoản cá nhân gồm Wishlist lưu trực tiếp trên SQL Server, sổ địa chỉ và hạng thành viên VAMOS CLUB. Tiếp theo, nhóm xin trình bày phân hệ Quản trị Admin.

## Slide 12 — Admin Management — Chức năng quản trị
- **Người trình bày gợi ý:** Thành viên nhóm [Chỉnh sửa nếu cần]
- **Thời lượng dự kiến:** ~45–60 giây

Phân hệ Admin Portal được thiết kế riêng biệt nhằm kiểm soát toàn bộ vận hành của VAMOS STORE. Trên Dashboard, quản trị viên nhìn thấy ngay doanh thu thực tế chỉ tính từ đơn đã hoàn tất và đã thanh toán, số đơn chờ duyệt cùng cảnh báo biến thể tồn kho thấp. Ở các phân hệ con, Admin có thể CRUD sản phẩm và ma trận SKU, điều phối đơn hàng theo State Machine 6 bước có chặn các chuyển đổi sai nghiệp vụ, điều chỉnh kho có lưu lịch sử kiểm toán, quản lý voucher, banner và khóa tài khoản vi phạm với cơ chế hủy phiên tức thì. Tiếp theo, nhóm sẽ phân tích sâu 3 điểm nhấn kỹ thuật nổi bật nhất của dự án.

## Slide 13 — Key Features & Innovation — Tính năng nổi bật
- **Người trình bày gợi ý:** Trần Trung Dũng
- **Thời lượng dự kiến:** ~45–60 giây

Nhóm chọn ra 3 nhóm tính năng kỹ thuật nổi bật nhất. Đầu tiên là thanh toán chuyển khoản QR SePay: hệ thống sinh mã thanh toán riêng, xác thực webhook bằng HMAC-SHA256, xử lý chống trùng và có worker tự hủy đơn quá hạn 15 phút. Nhóm nhấn mạnh trung thực là luồng này đã được nghiệm thu thành công trên SePay TEST MODE với giao dịch mô phỏng 61424, chưa xác minh giao dịch tiền thật trên Production. Thứ hai là VAMOS CLUB hỗ trợ tích điểm mua hàng, Review-to-Earn, đổi voucher và đã cài đặt sẵn worker xử lý chu kỳ 12 tháng cùng hết hạn lô điểm 365 ngày trong mã nguồn, sẵn sàng kích hoạt khi triển khai Production. Thứ ba là cơ chế quản lý đơn hàng và tồn kho ACID với khóa dòng UPDLOCK/ROWLOCK chống overselling và hoàn kho idempotent đúng một lần. Tiếp theo là kết quả kiểm thử thực tế.

## Slide 14 — Testing & Project Results — Kiểm thử & Kết quả
- **Người trình bày gợi ý:** Trần Trung Dũng
- **Thời lượng dự kiến:** ~45–60 giây

Nhóm đầu tư nghiêm túc cho kiểm thử tự động trên cơ sở dữ liệu kiểm thử cô lập vamos_store_test_db. Các bộ kiểm thử chức năng và kỹ thuật đều đạt 0 lỗi: 118 ca Regression, 44 template Pug, đầy đủ bộ SePay Unit/Integration/Expiration/Playwright E2E, kiểm thử migration parity, và mô-đun JUnit/Selenium. Trên GitHub Actions, cả 3 workflow gồm Production Readiness CI (chạy thật Redis 7, Docker, SQL Server 2022 và Playwright), VAMOS STORE CI và Advanced Testing CI đều PASS; SonarCloud đạt Quality Gate A trên toàn bộ chỉ số bảo mật và độ tin cậy, đồng thời nhóm đã khắc phục các lỗ hổng bảo mật và deadlock phát hiện qua code review độc lập. Tuy nhiên, nhóm đánh giá trung thực trạng thái hiện tại là Conditional Go chứ chưa phải Production Ready vì chưa dựng hạ tầng máy chủ Production và chưa xác minh giao dịch SePay tiền thật. Sau đây là phần tổng kết và cảm ơn ở slide cuối cùng.

## Slide 15 — Kết luận và Cảm ơn — Q&A
- **Người trình bày gợi ý:** Trần Trung Dũng (Trưởng nhóm)
- **Thời lượng dự kiến:** ~45–60 giây

Tổng kết lại, nhóm đã hoàn thiện hệ thống thương mại điện tử giày dép VAMOS STORE với đầy đủ chức năng mua sắm, quản trị, cơ sở dữ liệu 29 bảng chuẩn hóa, bảo mật và quy trình kiểm thử tự động đa tầng. Trong giai đoạn phát triển tiếp theo, nhóm định hướng hoàn thiện hạ tầng Production, xác minh thanh toán SePay LIVE trên môi trường thật, kích hoạt vận hành định kỳ VAMOS CLUB và tiếp tục tối ưu hiệu năng – bảo mật. Nhóm xin chân thành cảm ơn Thầy Hoàng Hà và quý Thầy Cô đã lắng nghe bài trình bày. Sau đây nhóm rất mong nhận được các câu hỏi và góp ý để hoàn thiện sản phẩm tốt hơn ạ!
