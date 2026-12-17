# 25 CÂU HỎI PHẢN BIỆN THƯỜNG GẶP — MÔN JAV102 (VAMOS STORE)

Mỗi câu gồm: **Câu hỏi**, **Trả lời chi tiết**, **File chứng minh mở trực tiếp**, và **Câu nói ngắn gọn khi bảo vệ**.

---

## NHÓM 1: KIẾN TRÚC & CÔNG NGHỆ

### Câu 1: Vì sao nhóm chọn kiến trúc Hybrid MVC + Service Layer thay vì viết hết trong Controller?
- **Trả lời:** Tách nghiệp vụ phức tạp (trừ kho ACID, tính voucher, webhook SePay, tích điểm VAMOS CLUB) sang `src/services/` giúp Controller chỉ làm nhiệm vụ nhận/validate request và render Pug, dễ viết unit test cô lập và tái sử dụng logic giữa web controller và background worker.
- **Chứng minh:** `src/app.js`, `src/controllers/checkout.controller.js`, `src/services/order.service.js`.
- **Nói ngắn:** *"Nhóm tách Service Layer để gom transaction và nghiệp vụ khó vào một chỗ, vừa dễ tái sử dụng cho worker nền vừa dễ unit test ạ."*

### Câu 2: Thứ tự middleware trong `src/app.js` có điểm gì đặc biệt?
- **Trả lời:** `/health` được gắn trước `express-session` để healthcheck không tạo session rác; `/webhook/sepay` được gắn trước `express.json()` và CSRF bằng `express.raw()` để giữ nguyên raw body phục vụ tính chữ ký HMAC-SHA256.
- **Chứng minh:** `src/app.js`, `src/routes/health.routes.js`, `src/routes/webhook.routes.js`.
- **Nói ngắn:** *"Nếu gắn express.json trước webhook thì raw body bị biến đổi, không xác thực HMAC chuẩn được ạ."*

### Câu 3: Vì sao dự án dùng Node.js/Express trong môn JAV102?
- **Trả lời:** Dự án web VAMOS STORE được xây dựng trên Node.js + Express + Pug + SQL Server theo đúng hồ sơ thiết kế và phân tích từ đầu học kỳ; phần kiểm thử nâng cao SOF309 bổ trợ sử dụng Java 17 + JUnit 5 + Selenium WebDriver 4 kiểm thử trực tiếp trên chính hệ thống này.
- **Chứng minh:** `package.json`, `01-UNIT-TESTING/pom.xml`, `02-SELENIUM-AUTOMATION/pom.xml`.
- **Nói ngắn:** *"Ứng dụng web chạy Node.js/Express + SQL Server theo đúng thiết kế nhóm đăng ký, còn bộ kiểm thử Unit và Selenium ở SOF309 được viết bằng Java 17 ạ."*

### Câu 4: Khi triển khai Production, session lưu ở đâu? Có dùng MemoryStore không?
- **Trả lời:** Ở `development`/`test` dùng `MemoryStore` cho tiện chạy cục bộ; khi `NODE_ENV=production`, hệ thống bắt buộc dùng **RedisStore (`connect-redis` + `redis`)** với prefix `vamos:sess:` và fail-fast nếu thiếu `REDIS_URL`.
- **Chứng minh:** `src/config/app.config.js`, `src/app.js`, `docker-compose.prod.yml`.
- **Nói ngắn:** *"Production bắt buộc lưu session trên Redis qua connect-redis để không mất phiên khi restart và dùng được nhiều tiến trình ạ."*

### Câu 5: `trust proxy` được cấu hình như thế nào để tránh giả mạo `X-Forwarded-Proto`?
- **Trả lời:** Không bao giờ đặt `app.set('trust proxy', true)`. Cấu hình qua biến `TRUST_PROXY` (`false`, `1`, `loopback` hoặc IP/CIDR cụ thể); khi `NODE_ENV=production` nếu đặt `true` ứng dụng sẽ từ chối khởi động.
- **Chứng minh:** `src/config/app.config.js`, `src/app.js`, `.env.example`.
- **Nói ngắn:** *"Nhóm cấm cấu hình trust proxy = true để client không tự giả mạo header HTTPS được ạ."*

---

## NHÓM 2: ĐƠN HÀNG, TỒN KHO & TRANSACTION

### Câu 6: Nếu 2 khách hàng cùng bấm đặt đôi giày cuối cùng ở cùng 1 mili-giây thì hệ thống xử lý thế nào?
- **Trả lời:** `createOrder()` mở một SQL Transaction và khóa các dòng `product_variants` bằng gợi ý khóa `WITH (UPDLOCK, ROWLOCK)`. Giao dịch thứ hai phải chờ giao dịch đầu trừ kho và commit xong; khi đọc lại thấy `stock_quantity < quantity` sẽ bị chặn và rollback.
- **Chứng minh:** `src/services/order.service.js`.
- **Nói ngắn:** *"Nhóm dùng khóa dòng UPDLOCK, ROWLOCK trong SQL Transaction nên chỉ một người mua thành công, người còn lại nhận báo hết hàng ngay ạ."*

### Câu 7: Nhóm làm thế nào để tránh SQL Deadlock khi 2 đơn hàng mua cùng nhiều đôi giày theo thứ tự khác nhau?
- **Trả lời:** Trước khi khóa dòng `product_variants`, danh sách `variantId` được sắp xếp tăng dần (`sort`) để mọi transaction luôn chiếm khóa theo cùng một thứ tự cố định, triệt tiêu chu trình chờ khóa vòng (deadlock).
- **Chứng minh:** `src/services/order.service.js`.
- **Nói ngắn:** *"Mọi giao dịch đều sắp xếp variant ID tăng dần trước khi khóa UPDLOCK nên không xảy ra khóa chéo gây deadlock ạ."*

### Câu 8: Nếu sau này Admin tăng giá giày hoặc đổi tên sản phẩm, đơn hàng cũ có bị đổi tiền không?
- **Trả lời:** Không. Khi đặt hàng, hệ thống lưu **snapshot bất biến** (`product_name_snapshot`, `size_snapshot`, `color_snapshot`, `unit_price`, `line_total`) vào `order_items` và `voucher_code_snapshot`, địa chỉ giao hàng vào `orders`.
- **Chứng minh:** `database/mssql_schema.sql` (bảng `orders`, `order_items`), `src/services/order.service.js`.
- **Nói ngắn:** *"Giá và tên sản phẩm tại thời điểm mua được chụp cứng thành snapshot trong order_items nên đổi giá sau này không ảnh hưởng đơn cũ ạ."*

### Câu 9: Khi khách hàng hoặc worker hủy đơn, làm sao đảm bảo không hoàn kho 2 lần?
- **Trả lời:** Quá trình hủy đơn chạy trong SQL Transaction, khóa dòng đơn hàng bằng `UPDLOCK, ROWLOCK`, kiểm tra điều kiện trạng thái hiện tại chưa phải `CANCELLED`; chỉ khi chuyển trạng thái thành công từ trạng thái hợp lệ sang `CANCELLED` mới cộng lại `stock_quantity`, ghi `inventory_transactions` và giải phóng `voucher_usages`.
- **Chứng minh:** `src/services/order.service.js`, `src/jobs/expireSePayOrders.js`.
- **Nói ngắn:** *"Hệ thống khóa dòng đơn hàng và kiểm tra trạng thái chưa CANCELLED trong cùng transaction nên thao tác hoàn kho là idempotent, chỉ chạy đúng 1 lần ạ."*

### Câu 10: Admin có thể bấm chuyển đơn COD trực tiếp từ `PENDING` sang `COMPLETED` không?
- **Trả lời:** Không. Hệ thống áp dụng **Order State Machine** chặt chẽ (`PENDING → CONFIRMED → PROCESSING → SHIPPING → COMPLETED`, và chỉ cho `CANCELLED` ở các bước hợp lệ). Ngoài ra đơn `BANK_TRANSFER` đang `UNPAID` bị chặn không cho duyệt sang `CONFIRMED`/`SHIPPING`.
- **Chứng minh:** `src/services/order.service.js`, `01-UNIT-TESTING/src/main/java/com/vamos/domain/OrderStateMachine.java`.
- **Nói ngắn:** *"Cả backend lẫn Admin đều bị chặn bởi ma trận chuyển trạng thái, đặc biệt đơn chuyển khoản chưa trả tiền không thể duyệt giao hàng ạ."*

---

## NHÓM 3: THANH TOÁN SEPAY & WORKER HẾT HẠN

### Câu 11: Webhook `/webhook/sepay` xác thực bằng cách nào để tránh kẻ xấu giả mạo báo đã chuyển tiền?
- **Trả lời:** Server đọc raw body, kiểm tra chữ ký **HMAC-SHA256** (dùng `crypto.timingSafeEqual` chống timing attack), kiểm tra `transferType = 'in'`, đối chiếu `payment_code`, số tiền (`transferAmount >= total_amount`) và thời hạn đơn hàng trước khi chuyển `PAID`.
- **Chứng minh:** `src/services/sepay.service.js`, `src/controllers/sepay.controller.js`.
- **Nói ngắn:** *"Webhook xác thực chữ ký HMAC-SHA256 bằng timingSafeEqual trên raw body và đối chiếu đúng mã đơn, đúng số tiền mới đánh dấu PAID ạ."*

### Câu 12: Nếu SePay gửi trùng cùng 1 webhook 2 lần (retry), hệ thống có xử lý trùng không?
- **Trả lời:** Không. Bảng `sepay_transactions` có ràng buộc `UNIQUE(sepay_transaction_id)` và service kiểm tra idempotency trước khi cập nhật đơn; lần gửi lại trả `200 OK` với kết quả `DUPLICATE`, không ghi nhận thanh toán lần 2 và không sinh thêm lịch sử trùng.
- **Chứng minh:** `database/migrations/010_add_sepay_bank_transfer.sql`, `src/services/sepay.service.js`.
- **Nói ngắn:** *"Cả tầng DB (UNIQUE trên sepay_transaction_id) lẫn tầng Service đều chặn trùng nên nhận lại cùng giao dịch chỉ trả DUPLICATE ạ."*

### Câu 13: Làm sao đảm bảo môi trường TEST không gọi nhầm tài khoản ngân hàng hoặc secret LIVE?
- **Trả lời:** Khi `NODE_ENV=test`, `app.config.js` chỉ đọc `SEPAY_TEST_WEBHOOK_SECRET` / `SEPAY_TEST_WEBHOOK_AUTH` và tuyệt đối **không fallback** sang biến LIVE (fail-closed nếu thiếu). Trên giao diện thanh toán ở TEST MODE cũng ẩn/khóa mã QR tài khoản thật.
- **Chứng minh:** `src/config/app.config.js`, `src/services/sepay.service.js`, `src/views/pages/checkout/payment.pug`.
- **Nói ngắn:** *"Cấu hình TEST và LIVE tách biệt hoàn toàn và fail-closed, không bao giờ tự fallback sang secret LIVE ạ."*

### Câu 14: Đơn chuyển khoản quá 15 phút không thanh toán thì xử lý ra sao?
- **Trả lời:** Worker `src/workers/sepayExpirationWorker.js` chạy định kỳ gọi `src/jobs/expireSePayOrders.js`, dùng khóa ứng dụng `sp_getapplock` trên SQL Server để tránh chạy chồng lấn; các đơn `BANK_TRANSFER` + `UNPAID` + `PENDING` quá hạn (`SEPAY_PAYMENT_EXPIRE_MINUTES=15`) sẽ tự chuyển `CANCELLED`, hoàn tồn kho và giải phóng voucher.
- **Chứng minh:** `src/workers/sepayExpirationWorker.js`, `src/jobs/expireSePayOrders.js`.
- **Nói ngắn:** *"Worker nền tự quét đơn quá 15 phút theo thời gian DB, dùng sp_getapplock chống chạy trùng rồi tự hủy đơn và hoàn kho ạ."*

### Câu 15: Thanh toán SePay đã chạy giao dịch tiền thật LIVE thành công chưa?
- **Trả lời:** Nhóm báo cáo trung thực: **chưa xác minh giao dịch LIVE trên Production**. Luồng SePay đã được kiểm thử đầy đủ End-to-End bằng **SePay TEST MODE** (xác thực HMAC-SHA256, đối soát DB, idempotency, worker hết hạn) và Playwright E2E trên `vamos_store_test_db`.
- **Chứng minh:** `docs/qa/SEPAY_AND_REGRESSION_TEST_REPORT.md`, Slide 13–14.
- **Nói ngắn:** *"Nhóm đã nghiệm thu thành công trên SePay TEST MODE, còn giao dịch tiền thật LIVE cần hạ tầng Production HTTPS cố định mới triển khai ạ."*

---

## NHÓM 4: BẢO MẬT, PHÂN QUYỀN & VAMOS CLUB

### Câu 16: Hệ thống bảo vệ chống SQL Injection và XSS như thế nào?
- **Trả lời:** 100% truy vấn SQL dùng **Parameterized Queries** (`request.input(...)` của driver `mssql`), không nối chuỗi dữ liệu người dùng vào câu SQL. Tầng giao diện Pug mặc định tự động HTML-escape (`#{...}` / `=`), kết hợp kiểm tra kiểu/độ dài dữ liệu phía server.
- **Chứng minh:** `src/config/database.js`, `src/models/repositories/product.repository.js`, `src/controllers/auth.controller.js`.
- **Nói ngắn:** *"Mọi truy vấn đều truyền tham số qua mssql parameter và Pug tự escape HTML nên chặn được cả SQL Injection lẫn XSS ạ."*

### Câu 17: Cơ chế chống CSRF hoạt động ra sao, đặc biệt với form upload ảnh đánh giá (`multipart/form-data`)?
- **Trả lời:** `src/middlewares/csrf.middleware.js` sinh token theo session và kiểm tra trên mọi request thay đổi dữ liệu (`POST/PUT/DELETE`). Với form upload ảnh review, token được truyền qua query/header hoặc sau khi Multer parse theo đúng thứ tự middleware để vừa chống CSRF vừa không chặn upload hợp lệ.
- **Chứng minh:** `src/middlewares/csrf.middleware.js`, `tests/test_csrf_multipart_review.js`.
- **Nói ngắn:** *"Mọi form POST đều bắt buộc khớp CSRF token gắn với session, kể cả form upload ảnh đánh giá ạ."*

### Câu 18: Nếu Admin khóa một tài khoản đang đăng nhập thì chuyện gì xảy ra?
- **Trả lời:** Khi Admin khóa tài khoản (`status = 'locked'`), mọi request tiếp theo của tài khoản đó đi qua middleware kiểm tra trạng thái người dùng trong DB sẽ bị từ chối và hủy phiên ngay lập tức, không chờ đến khi cookie hết hạn.
- **Chứng minh:** `src/middlewares/auth.middleware.js`, `src/controllers/admin.controller.js`, `tests/test_auth_account_lock_unit.js`.
- **Nói ngắn:** *"Tài khoản bị khóa sẽ bị chặn và hủy session ngay ở request kế tiếp chứ không đợi hết hạn cookie ạ."*

### Câu 19: Vì sao Admin bấm nút Back trình duyệt sau khi Logout không xem lại được trang cũ?
- **Trả lời:** Route `/admin` gắn header `Cache-Control: no-store, no-cache, must-revalidate, private` và layout Admin xử lý sự kiện `pageshow` (`event.persisted`) để tự tải lại trang khi trình duyệt khôi phục từ bfcache, buộc server kiểm tra lại session và đẩy về trang đăng nhập.
- **Chứng minh:** `src/routes/admin.routes.js`, `src/views/layouts/admin.pug`.
- **Nói ngắn:** *"Nhóm chặn cache trình duyệt bằng Cache-Control: no-store kết hợp bắt sự kiện pageshow nên bấm Back sẽ bị đẩy về trang login ngay ạ."*

### Câu 20: Hệ thống tích điểm & hết hạn điểm VAMOS CLUB hoạt động thế nào?
- **Trả lời:** Mỗi khách có 1 ví `user_points_wallets` và sổ cái `point_transactions` kèm `idempotency_key` có scope theo user/operation để tránh cộng trùng hay chiếm key hệ thống. Điểm thưởng lưu theo từng lô `loyalty_point_batches` và trừ theo thứ tự hết hạn sớm nhất (**FEFO**), còn `loyaltyWorker.js` xử lý chu kỳ xét hạng 12 tháng.
- **Chứng minh:** `src/services/loyalty.service.js`, `src/services/loyaltyScheduler.service.js`, `src/workers/loyaltyWorker.js`.
- **Nói ngắn:** *"VAMOS CLUB lưu sổ cái có idempotency key chống cộng trùng và trừ điểm theo lô sắp hết hạn trước (FEFO) ạ."*

---

## NHÓM 5: CƠ SỞ DỮ LIỆU, MIGRATION & CHẤT LƯỢNG

### Câu 21: Vì sao bảng `order_items` KHÔNG đặt `UNIQUE(order_id, product_variant_id)`?
- **Trả lời:** Trong schema thực tế (`001_initial_schema.sql`), việc không ép cứng `UNIQUE(order_id, product_variant_id)` cho phép mở rộng các trường hợp tách dòng khuyến mãi/quà tặng của cùng một biến thể trong cùng đơn hàng, còn logic giỏ hàng đã gom số lượng theo `UNIQUE(cart_id, variant_id)` trên `cart_items`.
- **Chứng minh:** `database/migrations/001_initial_schema.sql`, `report/CSDL/SOURCE/DATA_DICTIONARY.md`.
- **Nói ngắn:** *"Giỏ hàng gom trùng bằng UNIQUE trên cart_items, còn order_items giữ linh hoạt để sau này tách dòng quà tặng/khuyến mãi nếu cần ạ."*

### Câu 22: Hệ thống quản lý 10 file Migration như thế nào để đảm bảo không bị sửa lén file cũ?
- **Trả lời:** `database/init_mssql.js` đọc tuần tự `001`→`010`, tính mã băm **SHA-256** lưu vào cột `checksum` của bảng `schema_migrations` (thêm từ Migration 008). Nếu một file migration đã chạy bị chỉnh sửa làm sai checksum, runner sẽ phát hiện và dừng ngay.
- **Chứng minh:** `database/init_mssql.js`, `database/migrations/008_add_schema_migration_checksum.sql`.
- **Nói ngắn:** *"Mỗi file migration khi chạy xong đều lưu SHA-256 checksum vào bảng schema_migrations để phát hiện ngay nếu file cũ bị sửa ạ."*

### Câu 23: `db-guard.js` có tác dụng gì trong dự án?
- **Trả lời:** `src/config/db-guard.js` kiểm tra mối tương ứng giữa `NODE_ENV` và `DB_NAME` (ví dụ khi `NODE_ENV=test` bắt buộc dùng tên database chứa `test` như `vamos_store_test_db`), ngăn tuyệt đối việc chạy script test/reset đè nhầm lên database phát triển hoặc production.
- **Chứng minh:** `src/config/db-guard.js`, `tests/test_db_guard.js`.
- **Nói ngắn:** *"db-guard là lớp chốt chặn để code test không bao giờ kết nối hoặc xóa nhầm dữ liệu của database dev/production ạ."*

### Câu 24: Tại sao có bảng `password_reset_tokens` trong CSDL nhưng giao diện lại báo chưa hỗ trợ Quên mật khẩu?
- **Trả lời:** Bảng `password_reset_tokens` được thiết kế sẵn ở Migration 001 để chuẩn bị mở rộng, nhưng chức năng gửi email đặt lại mật khẩu nằm ngoài phạm vi hoàn thiện runtime của đợt này (**Designed Only**). Để tránh liên kết 404 gây lỗi người dùng, giao diện đăng nhập hiển thị thông báo rõ ràng chưa hỗ trợ.
- **Chứng minh:** `database/migrations/001_initial_schema.sql`, `src/views/pages/auth/login.pug`.
- **Nói ngắn:** *"Nhóm thiết kế sẵn bảng để mở rộng sau, còn ở phiên bản hiện tại ghi rõ là Designed Only và hiển thị thông báo thay vì link 404 ạ."*

### Câu 25: Nếu giảng viên yêu cầu chạy nhanh một bộ test ngay tại chỗ cho JAV102 thì chạy lệnh nào nhanh và an toàn nhất?
- **Trả lời:** Chạy các unit test thuần không đụng DB thật hoặc kiểm tra template Pug, ví dụ:
  - `npm run test:pug` (kiểm tra cú pháp 44 template Pug)
  - `npm run test:validator` (kiểm tra validator nghiệp vụ)
  - `npm run test:db-guard` / `npm run test:sepay:unit` (kiểm tra DB Guard & SePay Unit Test).
- **Chứng minh:** `package.json` (mục `scripts`), thư mục `tests/`.
- **Nói ngắn:** *"Em có thể chạy ngay npm run test:pug, test:validator hoặc test:sepay:unit chỉ mất vài giây mà không chạm tới dữ liệu thật ạ."*
