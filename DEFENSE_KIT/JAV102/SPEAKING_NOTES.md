# LỜI THUYẾT TRÌNH 12–15 PHÚT — BÁM SÁT 15 SLIDE JAV102 (VAMOS STORE)

> **Slide tương ứng:** `presentation/rebuilt/VAMOS_STORE_FINAL_PRESENTATION.pptx` (15 slide)  
> **Nhóm (3 thành viên):** Trần Trung Dũng (Trưởng nhóm), Trần Vĩnh Nhật, Trần Duy Hoàng Sa  
> **GVHD:** ThS. Hoàng Hà — FPT Polytechnic Đà Nẵng  
> **Tổng thời lượng:** ~12–14 phút (~45–55 giây / slide) + Demo trực tiếp & Hỏi đáp

### Phân công trình bày
- **Trần Trung Dũng:** Slide `01, 02, 03, 04, 07, 08, 09, 13, 14, 15`
- **Trần Vĩnh Nhật:** Slide `05, 06`
- **Trần Duy Hoàng Sa:** Slide `10, 11, 12`

---

## Slide 01 — Trang bìa: VAMOS STORE *(~40s — Trần Trung Dũng)*
Em xin chào Thầy/Cô và các bạn. Hôm nay nhóm em gồm ba thành viên là Trần Trung Dũng, Trần Vĩnh Nhật và Trần Duy Hoàng Sa xin trình bày báo cáo cuối môn Dự án Java (`JAV102`) với đề tài: **Xây dựng Website VAMOS STORE**. Trong khoảng 12 đến 15 phút tới, nhóm sẽ trình bày lần lượt từ mục tiêu, phân tích nghiệp vụ, kiến trúc, cơ sở dữ liệu, giao diện thực tế cho đến kết quả kiểm thử và những hạn chế còn tồn tại. Trước tiên, em xin giới thiệu nhanh ba thành viên và phân công công việc.

## Slide 02 — Thành viên thực hiện *(~40s — Trần Trung Dũng)*
Nhóm gồm 3 thành viên chia theo từng mảng chức năng rõ ràng:
- **Trần Trung Dũng (Trưởng nhóm):** Phân tích tác nhân, thiết kế CSDL, khởi tạo dự án, tài khoản, giỏ hàng, đặt hàng COD/SePay và VAMOS CLUB.
- **Trần Vĩnh Nhật:** Use Case, Activity Diagram, phân hệ sản phẩm, biến thể Size/Màu và bộ lọc.
- **Trần Duy Hoàng Sa:** Sitemap, giao diện và các màn hình quản trị Admin (đơn hàng, kho, voucher, banner).

## Slide 03 — Giới thiệu VAMOS STORE *(~45s — Trần Trung Dũng)*
Nhóm chọn bài toán website bán giày dép vì mỗi mẫu giày có nhiều tổ hợp **Size × Màu sắc (SKU)**. Nếu tồn kho không gắn chặt với đơn hàng trong giao dịch nguyên tử thì rất dễ bán vượt tồn kho. VAMOS STORE giải quyết trọn vẹn hai phía: khách hàng lọc chọn đúng biến thể còn hàng và đặt nhanh; quản trị viên kiểm soát tập trung sản phẩm, biến thể SKU, tồn kho, đơn hàng và khuyến mãi.

## Slide 04 — Mục tiêu & Phạm vi *(~50s — Trần Trung Dũng)*
Hệ thống tách rõ 3 tác nhân (**Guest, Customer, Admin**), hoàn thiện nhóm chức năng cốt lõi (sản phẩm/SKU, giỏ hàng gộp tự động, đặt hàng COD, tồn kho, voucher, wishlist, VAMOS CLUB) và đã tích hợp luồng chuyển khoản **SePay** (mã thanh toán, QR, webhook HMAC, worker hết hạn 15 phút) ở môi trường **TEST MODE**. Nhóm cũng nêu thẳng giới hạn: hệ thống chưa triển khai Production, chưa chạy giao dịch SePay LIVE tiền thật và chức năng Quên mật khẩu qua email hiện thuộc phạm vi **Designed Only** (mới có bảng `password_reset_tokens`). Sau đây bạn Trần Vĩnh Nhật sẽ trình bày sơ đồ Use Case và quy trình đặt hàng.

## Slide 05 — Phân tích chức năng hệ thống (Use Case) *(~45s — Trần Vĩnh Nhật)*
Em là Trần Vĩnh Nhật, em xin trình bày sơ đồ Use Case. Bên trái, `Customer` kế thừa `Guest` nên sau khi đăng nhập vẫn giữ toàn bộ thao tác xem/lọc/tìm kiếm, đồng thời mở rộng đặt hàng, quản lý đơn, Wishlist và VAMOS CLUB. Bên phải, `Admin` là tác nhân độc lập, không dùng giỏ hàng mua sắm và chỉ thao tác trong cổng quản trị `/admin`.

## Slide 06 — Quy trình đặt hàng *(~50s — Trần Vĩnh Nhật)*
Từ bước chọn Size/Màu, thêm giỏ hàng sang Checkout, hệ thống mở SQL Transaction kiểm tra lại biến thể, tồn kho, voucher và trừ kho ngay. Với **COD**, Admin duyệt tuần tự và chỉ khi `COMPLETED` mới chuyển `PAID`. Với **SePay (`BANK_TRANSFER`)**, hệ thống sinh `payment_code` kèm đếm ngược 15 phút; chỉ khi webhook xác thực HMAC hợp lệ và khớp số tiền đơn mới chuyển `PAID` để Admin xác nhận; nếu quá hạn, worker tự hủy đơn và hoàn kho. Tiếp theo bạn Dũng sẽ trình bày công nghệ và kiến trúc.

## Slide 07 — Công nghệ phát triển *(~45s — Trần Trung Dũng)*
Toàn bộ phiên bản đều đối chiếu trực tiếp từ `package.json`: Backend dùng **Node.js 24** và **Express 4.21**, kết hợp `express-session` và `bcryptjs`. Frontend dùng **Pug SSR (44 templates)** kết hợp **Tailwind CSS 3.4**. Cơ sở dữ liệu dùng **Microsoft SQL Server** qua driver `mssql` để tận dụng transaction ACID và khóa dòng. Ngoài ra có **Redis Session Store** cho cấu hình Production, multi-stage Docker, Playwright và GitHub Actions CI.

## Slide 08 — Kiến trúc ứng dụng *(~50s — Trần Trung Dũng)*
Nhóm tổ chức theo **Hybrid MVC + Service Layer + Background Workers**. Trong `src/app.js`, `/health` gắn trước session để không sinh session rác, còn `/webhook/sepay` gắn trước `express.json` và CSRF bằng `express.raw` để giữ nguyên raw body xác thực HMAC-SHA256. Các request còn lại đi qua `src/routes/index.js` → Middlewares bảo mật → Controllers → Services → SQL Server. Hai worker nền (`sepayExpirationWorker`, `loyaltyWorker`) dùng `sp_getapplock` để không chạy chồng lấn.

## Slide 09 — Thiết kế Cơ sở dữ liệu *(~55s — Trần Trung Dũng)*
Schema SQL Server có 2 mốc rõ ràng: trước Migration 010 là `28 bảng / 233 cột / 36 FK`; sau **Migration 010 (SePay)** là **29 bảng, 248 cột, 29 PK, 37 FK, 60 CHECK constraints và 10 migrations** (thêm bảng `sepay_transactions` 14 cột và cột `orders.payment_code`). Các quan hệ cốt lõi đảm bảo mỗi sản phẩm quản lý tồn kho theo SKU, đơn hàng lưu snapshot bất biến và ví điểm VAMOS CLUB gắn 1–1 với người dùng. Tiếp theo bạn Trần Duy Hoàng Sa sẽ giới thiệu giao diện thực tế.

## Slide 10 — Giao diện khách hàng *(~40s — Trần Duy Hoàng Sa)*
Em là Trần Duy Hoàng Sa. Giao diện danh mục cho phép lọc nhanh theo dòng giày, giới tính, size EU, khoảng giá và sắp xếp ngay trên một màn hình. Ở trang chi tiết sản phẩm, mỗi khi khách đổi màu hoặc size, tồn kho biến thể SKU tương ứng cập nhật ngay để tránh đặt nhầm size hết hàng.

## Slide 11 — Chức năng dành cho khách hàng *(~45s — Trần Duy Hoàng Sa)*
Khách hàng đăng nhập có trọn vẹn luồng: Giỏ hàng tự động gộp từ Session tạm, Checkout chọn địa chỉ + áp Voucher + chọn COD hoặc SePay QR, trang VAMOS CLUB xem hạng/điểm và đổi voucher cá nhân, cùng Wishlist, sổ địa chỉ và theo dõi/hủy đơn `PENDING`.

## Slide 12 — Hệ thống quản trị Admin *(~50s — Trần Duy Hoàng Sa)*
Cổng Admin dùng layout riêng và kiểm tra quyền server-side (`requireAdmin`) trên mọi route `/admin`. Dashboard hiển thị doanh thu thực (chỉ đơn `COMPLETED` + `PAID`) và cảnh báo tồn kho thấp. Admin quản lý sản phẩm/SKU, duyệt đơn theo State Machine 6 bước (chặn duyệt giao đơn chuyển khoản chưa `PAID`), ghi nhật ký kho `inventory_transactions`, quản lý khách hàng, voucher và banner. Tiếp theo bạn Dũng trình bày 3 điểm nhấn kỹ thuật.

## Slide 13 — Tính năng nổi bật *(~55s — Trần Trung Dũng)*
Ba điểm nhấn kỹ thuật nhóm đầu tư sâu nhất:
1. **Thanh toán SePay:** TEST MODE khóa QR tài khoản thật; webhook xác thực HMAC-SHA256 trên raw body, kiểm tra idempotency theo `sepay_transaction_id`, worker tự hủy sau 15 phút *(đã xác minh TEST MODE, chưa chạy LIVE Production)*.
2. **VAMOS CLUB:** Tích điểm mua hàng, Review-to-Earn, trừ điểm theo lô hết hạn sớm nhất (FEFO) và đổi voucher cá nhân.
3. **Đơn hàng & Kho ACID:** Khóa dòng `UPDLOCK, ROWLOCK` theo thứ tự ID chống deadlock, chống bán quá tồn và hoàn kho idempotent đúng một lần khi hủy đơn.

## Slide 14 — Kiểm thử & Kết quả *(~55s — Trần Trung Dũng)*
Nhóm chạy kiểm thử tự động trên `vamos_store_test_db` và GitHub Actions (SQL Server 2022, Redis 7, Docker thật tại commit `ffa8f0c`): 18 SePay Unit, 19 SePay Integration, 10 Payment Expiration, 3 Playwright E2E, 118 Regression và 23 test remediation bảo mật/concurrency đều PASS 100%; SonarCloud đạt Quality Gate A trên Security, Reliability và Maintainability. Kết quả này thuộc môi trường test/CI, chưa phải nghiệm thu hạ tầng Production.

## Slide 15 — Kết luận & Cảm ơn *(~40s — Trần Trung Dũng)*
Tóm lại, nhóm đã hoàn thiện VAMOS STORE với đầy đủ chức năng khách hàng và quản trị, CSDL 29 bảng nhất quán, bảo mật và kiểm thử tự động. Hướng phát triển tiếp theo là triển khai hạ tầng Production, xác minh thanh toán SePay LIVE thực tế và hoàn thiện luồng Quên mật khẩu qua email. Em xin cảm ơn Thầy/Cô đã lắng nghe và rất mong nhận được câu hỏi ạ!
