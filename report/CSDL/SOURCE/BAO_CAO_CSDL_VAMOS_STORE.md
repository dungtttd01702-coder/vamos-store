# BÁO CÁO CHUYÊN ĐỀ KIỂM TOÁN THIẾT KẾ VÀ KẾT NỐI CƠ SỞ DỮ LIỆU

<div align="center">

**ĐỀ TÀI ĐỒ ÁN: XÂY DỰNG WEBSITE BÁN GIÀY DÉP VAMOS STORE**

*(Tài liệu học thuật, kiểm toán đối chiếu 4 nguồn & chuẩn bị bảo vệ trước Hội đồng)*

</div>

| Thông tin hồ sơ | Chi tiết |
| :--- | :--- |
| **Đơn vị đào tạo** | Trường Cao đẳng Thực hành FPT Polytechnic — Bộ môn Công nghệ Thông tin |
| **Tên đề tài** | Xây dựng Website bán giày dép **VAMOS STORE** & Hệ sinh thái **VAMOS CLUB** |
| **Giảng viên hướng dẫn** | ThS. Hoàng Hà |
| **Sinh viên thực hiện (Trưởng nhóm)** | Trần Trung Dũng |
| **Hệ quản trị CSDL** | Microsoft SQL Server 2025 RTM (`17.0.1000.7`) — Collation `SQL_Latin1_General_CP1_CI_AS` |
| **Công nghệ Backend & Kết nối** | Node.js, Express `4.22.3`, `mssql@12.7.14` (`tedious@20.3.8`), Pool Singleton (`max: 10`, `min: 0`) |
| **Quy mô Schema thực tế** | `29` bảng (`6` nhóm: `3 + 7 + 2 + 9 + 7 + 1`) • `248` cột • `49` PK/UQ (`29` PK + `20` UQ) • `37` FK • `60` CHECK • `68` Indexes (`8` Filtered) • `10` Migrations (`001–010`) |
| **Phạm vi kiểm chứng** | Truy vấn Read-Only trực tiếp trên `vamos_store_test_db` (`NODE_ENV=test`); `vamos_store_db` xác nhận `ONLINE` (`10` Migrations); môi trường Production chưa xác minh runtime |

---

## TÓM TẮT ĐIỀU HÀNH (EXECUTIVE SUMMARY)

Báo cáo này trình bày toàn diện cơ sở lý thuyết về thiết kế cơ sở dữ liệu quan hệ, phân tích kiến trúc **Sơ đồ Thực thể – Liên kết (ERD)** thực tế và đánh giá cơ chế **Kết nối – Truy cập Dữ liệu** của hệ thống **VAMOS STORE**.

Qua đối chiếu chéo **4 nguồn độc lập** — gồm *(1) Tài liệu & ERD cũ (`Lab 2`, `docs/diagrams/erd/`, `docs/database/`) *, *(2) Chuỗi 10 migration T-SQL (`001`–`010`) và `database/mssql_schema.sql`*, *(3) Catalog hệ thống thực tế (`sys.tables`, `sys.columns`, `sys.foreign_keys`, `sys.check_constraints`, `sys.indexes`) và `dbo.schema_migrations` trên `vamos_store_test_db` (SQL Server 2025 RTM 17.0.1000.7)*, và *(4) Mã nguồn ứng dụng Node.js (`src/`)* — báo cáo xác nhận cơ sở dữ liệu kiểm thử hiện gồm **`29` bảng** phân chia thành **`6` nhóm nghiệp vụ & hệ thống** (`3 + 7 + 2 + 9 + 7 + 1`), **`248` cột**, **`49` khóa (`29` PK + `20` UQ)**, **`37` khóa ngoại**, **`60` ràng buộc `CHECK`**, **`68` chỉ mục** (trong đó có **`8` Filtered Indexes**: `5` Filtered Unique cho địa chỉ mặc định, ảnh chính, `orders.payment_code`, `sepay_transactions.PROCESSED`, `idempotency_key` và `3` Filtered Non-Unique cho FEFO/hạn điểm/chu kỳ xếp hạng).

Ở tầng kết nối ứng dụng, VAMOS STORE sử dụng **Singleton Connection Pool** trong phạm vi một tiến trình Node.js (`max: 10`, `min: 0`, `useUTC: true`), áp dụng lớp kiểm soát môi trường `db-guard.js` (đối chiếu allowlist trước khi mở kết nối và kiểm tra `SELECT DB_NAME()` sau kết nối), tham số hóa giá trị đầu vào qua `request.input()` (`@param`) trong các truy vấn đã rà soát, và sử dụng `sql.Transaction` kết hợp gợi ý khóa `WITH (UPDLOCK, ROWLOCK)` ở bước kiểm tra/cập nhật tồn kho nhằm hạn chế xung đột đồng thời (race condition). Báo cáo cũng chỉ rõ trung thực các điểm sai lệch của tài liệu lịch sử, ngoại lệ chuẩn hóa ở `reviews.quick_tags`, bảng chờ `password_reset_tokens` chưa nối runtime, việc lưu phiên trên `MemoryStore` và mô hình phân lớp Hybrid MVC hiện hành.

---

## MỞ ĐẦU: MỤC TIÊU, PHẠM VI & PHƯƠNG PHÁP KIỂM TOÁN

### 1. Bối cảnh và mục tiêu kiểm toán

Trong các hệ thống thương mại điện tử bán lẻ giày dép đa kích cỡ và màu sắc, cơ sở dữ liệu đóng vai trò giữ tính nhất quán của dữ liệu danh mục, trạng thái tồn kho theo biến thể SKU, giá trị tài chính và đối soát thanh toán chuyển khoản của đơn hàng, cũng như lịch sử tích lũy điểm thưởng. Trải qua nhiều giai đoạn phát triển của dự án **VAMOS STORE** — từ mô hình thử nghiệm ban đầu trên MySQL (`Lab 2`, `18` bảng) cho đến khi chuyển sang Microsoft SQL Server, mở rộng hệ sinh thái **VAMOS CLUB** và tích hợp cổng thanh toán **SePay VietQR** (`Migrations 001–010`) — một số tài liệu và sơ đồ cũ trước đây chưa được cập nhật kịp với cấu trúc bảng thực tế. Báo cáo được biên soạn nhằm đồng bộ hoàn toàn tài liệu học thuật theo schema 29 bảng hiện hành, minh họa trực quan các quyết định thiết kế và chuẩn bị bộ câu hỏi phản biện cho sinh viên bảo vệ đồ án.

### 2. Phương pháp đối chiếu 4 nguồn & Phạm vi xác minh

- **Kiểm chứng chỉ đọc (Read-Only):** Chỉ thực thi truy vấn đọc metadata hệ thống trên cơ sở dữ liệu kiểm thử `vamos_store_test_db`; tuyệt đối không thay đổi mã nguồn ứng dụng, file migration hay dữ liệu runtime.
- **Phân định rạch ròi theo từng môi trường:**
  - `vamos_store_test_db` (`NODE_ENV=test`): Đã kết nối đọc trực tiếp **`29` bảng**, **`248` cột**, **`49` PK/UQ (`29` PK + `20` UQ)**, **`37` FK**, **`60` CHECK**, **`68` Indexes** (`8` Filtered Indexes) và **`10` bản ghi `dbo.schema_migrations` (`001`–`010`)**.
  - `vamos_store_db` (`development`): Đã xác nhận trạng thái `ONLINE` thông qua `sys.databases` (cùng mốc `29 bảng / 10 migrations` theo đối chiếu ở `DATA_DICTIONARY.md`).
  - `Production`: Chưa tồn tại hạ tầng chạy cục bộ nên chưa xác minh runtime.

![Hình 01. Tổng quan cấu trúc CSDL VAMOS STORE](../../ASSETS/CSDL/diagrams/H01_DATABASE_OVERVIEW.png)
*Hình 01: Tổng quan cấu trúc vật lý CSDL VAMOS STORE gồm 29 bảng phân theo 6 nhóm, 248 cột, 37 FK và 68 chỉ mục, đo trực tiếp từ metadata hệ thống trên `vamos_store_test_db` (SQL Server 2025 RTM). Nguồn: Nhật ký kiểm chứng Read-Only tại [`DATABASE_VERIFICATION.md`](DATABASE_VERIFICATION.md).*

---

## CHƯƠNG 1. CƠ SỞ LÝ THUYẾT VỀ THIẾT KẾ CƠ SỞ DỮ LIỆU QUAN HỆ

### 1.1. Cơ sở dữ liệu (Database), Hệ quản trị CSDL (DBMS) và Mô hình Quan hệ

- **Cơ sở dữ liệu (Database)** là tập hợp dữ liệu có tổ chức, có liên kết logic với nhau và phản ánh một lĩnh vực nghiệp vụ cụ thể (như khách hàng, sản phẩm, giỏ hàng, đơn hàng, điểm thưởng), cho phép nhiều người dùng hoặc ứng dụng khai thác đồng thời.
- **Hệ quản trị Cơ sở dữ liệu (DBMS — Database Management System)** là phần mềm trung gian đứng giữa ứng dụng và dữ liệu vật lý, chịu trách nhiệm định nghĩa cấu trúc (DDL), thao tác truy vấn (DML), kiểm soát đồng thời (Concurrency Control), đảm bảo toàn vẹn ràng buộc, phân quyền truy cập và khôi phục sau sự cố (Backup/Recovery).
- **Bảng, Hàng, Cột và Miền dữ liệu (Domain):** Trong **CSDL Quan hệ (Relational Database)** do E. F. Codd (1970) đề xuất, mỗi thực thể hoặc mối liên kết được biểu diễn dưới dạng **bảng (Table/Relation)** gồm các **hàng (Row/Tuple)** đại diện cho từng bản ghi độc lập và các **cột (Column/Attribute)** mô tả thuộc tính. Mỗi cột bị giới hạn bởi một **miền giá trị (Domain)** quy định kiểu dữ liệu, độ dài và điều kiện hợp lệ (ví dụ: `rating INT CHECK (rating >= 1 AND rating <= 5)`).
- **Vì sao website bán hàng cần DBMS và vai trò của SQL Server 2025 trong VAMOS STORE:** Nếu lưu đơn hàng bằng file JSON/CSV rời rạc, website sẽ không xử lý được tình huống hai khách hàng đặt mua cùng lúc một đôi giày cuối cùng, dễ hỏng dữ liệu khi mất điện giữa chừng và chậm trễ khi lọc tìm sản phẩm theo giá, size, màu. Trong VAMOS STORE, **Microsoft SQL Server 2025** đóng vai trò lõi quản trị: tối ưu truy vấn bằng Clustered/Nonclustered/Filtered Indexes (`68` chỉ mục), cưỡng chế **`37` khóa ngoại** cùng **`60` ràng buộc `CHECK`**, và cung cấp cơ chế Transaction kết hợp Lock Manager (`UPDLOCK`, `ROWLOCK`, `sp_getapplock`) phục vụ các luồng đặt hàng, webhook thanh toán SePay và đổi thưởng.

![Hình 12. Mô hình tương tác Ứng dụng – DBMS & 3 mức trừu tượng ERD](../../ASSETS/CSDL/diagrams/H12_THEORY_DB_DBMS_ERD.png)
*Hình 12: Luồng tương tác giữa Ứng dụng Node.js – DBMS SQL Server 2025 – CSDL vật lý (29 bảng, 248 cột) và 3 mức trừu tượng hóa khi thiết kế ERD. Nguồn: [`THEORY_DB_DBMS_ERD.puml`](../../ASSETS/CSDL/diagrams/THEORY_DB_DBMS_ERD.puml).*

### 1.2. Lý thuyết Sơ đồ Thực thể – Liên kết (ERD) & Ba mức Trừu tượng

**ERD (Entity Relationship Diagram)** là công cụ mô hình hóa trực quan cấu trúc dữ liệu trước khi tạo bảng vật lý, gồm các thành phần cốt lõi:
- **Thực thể (Entity):** Đối tượng nghiệp vụ cần lưu trữ thông tin, chia làm thực thể độc lập (`users`, `products`, `vouchers`) và thực thể phụ thuộc/trung gian (`addresses`, `order_items`, `wishlist_items`).
- **Thuộc tính (Attribute):** Đặc điểm mô tả thực thể (ví dụ `users` có `full_name`, `email`, `role`).
- **Quan hệ (Relationship) & Lực lượng quan hệ (Cardinality):** Xác định số lượng bản ghi tham gia liên kết giữa hai bảng (`1–1`, `1–N`, `N–N`), đi kèm tính **Bắt buộc (Mandatory — khóa ngoại `NOT NULL`)** hoặc **Tùy chọn (Optional — khóa ngoại `NULL`)**. Ví dụ trong VAMOS STORE: `products.category_id` là bắt buộc (`NOT NULL` — mỗi đôi giày phải thuộc 1 danh mục), trong khi `products.brand_id` và `orders.voucher_id` là tùy chọn (`NULL`).

Quá trình thiết kế chuẩn đi qua ba giai đoạn thể hiện trên **Hình 12**:
1. **Conceptual ERD (Mức khái niệm):** Chỉ định danh thực thể và quan hệ tổng quát (`Users`, `Addresses`, `Products`, `Orders`) để trao đổi nghiệp vụ.
2. **Logical ERD (Mức logic):** Bổ sung **Primary Key (PK)**, **Foreign Key (FK)**, thuộc tính chi tiết, chuẩn hóa và tách các quan hệ `N–N` thành bảng trung gian (`wishlist_items`, `product_variants`).
3. **Physical ERD (Mức vật lý):** Chuyển hóa thành kiểu dữ liệu cụ thể của T-SQL (`INT IDENTITY(1,1)`, `NVARCHAR`, `DECIMAL(12,0)`, `BIT`, `DATETIME2` mặc định `SYSUTCDATETIME()`), cùng các ràng buộc `CHECK`, `ON DELETE` và chỉ mục tối ưu.

### 1.3. Quan hệ `1–1`, `1–N`, `N–N`, Khóa chính, Khóa ngoại & Toàn vẹn Tham chiếu

![Hình 13. Mô hình Lực lượng Quan hệ & Toàn vẹn Tham chiếu PK/FK](../../ASSETS/CSDL/diagrams/H13_THEORY_CARDINALITY_PK_FK.png)
*Hình 13: Minh họa ba dạng quan hệ `1–1`, `1–N`, `N–N` và cơ chế toàn vẹn tham chiếu `PK/FK` với 3 hành vi `ON DELETE` trong 37 khóa ngoại của VAMOS STORE. Nguồn: [`THEORY_CARDINALITY_PK_FK.puml`](../../ASSETS/CSDL/diagrams/THEORY_CARDINALITY_PK_FK.puml).*

- **Quan hệ Một–Một (`1–1` / `1–0..1`):** Ví dụ `users` và `user_points_wallets` (cũng như `users` và `carts`). Trên `user_points_wallets`, cột `user_id` đóng vai trò **vừa là Khóa chính (`PK`) vừa là Khóa ngoại (`FK`)** (mô hình *Shared Primary Key*), đảm bảo ở mức cấu trúc rằng mỗi tài khoản chỉ có tối đa một ví điểm. Trên `carts`, `user_id` là khóa ngoại có thêm ràng buộc `UNIQUE`.
- **Quan hệ Một–Nhiều (`1–N`):** Ví dụ điển hình là `users.id -> addresses.user_id`. Một khách hàng (`users`) có thể có `0..N` địa chỉ nhận hàng (`addresses`), nhưng mỗi địa chỉ phải tham chiếu tới đúng một `user_id` hợp lệ (`NOT NULL`).
- **Quan hệ Nhiều–Nhiều (`N–N`):** Một khách hàng có thể yêu thích nhiều sản phẩm, và một sản phẩm có thể được nhiều khách hàng yêu thích. Do CSDL quan hệ không lưu trực tiếp liên kết `N–N` vào một cột mảng, thiết kế tách thành bảng trung gian `wishlist_items` có hai khóa ngoại `user_id -> users.id` và `product_id -> products.id`, kết hợp ràng buộc `UNIQUE(user_id, product_id)` chống nhấn trùng.

**Khóa chính (PK), Khóa ngoại (FK) & Toàn vẹn tham chiếu (Referential Integrity):**
- **Khóa chính** giúp định danh duy nhất mỗi dòng trong bảng. Trong VAMOS STORE, **`28/29`** bảng dùng **khóa thay thế (Surrogate Key)** `INT IDENTITY(1,1)` gọn nhẹ (`4 bytes`), riêng `user_points_wallets` dùng `user_id`.
- **Khóa ngoại** bảo đảm giá trị tham chiếu ở bảng con phải khớp với một giá trị khóa chính đang tồn tại ở bảng cha (hoặc `NULL` nếu cho phép tùy chọn, như `sepay_transactions.order_id`), ngăn dữ liệu "mồ côi".
- **Phân biệt 3 hành vi `ON DELETE` trong `37` FK của VAMOS STORE** *(cả `37/37` đều đặt `ON UPDATE NO ACTION`)*:
  1. `ON DELETE CASCADE` (`13` FKs): Khi xóa bản ghi cha, SQL Server tự động xóa các bản ghi con phụ thuộc chặt chẽ (ví dụ: xóa `users` kéo theo xóa `addresses`, `carts`, `wishlist_items`; xóa `orders` kéo theo xóa `order_items`, `order_status_histories`).
  2. `ON DELETE NO ACTION` (`22` FKs): Ngăn không cho thực hiện lệnh `DELETE` trên bản ghi cha nếu vẫn còn bản ghi con đang tham chiếu tới (SQL Server báo lỗi vi phạm khóa ngoại mã `547`). Trong VAMOS STORE, điều này bảo vệ dữ liệu giao dịch (`users -> orders`, `product_variants -> order_items`, `product_variants -> cart_items`, `orders -> sepay_transactions`). Lưu ý quan trọng: `ON DELETE NO ACTION` không tự động kích hoạt cơ chế xóa mềm; việc sử dụng xóa mềm (`status = 'locked'` hoặc `'inactive'`) là **lựa chọn nghiệp vụ ở tầng ứng dụng** nhằm vô hiệu hóa tài khoản hoặc sản phẩm đã có phát sinh lịch sử mà không phá vỡ ràng buộc tham chiếu.
  3. `ON DELETE SET NULL` (`2` FKs): Giữ nguyên bản ghi chính và gán `NULL` vào khóa ngoại tùy chọn nếu bản ghi cha bị xóa, áp dụng tại `products.brand_id -> brands.id` và `orders.voucher_id -> vouchers.id` (khi voucher bị xóa, đơn hàng vẫn giữ được `voucher_code_snapshot`).

### 1.4. Chuẩn hóa dữ liệu (`1NF–3NF`) và Phi chuẩn hóa có chủ đích

Chuẩn hóa (Normalization) là quá trình phân rã bảng lớn thành các bảng nhỏ hơn theo phụ thuộc hàm nhằm loại bỏ **dư thừa dữ liệu** và **ba dị thường (Anomalies)**: dị thường thêm mới (Insert), dị thường cập nhật (Update) và dị thường xóa (Delete).

| Dạng chuẩn | Khái niệm & Mục tiêu | Vấn đề được giải quyết & Ví dụ minh họa | Đánh giá áp dụng trong VAMOS STORE |
| :--- | :--- | :--- | :--- |
| **1NF (First Normal Form)** | Mỗi ô dữ liệu chứa một giá trị nguyên tử (atomic), không có thuộc tính lặp hoặc danh sách ngăn cách dấu phẩy trong một cột. | Tránh lưu `sizes = '39, 40, 41'` trong bảng `products` khiến không thể trừ tồn kho hay lọc SQL chuẩn xác theo từng size. Giải pháp: tách thành bảng `product_variants` (mỗi dòng 1 biến thể Size + Color). | **Áp dụng cho hầu hết các bảng, có 1 ngoại lệ được ghi nhận:** cột `reviews.quick_tags NVARCHAR(500)` tuần tự hóa nhiều nhãn chọn nhanh vào một cột. Dưới góc nhìn 1NF nghiêm ngặt, đây không phải giá trị nguyên tử; nhóm chọn lưu trữ gộp cho dữ liệu phụ trợ ít truy vấn riêng lẻ. Nếu sau này cần tìm kiếm, lọc hoặc thống kê từng nhãn thường xuyên, cần tách `quick_tags` thành bảng chuẩn hóa riêng. |
| **2NF (Second Normal Form)** | Đạt 1NF và mọi thuộc tính không khóa phải phụ thuộc hàm đầy đủ vào toàn bộ khóa chính (không phụ thuộc bộ phận). | Nếu một bảng dùng khóa ghép `(order_id, product_id)` mà lại lưu `product_name` chỉ phụ thuộc `product_id`, dữ liệu sẽ lặp lại mỗi dòng đơn hàng. | **Cơ sở cấu trúc thuận lợi:** Tất cả **`29`** bảng đều có khóa chính 1 cột (`28` bảng dùng `id` và `user_points_wallets` dùng `user_id`), nên không phát sinh phụ thuộc bộ phận vào một phần của khóa chính. Tuy nhiên, về mặt lý thuyết chặt chẽ, việc đánh giá 2NF đầy đủ vẫn cần xem xét cả các khóa ứng viên (`UNIQUE` tổ hợp như `(product_id, size_id, color_id)`) và toàn bộ phụ thuộc hàm phi tầm thường khác. |
| **3NF (Third Normal Form)** | Đạt 2NF và không tồn tại phụ thuộc bắc cầu giữa các thuộc tính không khóa (mọi thuộc tính không khóa chỉ phụ thuộc trực tiếp vào khóa chính). | Nếu bảng `products` lưu cả `category_name` và `category_slug`, khi đổi tên danh mục phải cập nhật hàng loạt sản phẩm (dị thường cập nhật). Giải pháp: tách `categories`, `brands`, `sizes`, `colors` và chỉ giữ FK tại `products`/`product_variants`. | Các bảng danh mục và vận hành lõi (`users`, `categories`, `brands`, `sizes`, `colors`, `products`, `product_variants`, `vouchers`) tuân thủ chuẩn 3NF, giảm trùng lặp thông tin mô tả sản phẩm và thuộc tính dùng chung. |

**Phân biệt rạch ròi giữa Chuẩn hóa 3NF, Snapshot lịch sử và Balance Cache (Phi chuẩn hóa có chủ đích):**
1. **Dữ liệu chuẩn hóa (Master Data):** Các bảng `products`, `product_variants`, `addresses`, `vouchers` giữ chuẩn 3NF để mọi thay đổi giá, địa chỉ hoặc thông tin danh mục được cập nhật tại một nguồn duy nhất.
2. **Snapshot lịch sử (Point-in-Time Snapshot):** Hai bảng `orders` (`recipient_name_snapshot`, `recipient_phone_snapshot`, `delivery_address_snapshot`, `voucher_code_snapshot`) và `order_items` (`product_name_snapshot`, `sku_snapshot`, `size_snapshot`, `color_snapshot`, `unit_price`, `line_total`) lưu snapshot thông tin đơn hàng tại thời điểm đặt hàng. Cơ chế này giúp bảo toàn thông tin lịch sử ngay cả khi dữ liệu danh mục sản phẩm hoặc sổ địa chỉ thay đổi về sau. Tuy nhiên, cần lưu ý rõ rằng snapshot không tự động bất biến chỉ vì dữ liệu được sao chép; khả năng ngăn chỉnh sửa hay xóa dữ liệu snapshot còn phụ thuộc vào logic ứng dụng, phân quyền truy cập (chỉ cho phép cập nhật trạng thái đơn, không cho phép sửa dòng hàng) và ràng buộc dữ liệu (`ON DELETE NO ACTION`).
3. **Dữ liệu tổng hợp / Balance Cache:** `user_points_wallets` lưu sẵn các bộ đếm tổng hợp (`available_points`, `lifetime_earned_points`, `lifetime_redeemed_points`, `qualifying_points_cycle`) đồng bộ trong transaction cùng sổ cái lịch sử `point_transactions` (có cột `balance_after`) để tránh phải quét tính tổng `SUM(amount)` trên toàn bộ sổ cái mỗi lần hiển thị trang tài khoản.

![Hình 14. Chuẩn hóa 1NF–3NF và Phi chuẩn hóa có chủ đích](../../ASSETS/CSDL/diagrams/H14_THEORY_NORMALIZATION_SNAPSHOT.png)
*Hình 14: Ví dụ trước/sau chuẩn hóa `1NF–3NF` trên nhóm danh mục giày dép và ranh giới với Snapshot lịch sử / Balance Cache có chủ đích. Nguồn: [`THEORY_NORMALIZATION_SNAPSHOT.puml`](../../ASSETS/CSDL/diagrams/THEORY_NORMALIZATION_SNAPSHOT.puml).*

---

## CHƯƠNG 2. PHÂN TÍCH THIẾT KẾ ERD & CẤU TRÚC 29 BẢNG CỦA VAMOS STORE

Toàn bộ cơ sở dữ liệu thực tế trên `vamos_store_test_db` gồm **`29` bảng** (`248` cột, `37` khóa ngoại) phân chia nhất quán thành **6 nhóm** (chi tiết từng cột xem tại [`DATA_DICTIONARY.md`](DATA_DICTIONARY.md)):

| Nhóm | Nội dung | Số bảng | Danh sách bảng thực tế |
| :-: | :--- | :-: | :--- |
| **1** | Tài khoản, phân quyền, địa chỉ | **3** | `users`, `addresses`, `password_reset_tokens` |
| **2** | Danh mục và sản phẩm | **7** | `categories`, `brands`, `sizes`, `colors`, `products`, `product_images`, `product_variants` |
| **3** | Kho hàng và nội dung trang chủ | **2** | `inventory_transactions`, `banners` |
| **4** | Giỏ hàng, Wishlist, voucher, đơn hàng & SePay | **9** | `carts`, `cart_items`, `wishlist_items`, `vouchers`, `voucher_usages`, `orders`, `order_items`, `order_status_histories`, `sepay_transactions` |
| **5** | VAMOS CLUB, Loyalty và Review-to-Earn | **7** | `reviews`, `review_media`, `user_points_wallets`, `point_transactions`, `loyalty_point_batches`, `point_reward_rules`, `voucher_redemptions` |
| **6** | Quản trị phiên bản schema | **1** | `schema_migrations` |
| | **Tổng cộng** | **29** | **28 bảng nghiệp vụ + 1 bảng quản trị schema** |

![Hình 02. Sơ đồ ERD tổng quan 29 bảng phân theo 6 nhóm](../../ASSETS/CSDL/diagrams/H02_ERD_OVERVIEW.png)
*Hình 02: Sơ đồ ERD tổng quan 29 bảng của VAMOS STORE phân tách chính xác theo 6 nhóm (`3 + 7 + 2 + 9 + 7 + 1`) và bản đồ 37 khóa ngoại. Nguồn: [`ERD_TONG_QUAN.puml`](../../ASSETS/CSDL/erd/ERD_TONG_QUAN.puml).*

Để tra cứu trực quan đồng thời **toàn bộ 29 bảng, 248 cột (kiểu dữ liệu T-SQL, `NOT NULL`/`NULL`, `PK`/`FK`/`UQ`/`IDENTITY`/`Filtered Index`) và 37 đường nối quan hệ Crow's Foot** trên cùng một sơ đồ tổng thể (bổ sung cho góc nhìn phân nhóm tóm tắt của **Hình 02**), **Hình 17** dưới đây trình bày bản **Physical ERD đầy đủ toàn hệ thống** trên khổ trang ngang:

![Hình 17. Sơ đồ Physical ERD đầy đủ toàn hệ thống 29 bảng / 248 cột / 37 FK](../../ASSETS/CSDL/diagrams/H17_ERD_FULL_ALL_TABLES.png)
*Hình 17: Sơ đồ Physical ERD đầy đủ toàn bộ 29 bảng, 248 cột và 37 khóa ngoại của VAMOS STORE trên SQL Server 2025 (phân theo 6 nhóm màu; đường xanh đậm = `NO ACTION`, xanh dương = `CASCADE`, cam = `SET NULL`). Nguồn: [`ERD_TOAN_HE_THONG_DAY_DU.puml`](../../ASSETS/CSDL/erd/ERD_TOAN_HE_THONG_DAY_DU.puml).*

### 2.1. Nhóm 1 — Tài khoản, Phân quyền & Địa chỉ (`3` bảng)

Gồm `users`, `addresses`, và `password_reset_tokens`.
- **`users`**: Lưu định danh người dùng (`full_name`, `email` duy nhất, `password_hash` băm bằng `bcryptjs@2.4.3`), phân quyền `role IN ('CUSTOMER', 'ADMIN')` và trạng thái `status IN ('active', 'locked')`.
- **`addresses`**: Lưu sổ địa chỉ giao hàng (`FK user_id -> users.id ON DELETE CASCADE`). Nhờ Filtered Unique Index `uq_user_default_address` (`UNIQUE(user_id) WHERE is_default = 1`), SQL Server chỉ cho phép mỗi tài khoản bật tối đa **1 địa chỉ mặc định**, trong khi vẫn lưu được nhiều địa chỉ phụ (`is_default = 0`).
- **`password_reset_tokens`**: Thiết kế sẵn cột `token_hash` (không lưu token thô), `expires_at`, `used_at` và khóa ngoại `CASCADE` tới `users`. Qua kiểm toán mã nguồn `src/`, bảng này hiện có `0` câu truy vấn runtime (thuộc phạm vi cấu trúc dữ liệu chuẩn bị trước, chưa nối giao diện/route chức năng Quên mật khẩu).

![Hình 03. Sơ đồ ERD Nhóm 1: Tài khoản, Phân quyền & Địa chỉ](../../ASSETS/CSDL/diagrams/H03_ERD_ACCOUNT.png)
*Hình 03: Sơ đồ ERD Nhóm 1 (3 bảng: `users`, `addresses`, `password_reset_tokens`). Nguồn: [`ERD_TAI_KHOAN.puml`](../../ASSETS/CSDL/erd/ERD_TAI_KHOAN.puml).*

### 2.2. Nhóm 2 (`7` bảng) & Nhóm 3 (`2` bảng) — Sản phẩm, Biến thể SKU, Kho hàng & Nội dung Trang chủ

- **Nhóm 2 (`7` bảng Danh mục & Sản phẩm):** Tách cấp độ sản phẩm mẫu SPU (`products`, liên kết bắt buộc `categories` và tùy chọn `brands`) với biến thể bán hàng SKU (`product_variants` ghép `(product_id, size_id, color_id)` kèm `uq_variants_combination` và `UQ(sku)`). Bảng `products` có `CHECK` ép `base_price >= 0` và `sale_price < base_price`; `product_images` dùng Filtered Unique Index `uq_product_primary_image` (`WHERE is_primary = 1`) chọn 1 ảnh đại diện chính.
- **Nhóm 3 (`2` bảng Kho hàng & Nội dung Trang chủ):** `inventory_transactions` ghi vết mỗi biến động kho (`old_quantity`, `new_quantity`, `change_quantity`, `reason`, tham chiếu biến thể và `users.id` người thao tác); `banners` quản lý slider trang chủ theo `display_order` và `is_active`. *(Trên Hình 04, khối `users` được vẽ làm thực thể tham chiếu từ Nhóm 1 và không tính vào 9 bảng của Nhóm 2 & 3).*

![Hình 04. Sơ đồ ERD Nhóm 2 (7 bảng) & Nhóm 3 (2 bảng)](../../ASSETS/CSDL/diagrams/H04_ERD_PRODUCT_INVENTORY.png)
*Hình 04: Sơ đồ ERD Nhóm 2 (`7` bảng sản phẩm) và Nhóm 3 (`2` bảng `inventory_transactions`, `banners`) = `9` bảng nghiệp vụ (`8` FK); `users` chỉ là thực thể tham chiếu từ Nhóm 1. Nguồn: [`ERD_SAN_PHAM_KHO_HANG.puml`](../../ASSETS/CSDL/erd/ERD_SAN_PHAM_KHO_HANG.puml).*

### 2.3. Nhóm 4 — Giỏ hàng, Wishlist, Voucher, Đơn hàng & Thanh toán SePay (`9` bảng)

Gồm `carts`, `cart_items`, `wishlist_items`, `vouchers`, `voucher_usages`, `orders`, `order_items`, `order_status_histories` và `sepay_transactions` (bổ sung ở Migration `010`). *(Trên Hình 05, các khối `users`, `products`, `product_variants` là thực thể tham chiếu liên nhóm từ Nhóm 1 và Nhóm 2, không tính vào 9 bảng Nhóm 4).*
- **Giỏ hàng & Yêu thích:** `carts` gắn `1 : 0..1` với `users`; `cart_items` ràng buộc `UQ(cart_id, variant_id)` và `quantity > 0`. Bảng `wishlist_items` (Migration `004`) sử dụng `UQ(user_id, product_id)` và `CASCADE` từ cả `users` và `products`.
- **Voucher & Giới hạn sử dụng (`vouchers`, `voucher_usages`):** `voucher_usages` (Migration `003`) dùng `UQ_voucher_user_usage(voucher_id, user_id)` thực thi quy tắc mỗi người dùng tối đa 1 lần cho một mã công khai. Từ Migration `007`, `vouchers.discount_type` hỗ trợ thêm `'free_shipping'` bên cạnh `'percentage'` và `'fixed_amount'`.
- **Đơn hàng COD / SePay & Snapshot (`orders`, `order_items`, `order_status_histories`):** `orders` hỗ trợ hai phương thức `payment_method IN ('COD', 'BANK_TRANSFER')` (Migration `010`), `payment_status IN ('UNPAID', 'PAID')`, `6` trạng thái `order_status`, cột `shipping_discount_amount` (Migration `007`, ràng buộc `<= shipping_fee`), cột `payment_code NVARCHAR(32) NULL` gắn Filtered Unique Index `uq_orders_payment_code` (`WHERE payment_code IS NOT NULL`) cùng `chk_orders_payment_code_required` (`BANK_TRANSFER` bắt buộc có `payment_code`, `COD` giữ `NULL`), và bộ snapshot người nhận/địa chỉ/mã voucher. Thực tế trên SQL Server, `order_items` **không** đặt `UNIQUE(order_id, product_variant_id)` như sơ đồ cũ trước đây từng vẽ nhầm.
- **Đối soát Webhook SePay (`sepay_transactions`, Migration `010`):** Lưu `14` cột lịch sử giao dịch nhận từ SePay (`sepay_transaction_id BIGINT UNIQUE` chống xử lý trùng khi retry webhook), `order_id INT NULL FK -> orders.id (ON DELETE NO ACTION)`, `transfer_amount DECIMAL(15,0)`, `raw_payload`, `processing_status IN ('PROCESSED', 'REJECTED', 'IGNORED')`, `rejection_reason` và Filtered Unique Index `uq_sepay_transactions_order_processed` (`UNIQUE(order_id) WHERE processing_status = 'PROCESSED'`) bảo đảm mỗi đơn tối đa chỉ có 1 giao dịch xác nhận thành công. Ngoài ra, hạn thanh toán đơn `BANK_TRANSFER` được tính nhất quán từ `orders.created_at + SEPAY_PAYMENT_EXPIRE_MINUTES` so với `SYSUTCDATETIME()`, do `sepayExpirationWorker.js` quét định kỳ với `sp_getapplock`.

![Hình 05. Sơ đồ ERD Nhóm 4: Giỏ hàng, Wishlist, Voucher, Đơn hàng & SePay](../../ASSETS/CSDL/diagrams/H05_ERD_CART_ORDER.png)
*Hình 05: Sơ đồ ERD Nhóm 4 gồm đúng 9 bảng nghiệp vụ và `15` khóa ngoại (các khối `users`, `products`, `product_variants` chỉ mang tính tham chiếu liên nhóm). Nguồn: [`ERD_GIO_HANG_DON_HANG.puml`](../../ASSETS/CSDL/erd/ERD_GIO_HANG_DON_HANG.puml).*

### 2.4. Nhóm 5 (`7` bảng) & Nhóm 6 (`1` bảng) — Hệ sinh thái VAMOS CLUB & Quản trị Schema

- **Nhóm 5 (`7` bảng Loyalty & Review-to-Earn — Migrations `005` & `006`):**
  - `reviews` & `review_media`: Ràng buộc `uq_reviews_order_product(order_id, product_id)` bảo đảm mỗi cặp đơn hàng–sản phẩm chỉ đánh giá nhận thưởng 1 lần (`100 <= points_earned <= 300`, `1 <= rating <= 5`).
  - `user_points_wallets`: Ví điểm `1-1` (`PK = FK = user_id`), quản lý điểm khả dụng, hạng thành viên (`MEMBER | SILVER | GOLD | VIP`) và 5 cột chu kỳ 12 tháng từ Migration `006` (`cycle_anchor_at`, `cycle_number`, `cycle_start_at`, `cycle_end_at`, `qualifying_points_cycle`) kèm `CHECK` ép tính đồng bộ giữa `cycle_number = 0` và `cycle_number >= 1`.
  - `point_transactions` & `loyalty_point_batches`: Mọi giao dịch điểm (`amount <> 0`, `balance_after >= 0`) ghi sổ cái kèm `uq_point_tx_idempotency` chống cộng/trừ trùng khi retry; mỗi lượt cộng điểm sinh 1 lô `loyalty_point_batches` có `expires_at` 365 ngày để khấu trừ theo thứ tự hết hạn sớm nhất (**FEFO — First-Expired, First-Out**).
  - `point_reward_rules` & `voucher_redemptions`: Cấu hình gói đổi thưởng và theo dõi phiếu voucher cá nhân (`AVAILABLE | USED | EXPIRED | REVOKED`).
- **Nhóm 6 (`1` bảng `schema_migrations`):** Ghi nhận **10 phiên bản `001`–`010`** cùng cột `checksum VARCHAR(64)` (Migration `008`) lưu SHA-256 kiểm tra tính toàn vẹn của file SQL migration.

![Hình 11. Sơ đồ ERD Nhóm 5: VAMOS CLUB Loyalty & Review-to-Earn](../../ASSETS/CSDL/diagrams/H11_ERD_VAMOS_CLUB.png)
*Hình 11: Sơ đồ ERD Nhóm 5 gồm 7 bảng VAMOS CLUB Loyalty, Sổ cái Idempotent và Lô điểm FEFO 365 ngày (`12` FK, kèm 4 thực thể tham chiếu liên nhóm). Nguồn: [`ERD_VAMOS_CLUB.puml`](../../ASSETS/CSDL/erd/ERD_VAMOS_CLUB.puml).*

---

## CHƯƠNG 3. CƠ CHẾ TOÀN VẸN, CHỈ MỤC & TỐI ƯU HÓA TRÊN SQL SERVER 2025

### 3.1. Hệ thống Ràng buộc & Khóa chính (Clustered / Nonclustered)

| Loại đối tượng | Số lượng đo được | Giải thích kỹ thuật chuẩn SQL Server & Thực tế dự án |
| :--- | :---: | :--- |
| **PRIMARY KEY (`PK`)** | **29** | Metadata từ `sys.indexes` trên `vamos_store_test_db` cho thấy cả **29 PK hiện tại đều được tạo dạng `CLUSTERED`**, giúp sắp xếp vật lý dữ liệu theo khóa chính. *Lưu ý lý thuyết:* SQL Server **không** bắt buộc mọi Primary Key phải là Clustered Index; một PK có thể khai báo `CLUSTERED` hoặc `NONCLUSTERED`, và mỗi bảng chỉ có tối đa **1** Clustered Index. |
| **UNIQUE Constraint (`UQ`)** | **20** | Ngăn trùng lặp `email`, `slug`, `product_code`, `sku`, `order_code`, `voucher.code`, `uq_cart_variant`, `uq_wishlist_user_product`, `UQ_voucher_user_usage`, `uq_reviews_order_product`, `uq_point_batches_transaction`, `uq_sepay_transactions_txn_id` (Migration `010`), `token_hash`, `version`. |
| **FOREIGN KEY (`FK`)** | **37** | Giữ toàn vẹn tham chiếu giữa 29 bảng (`13 CASCADE`, `22 NO ACTION`, `2 SET NULL`; `ON UPDATE`: `37/37 NO ACTION`), gồm `fk_sepay_transactions_order` (`sepay_transactions.order_id -> orders.id`). |
| **CHECK Constraint (`CK`)** | **60** | Ràng buộc tập giá trị hợp lệ cho enum trạng thái, phương thức thanh toán `COD` / `BANK_TRANSFER`, bắt buộc `payment_code` cho `BANK_TRANSFER`, `processing_status` của SePay, định lượng dương (`quantity > 0`, `stock_quantity >= 0`), logic giá (`sale_price < base_price`), trần hỗ trợ vận chuyển (`shipping_discount_amount <= shipping_fee`), trạng thái lô điểm và chu kỳ ví 12 tháng. |

### 3.2. Phân tích `8` Filtered Indexes (`5` Unique + `3` Non-Unique) & Covering `INCLUDE` (Trong tổng số `68` Indexes)

Tổng cộng **`68` chỉ mục** gồm: `29` PK Clustered + `20` UQ Nonclustered Constraint + **`6` Standalone Unique Indexes** (`5` Filtered + `1` Unfiltered `uq_redemptions_voucher`) + **`13` Non-Unique Secondary Indexes** (`3` Filtered Non-Unique + `10` Regular Secondary Indexes). Trong đó, **`8` Filtered Indexes** (chỉ lập chỉ mục tập con thỏa điều kiện `WHERE`) đóng vai trò nổi bật:

1. `addresses.uq_user_default_address` (`UNIQUE ON (user_id) WHERE is_default = 1`): Cho phép một user có nhiều địa chỉ phụ, nhưng không thể bật đồng thời hai dòng `is_default = 1`.
2. `product_images.uq_product_primary_image` (`UNIQUE ON (product_id) WHERE is_primary = 1`): Bảo đảm mỗi sản phẩm chỉ có tối đa 1 ảnh đại diện chính.
3. `orders.uq_orders_payment_code` (`UNIQUE ON (payment_code) WHERE payment_code IS NOT NULL`, Migration `010`): Cho phép đơn `COD` mang `payment_code = NULL`, nhưng mọi mã thanh toán SePay khác `NULL` đều là duy nhất.
4. `sepay_transactions.uq_sepay_transactions_order_processed` (`UNIQUE ON (order_id) WHERE processing_status = 'PROCESSED'`, Migration `010`): Chốt cứng ở tầng DB rằng một đơn hàng chỉ được xác nhận thanh toán thành công tối đa 1 lần, trong khi vẫn lưu được nhiều giao dịch `REJECTED`/`IGNORED`.
5. `point_transactions.uq_point_tx_idempotency` (`UNIQUE ON (idempotency_key) WHERE idempotency_key IS NOT NULL`): Cho phép nhiều giao dịch có `idempotency_key = NULL`, nhưng nếu có khóa thì không thể chèn trùng.
6. `loyalty_point_batches.ix_point_batches_fefo` (`ON (user_id, expires_at, id) INCLUDE (remaining_points) WHERE status = 'ACTIVE'`): Bỏ qua các lô `EXPIRED`/`EXHAUSTED` để thu gọn kích thước chỉ mục, đồng thời dùng `INCLUDE` biến thành **Covering Index** lấy ngay `remaining_points` ở trang lá mà không cần **Key Lookup** vào bảng chính.
7. `loyalty_point_batches.ix_point_batches_exp_due` (`ON (expires_at, user_id, id) INCLUDE (remaining_points) WHERE status = 'ACTIVE'`): Hỗ trợ worker tìm lô điểm hết hạn trên toàn hệ thống.
8. `user_points_wallets.ix_wallets_cycle_due` (`ON (cycle_end_at) INCLUDE (tier_code, cycle_anchor_at, cycle_number, cycle_start_at, qualifying_points_cycle) WHERE cycle_end_at IS NOT NULL`): Hỗ trợ worker `loyaltyWorker.js` rà soát các ví đến hạn kết thúc chu kỳ 12 tháng.

![Hình 08. Minh chứng Metadata Read-Only trên SQL Server 2025](../../ASSETS/CSDL/diagrams/H08_DATABASE_SCHEMA_EVIDENCE.png)
*Hình 08: Kết quả truy vấn Read-Only trực tiếp các catalog `sys.tables`, `sys.columns`, `sys.foreign_keys`, `sys.check_constraints`, `sys.indexes` (`29` bảng, `248` cột, `37` FK, `60` CHECK, `68` Indexes, `8` Filtered Indexes) và bảng `dbo.schema_migrations` (`10/10`) trên `vamos_store_test_db`. Nguồn: [`DATABASE_VERIFICATION.md`](DATABASE_VERIFICATION.md).*

### 3.3. Chuẩn hóa Thời gian UTC (`Migration 009` & `useUTC: true`)

Migration `009_standardize_utc_timestamp_defaults.sql` chuẩn hóa toàn bộ cột `DEFAULT` thời gian sang hàm `SYSUTCDATETIME()` (`DATETIME2`), đồng bộ với cấu hình `options.useUTC: true` trong `src/config/app.config.js` để tránh sai lệch múi giờ cục bộ khi so sánh hạn sử dụng voucher, hạn điểm FEFO `365` ngày và chu kỳ xếp hạng `12` tháng.

---

## CHƯƠNG 4. LÝ THUYẾT & THỰC TẾ KẾT NỐI CƠ SỞ DỮ LIỆU TRONG NODE.JS

### 4.1. Phân biệt các thành phần Kết nối & Kiến trúc Hybrid hiện hành

Để tránh nhầm lẫn giữa mô hình lý thuyết lý tưởng và mã nguồn thực tế, cần phân biệt 6 khái niệm cốt lõi trong ngăn xếp Node.js – SQL Server của VAMOS STORE:
1. **Connection (Kết nối đơn):** Một kênh giao tiếp TCP/IP sử dụng giao thức TDS (mặc định cổng `1433`) giữa ứng dụng và SQL Server. Việc mở/đóng một kết nối mới cho từng HTTP request gây tiêu tốn chi phí bắt tay mạng và xác thực phiên.
2. **Driver (`mssql@12.7.14` / `tedious@20.3.8`):** Thư viện biên dịch câu lệnh T-SQL, tham số `@param` và kiểu dữ liệu JS (như `Date -> sql.DateTime2`) sang gói tin TDS để gửi qua mạng.
3. **Connection Pool (Hồ kết nối — Singleton tại `src/config/database.js`):** Tập hợp các kết nối được duy trì và tái sử dụng bên trong **một tiến trình Node.js**. Lưu ý kỹ thuật quan trọng: tái sử dụng kết nối từ Pool **khác** với việc dùng chung một kết nối duy nhất cho mọi request; mỗi truy vấn mượn một kết nối rảnh từ Pool rồi trả lại sau khi hoàn tất.
4. **DAO / Repository Layer (`src/models/repositories/`):** Lớp chuyên trách đóng gói câu lệnh SQL và ánh xạ dữ liệu. Trong VAMOS STORE, mới có `product.repository.js` và `wishlist.repository.js` tách hoàn toàn theo lớp này.
5. **Service Layer (`src/services/`):** Lớp xử lý logic nghiệp vụ nhiều bước. Trong VAMOS STORE, `order.service.js`, `sepay.service.js`, `loyalty.service.js`, `review.service.js` đảm nhận điều phối nghiệp vụ lẫn giao dịch SQL trực tiếp (bên cạnh `product.service.js`, `wishlist.service.js`, `loyaltyScheduler.service.js`).
6. **Transaction (`sql.Transaction`):** Nhóm nhiều câu lệnh SQL thành một đơn vị công việc nguyên tử (`COMMIT` hoặc `ROLLBACK`).

Qua rà soát thực tế mã nguồn `src/`, VAMOS STORE hiện vận hành theo **kiến trúc Hybrid MVC**: chỉ `Product` và `Wishlist` đi qua Repository, còn `OrderService`, `SepayService`, `LoyaltyService`, `ReviewService` và một số controller (`auth`, `account`, `cart`, `home`, `admin`) gọi trực tiếp xuống `getPool()`, `query()` hoặc `sql.Transaction`.

![Hình 16. Connection Pool, Driver & Kiến trúc Hybrid trong VAMOS STORE](../../ASSETS/CSDL/diagrams/H16_THEORY_POOL_DAO_HYBRID.png)
*Hình 16: Sơ đồ phân lớp kết nối từ Express Request đến SQL Server 2025, phản ánh trung thực kiến trúc Hybrid hiện tại của VAMOS STORE. Nguồn: [`THEORY_POOL_DAO_HYBRID.puml`](../../ASSETS/CSDL/diagrams/THEORY_POOL_DAO_HYBRID.puml).*

![Hình 06. Chi tiết Kiến trúc Kết nối CSDL theo từng Module thực tế](../../ASSETS/CSDL/diagrams/H06_DATABASE_ARCHITECTURE.png)
*Hình 06: Sơ đồ chi tiết từng module trong `src/config/`, `src/models/repositories/`, `src/services/` (gồm `sepay.service.js`), `src/controllers/` và `src/workers/` khi giao tiếp với SQL Server 2025. Nguồn: [`DATABASE_LAYER_ARCHITECTURE.puml`](../../ASSETS/CSDL/diagrams/DATABASE_LAYER_ARCHITECTURE.puml).*

### 4.2. Cấu hình Connection Pool, `db-guard.js` & Vòng đời Kết nối

| Tham số (`src/config/app.config.js`) | Giá trị | Ý nghĩa & Giới hạn triển khai |
| :--- | :---: | :--- |
| `pool.max` | `10` | Giới hạn tối đa `10` kết nối đồng thời trong Pool của **một tiến trình Node.js**. Nếu triển khai nhiều worker hoặc nhiều container song song, tổng kết nối tiềm năng tới SQL Server sẽ nhân theo số tiến trình (`N x 10`). |
| `pool.min` | `0` | Không giữ kết nối dư khi hệ thống nhàn rỗi. |
| `pool.idleTimeoutMillis` | `30000` (30s) | Đóng kết nối nhàn rỗi quá 30 giây để giải phóng tài nguyên phía SQL Server. |
| `connectionTimeout` | `15000` (15s) | Thời gian chờ tối đa khi mở kết nối TCP mới. |
| `requestTimeout` | `15000` (15s) | Giới hạn thời gian chờ cho một truy vấn. **Lưu ý:** Timeout giúp ngắt yêu cầu chờ quá lâu nhưng không mặc nhiên đồng nghĩa mọi giao dịch đang mở luôn được rollback theo đúng ý đồ nghiệp vụ nếu ứng dụng không bắt ngoại lệ và xử lý giải phóng rõ ràng. |
| `options.useUTC` | `true` | Đọc/ghi `DATETIME2` theo chuẩn UTC khớp `SYSUTCDATETIME()`. |

**Kiểm soát cô lập môi trường (`src/config/db-guard.js` & `src/config/database.js`):**
1. Khi `NODE_ENV === 'test'`, getter `config.db.database` tự động chọn `vamos_store_test_db`.
2. Trước khi kết nối, `validateDatabaseConnection(config.db, process.env.NODE_ENV)` đối chiếu tên DB với allowlist cố định (không dùng wildcard `*`).
3. Sau khi `sql.connect()` thành công, `getPool()` chạy `SELECT DB_NAME() AS current_db`; nếu không khớp DB kỳ vọng sẽ lập tức gọi `await pool.close()`, đặt `pool = null` và ném lỗi `[DATABASE GUARD BLOCKED]`.
4. Khi tắt server (`SIGTERM`/`SIGINT` trong `server.js`), ứng dụng đóng HTTP server và gọi `closePool()`.

![Hình 07. Quy trình 9 bước Khởi tạo, Bảo vệ, Truy vấn & Giải phóng Pool](../../ASSETS/CSDL/diagrams/H07_DATABASE_CONNECTION_FLOW.png)
*Hình 07: Chu trình 9 bước vận hành kết nối SQL Server trong VAMOS STORE từ khởi động đến Graceful Shutdown. Nguồn: [`DATABASE_CONNECTION_FLOW.puml`](../../ASSETS/CSDL/diagrams/DATABASE_CONNECTION_FLOW.puml).*

![Hình 09. Minh chứng Cấu hình kết nối & Lớp cô lập db-guard.js](../../ASSETS/CSDL/diagrams/H09_CONNECTION_CONFIG_EVIDENCE.png)
*Hình 09: Trích đoạn cấu hình kết nối, Connection Pool và cơ chế đối chiếu hai lớp tại `src/config/` (mật khẩu lấy qua `process.env.DB_PASSWORD`). Nguồn: `src/config/app.config.js`, `database.js`, `db-guard.js`.*

### 4.3. Tham số hóa truy vấn (Parameterized Query) trong phạm vi đã rà soát

Trong `src/config/database.js`, hàm `query(queryStr, params)` tạo `request` mới từ pool và bind từng giá trị thông qua `request.input(key, val)`. Qua rà soát các module truy cập dữ liệu đã kiểm toán (`ProductRepository`, `WishlistRepository`, `OrderService`, `LoyaltyService`, `ReviewService`, `auth/account/cart/admin` controllers):
- **Giá trị người dùng truyền vào** (từ khóa tìm kiếm, `email`, `slug`, số lượng, ID...) đều được ràng buộc qua `@param` bằng `request.input()`, tách biệt giá trị khỏi cấu trúc câu lệnh SQL.
- **Cấu trúc SQL động:** Các đoạn nội suy như `${sqlWhere}` hay `${sqlOrder}` trong `product.repository.js` thực chất lắp ghép từ các chuỗi điều kiện hằng định sẵn trong mã nguồn (`AND c.slug = @catSlug`) và cấu trúc rẽ nhánh `ORDER BY` giới hạn theo giá trị cho phép (`price_asc`, `price_desc`, `name_asc`, mặc định `p.id DESC`), không nhận trực tiếp tên cột hay biểu thức thô từ HTTP request. Dù vậy, phạm vi kết luận này chỉ áp dụng cho các câu truy vấn đã rà soát trong mã nguồn hiện hành; tính an toàn lâu dài vẫn phụ thuộc việc duy trì kỷ luật không ghép biến người dùng vào tên bảng/cột trong các tính năng mở rộng về sau.

### 4.4. Giao dịch nguyên tử (ACID), Race Condition và `WITH (UPDLOCK, ROWLOCK)`

Theo lý thuyết giao dịch, một giao dịch đạt chuẩn **ACID** khi thỏa mãn:
- **Atomicity (Nguyên tử):** Mọi thao tác trong giao dịch phải cùng thành công (`COMMIT`) hoặc cùng hoàn nguyên (`ROLLBACK`) nếu có bất kỳ bước nào thất bại.
- **Consistency (Nhất quán):** Giao dịch đưa CSDL từ trạng thái hợp lệ này sang trạng thái hợp lệ khác, tuân thủ mọi `CHECK`, `FK`, `UQ`.
- **Isolation (Cô lập):** Hạn chế các giao dịch chạy đồng thời làm sai lệch dữ liệu trung gian của nhau (như đọc dữ liệu chưa commit hoặc mất cập nhật).
- **Durability (Bền vững):** Một khi `COMMIT` thành công, dữ liệu phải được ghi bền vững xuống nhật ký/đĩa cứng của DBMS.

![Hình 15. Luồng Giao dịch nguyên tử ACID trong OrderService](../../ASSETS/CSDL/diagrams/H15_THEORY_ACID_TRANSACTION.png)
*Hình 15: Mô hình luồng Transaction ACID thực tế bên trong hàm `createOrderFromCart()` (`src/services/order.service.js`), minh họa nhánh `COMMIT` và nhánh `ROLLBACK`. Nguồn: [`THEORY_ACID_TRANSACTION.puml`](../../ASSETS/CSDL/diagrams/THEORY_ACID_TRANSACTION.puml).*

**Cơ chế kiểm soát xung đột tồn kho trong `src/services/order.service.js`:**
Khi có nhiều khách hàng đặt mua cùng một biến thể giày có số lượng tồn kho hạn chế tại cùng thời điểm, **race condition** có thể xảy ra nếu hai luồng cùng đọc số lượng tồn ban đầu rồi cùng thực hiện phép trừ. Để giảm thiểu rủi ro này, `OrderService` mở `sql.Transaction` và áp dụng table hint trên câu lệnh đọc:
- `UPDLOCK`: Yêu cầu SQL Server cấp khóa cập nhật ngay từ bước đọc và giữ cho tới khi transaction kết thúc, ngăn giao dịch khác cùng đọc giữ khóa cập nhật để chuẩn bị sửa đổi đồng thời trên cùng dữ liệu.
- `ROWLOCK`: Là table hint đề xuất SQL Server ưu tiên mức khóa chi tiết theo dòng/khóa chỉ mục thay vì khóa cả trang hoặc bảng. Tuy nhiên, về mặt nguyên lý nội bộ của SQL Server, DBMS vẫn giữ quyền chọn mức khóa thực tế và có thể thực hiện nâng cấp khóa (**lock escalation**) khi áp lực khóa hoặc bộ nhớ vượt ngưỡng — vì vậy `ROWLOCK` **không đảm bảo cứng** trong mọi tình huống chỉ khóa đúng một dòng vật lý duy nhất.

> **Kết luận chuẩn kỹ thuật:** VAMOS STORE sử dụng transaction kết hợp `UPDLOCK` và `ROWLOCK` tại bước kiểm tra và cập nhật tồn kho để hạn chế race condition giữa các yêu cầu đặt hàng đồng thời. Tính an toàn cuối cùng phụ thuộc vào toàn bộ thao tác được thực hiện trong cùng transaction, điều kiện kiểm tra tồn kho (`currentStock < item.quantity`), các ràng buộc ở database (`CHECK stock_quantity >= 0`) và xử lý ngoại lệ rollback đúng đắn. (Trong đợt kiểm toán Read-Only này chưa thực hiện stress-test đồng thời để đo tải thực nghiệm).

![Hình 10. Minh chứng Parameterized Query & Transaction Row Locking](../../ASSETS/CSDL/diagrams/H10_DAO_TRANSACTION_EVIDENCE.png)
*Hình 10: Minh chứng truyền tham số `@param` trong `ProductRepository` và gợi ý khóa `WITH (UPDLOCK, ROWLOCK)` trong `OrderService`. Nguồn: `src/models/repositories/product.repository.js` & `src/services/order.service.js`.*

---

## CHƯƠNG 5. ĐỐI CHIẾU CHÉO 4 NGUỒN, RỦI RO & HẠN CHẾ KỸ THUẬT

Tổng hợp từ bảng đối chiếu chi tiết [`DOI_CHIEU_ERD_SCHEMA.md`](DOI_CHIEU_ERD_SCHEMA.md):

### 5.1. Tiến hóa Schema và Điểm lệch ở Tài liệu lịch sử

| Tài liệu lịch sử | Thời điểm / Ngữ cảnh | Sai lệch so với `vamos_store_test_db` & Migrations `001–010` | Trạng thái |
| :--- | :--- | :--- | :---: |
| `labs/Lab 2 - ERD/schema.sql` & `vamos_store_erd.puml` | Phiên bản MySQL `v1.1` | Chỉ có `18` bảng (thiếu `voucher_usages`, `wishlist_items`, `sepay_transactions`, 7 bảng VAMOS CLUB, `schema_migrations`); vẽ nhầm `UNIQUE(order_id, product_variant_id)` trên `order_items`. | **FAIL (High)** — Đã lỗi thời |
| `docs/diagrams/erd/PHYSICAL_ERD.puml` | SQL Server (trước Migration 007/010) | Tiêu đề ghi *"26 bảng nghiệp vụ + 1 bảng schema_migrations"* (`27`), thiếu entity `schema_migrations`, `sepay_transactions`, thiếu `orders.shipping_discount_amount`, `orders.payment_code` & loại `'free_shipping'`. | **FAIL (High)** — Đã cập nhật ở bộ hình mới |
| `docs/database/*.md` | Tài liệu `v2.2` (`14/11/2026`) | Ghi SQL Server `2019/2022` và nhận định Migration `006` chưa chạy runtime, trong khi trên `vamos_store_test_db` đã áp dụng đủ `001`–`010` trên SQL Server `2025`. | **WARNING (Medium)** — Tài liệu cũ chưa đồng bộ |

### 5.2. Hạn chế và Rủi ro kỹ thuật trong mã nguồn hiện hành

1. **Phân lớp Hybrid MVC (`MEDIUM-01`):** Mới có `ProductRepository` và `WishlistRepository` tách SQL hoàn toàn; `OrderService`, `LoyaltyService`, `ReviewService` và nhiều controller vẫn gọi thẳng `getPool()`, `query()`, gây khó khăn khi cần unit-test độc lập controller.
2. **Bảng chờ `password_reset_tokens` (`MEDIUM-02`):** Tồn tại đủ bảng và khóa ngoại `CASCADE` tới `users`, nhưng có `0` câu truy vấn runtime trong `src/`.
3. **Session trên `MemoryStore` (`MEDIUM-03`):** `express-session@1.19.0` lưu phiên trong RAM tiến trình Node.js và `app.config.js` giữ fallback secret cho môi trường phát triển. Phiên đăng nhập sẽ mất khi khởi động lại server và không dùng chung được nếu chạy đa tiến trình.
4. **Xử lý `rollback()` chưa đồng nhất (`MEDIUM-04`):** Dù `src/config/database.js` đã cung cấp hàm `withTransaction(callback)` bọc `await transaction.rollback()` trong khối `try/catch` phụ để tránh lỗi thứ cấp khi mất kết nối, nhưng `order.service.js` và `admin.controller.js` vẫn tự gọi `await transaction.rollback()` trực tiếp trong `catch` ngoài (khác với `review.service.js` đã bọc `try/catch` cho `rollback`).
5. **Tên ràng buộc hệ thống tự sinh (`LOW-01`):** Nhiều `PK`, `UQ`, `CHECK` dùng tên hash do SQL Server tự đặt (`PK__addresse__...`), gây bất tiện nếu sau này viết script `DROP CONSTRAINT` thủ công.

---

## CHƯƠNG 6. ĐỀ XUẤT CẢI TIẾN & LỘ TRÌNH NÂNG CẤP

| Ưu tiên | Hạng mục cải tiến | Giải pháp thực tế bám theo cấu trúc dự án |
| :---: | :--- | :--- |
| **P1 (Cao)** | Chuẩn hóa giao dịch qua `withTransaction()` | Dần thay thế khối `begin()/commit()/rollback()` viết tay trong `admin.controller.js` và `order.service.js` bằng helper `withTransaction()` tại `src/config/database.js` để bọc rollback an toàn trước mọi lỗi ngắt kết nối. |
| **P1 (Cao)** | Chuyển Session Store khỏi RAM | Khi triển khai production thực tế, cấu hình external session store như Redis (`connect-redis`) hoặc bảng SQL Server chuyên dụng (`connect-mssql-v2`) thay cho `MemoryStore`. |
| **P2 (Trung bình)** | Mở rộng Repository & Xử lý `password_reset_tokens` | Tách SQL khỏi controller (`auth`, `account`, `cart`, `admin`) về `src/models/repositories/`; triển khai tính năng Quên mật khẩu khai thác bảng `password_reset_tokens` hoặc rà soát loại bỏ khỏi phạm vi nếu không dùng. |
| **P3 (Thấp)** | Đặt tên tường minh cho Constraint mới | Ở các migration tiếp theo, sử dụng quy ước đặt tên rõ ràng (`PK_<table>`, `UQ_<table>_<col>`, `CK_<table>_<rule>`) nhằm thuận tiện bảo trì lâu dài. |

---

## CHƯƠNG 7. KỊCH BẢN THUYẾT TRÌNH & BỘ 20 CÂU HỎI PHẢN BIỆN BẢO VỆ ĐỒ ÁN

### 7.1. Kịch bản thuyết trình gợi ý cho sinh viên

#### Phiên bản tóm tắt 5 phút
1. **Mở đầu (30s):** Trình bày ngăn xếp CSDL của **VAMOS STORE** trên **Microsoft SQL Server 2025** + **Node.js (`mssql@12.7.14`)** gồm **`29` bảng / `248` cột / `10` Migrations (`001–010`)**, kiểm chứng Read-Only trên `vamos_store_test_db`.
2. **Thiết kế ERD & Chuẩn hóa (1p30s):** Dùng **Hình 02** giới thiệu 6 nhóm (`3 + 7 + 2 + 9 + 7 + 1`). Giải thích việc tách SPU (`products`) – SKU (`product_variants`) theo 3NF, cơ chế lưu **Snapshot** trên `orders`/`order_items`, và bảng `sepay_transactions` (Migration `010`) đối soát webhook chuyển khoản.
3. **Điểm nhấn kỹ thuật SQL Server (1p30s):** Trình bày **`8` Filtered Indexes** (`uq_user_default_address`, `uq_product_primary_image`, `uq_orders_payment_code`, `uq_sepay_transactions_order_processed`, `uq_point_tx_idempotency`, `ix_point_batches_fefo`, `ix_point_batches_exp_due`, `ix_wallets_cycle_due`) và bảng `dbo.schema_migrations` kiểm tra SHA-256 checksum.
4. **Kết nối CSDL & Hạn chế ghi nhận (1p30s):** Dùng **Hình 07 & Hình 15** giải thích Singleton Pool (`max: 10` trong 1 tiến trình), `db-guard.js` kiểm tra `DB_NAME()`, ràng buộc `@param` trong các module đã rà soát, `Transaction + WITH (UPDLOCK, ROWLOCK)`, và nêu trung thực các hạn chế (`MemoryStore`, bảng chờ `password_reset_tokens`, kiến trúc Hybrid MVC).

#### Phiên bản chi tiết 10 phút
- Dành thêm **2 phút** trình bày phân hệ **VAMOS CLUB Loyalty (`Hình 11`) & Thanh toán SePay (`Hình 05`)**: giải thích ví `1–1` (`PK = FK = user_id`), sổ cái `point_transactions` chống cộng/trừ trùng qua `idempotency_key`, cơ chế trừ điểm hết hạn 365 ngày theo thứ tự **FEFO** trên `loyalty_point_batches`, và cách `sepay_transactions.sepay_transaction_id` + `uq_sepay_transactions_order_processed` ngăn cộng tiền hai lần.
- Dành **3 phút** phân tích sâu phần kỹ thuật cốt lõi trước Hội đồng: dùng **Hình 13** để làm rõ các mối quan hệ `PK/FK` và cách dự án lựa chọn `ON DELETE CASCADE`, `NO ACTION`, `SET NULL` nhằm bảo vệ dữ liệu lịch sử; kết hợp **Hình 15** để trình bày luồng `Transaction`, các tính chất `ACID` và cơ chế kiểm soát race condition trong `OrderService`; tiếp theo mở **Hình 16** để giới thiệu vai trò `Connection Pool`, `Driver`, lớp `DAO/Repository` và thực tế kiến trúc Hybrid hiện hành; cuối cùng liên hệ **Hình 02**, **Hình 08** và **Phụ lục B** để minh chứng quá trình đối chiếu chéo giữa sơ đồ ERD, chuỗi Migration `001–010`, dữ liệu thực tế trên `vamos_store_test_db` và mã nguồn `src/`.

---

### 7.2. Bộ 20 Câu hỏi Hỏi–Đáp Phản biện Trước Giảng viên

1. **Câu 1: Tại sao ban đầu tài liệu `Lab 2` dùng MySQL nhưng triển khai chính lại dùng Microsoft SQL Server?**
   - *Trả lời:* Khi mở rộng sang nghiệp vụ quản trị đơn hàng và hệ thống điểm thưởng VAMOS CLUB, nhóm chuyển sang SQL Server để khai thác các tính năng phù hợp như **Filtered Index** (ràng buộc `is_default = 1` không cần trigger), gợi ý khóa `UPDLOCK`/`ROWLOCK` trong giao dịch đặt hàng và chuẩn thời gian `DATETIME2` với `SYSUTCDATETIME()`.

2. **Câu 2: CSDL hiện có chính xác bao nhiêu bảng và phân nhóm thế nào?**
   - *Trả lời:* Trên `vamos_store_test_db`, catalog `sys.tables` ghi nhận **`29` bảng** (`248` cột, `37` khóa ngoại) chia làm 6 nhóm: Nhóm 1 Tài khoản (`3`), Nhóm 2 Danh mục & Sản phẩm (`7`), Nhóm 3 Kho hàng & Trang chủ (`2`), Nhóm 4 Giỏ hàng, Wishlist, Voucher, Đơn hàng & SePay (`9`), Nhóm 5 VAMOS CLUB (`7`), và Nhóm 6 Quản trị phiên bản `schema_migrations` (`1`).

3. **Câu 3: Tại sao `orders` và `order_items` lại sao chép tên người nhận, địa chỉ, tên giày và đơn giá thay vì chỉ `JOIN`?**
   - *Trả lời:* Đây là **Snapshot lịch sử có chủ đích**. Nếu chỉ `JOIN`, khi cửa hàng chỉnh giá sản phẩm hoặc khách hàng sửa địa chỉ trong sổ địa chỉ, thông tin đơn hàng cũ sẽ bị thay đổi theo dữ liệu hiện tại. Lưu các cột `*_snapshot` giúp bảo toàn thông tin tại thời điểm đặt đơn, đồng thời tầng ứng dụng kiểm soát không cho phép chỉnh sửa các dòng chi tiết sau khi đã tạo đơn.

4. **Câu 4: Bảng `reviews` có cột `quick_tags NVARCHAR(500)` liệu có vi phạm chuẩn 1NF không?**
   - *Trả lời:* Nếu xét theo định nghĩa nghiêm ngặt của 1NF (mỗi ô chỉ chứa một giá trị nguyên tử), việc tuần tự hóa nhiều nhãn đánh giá nhanh vào một cột `quick_tags` là một ngoại lệ phi nguyên tử có chủ đích dành cho dữ liệu mô tả phụ trợ. Nếu yêu cầu mở rộng cần tìm kiếm, lọc hoặc thống kê thường xuyên theo từng nhãn riêng lẻ, cần tách `quick_tags` thành bảng riêng và bảng nối.

5. **Câu 5: Có phải cứ đặt khóa chính 1 cột là CSDL mặc nhiên đạt chuẩn 2NF không?**
   - *Trả lời:* Khóa chính đơn (`id` hoặc `user_id`) giúp loại bỏ nguy cơ phụ thuộc bộ phận vào một phần của khóa chính, đây là tiền đề thuận lợi cho 2NF. Tuy nhiên, về mặt lý thuyết chuẩn hóa chặt chẽ, muốn kết luận toàn diện còn phải kiểm tra cả các khóa ứng viên (`UNIQUE` tổ hợp như `(product_id, size_id, color_id)`) và toàn bộ phụ thuộc hàm khác trong bảng.

6. **Câu 6: Vì sao `user_points_wallets` lại dùng `user_id` làm khóa chính thay vì thêm cột `id` tự tăng?**
   - *Trả lời:* Vì mỗi khách hàng chỉ được phép sở hữu tối đa **1 ví điểm (`1 : 0..1`)**. Đặt `user_id` làm Primary Key kiêm Foreign Key (*Shared Primary Key*) giúp cưỡng chế quan hệ 1–1 trực tiếp trên cấu trúc khóa và thuận tiện truy xuất theo `user_id` mà không cần thêm chỉ mục phụ.

7. **Câu 7: Trong SQL Server, có phải mọi Primary Key đều bắt buộc là Clustered Index không?**
   - *Trả lời:* Không bắt buộc. Trong SQL Server, Primary Key có thể được tạo ở dạng `CLUSTERED` hoặc `NONCLUSTERED`, và mỗi bảng chỉ có tối đa một Clustered Index. Qua kiểm chứng metadata trên `vamos_store_test_db`, cả **`29` Primary Key** của dự án hiện được cấu hình mặc định là `CLUSTERED`.

8. **Câu 8: Phân biệt `ON DELETE CASCADE`, `NO ACTION` và `SET NULL` trong 37 khóa ngoại của dự án?**
   - *Trả lời:* `CASCADE` (`13` FKs) xóa tự động dữ liệu con phụ thuộc vòng đời cha (`users -> addresses`, `orders -> order_items`). `SET NULL` (`2` FKs) gán `NULL` cho khóa ngoại tùy chọn khi xóa bản ghi cha (`brands -> products`, `vouchers -> orders`). `NO ACTION` (`22` FKs) từ chối lệnh `DELETE` ở bảng cha nếu vẫn còn dữ liệu con tham chiếu (`users -> orders`, `product_variants -> order_items`, `orders -> sepay_transactions`); từ đó ứng dụng chủ động chọn giải pháp cập nhật `status = 'inactive'/'locked'` thay vì xóa cứng để giữ lịch sử giao dịch.

9. **Câu 9: `Filtered Index` giải quyết bài toán thực tế nào trong VAMOS STORE?**
   - *Trả lời:* Filtered Index lập chỉ mục cho tập dòng thỏa điều kiện `WHERE`. Dự án áp dụng cho **`8` trường hợp** (`5` Unique + `3` Non-Unique): bảo đảm mỗi user tối đa 1 địa chỉ mặc định (`WHERE is_default = 1`), mỗi sản phẩm tối đa 1 ảnh chính (`WHERE is_primary = 1`), mỗi `orders.payment_code` khác `NULL` là duy nhất (`WHERE payment_code IS NOT NULL`), mỗi đơn hàng chỉ tối đa 1 giao dịch `sepay_transactions` trạng thái `'PROCESSED'`, chống trùng `idempotency_key` khi khác `NULL`, và chỉ lập chỉ mục các lô điểm còn `ACTIVE` hoặc ví có `cycle_end_at IS NOT NULL` nhằm thu gọn cây B-Tree và kèm `INCLUDE` để giảm thao tác Key Lookup.

10. **Câu 10: Vì sao bảng `order_items` không đặt `UNIQUE(order_id, product_variant_id)` như bản vẽ cũ của nhóm?**
    - *Trả lời:* Sơ đồ `vamos_store_erd.puml` ban đầu ghi chưa khớp với file SQL thực tế. Trong `001_initial_schema.sql` và `vamos_store_test_db`, `order_items` chỉ dùng khóa chính `id` và không đặt `UNIQUE(order_id, product_variant_id)`, giữ độ linh hoạt nếu sau này một đơn hàng cần tách nhiều dòng cho cùng một biến thể (ví dụ tách dòng giá thường và dòng quà tặng).

11. **Câu 11: Bảng `password_reset_tokens` chưa có code sử dụng trong `src/`, nhóm giải trình thế nào?**
    - *Trả lời:* Nhóm ghi nhận trung thực đây là bảng đã được thiết kế sẵn cấu trúc bảo mật (`token_hash`, `expires_at`, `used_at`, FK `CASCADE` tới `users`) ở Migration `001`, nhưng chức năng Quên mật khẩu chưa được triển khai ở tầng route/controller hiện hành.

12. **Câu 12: Hai khách hàng cùng mua đôi giày cuối cùng (`stock_quantity = 1`), cơ chế `WITH (UPDLOCK, ROWLOCK)` hoạt động ra sao và giới hạn của nó là gì?**
    - *Trả lời:* Trong `OrderService`, giao dịch dùng `UPDLOCK` để giữ khóa cập nhật từ bước đọc tồn kho đến khi transaction kết thúc, tránh hai luồng cùng đọc số dư cũ rồi ghi đè; `ROWLOCK` gợi ý SQL Server khóa ở mức dòng thay vì cả bảng để giảm nghẽn cho các sản phẩm khác. Tuy nhiên, SQL Server vẫn giữ quyền chọn chiến lược khóa và có thể nâng cấp khóa (lock escalation), nên tính an toàn phụ thuộc toàn bộ quy trình bên trong transaction, kiểm tra `currentStock < quantity`, ràng buộc `CHECK (stock_quantity >= 0)` và xử lý `rollback` khi lỗi.

13. **Câu 13: `pool.max = 10` có nghĩa là toàn hệ thống chỉ mở tối đa 10 kết nối tới SQL Server đúng không?**
    - *Trả lời:* Chỉ đúng khi chạy **một tiến trình Node.js duy nhất** dùng Singleton Pool trong `database.js`. Nếu mở rộng hệ thống chạy `N` worker hoặc `N` container song song, mỗi tiến trình sẽ giữ một pool riêng có tối đa `10` kết nối, nên tổng kết nối tiềm năng tới SQL Server có thể lên tới `N x 10`. Đồng thời, Pool luân chuyển tái sử dụng các kết nối rảnh cho từng truy vấn, không phải dùng chung một kết nối đơn cho mọi request.

14. **Câu 14: `requestTimeout: 15000` có tự động đảm bảo rollback sạch mọi transaction bị treo không?**
    - *Trả lời:* Không hoàn toàn tự động theo cách ứng dụng mong muốn. `requestTimeout` chỉ ngắt một truy vấn vượt quá 15 giây ở phía driver; ứng dụng vẫn phải bắt lỗi trong khối `catch`, chủ động gọi `transaction.rollback()` an toàn (như cách `withTransaction()` trong `database.js` bọc `try/catch` riêng cho `rollback`) để giải phóng khóa và trả kết nối sạch về pool.

15. **Câu 15: Cơ chế chống SQL Injection trong mã nguồn hiện tại được cài đặt đến đâu và có điểm gì cần lưu ý?**
    - *Trả lời:* Qua rà soát các repository, service và controller chính, mọi giá trị dữ liệu người dùng nhập vào đều được bind thông qua `request.input(key, val)` (`@param`). Đối với truy vấn tìm kiếm/lọc động như `ProductRepository`, các phần ghép chuỗi `${sqlWhere}` và `${sqlOrder}` chỉ dùng các đoạn điều kiện hằng định sẵn và nhánh ánh xạ cho phép, không nhận tên cột hay câu SQL thô từ request. Tuy nhiên, khi mở rộng thêm truy vấn mới, lập trình viên vẫn phải duy trì kiểm soát chặt để không ghép biến vào cấu trúc câu lệnh SQL.

16. **Câu 16: Làm sao chứng minh môi trường test không bao giờ chạy nhầm sang database phát triển?**
    - *Trả lời:* `src/config/app.config.js` ép đích DB về `vamos_store_test_db` khi `NODE_ENV=test`; đồng thời `src/config/db-guard.js` kiểm tra trước kết nối theo allowlist không wildcard và `database.js` chạy `SELECT DB_NAME()` ngay sau `sql.connect()` để ngắt pool nếu sai lệch tên cơ sở dữ liệu.

17. **Câu 17: Cơ chế tích điểm, xếp hạng 12 tháng và trừ điểm hết hạn FEFO hoạt động trên những bảng nào?**
    - *Trả lời:* Khi phát sinh thưởng (`reviews` đạt 100–300 điểm hoặc `orders`), hệ thống cập nhật số dư và thông tin chu kỳ 12 tháng ở `user_points_wallets`, ghi sổ cái không trùng lặp ở `point_transactions` (`uq_point_tx_idempotency`) và tạo lô điểm hạn 365 ngày ở `loyalty_point_batches`. Khi đổi quà qua `point_reward_rules` / `voucher_redemptions`, hệ thống khấu trừ từ các lô còn `ACTIVE` có `expires_at` gần nhất (**FEFO**) dựa trên `ix_point_batches_fefo`.

18. **Câu 18: Tại sao Migration `008` và `009` lại cần thiết dù không tạo thêm bảng nghiệp vụ?**
    - *Trả lời:* Migration `008` thêm cột `checksum VARCHAR(64)` trên `dbo.schema_migrations` để phát hiện file migration cũ bị thay đổi sau khi đã áp dụng; Migration `009` đồng bộ toàn bộ default timestamp sang `SYSUTCDATETIME()` kết hợp `useUTC: true` ở Node.js nhằm loại bỏ chênh lệch múi giờ khi đối chiếu hạn voucher và chu kỳ điểm.

19. **Câu 19: Điểm yếu lớn nhất hiện nay ở tầng quản lý phiên (`session`) và phân lớp mã nguồn (`DAO`) là gì?**
    - *Trả lời:* Thứ nhất, `express-session@1.19.0` đang dùng `MemoryStore` trên RAM tiến trình nên mất phiên khi restart server và chưa hỗ trợ chạy nhiều node. Thứ hai, kiến trúc truy cập dữ liệu mới tách được `ProductRepository` và `WishlistRepository`, còn nhiều controller/service khác vẫn gọi trực tiếp `query()` hoặc `sql.Transaction`. Cả hai vấn đề đã được liệt kê trong lộ trình nâng cấp P1–P2.

20. **Câu 20: Nếu giảng viên yêu cầu kiểm tra trực tiếp trên SQL Server rằng số bảng và số cột thực tế khớp với báo cáo này, em dùng câu lệnh SQL nào?**
    - *Trả lời:* Em không chạy `SELECT COUNT(*) FROM sys.columns` đơn thuần vì `sys.columns` bao gồm cả cột của view và đối tượng hệ thống; thay vào đó em chạy truy vấn kết hợp `sys.tables` lọc `is_ms_shipped = 0` như sau:

```sql
SELECT COUNT(*) AS total_tables
FROM sys.tables
WHERE is_ms_shipped = 0;

SELECT COUNT(*) AS total_columns
FROM sys.columns AS c
INNER JOIN sys.tables AS t
    ON t.object_id = c.object_id
WHERE t.is_ms_shipped = 0;
```

Ngoài ra, em đối chiếu thêm `SELECT version, LEFT(checksum, 12) AS checksum_prefix FROM dbo.schema_migrations ORDER BY id` (**`10` dòng `001`–`010`**) và `SELECT name, filter_definition FROM sys.indexes WHERE has_filter = 1` (**`8` Filtered Indexes**). Toàn bộ kết quả kiểm chứng thực tế trên `vamos_store_test_db` được lưu tại [`DATABASE_VERIFICATION.md`](DATABASE_VERIFICATION.md).
