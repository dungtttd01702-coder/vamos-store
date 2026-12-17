# BÁO CÁO KIỂM TOÁN ĐỒNG BỘ TÀI LIỆU DỰ ÁN VAMOS STORE (`DOCUMENTATION_AUDIT_REPORT.md`)

- **Ngày thực hiện:** 13/12/2026
- **Nhánh Git:** `feature/sepay-bank-transfer`
- **Phạm vi:** Đồng bộ tài liệu dự án với source code, database (`vamos_store_db` & `vamos_store_test_db` sau Migration `010`) và kết quả kiểm thử mới nhất (SePay + Payment Expiration + Regression).

---

## 1. Tổng số tài liệu đã kiểm kê

- Root: **1** file (`README.md`)
- Thư mục `docs/`: **549** file (Markdown, PlantUML, PNG, DOCX, PDF, ảnh Playwright)
- Thư mục `report/`: **152** file (ASM FINAL/ARCHIVE, Hồ sơ Phân tích Thiết kế, ảnh sơ đồ)
- **Tổng số tệp tài liệu/sơ đồ/báo cáo đã kiểm kê:** **702** file.

---

## 2. Danh sách tài liệu đã sửa

1. `README.md` — Cập nhật tổng quan, tính năng COD + SePay + Payment Expiration + VAMOS CLUB, kiến trúc Hybrid MVC + Workers, cấu hình `.env` (chỉ tên biến), migration `001`–`010`, hướng dẫn chạy web & workers (`sepay:expire:worker`, `loyalty:worker`), lệnh kiểm thử và triển khai.
2. `docs/README.md` — Đồng bộ số liệu **29 bảng / 248 cột / 37 FK / 60 CHECK / 10 Migrations**, bổ sung nhóm SePay & Payment Expiration và Audit Report.
3. `docs/BAO_CAO_CSDL/DATA_DICTIONARY.md` — Cập nhật từ 28 bảng/233 cột lên **29 bảng / 248 cột / 37 FK / 60 CHECK / 10 Migrations**, bổ sung cột `orders.payment_code`, cập nhật `orders.payment_method` (`COD`, `BANK_TRANSFER`), bổ sung **Bảng 29: `sepay_transactions`** (14 cột + constraints + indexes) và phần giải thích thiết kế SePay & Payment Expiration.
4. `docs/BAO_CAO_CSDL/diagrams/source/ERD_GIO_HANG_DON_HANG.puml` — Bổ sung `orders.payment_code`, mở rộng `payment_method` (`COD|BANK_TRANSFER`), thêm thực thể `sepay_transactions` và quan hệ `orders |o--o{ sepay_transactions`.
5. `docs/BAO_CAO_CSDL/diagrams/source/ERD_TOAN_HE_THONG_DAY_DU.puml` — Cập nhật Nhóm 4 lên 9 bảng, bổ sung `orders.payment_code`, thêm thực thể `sepay_transactions` và nâng tổng quan hệ lên **37 FK**.
6. `docs/analysis/05-business-rules.md` — Bổ sung Mục 6 (Quy tắc Thanh toán SePay, Hết hạn đơn & Thanh toán đến muộn `BR-PAY-01..04`) và Mục 7 (Quy tắc VAMOS CLUB & Loyalty `BR-LOY-01..03`).
7. `docs/DOCUMENTATION_INDEX.md` — Tái cấu trúc theo đúng **10 nhóm chuẩn** (Project Overview, Requirements, Architecture, Database, Business Logic, API, Testing, Deployment, User Manual, Final Reports).
8. `docs/SEPAY_FINAL_ACCEPTANCE_REPORT.md` — Đã cập nhật bổ sung cơ chế Payment Expiration, Worker `sp_getapplock`, xử lý Late Payment, kết quả `test_sepay_expiration.js` và hướng dẫn SePay Test Mode.

---

## 3. Danh sách tài liệu tạo mới

1. `docs/SEPAY_PAYMENT_AND_EXPIRATION_GUIDE.md` — Tài liệu kỹ thuật đầy đủ 15 bước SePay & Payment Expiration, sơ đồ Mermaid (Sequence, Activity, State), API Documentation, Business Rules, Worker & Troubleshooting.
2. `docs/qa/SEPAY_AND_REGRESSION_TEST_REPORT.md` — Chiến lược kiểm thử 8 cấp độ (phân biệt rõ Unit / Integration / Playwright E2E / Browser Matrix / Mock Webhook / Test Mode / Live / Real Bank) và bảng kết quả PASS thực tế 12 lệnh kiểm thử.
3. `docs/DOCUMENTATION_AUDIT_REPORT.md` — Báo cáo kiểm toán đồng bộ tài liệu này.

---

## 4. Danh sách tài liệu giữ nguyên (bảo toàn bản gốc)

- Toàn bộ `docs/loyalty/*.md` (13 báo cáo triển khai & audit VAMOS CLUB đã hoàn thiện).
- Toàn bộ `docs/qa/VAMOS_FINAL_VALIDATION_AUDIT.md`, `PHASE1_ADMIN_LOGIN_*.md`.
- Toàn bộ `report/ASM/ARCHIVE/*` và `report/ASM/SOURCE/BIA_ASSIGNMENT_VAMOS_STORE.docx` (bảo toàn nguyên vẹn bìa chính thức & bản đối chiếu).
- Toàn bộ `report/ASM/FINAL/Bao_cao_ASM_VAMOS_STORE_FINAL.docx` & `.pdf` (không tự thiết kế lại bìa, không xóa logo, không tạo thêm bản FINAL trùng lặp).
- Toàn bộ `docs/BAO_CAO_CSDL/BAO_CAO_CSDL_VAMOS_STORE.docx` & `.pdf` và `docs/BAO_CAO_CSDL/images/H01..H17.png`.
- Toàn bộ `report/ANALYSIS_DESIGN/FINAL/*` và `report/HO_SO_BAO_CAO_PHAN_TICH_THIET_KE_VAMOS_STORE/*`.

---

## 5. Danh sách tài liệu lỗi thời / lịch sử (đã gắn nhãn `Historical` hoặc `Reference`)

- `docs/database/*` (tài liệu DB v2.2 trước Migration 007 — gắn nhãn `Historical`).
- `docs/diagrams/erd/PHYSICAL_ERD.puml` (27 bảng trước Migration 007 — đã đối chiếu tại `DOI_CHIEU_ERD_SCHEMA.md`).
- `labs/Lab 1..4` (giai đoạn MySQL 8 / 18 bảng — gắn nhãn `Historical`).
- `docs/BAO_CAO_CSDL/BAO_CAO_CSDL_VAMOS_STORE.docx` & `.pdf` và `report/ASM/FINAL/Bao_cao_ASM_VAMOS_STORE_FINAL.docx` & `.pdf`: là bản xuất tại mốc **28 bảng / 9 Migrations (001–009)** trước khi bổ sung Migration `010` (SePay & Payment Expiration).

---

## 6. Số liệu Database mới nhất (đo trực tiếp trên SQL Server `vamos_store_db`)

| Hạng mục | Số liệu trước Migration `010` | Số liệu hiện hành sau Migration `010` | Chênh lệch |
| :--- | :---: | :---: | :---: |
| Tổng số bảng vật lý | 28 | **29** | `+1` (`sepay_transactions`) |
| Tổng số cột | 233 | **248** | `+15` (`orders.payment_code` + 14 cột `sepay_transactions`) |
| Primary Keys (`PK`) | 28 | **29** | `+1` |
| Unique Constraints (`UQ`) | 19 | **20** | `+1` (`uq_sepay_transactions_txn_id`) |
| Foreign Keys (`FK`) | 36 | **37** | `+1` (`fk_sepay_transactions_order`) |
| CHECK Constraints | 58 | **60** | `+2` (`chk_orders_payment_code_required`, `chk_sepay_transactions_status`) |
| Default Constraints | 79 | **80** | `+1` (`sepay_transactions.created_at`) |
| Non-PK/UQ Indexes | 15 | **19** | `+4` (`uq_orders_payment_code`, `ix_sepay_transactions_order`, `ix_sepay_transactions_payment_code`, `uq_sepay_transactions_order_processed`) |
| Migrations đã áp dụng | 9 (`001`–`009`) | **10** (`001`–`010`) | `+1` (`010_add_sepay_bank_transfer`) |

---

## 7. Các sơ đồ đã cập nhật / bổ sung

- **PlantUML ERD đã cập nhật:**
  - `docs/BAO_CAO_CSDL/diagrams/source/ERD_GIO_HANG_DON_HANG.puml`
  - `docs/BAO_CAO_CSDL/diagrams/source/ERD_TOAN_HE_THONG_DAY_DU.puml`
- **Mermaid Diagrams mới trong `docs/SEPAY_PAYMENT_AND_EXPIRATION_GUIDE.md`:**
  - Sequence Diagram (Đặt hàng `BANK_TRANSFER`, VietQR, Webhook HMAC & Polling)
  - Activity Diagram (Background Worker `sp_getapplock`, hết hạn đơn, hoàn kho & voucher)
  - State Diagram (Vòng đời đơn `BANK_TRANSFER` & Late Payment)

---

## 8. Kết quả kiểm tra liên kết nội bộ

Đã chạy script Node kiểm tra tự động toàn bộ liên kết nội bộ trong 5 tài liệu trục chính (`README.md`, `docs/README.md`, `docs/DOCUMENTATION_INDEX.md`, `docs/SEPAY_FINAL_ACCEPTANCE_REPORT.md`, `docs/SEPAY_PAYMENT_AND_EXPIRATION_GUIDE.md`):
- **Tổng số liên kết đã kiểm tra:** `100`
- **Liên kết gãy (broken links):** `0` (**100% PASS** sau khi tạo `DOCUMENTATION_AUDIT_REPORT.md`).

---

## 9. Kết quả kiểm tra nhất quán (Source Code ↔ DB ↔ Docs ↔ Tests)

- **Số bảng / cột / migrations:** đồng nhất **29 bảng / 248 cột / 37 FK / 60 CHECK / 10 Migrations** trên `vamos_store_db`, `vamos_store_test_db`, `database/mssql_schema.sql`, `README.md`, `docs/README.md`, `DATA_DICTIONARY.md`, `ERD_TOAN_HE_THONG_DAY_DU.puml`, `test_migration_runner.js`, và `test_migration_schema_parity.js`.
- **Phương thức & trạng thái thanh toán:** đồng nhất `payment_method IN ('COD', 'BANK_TRANSFER')`, `payment_status IN ('UNPAID', 'PAID')`, `orders.payment_code` bắt buộc với `BANK_TRANSFER`.
- **Thời gian hết hạn & hủy đơn:** đồng nhất mặc định `15` phút qua `SEPAY_PAYMENT_EXPIRE_MINUTES`, nguồn chân lý `SYSUTCDATETIME()`, tái sử dụng `orderService._executeCancellation()`, chặn hủy `BANK_TRANSFER + PAID`, chặn hoàn tất `BANK_TRANSFER + UNPAID`, và ghi `LATE_PAYMENT_MANUAL_REVIEW` cho thanh toán đến muộn.

---

## 10. Trạng thái DOCX / PDF (ASM & Báo cáo CSDL)

- **Không tự ý ghi đè hay tái tạo hàng loạt các file binary DOCX/PDF đã chốt định dạng trang bìa & mục lục:**
  - `report/ASM/FINAL/Bao_cao_ASM_VAMOS_STORE_FINAL.docx` & `.pdf` (bìa FPT chuẩn đã được duyệt) được **bảo toàn nguyên vẹn**.
  - `docs/BAO_CAO_CSDL/BAO_CAO_CSDL_VAMOS_STORE.docx` & `.pdf` (57 trang định dạng chuẩn) được **bảo toàn nguyên vẹn**; toàn bộ thay đổi Migration `010` đã được đồng bộ đầy đủ vào tài liệu Markdown chính thức (`DATA_DICTIONARY.md`, `ERD_*.puml`, `SEPAY_PAYMENT_AND_EXPIRATION_GUIDE.md`, `SEPAY_FINAL_ACCEPTANCE_REPORT.md`).
- **Khuyến nghị nếu cần nộp bản Word/PDF mới có bổ sung chương/phụ lục SePay:** Chèn trực tiếp phần bổ sung Migration `010` & SePay từ các file Markdown đã đồng bộ vào bản Word mà giữ nguyên trang bìa chính thức và cập nhật lại Mục lục (Update Field) trong Microsoft Word trước khi xuất PDF.

---

## 11. Những nội dung chưa thể xác minh trong phiên tự động

1. **SePay Dashboard Test Mode (từ máy chủ SePay thật qua HTTPS công khai):** chưa chạy do thiếu phiên đăng nhập Dashboard và public HTTPS tunnel.
2. **Live Webhook & Giao dịch ngân hàng thật:** chưa thực hiện (không dùng giao dịch tiền thật trong kiểm thử tự động).
3. **Render lại ảnh PNG từ 2 file `.puml` vừa cập nhật (`H05`, `H17`) và xuất lại DOCX/PDF:** chưa tái xuất binary DOCX/PDF để tránh làm sai lệch định dạng trang bìa/mục lục đã duyệt.

---

## 12. FINAL AUDIT (KIỂM TOÁN CUỐI KỲ — 15 HẠNG MỤC XÁC MINH THỰC TẾ)

- **Thời điểm kiểm toán DB & tài liệu:** `2026-12-13T13:56:02Z` (UTC) / `20:56` (UTC+7)
- **Nhánh Git:** `feature/sepay-bank-transfer` (không commit, không push, không merge, không sửa code/migration/DB)

### 12.1. Bảng Đối Chiếu 2 Môi Trường Database (`vamos_store_db` vs `vamos_store_test_db`)

| Hạng mục metadata (`sys.*`) | `vamos_store_db` (Dev) | `vamos_store_test_db` (Test) | Khớp? |
| :--- | :---: | :---: | :---: |
| Tables (`is_ms_shipped = 0`) | **29** | **29** | Khớp 100% |
| Columns (tổng / `IDENTITY` / `computed`) | **248** / **28** / **0** | **248** / **28** / **0** | Khớp 100% (0 diff kiểu/độ dài/nullable) |
| Primary Keys (`PK`) | **29** | **29** | Khớp 100% |
| Unique Constraints (`UQ`) | **20** | **20** | Khớp 100% |
| Standalone Unique Indexes (tách riêng với UQ) | **6** (5 filtered + 1 unfiltered) | **6** (5 filtered + 1 unfiltered) | Khớp 100% |
| Non-Unique Secondary Indexes | **13** | **13** | Khớp 100% |
| Foreign Keys (`FK`) | **37** | **37** | Khớp 100% |
| CHECK Constraints | **60** | **60** | Khớp 100% |
| Default Constraints | **80** | **80** | Khớp 100% |
| Migrations (`001`–`010`) & SHA-256 Checksum | **10/10** | **10/10** | **10/10 SHA-256 trùng khớp từng ký tự** |

**Kết luận Database:** **Schema hoàn toàn tương thích (0 sai lệch cấu trúc, 0 drift checksum giữa Dev và Test).**

### 12.2. Bảng Đánh Giá 15 Hạng Mục FINAL AUDIT

| # | Hạng mục kiểm toán | Trạng thái | Bằng chứng & Nhận định trung thực |
| :-: | :--- | :---: | :--- |
| 1 | Tổng số tài liệu thực tế đã kiểm tra | **PASS** | Đã kiểm kê **702** file (`1` `README.md`, `549` file trong `docs/`, `152` file trong `report/`); kiểm tra chi tiết trực tiếp **19** tài liệu trục chính + 2 file DOCX/PDF hiện hành. |
| 2 | Số tài liệu đúng, không cần sửa | **PASS** | Giữ nguyên bảo toàn toàn bộ `docs/loyalty/*.md` (13 file), `docs/qa/VAMOS_FINAL_VALIDATION_AUDIT.md`, `report/ASM/ARCHIVE/*`, `report/ASM/SOURCE/BIA_ASSIGNMENT_VAMOS_STORE.docx`, `report/ANALYSIS_DESIGN/FINAL/*`. |
| 3 | Số tài liệu đã cập nhật (Phase 1 + Final Audit) | **PASS** | **13** file Markdown/PlantUML được cập nhật có bằng chứng (`README.md`, `docs/README.md`, `docs/DOCUMENTATION_INDEX.md`, `docs/BAO_CAO_CSDL/DATA_DICTIONARY.md`, `docs/BAO_CAO_CSDL/diagrams/README.md`, `ERD_GIO_HANG_DON_HANG.puml`, `ERD_TOAN_HE_THONG_DAY_DU.puml`, `docs/analysis/05-business-rules.md`, `docs/analysis/usecase/USE_CASE_OVERVIEW.md`, `docs/analysis/03-use-case-catalog.md`, `docs/testing/test-plan.md`, `docs/testing/test-cases.md`, `docs/SEPAY_FINAL_ACCEPTANCE_REPORT.md`) + **3** file tạo mới (`docs/SEPAY_PAYMENT_AND_EXPIRATION_GUIDE.md`, `docs/qa/SEPAY_AND_REGRESSION_TEST_REPORT.md`, `docs/DOCUMENTATION_AUDIT_REPORT.md`). |
| 4 | Số tài liệu lỗi thời / lịch sử | **PASS** | Đã phân loại rõ `Historical`/`Reference`: `docs/database/*` (v2.2 trước Mig 007), `docs/diagrams/erd/PHYSICAL_ERD.puml` (27 bảng), `labs/Lab 1..4` (MySQL 8 / 18 bảng), `docs/analysis/01-project-scope.md`, `04-use-case-specifications.md` (v1.1), và 2 bản DOCX/PDF đang dừng ở mốc 28 bảng (trước Mig 010). |
| 5 | Số tài liệu chưa thể xác minh | **NOT VERIFIED** | 3 hạng mục ngoài môi trường tự động nội bộ: **SePay Dashboard Test Mode**, **Live Webhook từ SePay**, và **Giao dịch ngân hàng thực tế**; cùng các trang hình ảnh nhúng bên trong PDF đã xuất trước đó không kiểm tra từng trang bằng mắt người trong lượt này. |
| 6 | Số sai lệch phát hiện và đã khắc phục trong Final Audit | **PASS** | Đã phát hiện **7 sai lệch cụ thể** và khắc phục an toàn **5/7** bằng chỉnh sửa Markdown/PUML: (1) Caption dòng 4 `ERD_TOAN_HE_THONG_DAY_DU.puml` còn ghi 28/233/36; (2) `diagrams/README.md` còn ghi 28 bảng/001–009; (3) `DATA_DICTIONARY.md` chưa tách riêng 20 UQ Constraints vs 6 Standalone Unique Indexes và chưa có bảng so sánh 2 môi trường; (4) `USE_CASE_OVERVIEW.md` & `03-use-case-catalog.md` còn ghi `UC07` chỉ COD; (5) `test-plan.md` & `test-cases.md` còn ghi 35 Pug / COD-only / `validator.test.js` và thiếu 18 kịch bản SePay. **2/7 chưa tự ghi đè theo quy định bảo toàn:** (6) Render PNG `H05`/`H17` (thiếu `plantuml.jar` & `graphviz`); (7) DOCX/PDF ASM & CSDL gốc (tránh hỏng bìa/mục lục). |
| 7 | Database development / test có tương thích không | **PASS** | `vamos_store_db` và `vamos_store_test_db` khớp nhau **100%** (xem Mục 12.1). |
| 8 | Migration và checksum có khớp không | **PASS** | 10/10 migrations (`001`–`010`) đều tồn tại và có SHA-256 checksum khớp hoàn toàn giữa hai DB. |
| 9 | ERD đã render và hình ảnh đã được cập nhật chưa | **PARTIAL** | 2 file nguồn `.puml` (`ERD_GIO_HANG_DON_HANG.puml`, `ERD_TOAN_HE_THONG_DAY_DU.puml`) đã đồng bộ đủ **29 bảng / 248 cột / 37 FK** và khớp DB; nhưng **chưa render lại ảnh PNG** (`H05_ERD_CART_ORDER.png`, `H17_ERD_FULL_ALL_TABLES.png`) vì máy thiếu `plantuml.jar` và `dot` (Graphviz). Ảnh PNG hiện tại giữ nguyên mốc 28 bảng của bản DOCX/PDF đã duyệt. |
| 10 | SRS và Use Case có còn mâu thuẫn không | **PARTIAL** | `USE_CASE_OVERVIEW.md` (v2.2, 18 UCs, ghi rõ `UC03: Designed Only / Not Implemented`) và `05-business-rules.md` đã khớp 100% source code; `03-use-case-catalog.md` đã có ghi chú dẫn sang bản v2.2. Các file cũ `01-project-scope.md`, `04-use-case-specifications.md` giữ trạng thái `Reference` (v1.1) — chưa viết lại toàn bộ. |
| 11 | API và SePay documentation có khớp source code không | **PASS** | `SEPAY_PAYMENT_AND_EXPIRATION_GUIDE.md` đã đối chiếu trực tiếp 15/15 mục với `sepay.service.js`, `sepay.controller.js`, `webhook.routes.js`, `checkout.controller.js`, `order.service.js`, `expireSePayOrders.js`, `sepayExpirationWorker.js`, `server.js`, `app.config.js`, Migration `010`; tách biệt rõ Mock vs Dashboard Test Mode / Live (`NOT VERIFIED`). |
| 12 | Test Case có bao phủ nghiệp vụ mới không | **PASS** | `docs/testing/test-plan.md`, `docs/testing/test-cases.md`, và `docs/qa/SEPAY_AND_REGRESSION_TEST_REPORT.md` đã bao phủ đủ **18/18** kịch bản SePay & Payment Expiration và phân tách rõ 6 cấp độ kiểm thử. |
| 13 | ASM / CSDL DOCX/PDF có thiếu nội dung không | **FAIL** | Đọc trực tiếp `word/document.xml` xác nhận: `report/ASM/FINAL/Bao_cao_ASM_VAMOS_STORE_FINAL.docx` (6.91 MB) & `.pdf` (5.54 MB) và `docs/BAO_CAO_CSDL/BAO_CAO_CSDL_VAMOS_STORE.docx` (11.92 MB) & `.pdf` (4.05 MB) đều đang dừng ở mốc **28 bảng / 233 cột** (`0` lần xuất hiện `SePay`, `sepay_transactions`, `payment_code`, `BANK_TRANSFER`, `010_add_sepay`, `248 cột`, `LATE_PAYMENT`, `sp_getapplock`). Không ghi đè bản DOCX/PDF gốc để bảo toàn bìa FPT chuẩn và mục lục đã duyệt. |
| 14 | Markdown links và image references có hợp lệ không | **PASS** | Đã chạy script kiểm tra tự động toàn bộ liên kết nội bộ & tham chiếu ảnh trên các tài liệu Markdown trục chính: **0 broken links / 0 missing images**. |
| 15 | Đủ điều kiện chốt bộ tài liệu nộp giảng viên ngay chưa? | **PARTIAL** | **Tài liệu kỹ thuật Markdown trên GitHub đã đồng bộ và sẵn sàng**; tuy nhiên **chưa đủ điều kiện chốt nộp bản DOCX/PDF cuối cùng nếu giảng viên chấm cả tính năng SePay & Migration 010** cho tới khi hoàn thành 4 việc tồn đọng ở Mục 12.3. |

### 12.3. Những việc còn tồn đọng trước khi chốt bộ tài liệu nộp giảng viên & phát hành chính thức

1. **Bổ sung chương/phụ lục SePay, Payment Expiration & Migration `010` vào 2 bản Word DOCX và xuất lại PDF (giữ nguyên bìa FPT & định dạng gốc):**
   - `report/ASM/FINAL/Bao_cao_ASM_VAMOS_STORE_FINAL.docx`: bổ sung vào Chương II (Use Case `UC07`/`UC18`, ERD 29 bảng, giao diện QR), Chương III (SePay Webhook & `sepayExpirationWorker`), Chương IV (kết quả test SePay & Expiration).
   - `docs/BAO_CAO_CSDL/BAO_CAO_CSDL_VAMOS_STORE.docx`: cập nhật số liệu 28→29 bảng / 233→248 cột / 36→37 FK, bổ sung mục `orders.payment_code` & `sepay_transactions` từ `DATA_DICTIONARY.md`.
   - Sau khi chèn trong Microsoft Word, nhấn **Update Field** cho Mục lục / Danh mục hình / Danh mục bảng trước khi xuất PDF.
2. **Render lại 2 ảnh ERD PNG từ `.puml` đã cập nhật:** Cài `plantuml.jar` + Graphviz (`dot`) hoặc dùng VS Code PlantUML extension để xuất `H05_ERD_CART_ORDER.png` (9 bảng Nhóm 4) và `H17_ERD_FULL_ALL_TABLES.png` (29 bảng / 37 FK) sau khi sao lưu ảnh cũ.
3. **Thực hiện SePay Dashboard Test Mode thực tế:** Mở HTTPS tunnel trỏ về `/webhook/sepay`, gửi webhook thử nghiệm từ SePay Dashboard, xác nhận header thực tế khớp `SEPAY_WEBHOOK_AUTH`, cập nhật trạng thái từ `NOT VERIFIED` sang `PASS`.
4. **Tùy chọn dọn nhất quán bộ phân tích cũ (`Reference`):** Nếu giảng viên kiểm tra sâu thư mục `docs/analysis/`, đồng bộ thêm `01-project-scope.md` và `04-use-case-specifications.md` (hiện đang ở bản v1.1).
