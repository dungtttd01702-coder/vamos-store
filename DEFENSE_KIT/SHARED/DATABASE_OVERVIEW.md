# TỔNG QUAN CƠ SỞ DỮ LIỆU — VAMOS STORE (SQL SERVER)

Tài liệu tóm tắt số liệu CSDL đã được kiểm chứng trực tiếp (READ-ONLY) trên Microsoft SQL Server (`vamos_store_test_db`) để dùng nhất quán khi bảo vệ cả **JAV102** và **SOF309**.

---

## 1. Số liệu đã xác minh (sau Migration 010)

| Chỉ số | Mốc lịch sử (Migration 001–009) | Mốc hiện hành (Migration 001–010) |
| :--- | :---: | :---: |
| Số bảng vật lý | 28 | **29** |
| Tổng số cột | 233 | **248** |
| Primary Key (`PK`) | 28 | **29** |
| Foreign Key (`FK`) | 36 | **37** |
| Ràng buộc `CHECK` | 58 | **60** |
| Unique Indexes / Constraints | — | **194** |
| Non-Unique Indexes | — | **39** |
| Số lượng Migration | 9 (`001`–`009`) | **10 (`001`–`010`)** |

---

## 2. Phân nhóm 29 bảng theo nghiệp vụ

1. **Nhóm Tài khoản & Bảo mật (3 bảng):** `users`, `addresses`, `password_reset_tokens` *(lưu ý: `password_reset_tokens` là bảng chuẩn bị sẵn cho tính năng Quên mật khẩu — Designed Only, chưa có runtime query)*.
2. **Nhóm Danh mục & Sản phẩm (7 bảng):** `categories`, `brands`, `sizes`, `colors`, `products`, `product_images`, `product_variants`.
3. **Nhóm Kho & Trang chủ (2 bảng):** `inventory_transactions`, `banners`.
4. **Nhóm Giỏ hàng, Yêu thích, Khuyến mãi & Đơn hàng (8 bảng):** `carts`, `cart_items`, `wishlist_items`, `vouchers`, `voucher_usages`, `orders`, `order_items`, `order_status_histories`.
5. **Nhóm Thanh toán chuyển khoản SePay — Migration 010 (1 bảng mới + mở rộng `orders`):** `sepay_transactions` (14 cột) và cột `orders.payment_code` kèm unique filtered index `uq_orders_payment_code`.
6. **Nhóm VAMOS CLUB Loyalty & Review-to-Earn (7 bảng):** `reviews`, `review_media`, `user_points_wallets`, `point_transactions`, `loyalty_point_batches`, `point_reward_rules`, `voucher_redemptions`.
7. **Nhóm Quản trị phiên bản lược đồ (1 bảng):** `schema_migrations` (có cột `checksum` SHA-256 từ Migration 008).

---

## 3. Phân biệt cơ sở dữ liệu khi demo & kiểm thử

| Môi trường | Tên Database | Mục đích sử dụng | Quy tắc an toàn |
| :--- | :--- | :--- | :--- |
| **Development** (`NODE_ENV=development`) | `vamos_store_db` | Trình diễn ứng dụng JAV102 cục bộ | Không chạy script reset/xóa hàng loạt khi chưa sao lưu |
| **Test** (`NODE_ENV=test`) | `vamos_store_test_db` | Chạy toàn bộ kiểm thử SOF309 (Selenium, Regression, SePay Test Mode) | Cô lập hoàn toàn; `db-guard.js` chặn ghi sang `vamos_store_db` |
| **Production** | *(Chưa triển khai hạ tầng thực tế)* | Chưa vận hành live | Tuyệt đối không dùng cho demo hay test |

---

## 4. Đường dẫn tệp CSDL cốt lõi

- Schema hợp nhất: `database/mssql_schema.sql`
- Thư mục 10 migrations: `database/migrations/001_initial_schema.sql` → `010_add_sepay_bank_transfer.sql`
- Data Dictionary (29/29 bảng): `report/CSDL/SOURCE/DATA_DICTIONARY.md`
- ERD chuẩn hiện hành (29 thực thể): `report/ASSETS/CSDL/erd/ERD_TOAN_HE_THONG_DAY_DU.puml`
- ERD tổng quan mốc lịch sử (28 thực thể): `report/ASSETS/CSDL/erd/ERD_TONG_QUAN.puml`
- ERD DBeaver mốc lịch sử (18 thực thể lõi): `.dbeaver/diagrams/vamos_store_erd.erd`
