# SPEAKER NOTES — BÀI THUYẾT TRÌNH BẢO VỆ VAMOS STORE (JAV102)

> **Đề tài:** Xây dựng Website VAMOS STORE (`VAMOS STORE — MOVE YOUR WAY`)  
> **Trường:** FPT Polytechnic Đà Nẵng · **Môn học:** Dự án Java (JAV102) · **GVHD:** ThS. Hoàng Hà  
> **Nhóm thực hiện (3 thành viên):** Trần Trung Dũng (Trưởng nhóm), Trần Vĩnh Nhật, Trần Duy Hoàng Sa  
> **Tổng số slide:** 15 slide · **Tổng thời lượng dự kiến:** ~12–13 phút (+ Q&A)  
> **Lưu ý:** Toàn bộ lời thuyết trình dưới đây cũng đã được nhúng trực tiếp vào phần Speaker Notes của file `VAMOS_STORE_FINAL_PRESENTATION.pptx`.

## Gợi ý chia phần trình bày (linh hoạt theo nhóm)
- **Trần Trung Dũng (Slide 1, 2, 3, 4, 7, 8, 9, 13, 14, 15):** Giới thiệu, mục tiêu/phạm vi, công nghệ, kiến trúc, CSDL, tính năng kỹ thuật nổi bật, kiểm thử và kết luận.
- **Trần Vĩnh Nhật (Slide 5, 6):** Sơ đồ Use Case và quy trình đặt hàng (COD & SePay).
- **Trần Duy Hoàng Sa (Slide 10, 11, 12):** Giao diện khách hàng, chức năng khách hàng và hệ thống quản trị Admin.

---

## Slide 01 — Trang bìa — VAMOS STORE
- **Người trình bày gợi ý:** Trần Trung Dũng  
- **Thời lượng dự kiến:** 40 giây

Em xin chào Thầy/Cô và các bạn. Hôm nay nhóm em gồm ba thành viên là Trần Trung Dũng, Trần Vĩnh Nhật và Trần Duy Hoàng Sa xin phép trình bày bài báo cáo cuối môn Dự án Java (JAV102) với đề tài: Xây dựng Website VAMOS STORE.

VAMOS STORE là website thương mại điện tử bán giày dép mà nhóm đã tự phân tích nghiệp vụ, thiết kế cơ sở dữ liệu, lập trình và kiểm thử trong học kỳ này. Trong khoảng 12 đến 15 phút tới, nhóm sẽ trình bày lần lượt từ mục tiêu, phân tích thiết kế, kiến trúc hệ thống, giao diện thực tế cho đến kết quả kiểm thử và những hạn chế còn tồn tại.

[Chuyển tiếp]: Trước tiên, em xin giới thiệu nhanh ba thành viên và phân công công việc của nhóm.

---

## Slide 02 — Thành viên thực hiện
- **Người trình bày gợi ý:** Trần Trung Dũng  
- **Thời lượng dự kiến:** 40 giây

Nhóm em gồm 3 thành viên và phân chia theo từng mảng chức năng rõ ràng để hạn chế trùng lặp khi ghép code.

Em là Trần Trung Dũng, trưởng nhóm, phụ trách phân tích tác nhân, thiết kế cơ sở dữ liệu, khởi tạo dự án cũng như các phân hệ tài khoản, giỏ hàng, đặt hàng COD và VAMOS CLUB. Bạn Trần Vĩnh Nhật phối hợp xây dựng Use Case, vẽ Activity Diagram và phát triển phân hệ sản phẩm, biến thể size/màu cùng bộ lọc. Bạn Trần Duy Hoàng Sa thiết kế Sitemap, giao diện và xây dựng các màn hình quản trị Admin gồm đơn hàng, kho, voucher và banner.

[Chuyển tiếp]: Tiếp theo, em xin trình bày tổng quan về bài toán và lý do nhóm chọn xây dựng VAMOS STORE.

---

## Slide 03 — Giới thiệu VAMOS STORE
- **Người trình bày gợi ý:** Trần Trung Dũng  
- **Thời lượng dự kiến:** 45 giây

Nhóm em chọn đề tài website bán giày dép vì đây là bài toán quen thuộc nhưng có nhiều yêu cầu nghiệp vụ khá chặt chẽ. Một đôi giày không chỉ có một mã sản phẩm chung mà còn chia theo từng size và màu sắc, nên nếu quản lý tồn kho không gắn chặt với đơn hàng thì rất dễ xảy ra tình trạng bán vượt số lượng trong kho.

Vì vậy, VAMOS STORE được xây dựng để hỗ trợ trọn vẹn hai phía: khách hàng có thể tìm kiếm, lọc sản phẩm, chọn đúng biến thể và đặt hàng nhanh; còn quản trị viên quản lý tập trung toàn bộ sản phẩm, biến thể SKU, tồn kho, đơn hàng và khuyến mãi trên cùng một hệ thống.

[Chuyển tiếp]: Để làm rõ những phần nhóm đã hoàn thành và những giới hạn hiện tại, em xin sang slide Mục tiêu và Phạm vi.

---

## Slide 04 — Mục tiêu & Phạm vi
- **Người trình bày gợi ý:** Trần Trung Dũng  
- **Thời lượng dự kiến:** 50 giây

Về mục tiêu và phạm vi, nhóm em chia hệ thống thành ba nhóm rõ ràng để Thầy/Cô dễ theo dõi.

Thứ nhất là ba đối tượng sử dụng gồm khách vãng lai Guest, khách hàng đã đăng nhập Customer và quản trị viên Admin. Thứ hai là nhóm chức năng cốt lõi đã cài đặt hoàn chỉnh và chạy kiểm thử hồi quy như quản lý sản phẩm, biến thể, giỏ hàng, đặt hàng COD, tồn kho, voucher, wishlist và chương trình tích điểm VAMOS CLUB. Thứ ba là nhóm thanh toán chuyển khoản SePay, bao gồm tạo mã thanh toán, QR, webhook xác thực HMAC và tự động hết hạn đơn: phần này nhóm đã tích hợp và kiểm thử nội bộ ở môi trường TEST MODE.

Nhóm cũng xin nêu thẳng phạm vi còn lại: hệ thống chưa triển khai Production, chưa chạy giao dịch SePay LIVE thật và chức năng đặt lại mật khẩu qua email hiện mới có ở thiết kế bảng CSDL.

[Chuyển tiếp]: Sau đây bạn Trần Vĩnh Nhật sẽ trình bày sơ đồ Use Case và quy trình đặt hàng của hệ thống.

---

## Slide 05 — Phân tích chức năng hệ thống (Use Case)
- **Người trình bày gợi ý:** Trần Vĩnh Nhật  
- **Thời lượng dự kiến:** 45 giây

Em là Trần Vĩnh Nhật, em xin trình bày sơ đồ Use Case tổng quát của VAMOS STORE.

Hệ thống có ba tác nhân. Ở bên trái, Customer kế thừa từ Guest nên mũi tên tổng quát hóa đầu tam giác rỗng hướng lên phía Guest. Điều này thể hiện khách hàng sau khi đăng nhập vẫn giữ đầy đủ các thao tác xem, tìm kiếm và lọc sản phẩm của khách vãng lai, đồng thời có thêm các chức năng mua hàng, quản lý đơn, wishlist và VAMOS CLUB.

Ở bên phải, Admin là một tác nhân độc lập, không kế thừa Guest và không sử dụng giỏ hàng mua sắm. Admin truy cập cổng quản trị riêng để quản lý sản phẩm, biến thể SKU, đơn hàng, tồn kho, voucher, banner và khách hàng.

[Chuyển tiếp]: Từ sơ đồ chức năng này, em xin đi sâu vào quy trình đặt hàng thực tế của một khách hàng.

---

## Slide 06 — Quy trình đặt hàng
- **Người trình bày gợi ý:** Trần Vĩnh Nhật  
- **Thời lượng dự kiến:** 50 giây

Ở slide này, nhóm em trình bày cách hệ thống xử lý một đơn hàng từ lúc khách chọn giày cho đến khi hoàn tất.

Sau khi chọn sản phẩm, chọn size và màu, khách thêm vào giỏ hàng rồi chuyển sang Checkout. Tại thời điểm nhấn đặt hàng, hệ thống mở một transaction SQL để kiểm tra lại biến thể, tồn kho và voucher rồi trừ kho ngay.

Từ đây đơn hàng chia hai nhánh. Với COD, đơn ở trạng thái chờ xác nhận, Admin duyệt, giao hàng và chỉ khi hoàn tất hệ thống mới chuyển trạng thái thanh toán sang PAID. Với chuyển khoản SePay, hệ thống sinh thêm payment_code và đếm ngược 15 phút; chỉ khi webhook xác thực chữ ký HMAC hợp lệ và khớp số tiền thì đơn mới chuyển PAID và Admin mới được xác nhận giao hàng. Nếu quá hạn chưa trả tiền, worker tự hủy đơn và hoàn kho; còn giao dịch sai tiền hoặc đến muộn sẽ được ghi nhận để đối soát chứ không tự động đánh dấu thành công.

[Chuyển tiếp]: Tiếp theo, em xin giới thiệu các công nghệ và thư viện nhóm đã sử dụng để xây dựng hệ thống.

---

## Slide 07 — Công nghệ phát triển
- **Người trình bày gợi ý:** Trần Trung Dũng  
- **Thời lượng dự kiến:** 45 giây

Về công nghệ, toàn bộ các phiên bản trên slide đều được nhóm đối chiếu trực tiếp từ package.json của dự án.

Ở tầng Backend, nhóm sử dụng Node.js và Express 4 để tổ chức routing, kết hợp express-session quản lý phiên và bcryptjs để băm mật khẩu. Ở tầng Frontend, nhóm chọn mô hình kết xuất phía server bằng Pug với 44 template kết hợp Tailwind CSS để tối ưu hiển thị trên cả máy tính và điện thoại.

Dữ liệu nghiệp vụ được lưu trên Microsoft SQL Server qua thư viện mssql nhằm tận dụng transaction ACID và cơ chế khóa dòng. Ngoài ra, nhóm đã tích hợp Redis Session Store cho cấu hình Production, đóng gói multi-stage Docker và dùng Playwright cùng GitHub Actions để chạy kiểm thử tự động.

[Chuyển tiếp]: Các công nghệ này được tổ chức thành các tầng xử lý như thế nào, em xin chuyển sang phần Kiến trúc ứng dụng.

---

## Slide 08 — Kiến trúc ứng dụng
- **Người trình bày gợi ý:** Trần Trung Dũng  
- **Thời lượng dự kiến:** 50 giây

Thay vì dồn toàn bộ logic vào Controller theo kiểu MVC đơn giản, nhóm tổ chức mã nguồn theo mô hình Hybrid MVC kết hợp Service Layer để dễ kiểm thử và bảo trì.

Khi request đi vào src/app.js, hai đường dẫn đặc biệt là /health và /webhook được gắn riêng trước parser và session: /health để tránh tạo session rác, còn /webhook để giữ nguyên raw body phục vụ xác thực HMAC. Các request còn lại đi qua file điều phối index.js với 10 nhóm route nghiệp vụ, qua lớp middleware xác thực, phân quyền, CSRF và rate limit, rồi vào Controller và gọi xuống Service Layer xử lý transaction với SQL Server.

Bên cạnh web server chính, hệ thống còn tách hai background worker riêng cho hết hạn thanh toán SePay và chu kỳ điểm thưởng VAMOS CLUB, dùng khóa sp_getapplock để tránh chạy chồng lấn.

[Chuyển tiếp]: Để các tầng dịch vụ này chạy nhất quán, phần thiết kế cơ sở dữ liệu đóng vai trò nền tảng ở slide tiếp theo.

---

## Slide 09 — Thiết kế Cơ sở dữ liệu
- **Người trình bày gợi ý:** Trần Trung Dũng  
- **Thời lượng dự kiến:** 55 giây

Về thiết kế cơ sở dữ liệu trên SQL Server, nhóm ghi rõ hai mốc để Thầy/Cô tiện đối chiếu với báo cáo ASM.

Ở mốc trước khi tích hợp SePay (Migration 001 đến 009), schema gồm 28 bảng, 233 cột và 36 khóa ngoại. Sau khi bổ sung Migration 010 cho chuyển khoản SePay, schema hiện hành gồm 29 bảng, 248 cột, 29 khóa chính, 37 khóa ngoại và 60 ràng buộc CHECK, trong đó thêm bảng sepay_transactions 14 cột và cột payment_code trên bảng orders.

Bên phải là các mối quan hệ cốt lõi: một người dùng có một giỏ hàng và nhiều đơn hàng; mỗi sản phẩm tách thành nhiều biến thể SKU để quản lý tồn kho; mỗi đơn hàng gắn với order_items và tối đa nhiều bản ghi đối soát sepay_transactions; ví điểm VAMOS CLUB gắn 1-1 với người dùng kèm sổ cái giao dịch điểm.

[Chuyển tiếp]: Tiếp theo, bạn Trần Duy Hoàng Sa sẽ giới thiệu giao diện thực tế và các phân hệ người dùng.

---

## Slide 10 — Giao diện khách hàng
- **Người trình bày gợi ý:** Trần Duy Hoàng Sa  
- **Thời lượng dự kiến:** 40 giây

Em là Trần Duy Hoàng Sa, em xin giới thiệu phần giao diện thực tế của VAMOS STORE.

Ảnh lớn bên trái là trang danh mục sản phẩm. Khách có thể lọc theo dòng giày, giới tính, size, khoảng giá và sắp xếp ngay trên cùng màn hình mà không bị rối mắt. Hai ảnh nhỏ bên phải là trang chi tiết sản phẩm và trang danh sách yêu thích Wishlist trong khu vực tài khoản khách hàng.

Ở trang chi tiết, khi khách đổi màu sắc hoặc kích cỡ, giao diện sẽ cập nhật ngay số lượng tồn kho tương ứng của biến thể SKU đó để tránh việc chọn nhầm size đã hết hàng.

[Chuyển tiếp]: Từ bước xem sản phẩm, em xin chuyển sang các chức năng mua sắm chính dành cho khách hàng.

---

## Slide 11 — Chức năng dành cho khách hàng
- **Người trình bày gợi ý:** Trần Duy Hoàng Sa  
- **Thời lượng dự kiến:** 45 giây

Với khách hàng sau khi đăng nhập, hệ thống cung cấp trọn vẹn quy trình mua sắm như ba màn hình tiêu biểu trên slide.

Đầu tiên là Giỏ hàng: nếu trước đó khách đã thêm giày khi chưa đăng nhập, hệ thống sẽ tự gộp giỏ hàng tạm vào tài khoản. Tiếp theo là màn hình Checkout, nơi khách chọn địa chỉ nhận, áp mã voucher và chọn giữa COD hoặc chuyển khoản SePay. Thứ ba là trang VAMOS CLUB để khách xem điểm tích lũy, hạng thành viên và đổi điểm lấy mã giảm giá cá nhân.

Ngoài ba màn hình này, khách hàng còn có trang Wishlist lưu sản phẩm yêu thích, quản lý hồ sơ, sổ địa chỉ và theo dõi hoặc hủy đơn khi đơn vẫn đang ở trạng thái chờ xác nhận.

[Chuyển tiếp]: Bây giờ em xin chuyển sang khu vực quản trị dành riêng cho Admin.

---

## Slide 12 — Hệ thống quản trị Admin
- **Người trình bày gợi ý:** Trần Duy Hoàng Sa  
- **Thời lượng dự kiến:** 50 giây

Khu vực quản trị Admin được tách hoàn toàn khỏi giao diện mua sắm của khách hàng, dùng layout riêng và kiểm tra quyền ở phía server trên mọi tuyến đường /admin.

Trên màn hình Dashboard, Admin xem nhanh tổng số đơn, doanh thu tính trên các đơn đã hoàn tất và đã thanh toán, cùng danh sách biến thể sắp hết hàng. Ở mục Sản phẩm, Admin thêm sửa thông tin giày và quản lý từng biến thể SKU. Ở mục Đơn hàng và Kho, mọi thao tác chuyển trạng thái đều bị ràng buộc theo ma trận hợp lệ, đặc biệt đơn chuyển khoản chưa thanh toán không thể duyệt giao hàng, và mọi lần nhập xuất kho đều lưu vào bảng nhật ký kiểm toán.

Ngoài ra, Admin còn quản lý danh sách khách hàng, tạo mã voucher và cập nhật banner trang chủ.

[Chuyển tiếp]: Tiếp theo, nhóm xin trình bày ba tính năng kỹ thuật nổi bật mà nhóm đầu tư sâu nhất trong đồ án.

---

## Slide 13 — Tính năng nổi bật
- **Người trình bày gợi ý:** Trần Trung Dũng  
- **Thời lượng dự kiến:** 55 giây

Trong quá trình làm đồ án, nhóm tập trung xử lý sâu ba tính năng nổi bật có nhiều bài toán về toàn vẹn dữ liệu.

Đầu tiên là thanh toán chuyển khoản SePay. Như ảnh minh họa bên trái, ở môi trường TEST MODE hệ thống hiển thị cảnh báo rõ ràng và khóa mã QR tài khoản thật. Khi webhook gửi về, server xác thực chữ ký HMAC-SHA256 trực tiếp trên raw body, kiểm tra idempotency và chỉ đánh dấu PAID khi khớp số tiền và còn hạn. Phần này nhóm đã kiểm thử thành công ở TEST MODE và chưa xác minh giao dịch LIVE trên Production.

Thứ hai là hệ thống VAMOS CLUB gồm tích điểm mua hàng, thưởng điểm đánh giá Review-to-Earn, trừ điểm theo lô hết hạn sớm nhất FEFO và đổi voucher cá nhân. Thứ ba là xử lý đơn hàng và tồn kho với thứ tự khóa dòng thống nhất để tránh deadlock, chống bán quá tồn và hoàn kho đúng một lần khi hủy đơn.

[Chuyển tiếp]: Để chứng minh các cơ chế này hoạt động đúng thực tế, em xin trình bày phần Kiểm thử và Kết quả.

---

## Slide 14 — Kiểm thử & Kết quả
- **Người trình bày gợi ý:** Trần Trung Dũng  
- **Thời lượng dự kiến:** 55 giây

Để đảm bảo hệ thống chạy ổn định và tránh lỗi hồi quy khi thêm chức năng mới, nhóm chạy kiểm thử tự động trực tiếp trên GitHub Actions với SQL Server 2022, Redis 7 và Docker thật tại commit ffa8f0c.

Như bảng bên trái, toàn bộ các bộ test chính đều đạt 100%, gồm 18 test SePay Unit, 19 test SePay Integration, 10 test Payment Expiration, 3 test Playwright E2E, 118 test Regression và 23 test kiểm chứng các lỗi bảo mật và concurrency sau vòng rà soát độc lập. Ngoài ra, nhánh kiểm thử nâng cao có 49 test JUnit 5 pass và mã nguồn Selenium biên dịch sạch, nhưng Selenium E2E chưa chạy trực tiếp trên CI.

Về phân tích tĩnh, SonarCloud tại commit ffa8f0c đạt Quality Gate OK với xếp hạng A cho cả ba tiêu chí Security, Reliability và Maintainability, không còn issue mới nào. Tuy nhiên nhóm vẫn ghi rõ kết quả này thuộc môi trường test/CI, chưa phải nghiệm thu trên hạ tầng Production.

[Chuyển tiếp]: Cuối cùng, em xin tổng kết ngắn gọn những gì nhóm đã đạt được, hạn chế và hướng phát triển.

---

## Slide 15 — Kết luận & Cảm ơn
- **Người trình bày gợi ý:** Trần Trung Dũng  
- **Thời lượng dự kiến:** 40 giây

Tóm lại, qua đồ án JAV102, nhóm em đã xây dựng được website bán giày VAMOS STORE với đầy đủ các chức năng chính cho cả khách hàng và quản trị viên, nền tảng CSDL 29 bảng nhất quán, hệ thống kiểm thử tự động và tích hợp thanh toán chuyển khoản SePay ở chế độ TEST MODE.

Nhóm cũng nhìn nhận rõ các hạn chế còn lại như chưa triển khai máy chủ Production, chưa chạy giao dịch SePay LIVE thật và cần hoàn thiện thêm các quy trình vận hành thực tế. Đây cũng sẽ là hướng phát triển tiếp theo của nhóm khi có đủ điều kiện hạ tầng.

Em xin thay mặt nhóm cảm ơn Thầy/Cô và các bạn đã lắng nghe phần trình bày. Nhóm em rất mong nhận được câu hỏi và góp ý từ Thầy/Cô để hoàn thiện sản phẩm tốt hơn ạ.

---
