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
