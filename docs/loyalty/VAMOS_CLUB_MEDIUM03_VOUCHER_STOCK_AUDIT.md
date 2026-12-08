# VAMOS CLUB — MEDIUM-03 VOUCHER STOCK QUANTITY AUDIT

**Mã phát hiện:** `MEDIUM-03` (`point_reward_rules.stock_quantity`)  
**Repository:** `dungtttd01702-coder/vamos-store`  
**Branch / PR:** `fix/master-repair-plan` / PR `#1` (`open`, `draft: true`, `mergeable: true`, `mergeable_state: clean`)  
**Commit kiểm toán:** `55fd45320b33fe50939a6fc7aba958f1fe8caba7` (khớp `origin/fix/master-repair-plan`)  
**Phạm vi & Chế độ:** **READ-ONLY AUDIT** — Không sửa source code, test, schema, migration, database dữ liệu thật hay tạo commit/push.

---

## KẾT LUẬN TỔNG THỂ: `NOT READY — BUSINESS APPROVAL REQUIRED`

> **Tóm tắt điều hành:** Cột `point_reward_rules.stock_quantity` và ràng buộc `chk_reward_rules_stock CHECK (stock_quantity >= 0)` đã được định nghĩa trong SQL schema ([005_vamos_club_loyalty_system.sql:153,165](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/database/migrations/005_vamos_club_loyalty_system.sql#L153-L165)) và dòng rule đã được khóa hàng khi đọc (`WITH (UPDLOCK, ROWLOCK)`) trong `loyaltyService.redeemVoucher` ([loyalty.service.js:502-505](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/services/loyalty.service.js#L502-L505)). Tuy nhiên, **toàn bộ runtime hiện đang bỏ qua hoàn toàn `stock_quantity`**: không kiểm tra hết hàng (`<= 0`), không trừ kho (`stock_quantity - 1`), giao diện `/account/rewards` không hiển thị hay khóa nút khi `stock_quantity = 0`, và hệ thống Admin chưa có bất kỳ route/giao diện nào để quản lý `point_reward_rules`. Cần chốt chính sách nghiệp vụ (v1.0 giới hạn kho hữu hạn hay hỗ trợ không giới hạn, UX hết hàng, phạm vi Admin UI) trước khi triển khai sửa code (`NEEDS FIX`) và bổ sung kiểm thử tranh chấp đa người dùng.

### Bảng phân loại nhanh theo hạng mục kiểm toán

| Hạng mục | Phân loại | Căn cứ chính |
| :--- | :---: | :--- |
| Schema & Check Constraint `point_reward_rules.stock_quantity` | **`VERIFIED`** | `INT NOT NULL DEFAULT 0`, `CHECK (stock_quantity >= 0)` trong Migration `005` |
| Kiểm tra & trừ `stock_quantity` trong `redeemVoucher` | **`NEEDS FIX`** | Khóa dòng rule nhưng không kiểm tra `stock_quantity <= 0` và không `UPDATE` trừ kho |
| Giao diện khách hàng `/account/rewards` (`rewards.pug`) | **`NEEDS FIX`** | Không kiểm tra hay hiển thị `rule.stock_quantity`, vẫn cho bấm đổi khi `stock_quantity = 0` |
| Bảo vệ race condition đa người dùng trên cùng reward rule | **`NEEDS FIX`** | `RED-04`/`INT-05` chỉ khóa ví 1 người dùng; 2 người cùng đổi khi `stock_quantity = 1` đều lọt |
| Giao diện & quy trình Admin quản lý `point_reward_rules` | **`NEEDS APPROVAL`** | Không có route/controller/Pug nào quản lý reward rules hay lịch sử điều chỉnh tồn quà |
| Chính sách nghiệp vụ `stock_quantity` (giới hạn vs không giới hạn, hoàn kho) | **`NEEDS APPROVAL`** | Cột `NOT NULL` dùng `9999` làm ngưỡng giả lập; chưa có quyết định chính thức từ chủ dự án |
| Bộ kiểm thử vòng đời `stock_quantity` (`TC01`–`TC14`) | **`NEEDS FIX`** | Chưa có test trừ kho, từ chối khi `stock = 0`, tranh chấp multi-user hoặc UI out-of-stock |

---

## 1. TRẠNG THÁI GIT & PHẠM VI KIỂM TOÁN

| Thuộc tính | Giá trị xác minh trực tiếp |
| :--- | :--- |
| Branch hiện tại | `fix/master-repair-plan` |
| Local `HEAD` | `55fd45320b33fe50939a6fc7aba958f1fe8caba7` |
| Remote `origin/fix/master-repair-plan` | `55fd45320b33fe50939a6fc7aba958f1fe8caba7` |
| PR `#1` | `open`, `draft: true`, `mergeable: true`, `mergeable_state: clean` |
| Tracked files sửa đổi trước kiểm toán | Không có (working tree sạch đối với file đang theo dõi) |
| Untracked reports hiện có trong `docs/loyalty/` | 5 báo cáo audit/fix trước đó (được giữ nguyên 100%, không sửa/xóa) |

Các phát hiện đã đóng trước khi thực hiện kiểm toán `MEDIUM-03`: `CRITICAL-01` (CSRF multipart review upload), `MEDIUM-02` (product review display mapping), `MEDIUM-01` (TRUE FREE SHIPPING).

---

## 2. KIỂM TOÁN SCHEMA & CONSTRAINTS CSDL

### 2.1. Bảng `point_reward_rules` ([005_vamos_club_loyalty_system.sql:139-168](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/database/migrations/005_vamos_club_loyalty_system.sql#L139-L168))

| Cột / Ràng buộc | Định nghĩa SQL thực tế | Ý nghĩa / Nhận xét kiểm toán |
| :--- | :--- | :--- |
| `id` | `INT IDENTITY(1,1) PRIMARY KEY` | Khóa chính |
| `reward_type` | `NVARCHAR(30) NOT NULL DEFAULT 'VOUCHER'` | `CHECK (reward_type IN ('VOUCHER', 'PHYSICAL_GIFT', 'FREE_SHIPPING'))` |
| `points_required` | `INT NOT NULL` | `CHECK (points_required > 0)` |
| `discount_type` | `NVARCHAR(20) NOT NULL DEFAULT 'fixed_amount'` | `CHECK (discount_type IN ('fixed_amount', 'percentage', 'free_shipping'))` |
| `voucher_valid_days` | `INT NOT NULL DEFAULT 30` | `CHECK (voucher_valid_days > 0)` |
| `stock_quantity` | `INT NOT NULL DEFAULT 0` | Ràng buộc `chk_reward_rules_stock CHECK (stock_quantity >= 0)`. **Không cho phép `NULL`**, không có cột `initial_stock`, `redeemed_count` hay cờ `is_unlimited`. |
| `is_active` | `BIT NOT NULL DEFAULT 1` | Công tắc bật/tắt khả năng đổi thưởng |
| `updated_at` | `DATETIME2 NOT NULL DEFAULT GETDATE()` | Hiện không có câu `UPDATE` nào cập nhật cột này ở runtime |
| Index | Chỉ có PK trên `id` | Không có index riêng cho `(is_active, sort_order)` hoặc lọc tồn kho |

- [VAMOS_CLUB_DATA_DICTIONARY.md:95](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/docs/loyalty/VAMOS_CLUB_DATA_DICTIONARY.md#L95) mô tả tường minh: `stock_quantity | INT | NOT NULL, DEFAULT 0, CHECK (stock_quantity >= 0) | Số lượng phần thưởng trong kho.`
- Các migration sau đó ([006_vamos_club_expiration_and_tier_cycle.sql](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/database/migrations/006_vamos_club_expiration_and_tier_cycle.sql) và [007_vamos_club_true_free_shipping.sql](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/database/migrations/007_vamos_club_true_free_shipping.sql)) không thay đổi bảng `point_reward_rules`.

### 2.2. Bảng `voucher_redemptions` ([005_vamos_club_loyalty_system.sql:173-206](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/database/migrations/005_vamos_club_loyalty_system.sql#L173-L206)) & `vouchers` ([mssql_schema.sql:115-130](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/database/mssql_schema.sql#L115-L130))

- `voucher_redemptions`:
  - `reward_rule_id INT NOT NULL` FK `fk_redemptions_rule REFERENCES point_reward_rules(id)`.
  - `voucher_id INT NOT NULL` FK `fk_redemptions_voucher REFERENCES vouchers(id)` với `CREATE UNIQUE NONCLUSTERED INDEX uq_redemptions_voucher ON voucher_redemptions (voucher_id)`.
  - `status NVARCHAR(20) NOT NULL DEFAULT 'AVAILABLE'` với `chk_redemptions_status CHECK (status IN ('AVAILABLE', 'USED', 'EXPIRED', 'REVOKED'))` (lưu ý: giá trị `'CANCELLED'` **không** nằm trong check constraint).
  - Index `ix_redemptions_user_status ON voucher_redemptions (user_id, status)`.
- `vouchers`:
  - Khi `redeemVoucher` phát hành mã `VAMOSCLUB-...`, hệ thống tạo 1 bản ghi `vouchers` mới với `usage_limit = 1`, `used_count = 0`, `is_active = 1`, `end_date = DATEADD(day, @validDays, @nowTs)` ([loyalty.service.js:605-611](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/services/loyalty.service.js#L605-L611)).
  - Lưu ý phụ về schema: `vouchers.discount_value` có ràng buộc `CHECK (discount_value > 0)` ([mssql_schema.sql:120](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/database/mssql_schema.sql#L120)), còn rule #6 `PHYSICAL_GIFT` có `discount_value = 0` nhưng bị chặn sớm tại `loyalty.service.js:516-518` trước khi chạm bảng `vouchers`.

**Đánh giá mục 2:** **`VERIFIED`** về cấu trúc cột và constraint `stock_quantity >= 0`; **`NEEDS APPROVAL`** nếu muốn hỗ trợ giá trị `NULL` (hoặc sentinel) để biểu diễn không giới hạn số lượng.

---

## 3. DANH MỤC SEED DATA `point_reward_rules` HIỆN HÀNH

Theo [005_vamos_club_loyalty_system.sql:211-222](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/database/migrations/005_vamos_club_loyalty_system.sql#L211-L222), bảng được seed 6 bản ghi ban đầu như sau:

| STT | Tiêu đề (`title`) | `reward_type` | Điểm đổi | `discount_type` / Giá trị | Đơn tối thiểu | Thời hạn | `stock_quantity` | `is_active` |
| :-: | :--- | :--- | :---: | :--- | :---: | :---: | :---: | :---: |
| 1 | `Voucher Giảm 30.000đ` | `VOUCHER` | 500 | `fixed_amount` / 30.000đ | 300.000đ | 30 ngày | `9999` | `1` |
| 2 | `Voucher Giảm 70.000đ` | `VOUCHER` | 1000 | `fixed_amount` / 70.000đ | 600.000đ | 30 ngày | `9999` | `1` |
| 3 | `Voucher Giảm 150.000đ` | `VOUCHER` | 1500 | `fixed_amount` / 150.000đ | 1.200.000đ | 30 ngày | `9999` | `1` |
| 4 | `Voucher Miễn Phí Vận Chuyển` | `FREE_SHIPPING` | 300 | `free_shipping` / max 40.000đ | 200.000đ | 15 ngày | `9999` | `1` |
| 5 | `Voucher Giảm 20% Dòng Giày Hunter` | `VOUCHER` | 1200 | `percentage` / 20% (max 200.000đ) | 500.000đ | 30 ngày | `9999` | `1` |
| 6 | `Vớ Kháng Khuẩn Nano Bạc VAMOS` | `PHYSICAL_GIFT` | 800 | `fixed_amount` / 0đ | 0đ | 30 ngày | `0` | `0` |

**Nhận xét:**
- Giá trị `9999` được dùng như một con số lớn mặc định vì `stock_quantity` là `NOT NULL`, không có khái niệm "không giới hạn" ở cấp schema/code.
- Nếu Admin tạo một chiến dịch giới hạn (ví dụ chỉ phát `50` mã `Voucher Giảm 150.000đ`) hoặc đặt `stock_quantity = 0` khi `is_active = 1`, hệ thống hiện tại vẫn cho đổi **vô hạn lần**.

---

## 4. TRUY VẾT LUỒNG ĐỔI ĐIỂM HIỆN TẠI (UI -> CONTROLLER -> SERVICE -> DB)

```
GET /account/rewards
  -> loyaltyController.getRewardsCenter (src/controllers/loyalty.controller.js:11-30)
  -> loyaltyService.getRewardsCenterData (src/services/loyalty.service.js:692-750)
     L700-703: SELECT * FROM point_reward_rules ORDER BY sort_order ASC, points_required ASC
  -> src/views/pages/account/rewards.pug:164-205
     - Chỉ kiểm tra: !rule.is_active (L190) và displayUsablePoints < rule.points_required (L193)
     - KHÔNG hiển thị rule.stock_quantity và KHÔNG disable nút khi stock_quantity <= 0

POST /account/rewards/redeem
  -> routes/loyalty.routes.js:15 (requireCustomer + app CSRF middleware)
  -> loyaltyController.postRedeemVoucher (src/controllers/loyalty.controller.js:36-74)
     - Kiểm tra redeemLimiter theo `${ip}_${userId}` (L45-49)
     - Gọi loyaltyService.redeemVoucher(user.id, reward_rule_id) (L51) — không truyền idempotencyKey
  -> loyaltyService.redeemVoucher (src/services/loyalty.service.js:448-687)
     - Bắt đầu sql.Transaction (L458-459)
     - Nếu có options.idempotencyKey -> tra cứu point_transactions trước (L470-497), hit thì commit & return sớm
     - Bước 1 (L502-518): SELECT * FROM point_reward_rules WITH (UPDLOCK, ROWLOCK) WHERE id = @ruleId
       + Kiểm tra !rule.is_active (L512)
       + Kiểm tra rule.reward_type === 'PHYSICAL_GIFT' (L516)
       + [LỖ HỔNG] KHÔNG kiểm tra rule.stock_quantity <= 0
     - Bước 2-3 (L521-573): Lock ví user_points_wallets -> Lock loyalty_point_batches -> Trừ batch FEFO
     - Bước 4-5 (L576-613): Tạo mã VAMOSCLUB-... & INSERT vouchers (usage_limit = 1)
     - Bước 6 (L616-629): INSERT voucher_redemptions (status = 'AVAILABLE')
     - Bước 7-8 (L632-666): UPDATE user_points_wallets & INSERT point_transactions
     - [LỖ HỔNG] KHÔNG hề UPDATE point_reward_rules SET stock_quantity = stock_quantity - 1
     - Commit transaction (L668)
```

### So sánh với cơ chế trừ tồn kho sản phẩm sẵn có trong cùng repo (`order.service.js`)

Trong [src/services/order.service.js:322-358](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/services/order.service.js#L322-L358), đặt hàng kiểm soát `product_variants.stock_quantity` rất chặt chẽ:
1. Lock dòng bằng `WITH (UPDLOCK, ROWLOCK)`.
2. Kiểm tra `currentStock < item.quantity` và throw error.
3. Thực hiện `UPDATE product_variants SET stock_quantity = stock_quantity - @qty, updated_at = GETDATE()`.
4. Ghi audit log vào bảng `inventory_transactions`.

`loyaltyService.redeemVoucher` mới dừng ở bước (1) là đọc `point_reward_rules WITH (UPDLOCK, ROWLOCK)` ([loyalty.service.js:503](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/services/loyalty.service.js#L503)), **thiếu hoàn toàn** bước (2) kiểm tra tồn kho, bước (3) trừ tồn kho nguyên tử (atomic) và bước (4) kiểm tra `rowsAffected` / log biến động.

---

## 5. PHÂN TÍCH HÀNH VI ĐỒNG THỜI (CONCURRENCY) & KHÓA DỮ LIỆU

### 5.1. Hiện trạng (khi chưa kiểm tra/trừ `stock_quantity`)

- **Cùng 1 khách hàng bấm đổi 2 lần song song (`RED-04`, `INT-05`):** An toàn về số dư điểm vì `getOrCreateWallet` (`UPDLOCK, ROWLOCK`) + `loyalty_point_batches` (`UPDLOCK, ROWLOCK`) tuần tự hóa hai transaction của cùng `user_id`.
- **2 khách hàng khác nhau (`A` và `B`) cùng đổi rule có `stock_quantity = 1`:**
  - Transaction của `A` lấy `UPDLOCK, ROWLOCK` trên dòng `point_reward_rules`, thấy `is_active = 1`, trừ điểm `A`, phát hành `voucher #1`, commit.
  - Transaction của `B` lấy khóa kế tiếp trên **cùng dòng rule**, `stock_quantity` vẫn là `1` vì `A` không hề giảm cột này, nên `B` cũng qua cửa, bị trừ điểm và nhận `voucher #2`.
  - **Hệ quả:** Phát hành **2 voucher** khi kho chỉ cấu hình `1` (`NEEDS FIX`). Cột `stock_quantity` không âm chỉ vì nó chưa bao giờ bị trừ.

### 5.2. Phân tích rủi ro Deadlock, Contention & Idempotency nếu bổ sung kiểm soát kho

| Khía cạnh | Phân tích kỹ thuật dựa trên code hiện tại | Mức độ / Ghi chú |
| :--- | :--- | :--- |
| **Thứ tự khóa bảng (Lock Hierarchy)** | Hiện tại `redeemVoucher` đã khóa `point_reward_rules` (`L503`) **TRƯỚC** `user_points_wallets` (`L521`) **TRƯỚC** `loyalty_point_batches` (`L529`). Không có hàm runtime nào khác (`order.service.js`, `processLoyaltyCycle.js`) khóa `point_reward_rules` theo thứ tự ngược lại. | **Thấp (an toàn)** nếu giữ nguyên thứ tự khóa hoặc chỉ cập nhật `point_reward_rules` trong đúng phạm vi `redeemVoucher`. |
| **Contention khi traffic cao** | Giữ `UPDLOCK` trên một dòng `point_reward_rules` suốt thời gian xử lý ví + batch FEFO + kiểm tra trùng mã voucher buộc mọi khách hàng đổi cùng 1 rule phải xếp hàng tuần tự tại DB. | **Trung bình** (chấp nhận được với quy mô hiện tại; cần cân nhắc cập nhật muộn hoặc short retry nếu làm flash sale lớn). |
| **Idempotency Retry (`L470-497`)** | Nhánh `customIdempotencyKey` trả về kết quả cũ và commit **trước** Bước 1 (`L502`). Do đó, nếu caller truyền `idempotencyKey`, retry hợp lệ sẽ **không** trừ `stock_quantity` 2 lần. Tuy nhiên `loyalty.controller.js:51` chưa truyền key từ request HTTP (chỉ có `redeemLimiter` giới hạn theo `${ip}_${userId}`/phút). | **`VERIFIED`** ở tầng service (trừ 0 lần khi replay); **`NEEDS FIX`** nhẹ ở tầng web nếu muốn chống double-click/replay tốt hơn ngoài rate limiter. |

---

## 6. PHÂN TÍCH VÒNG ĐỜI VOUCHER & 10 TÌNH HUỐNG BIÊN (EDGE CASES)

| # | Tình huống | Hành vi hiện tại trong codebase | Đánh giá & Chính sách đề xuất |
| :-: | :--- | :--- | :--- |
| **1** | Đổi voucher thành công, chưa sử dụng (`voucher_redemptions.status = 'AVAILABLE'`) | Tạo `vouchers` (`usage_limit = 1`) + `voucher_redemptions` (`AVAILABLE`); không trừ `stock_quantity`. | Sau khi fix: `stock_quantity` giảm 1 và giữ nguyên trạng thái đã cấp phát. |
| **2** | Khách dùng voucher đặt hàng thành công (`order.service.js:410-417`) | `voucher_redemptions.status` chuyển `'USED'`, `used_at = GETDATE()`, `vouchers.used_count += 1`. Không chạm `point_reward_rules`. | **`VERIFIED`** (đúng, không trừ kho rule lần 2). |
| **3** | Khách dùng voucher đặt hàng -> đơn bị hủy (`_executeCancellation`, `order.service.js:540-566`) | Xóa `voucher_usages`, giảm `vouchers.used_count`, khôi phục `voucher_redemptions` về `'AVAILABLE', used_at = NULL` để **khách dùng lại mã đã đổi** (đã test tại `CHK-02`). Không hoàn điểm và không đụng `point_reward_rules.stock_quantity`. | **`VERIFIED`** về mặt logic: không được hoàn `+1` vào `point_reward_rules.stock_quantity` vì mã `VAMOSCLUB-...` vẫn tồn tại và thuộc quyền sử dụng của khách. |
| **4** | Checkout thất bại do validate giỏ hàng / hết tồn kho giày (`order.service.js`) | Transaction checkout rollback; `voucher_redemptions` giữ `'AVAILABLE'`, `point_reward_rules` không bị ảnh hưởng. | **`VERIFIED`**. |
| **5** | Voucher cá nhân hết hạn (`vouchers.end_date < GETDATE()`) chưa dùng | Không có worker/job nào chuyển `voucher_redemptions.status` sang `'EXPIRED'` (`processLoyaltyCycle.js` chỉ expire batch điểm). Checkout chặn qua `end_date >= GETDATE()` (`order.service.js:97`). `rewards.pug:220-225` chỉ check `v.redemption_status === 'AVAILABLE'` nên vẫn hiện nhãn `"CHƯA SỬ DỤNG"` dù `end_date` đã qua. Không tự động hoàn kho `point_reward_rules`. | **`NEEDS APPROVAL`** (xác nhận không hoàn `stock_quantity` khi voucher cá nhân hết hạn) + ghi nhận sai lệch UI nhãn hết hạn trên `rewards.pug`. |
| **6** | Admin khóa voucher cá nhân đã phát hành (`/admin/vouchers/:id/toggle`, `admin.controller.js:875-888`) | Đảo `vouchers.is_active` về `0`; không đổi `voucher_redemptions.status` sang `'REVOKED'`; không hoàn `stock_quantity`. | Ghi nhận hành vi hiện tại; nếu cần Admin thu hồi hẳn thì phải đồng bộ `REVOKED` và chốt rule hoàn kho hay không. |
| **7** | Admin tắt rule đổi thưởng (`point_reward_rules.is_active = 0`) | Khách không đổi thêm được mã mới (`loyalty.service.js:512`), nhưng các mã `VAMOSCLUB-...` đã đổi trước đó vẫn dùng bình thường vì checkout kiểm tra `vouchers.is_active`. | **`VERIFIED`** (hợp lý về quyền lợi khách đã trừ điểm); thiếu UI Admin để thao tác bật/tắt. |
| **8** | Admin đặt `point_reward_rules.stock_quantity = 0` trong DB nhưng `is_active = 1` | `redeemVoucher` vẫn cho đổi bình thường và trừ điểm khách hàng. | **`NEEDS FIX`** nghiêm trọng. |
| **9** | Hiển thị hết lượt đổi trên `/account/rewards` (`rewards.pug:189-205`) | Chỉ hiện `"🔒 SẮP MỞ ĐỔI QUÀ"` khi `!rule.is_active`. Không có trạng thái `"Hết lượt đổi"` khi `stock_quantity === 0`. | **`NEEDS FIX`** + **`NEEDS APPROVAL`** về copy/hiển thị số lượng còn lại. |
| **10** | `redeemVoucher` lỗi giữa chừng (sau bước trừ điểm/tạo mã -> rollback) | Khối `catch` gọi `transaction.rollback()` (`loyalty.service.js:681-685`). Khi bổ sung `UPDATE point_reward_rules` bên trong `transaction`, lệnh rollback sẽ trả lại đúng `stock_quantity`. | Cần thêm integration test chứng minh sau khi triển khai fix. |

---

## 7. KIỂM TOÁN VẬN HÀNH & PHÍA ADMIN

Qua rà soát toàn bộ `src/routes/admin.routes.js`, `src/controllers/admin.controller.js`, `src/views/partials/admin-nav.pug` và thư mục `src/views/pages/admin/` (`banners.pug`, `categories.pug`, `customer-detail.pug`, `customers.pug`, `dashboard.pug`, `inventory-history.pug`, `inventory.pug`, `order-detail.pug`, `orders.pug`, `product-form.pug`, `products.pug`, `voucher-form.pug`, `vouchers.pug`):

1. **Không có module Admin cho VAMOS Club / `point_reward_rules`:** Admin chỉ có `/admin/vouchers` quản lý bảng `vouchers` ([admin.controller.js:845-888](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/controllers/admin.controller.js#L845-L888), [vouchers.pug](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/views/pages/admin/vouchers.pug)). Không thể xem tồn kho rule, bật/tắt `is_active` hay tăng/giảm `stock_quantity` từ giao diện quản trị.
2. **Không có bảng Audit Log cho biến động tồn phần thưởng:** Sản phẩm có `inventory_transactions` ghi `old_quantity`, `new_quantity`, `change_quantity`, `reason`, `user_id`; trong khi `point_reward_rules` không có bảng log tương đương nếu Admin điều chỉnh tồn kho thủ công hoặc hệ thống cộng/trừ kho.

---

## 8. ĐÁNH GIÁ ĐỘ PHỦ KIỂM THỬ (`TC01`–`TC14`)

Đã kiểm tra trực tiếp [tests/test_loyalty_module.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/tests/test_loyalty_module.js), [tests/test_loyalty_cycle_integration.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/tests/test_loyalty_cycle_integration.js), [tests/test_loyalty_cycle_unit.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/tests/test_loyalty_cycle_unit.js), [tests/test_free_shipping_integration.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/tests/test_free_shipping_integration.js) và [tests/regression_suite.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/tests/regression_suite.js).

| Test Case | Kịch bản kiểm tra | Hiện trạng | Ghi chú bằng chứng |
| :---: | :--- | :---: | :--- |
| **TC01** | `stock_quantity > 0` đổi thành công -> `stock_quantity` giảm 1 | **CHƯA CÓ** | `RED-03` (`test_loyalty_module.js:529-559`) và `INT-03` (`test_loyalty_cycle_integration.js:250-295`) chỉ kiểm tra ví, batch, `vouchers`, `voucher_redemptions`; `test_loyalty_cycle_unit.js:671,831` mock `stock_quantity: null` / `100` và không kiểm tra trừ kho. |
| **TC02** | `stock_quantity = 1` đổi thành công -> về `0` | **CHƯA CÓ** | Thiếu hoàn toàn. |
| **TC03** | `stock_quantity = 0` (`is_active = 1`) -> bị từ chối, không trừ điểm | **CHƯA CÓ / FAIL CODE** | Hiện tại `redeemVoucher` cho đổi thành công thay vì báo lỗi. |
| **TC04** | Controller `POST /account/rewards/redeem` trả lỗi 400 / redirect error khi hết kho | **CHƯA CÓ / FAIL CODE** | Thiếu test controller/E2E cho trạng thái hết tồn reward rule. |
| **TC05** | `is_active = 0` & `stock_quantity = 0` bị từ chối | **MỘT PHẦN** | `RED-01` (`test_loyalty_module.js:495-506`) test rule 6 (`is_active = 0, stock_quantity = 0`), nhưng PASS do check `is_active` / `PHYSICAL_GIFT`, không test nhánh `stock_quantity = 0`. |
| **TC06** | Race condition 2 khách hàng khác nhau cùng đổi rule `stock_quantity = 1` -> 1 thành công, 1 thất bại | **CHƯA CÓ / FAIL CODE** | `RED-04` (`test_loyalty_module.js:561-589`) và `INT-05` (`test_loyalty_cycle_integration.js:483-497`) chỉ race **cùng 1 `userId`** với số dư điểm vừa đủ, không test tranh chấp đa người dùng trên `stock_quantity`. |
| **TC07** | Tải đồng thời `N` user vào `K` slot (`N > K`, `K > 1`) | **CHƯA CÓ** | Thiếu test tải đa user trên cùng `reward_rule_id`. |
| **TC08** | Điểm không đủ khi `stock_quantity = 1` -> `stock_quantity` giữ nguyên `1` | **MỘT PHẦN** | `RED-02` kiểm tra ví không đổi khi thiếu điểm nhưng chưa assert `point_reward_rules.stock_quantity`. |
| **TC09** | Lỗi phát sinh sau bước trừ kho -> rollback trả lại `stock_quantity` | **CHƯA CÓ** | `SVC-02` (`test_loyalty_cycle_unit.js:660-705`) dùng SQL mock kiểm tra rollback, không kiểm tra `stock_quantity` trên SQL Server thật. |
| **TC10** | Retry cùng `idempotencyKey` không trừ kho 2 lần | **CHƯA CÓ** | Tĩnh cho thấy nhánh `L470-496` thoát sớm trước Bước 1, nhưng chưa có test assert `stock_quantity`. |
| **TC11** | Hủy đơn dùng voucher đã đổi -> `voucher_redemptions` về `AVAILABLE`, `stock_quantity` rule không đổi | **MỘT PHẦN** | `CHK-02` (`test_loyalty_module.js:634-674`) kiểm tra hoàn trạng thái `AVAILABLE`, chưa assert `point_reward_rules.stock_quantity`. |
| **TC12** | UI `/account/rewards` khóa nút / báo hết lượt khi `stock_quantity = 0` | **CHƯA CÓ / FAIL CODE** | `SVC-08` (`test_loyalty_cycle_unit.js:1100-1120`) chỉ kiểm tra hiển thị `usable_points`, không render/assert trạng thái hết kho. |
| **TC13** | Không bao giờ vi phạm `CHECK (stock_quantity >= 0)` dưới concurrency | **CHỈ CÓ SCHEMA** | Constraint DB tồn tại (`005:165`), chưa có test kích hoạt dưới contention thực tế. |
| **TC14** | Admin cập nhật tồn kho rule & chặn số âm | **CHƯA CÓ** | Chưa có tính năng Admin cho `point_reward_rules`. |

> **Lưu ý isolation khi viết test sau này:** [test_loyalty_cycle_integration.js:35-41,548](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/tests/test_loyalty_cycle_integration.js#L35-L41) đã có mẫu chuẩn tạo `point_reward_rules` cách ly theo test run và dọn sạch ở `finally`. Các test `MEDIUM-03` sau này nên tạo rule riêng thay vì sửa trực tiếp 6 rule seed.

---

## 9. CÁC PHƯƠNG ÁN KỸ THUẬT & SO SÁNH TRADE-OFF

| Tiêu chí | Phương án A (Khuyến nghị): Giữ `UPDLOCK, ROWLOCK` ở Bước 1 + `UPDATE` có điều kiện nguyên tử | Phương án B: Không `UPDLOCK` lúc đọc đầu hàm, chỉ `UPDATE ... WHERE stock_quantity > 0` cuối giao dịch | Phương án C: Optimistic Locking (`ROWVERSION`) + retry loop ở app |
| :--- | :--- | :--- | :--- |
| **Cơ chế SQL** | `SELECT ... WITH (UPDLOCK, ROWLOCK)` tại Bước 1 -> fail fast nếu `stock_quantity <= 0` -> trước khi chèn `vouchers`, chạy `UPDATE point_reward_rules SET stock_quantity = stock_quantity - 1, updated_at = @nowTs WHERE id = @ruleId AND is_active = 1 AND stock_quantity > 0` và kiểm tra `rowsAffected[0] === 1`. | Đọc rule thường -> kiểm tra ví & trừ batch FEFO -> chạy `UPDATE point_reward_rules ... WHERE stock_quantity > 0` với `rowsAffected === 1`. | Thêm cột `row_ver ROWVERSION`, đọc rồi retry N lần nếu mismatch. |
| **Chống oversell / âm kho** | Tuyệt đối (2 lớp: khóa hàng + `WHERE stock_quantity > 0` + DB `CHECK >= 0`). | Tuyệt đối, nhưng khách hết hàng chỉ phát hiện trễ sau khi đã duyệt batch FEFO (rồi phải rollback). | Cao nhưng phát sinh retry phức tạp. |
| **Rủi ro Deadlock** | Rất thấp nếu giữ đúng lock order `point_reward_rules -> user_points_wallets -> loyalty_point_batches`. | Cần cẩn trọng nếu có luồng Admin giữ khóa `point_reward_rules` trước rồi chạm bảng khác (không tương thích nếu ngược chiều khóa). | Có nguy cơ retry storm khi flash sale. |
| **Thay đổi schema** | **Không bắt buộc** (trừ khi business duyệt `NULL` = không giới hạn). | Không bắt buộc. | Bắt buộc migration thêm `ROWVERSION`. |
| **Đồng bộ kiến trúc repo** | Rất cao — khớp mẫu `UPDLOCK, ROWLOCK` của `loyalty.service.js` & `order.service.js`. | Thấp hơn một chút do thiếu fail-fast. | Dư thừa độ phức tạp (YAGNI). |

---

## 10. CÁC QUYẾT ĐỊNH NGHIỆP VỤ CẦN CHỦ DỰ ÁN PHÊ DUYỆT (`NEEDS APPROVAL`)

Trước khi triển khai code fix `MEDIUM-03`, đề nghị chủ dự án chốt 4 điểm sau:

1. **Chính sách giới hạn tồn kho voucher v1.0 (`stock_quantity`):**
   - *Lựa chọn 1 (Khuyến nghị cho sự đơn giản & nhất quán với schema `NOT NULL` hiện tại):* Tất cả rule đổi thưởng đều áp dụng kiểm soát hữu hạn theo `stock_quantity` (`> 0` mới cho đổi, mỗi lần đổi thành công trừ `1`; các voucher thường giữ mức seed lớn như `9999` hoặc định mức campaign cụ thể).
   - *Lựa chọn 2:* Cho phép khái niệm "không giới hạn" (ví dụ cần migration cho phép `stock_quantity IS NULL` hoặc quy ước sentinel) đối với voucher thường, chỉ trừ kho với voucher campaign giới hạn & quà vật lý.
2. **Hiển thị UI `/account/rewards` khi hết kho (`stock_quantity = 0` nhưng `is_active = 1`):**
   - Nên hiển thị thẻ mờ + nút disable `"HẾT LƯỢT ĐỔI"` (khuyến nghị để minh bạch), hay ẩn luôn thẻ khỏi danh sách? Có cần hiển thị số lượng còn lại (vd: `"Còn 12 lượt"`) hay chỉ hiện cảnh báo khi sắp hết/hết?
3. **Chính sách hoàn kho `point_reward_rules.stock_quantity`:**
   - Xác nhận nguyên tắc: khi khách đã đổi điểm nhận voucher cá nhân nhưng để voucher **hết hạn (`end_date`)** hoặc **đơn hàng dùng voucher bị hủy** (voucher quay về `'AVAILABLE'` của khách), hệ thống **KHÔNG** cộng trả `+1` vào `point_reward_rules.stock_quantity` (vì suất phát hành đã được cấp cho khách).
4. **Phạm vi Admin trong đợt sửa `MEDIUM-03`:**
   - Chỉ xử lý **backend enforcement + UI `/account/rewards` + concurrency tests** (nhanh, an toàn trước merge PR `#1`), hay yêu cầu làm thêm trang Admin `/admin/loyalty/rewards` để chỉnh `stock_quantity` / `is_active` + bảng audit log?

---

## 11. ĐỀ XUẤT KẾ HOẠCH TRIỂN KHAI SAU KHI ĐƯỢC DUYỆT (CHƯA THỰC HIỆN TRONG BƯỚC AUDIT NÀY)

Sau khi nhận phê duyệt từ chủ dự án:
1. Cập nhật `loyaltyService.redeemVoucher` ([loyalty.service.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/services/loyalty.service.js)) kiểm tra `stock_quantity <= 0` ngay sau bước khóa `point_reward_rules` và thực hiện `UPDATE point_reward_rules SET stock_quantity = stock_quantity - 1, updated_at = @nowTs WHERE id = @ruleId AND is_active = 1 AND stock_quantity > 0` với xác minh `rowsAffected[0] === 1`.
2. Cập nhật [rewards.pug](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/views/pages/account/rewards.pug) xử lý trạng thái `stock_quantity <= 0` rõ ràng cho người dùng.
3. Bổ sung unit tests + SQL Server integration/concurrency tests phủ đủ các case trọng yếu trong `TC01`–`TC13` (đặc biệt test 2 user & multi-user cạnh tranh slot `stock_quantity = 1`, `stock_quantity = 0`, rollback, và hủy đơn không hoàn kho rule).
4. Chạy full CI / SonarCloud và xác nhận sạch sẽ trước khi đánh giá lại việc mở Draft PR `#1`.

---

## 12. KẾT LUẬN CUỐI CÙNG

- **Phán quyết kiểm toán:** **`NOT READY — BUSINESS APPROVAL REQUIRED`** *(kèm yêu cầu **`NEEDS FIX`** tại runtime code, UI `/account/rewards` và test concurrency sau khi chốt chính sách).*
- **Khuyến nghị ngay lập tức:** Giữ nguyên PR `#1` ở trạng thái **Draft / chưa merge** cho đến khi chủ dự án phê duyệt 4 câu hỏi nghiệp vụ tại Mục 10 và đội kỹ thuật hoàn tất sửa + kiểm chứng CI cho `MEDIUM-03` (hoặc chủ dự án quyết định bằng văn bản việc chấp nhận rủi ro/hoãn).
