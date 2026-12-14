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
