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
