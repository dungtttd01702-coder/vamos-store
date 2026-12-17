# TÀI LIỆU THAM KHẢO & NGUỒN CHỨNG CỨ DỰ ÁN (`REFERENCES.md`)

## I. Tài liệu lý thuyết & Chuẩn kỹ thuật chính thống

1. **Codd, E. F. (1970).** *A Relational Model of Data for Large Shared Data Banks*. Communications of the ACM, 13(6), 377–387. *(Cơ sở lý thuyết mô hình quan hệ, khóa chính/khóa ngoại và chuẩn hóa dữ liệu).*
2. **Silberschatz, A., Korth, H. F., & Sudarshan, S. (2019).** *Database System Concepts* (7th ed.). McGraw-Hill Education. *(Lý thuyết thiết kế ERD, các dạng chuẩn 1NF–3NF/BCNF, giao dịch ACID và điều khiển đồng thời dựa trên khóa).*
3. **Microsoft Learn — SQL Server Technical Documentation.**
   - *Indexes (Clustered, Nonclustered, Filtered Indexes)*: [https://learn.microsoft.com/sql/relational-databases/indexes/create-filtered-indexes](https://learn.microsoft.com/sql/relational-databases/indexes/create-filtered-indexes)
   - *Transaction Locking and Row Versioning Guide (`UPDLOCK`, `ROWLOCK`)*: [https://learn.microsoft.com/sql/relational-databases/sql-server-transaction-locking-and-row-versioning-guide](https://learn.microsoft.com/sql/relational-databases/sql-server-transaction-locking-and-row-versioning-guide)
   - *Date and Time Data Types (`DATETIME2`, `SYSUTCDATETIME`)*: [https://learn.microsoft.com/sql/t-sql/functions/sysutcdatetime-transact-sql](https://learn.microsoft.com/sql/t-sql/functions/sysutcdatetime-transact-sql)
4. **Node.js `mssql` Driver (`node-mssql`) & `tedious` Documentation.** *(Cấu hình Connection Pool, `sql.Transaction`, `request.input()` và `useUTC: true`)*: [https://github.com/tediousjs/node-mssql](https://github.com/tediousjs/node-mssql)
5. **OWASP Foundation — Cheat Sheet Series.**
   - *SQL Injection Prevention Cheat Sheet*: [https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html)
   - *Password Storage Cheat Sheet (`bcrypt`)*: [https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
   - *Session Management Cheat Sheet*: [https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)

---

## II. Nguồn mã nguồn, Schema & Tài liệu nội bộ dự án được kiểm toán

### 1. Schema, Migrations & Seed Scripts
- [`database/mssql_schema.sql`](../../../database/mssql_schema.sql) — Tệp snapshot cấu trúc 29 bảng (`247` cột; cộng thêm `schema_migrations.checksum` từ Migration `008` thành `248` cột trên live DB) và seed quy tắc điểm.
- [`database/migrations/001_initial_schema.sql`](../../../database/migrations/001_initial_schema.sql) đến [`010_add_sepay_bank_transfer.sql`](../../../database/migrations/010_add_sepay_bank_transfer.sql) — Chuỗi **10 migration** T-SQL chính thức của hệ thống.
- [`database/init_mssql.js`](../../../database/init_mssql.js) — Script khởi tạo CSDL và chạy migration tuần tự có kiểm tra checksum SHA-256.
- [`database/reset_dev_test_db.js`](../../../database/reset_dev_test_db.js) — Script reset có điều kiện riêng cho `dev` và `test`.
- [`labs/Lab 2 - ERD/schema.sql`](../../../labs/Lab%202%20-%20ERD/schema.sql) — Phiên bản thiết kế MySQL `v1.1` ban đầu (dùng để đối chiếu quá trình tiến hóa thiết kế).

### 2. Lớp Cấu hình, Kết nối & Truy cập Dữ liệu (`src/`)
- [`package.json`](../../../package.json) & [`package-lock.json`](../../../package-lock.json) — Phiên bản thư viện (`mssql@12.7.14`, `tedious@20.3.8`, `bcryptjs@2.4.3`, `express@4.22.3`, `express-session@1.19.0`, `dotenv@16.6.1`).
- [`server.js`](../../../server.js) & [`src/app.js`](../../../src/app.js) — Điểm khởi động ứng dụng, session middleware và Graceful Shutdown `closePool()`.
- [`src/config/app.config.js`](../../../src/config/app.config.js) — Đọc biến môi trường `.env`, chọn DB theo `NODE_ENV`, cấu hình timeout/pool/UTC/SePay.
- [`src/config/database.js`](../../../src/config/database.js) — Singleton Connection Pool (`getPool()`), `query()`, `withTransaction()`, `closePool()`.
- [`src/config/db-guard.js`](../../../src/config/db-guard.js) — Lớp khóa cô lập môi trường kết nối CSDL.
- [`src/models/repositories/product.repository.js`](../../../src/models/repositories/product.repository.js) & [`wishlist.repository.js`](../../../src/models/repositories/wishlist.repository.js) — Hai lớp Repository tách biệt SQL.
- [`src/services/order.service.js`](../../../src/services/order.service.js) — Xử lý giao dịch đặt hàng, trừ kho `WITH (UPDLOCK, ROWLOCK)`, voucher, `payment_code`, tự động hủy hết hạn và lưu snapshot đơn hàng.
- [`src/services/sepay.service.js`](../../../src/services/sepay.service.js) — Xác thực webhook SePay HMAC/API Key, xử lý idempotent qua `sepay_transactions` và xác nhận `PAID`.
- [`src/services/loyalty.service.js`](../../../src/services/loyalty.service.js), [`src/services/review.service.js`](../../../src/services/review.service.js), [`src/workers/loyaltyWorker.js`](../../../src/workers/loyaltyWorker.js), [`src/workers/sepayExpirationWorker.js`](../../../src/workers/sepayExpirationWorker.js) — Xử lý ví điểm, lô điểm FEFO, chu kỳ 12 tháng, review-to-earn và quét hết hạn đơn SePay bằng `sp_getapplock`.
- [`src/controllers/auth.controller.js`](../../../src/controllers/auth.controller.js), [`account.controller.js`](../../../src/controllers/account.controller.js), [`cart.controller.js`](../../../src/controllers/cart.controller.js), [`checkout.controller.js`](../../../src/controllers/checkout.controller.js), [`sepay.controller.js`](../../../src/controllers/sepay.controller.js), [`admin.controller.js`](../../../src/controllers/admin.controller.js) — Xử lý luồng nghiệp vụ gọi Service/Repository hoặc truy vấn DB.

### 3. Tài liệu & Sơ đồ lịch sử đối chiếu
- [`docs/diagrams/erd/CONCEPTUAL_ERD.puml`](../../../docs/diagrams/erd/CONCEPTUAL_ERD.puml), [`vamos_store_erd.puml`](../../../docs/diagrams/erd/vamos_store_erd.puml), [`PHYSICAL_ERD.puml`](../../../docs/diagrams/erd/PHYSICAL_ERD.puml).
- [`docs/database/DATABASE_OVERVIEW.md`](../../../docs/database/DATABASE_OVERVIEW.md), [`DATA_DICTIONARY.md`](../../../docs/database/DATA_DICTIONARY.md), [`DATABASE_NORMALIZATION.md`](../../../docs/database/DATABASE_NORMALIZATION.md), [`PHASE_2_DATABASE_AUDIT.md`](../../../docs/database/PHASE_2_DATABASE_AUDIT.md).
- [`report/ASM/SOURCE/chapters/01_front_matter/front_matter.md`](../../ASM/SOURCE/chapters/01_front_matter/front_matter.md) — Thông tin định danh đề tài và nhóm thực hiện dự án gốc.
