# ĐỊNH VỊ TỆP QUAN TRỌNG — MÔN JAV102 (VAMOS STORE)

Tất cả đường dẫn dưới đây đã được xác minh tồn tại trong workspace `C:\Users\Admin\Desktop\dự án JAV`.

---

## 1. Mã nguồn ứng dụng (Mở bằng VS Code)

| Thành phần | Đường dẫn chính xác | Vai trò khi bảo vệ |
| :--- | :--- | :--- |
| Điểm khởi chạy | `server.js` | Khởi động Express, kết nối SQL Server, Redis (prod), graceful shutdown |
| Cấu hình Express | `src/app.js` | Thứ tự gắn `/health`, `/webhook/sepay` (raw body), session, CSRF, routes |
| Quản lý gói & script | `package.json` | Danh sách dependencies, phiên bản thực tế & lệnh `npm start` / `npm test` |
| Mẫu biến môi trường | `.env.example` | Chứng minh cách cấu hình môi trường mà không mở `.env` thật |
| Cấu hình & DB Guard | `src/config/app.config.js`, `src/config/database.js`, `src/config/db-guard.js` | Tách biệt `development`/`test`/`production`, pool `mssql`, cách ly SePay TEST/LIVE |
| Định tuyến (13 tệp) | `src/routes/` (`index.js`, `auth.routes.js`, `cart.routes.js`, `checkout.routes.js`, `admin.routes.js`, `loyalty.routes.js`, `webhook.routes.js`, `health.routes.js`, ...) | Cho thấy toàn bộ endpoint REST/SSR |
| Controllers (10 tệp) | `src/controllers/` (`auth.controller.js`, `checkout.controller.js`, `admin.controller.js`, `sepay.controller.js`, `loyalty.controller.js`, ...) | Xử lý HTTP request/response & validate đầu vào |
| Services (7 tệp) | `src/services/` (`order.service.js`, `sepay.service.js`, `loyalty.service.js`, `loyaltyScheduler.service.js`, `product.service.js`, `review.service.js`, `wishlist.service.js`) | Nghiệp vụ cốt lõi, SQL Transaction, `UPDLOCK/ROWLOCK`, HMAC-SHA256 |
| Repositories (2 tệp) | `src/models/repositories/` (`product.repository.js`, `wishlist.repository.js`) | Truy vấn tham số hóa tầng dữ liệu |
| Middlewares (6 tệp) | `src/middlewares/` (`auth.middleware.js`, `csrf.middleware.js`, `rateLimit.middleware.js`, `upload.middleware.js`, `i18n.middleware.js`, `error.middleware.js`) | Phân quyền Guest/Customer/Admin, chống CSRF, rate limit, upload ảnh |
| Views (Pug SSR) | `src/views/` (`layouts/`, `pages/`, `partials/`) | 44 template giao diện khách hàng & cổng Admin riêng |
| Workers & Jobs | `src/workers/sepayExpirationWorker.js`, `src/workers/loyaltyWorker.js`, `src/jobs/expireSePayOrders.js`, `src/jobs/processLoyaltyCycle.js` | Hết hạn đơn SePay 15 phút & chu kỳ điểm VAMOS CLUB (`sp_getapplock`) |

---

## 2. Cơ sở dữ liệu & Migrations (Mở bằng VS Code / SSMS / DBeaver)

| Thành phần | Đường dẫn chính xác | Vai trò |
| :--- | :--- | :--- |
| Schema SQL Server đầy đủ | `database/mssql_schema.sql` | 29 bảng, 248 cột, ràng buộc PK/FK/CHECK |
| 10 tệp Migration | `database/migrations/001_initial_schema.sql` → `010_add_sepay_bank_transfer.sql` | Tiến hóa lược đồ từ lõi e-commerce → VAMOS CLUB → SePay |
| Runner khởi tạo & Seed | `database/init_mssql.js`, `database/seed_products.js`, `database/seed_customer.js`, `database/seed_vouchers.js` | Khởi tạo CSDL có SHA-256 checksum & dữ liệu demo |
| ERD 29 bảng (ảnh & nguồn) | `report/ASSETS/CSDL/reference/H17_ERD_FULL_ALL_TABLES.png`, `report/ASSETS/CSDL/erd/ERD_TOAN_HE_THONG_DAY_DU.puml` | Trình chiếu trực quan toàn bộ 29 thực thể |

---

## 3. Hồ sơ báo cáo, Slide & Gói bài nộp JAV102

| Tài liệu | Đường dẫn chính xác | Loại bản | Mở bằng |
| :--- | :--- | :--- | :--- |
| Báo cáo ASM chính thức (96 trang) | `report/ASM/FINAL/Bao_cao_ASM_VAMOS_STORE_ERD_REDESIGNED.pdf` & `.docx` | Bản hiện hành (Post-Migration 010) | Edge/Acrobat / Word |
| PowerPoint bảo vệ (15 slide) | `presentation/rebuilt/VAMOS_STORE_FINAL_PRESENTATION.pptx` & `.pdf` | Bản chính thức (3 thành viên) | PowerPoint / Edge |
| Speaker Notes (15 slide) | `presentation/rebuilt/SPEAKER_NOTES.md` | Bản chính thức | VS Code / Notepad |
| Gói ZIP nộp LMS JAV102 | `submission/JAV102_FINAL_SUBMISSION.zip` | Bản nộp đã kiểm định (`15.19 MB`, `197` tệp) | Không sửa đổi |
| Báo cáo kiểm định gói JAV102 | `submission/JAV102_FINAL_SUBMISSION_REPORT.md` | Bằng chứng nghiệm thu | VS Code |
| Bộ 8 Activity Diagrams đơn giản hóa | `report/ASSETS/ASM/diagrams/activity/README_ACTIVITY_SOURCE.md` | 8 sơ đồ hoạt động nghiệp vụ (`.puml` + `.png` + `.svg`) | VS Code / Photos |
| Danh mục tài liệu & hình ảnh JAV102 | `report/ASM/README.md`, `report/ASSETS/ASSET_INDEX.md` | Cấu trúc tài liệu JAV102 & phân loại tài nguyên ảnh | VS Code |
