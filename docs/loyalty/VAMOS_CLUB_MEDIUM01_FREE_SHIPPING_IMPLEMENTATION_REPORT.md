# VAMOS CLUB — BÁO CÁO TRIỂN KHAI MEDIUM-01: TRUE FREE SHIPPING

**Repository:** `dungtttd01702-coder/vamos-store`  
**Branch:** `fix/master-repair-plan`  
**Pull Request:** `#1` (`open`, `draft: true`, `mergeable: true`, `mergeable_state: clean`, chưa merge)  
**Base Commit trước triển khai:** `2a5d5413af5ac974150729f9eec63ecd303e4e6f` (`2a5d541`)  
**Commit triển khai MEDIUM-01:** `55fd45320b33fe50939a6fc7aba958f1fe8caba7` (`55fd453`) — `fix(vouchers): apply free shipping discount to delivery fee`

---

## 1. Git Preflight

- `git branch --show-current`: `fix/master-repair-plan`
- `HEAD` & `origin/fix/master-repair-plan` trước triển khai: `2a5d5413af5ac974150729f9eec63ecd303e4e6f`
- PR `#1` trước sửa: `open`, `draft: true`, `mergeable: true`, `mergeable_state: clean`.
- Các báo cáo untracked trước đó (`VAMOS_CLUB_PR1_PRE_MERGE_AUDIT.md`, `VAMOS_CLUB_CRITICAL01_CSRF_FIX_REPORT.md`, `VAMOS_CLUB_MEDIUM02_REVIEW_DISPLAY_FIX_REPORT.md`, `VAMOS_CLUB_MEDIUM01_FREE_SHIPPING_DECISION.md`) được giữ nguyên vẹn và nằm ngoài commit.

---

## 2. Quyết định nghiệp vụ đã áp dụng

- Loại voucher: **TRUE FREE SHIPPING** (`discount_type = 'free_shipping'`).
- Trần giảm phí vận chuyển: tối đa **40.000đ**; chi phí đổi **300 điểm**; đơn tối thiểu **200.000đ**; hạn **15 ngày**.
- Công thức:
  - `shipping_discount_amount = MIN(actual_shipping_fee, 40000)`
  - `total_amount = subtotal - product_discount_amount + shipping_fee - shipping_discount_amount` (với `discount_amount` trên `orders` giữ riêng giảm giá hàng hóa).
- Khi `shippingFee === 0` (`subtotal >= 500.000đ`): từ chối áp dụng với thông báo chính xác **`"Đơn hàng của bạn đã được miễn phí vận chuyển. Voucher này không thể áp dụng."`**, giữ nguyên trạng thái voucher (`AVAILABLE`), không tạo `voucher_usages`, không trừ điểm.
- Voucher phát hành trước cutover (`fixed_amount`): giữ nguyên dữ liệu và semantics cũ, không bulk convert.

---

## 3. Root Cause (Nguyên nhân gốc)

1. Bảng `vouchers` từ Migration `001` có `CHECK (discount_type IN ('percentage', 'fixed_amount'))` không hỗ trợ `'free_shipping'`.
2. [src/services/loyalty.service.js](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/src/services/loyalty.service.js#L565) trước đây ép `rule.discount_type === 'free_shipping'` thành `'fixed_amount'`, khiến mã freeship (`300` điểm) giảm `40.000đ` trực tiếp vào `subtotal` kể cả với đơn `>= 500k` vốn đã `shippingFee = 0`.
3. Bảng `orders` chưa có cột `shipping_discount_amount`, khiến [order.service.js](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/src/services/order.service.js#L577) & [loyalty.service.js](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/src/services/loyalty.service.js#L385) trừ nhầm tiền giảm freeship vào `eligibleAmount` tính điểm 3% đơn hàng.
4. [checkout/index.pug](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/src/views/pages/checkout/index.pug#L218) trước đây nút `"Áp Dụng"` chỉ hiện toast giả, chưa kiểm tra voucher qua backend.

---

## 4. Database Migration

- Tạo [database/migrations/007_vamos_club_true_free_shipping.sql](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/database/migrations/007_vamos_club_true_free_shipping.sql) (idempotent, non-destructive, tích hợp tự động vào [database/init_mssql.js](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/database/init_mssql.js), [tests/setup_test_db.js](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/tests/setup_test_db.js) và CI SQL Server 2022):
  1. Tìm động tên constraint trên `vouchers.discount_type`, drop và tạo lại `chk_vouchers_discount_type CHECK (discount_type IN ('percentage', 'fixed_amount', 'free_shipping'))` mà **không đụng dữ liệu voucher cũ**.
  2. Thêm cột `orders.shipping_discount_amount DECIMAL(12, 0) NOT NULL CONSTRAINT df_orders_shipping_discount_amount DEFAULT 0`, cùng `chk_orders_shipping_discount_non_negative` (`>= 0`) và `chk_orders_shipping_discount_cap` (`<= shipping_fee`). Đơn hàng cũ mặc định `0` và giữ nguyên `total_amount`.
  3. Bổ sung hướng dẫn rollback an toàn trong comment đầu migration (chỉ rollback schema khi chưa có bản ghi `'free_shipping'` / `shipping_discount_amount > 0` hoặc sau khi backup, tuyệt đối không xóa dữ liệu lịch sử).
- Cập nhật tương ứng [database/mssql_schema.sql](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/database/mssql_schema.sql#L118-L335) cho bảng `vouchers` và `orders`.

---

## 5. Voucher Type & Legacy Compatibility

- [src/services/loyalty.service.js](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/src/services/loyalty.service.js#L466-L625):
  - `redeemVoucher` lưu nguyên `rule.discount_type` (`'free_shipping'` cho Rule #4 sau cutover), không ép về `'fixed_amount'`.
  - Hỗ trợ `options.idempotencyKey` để retry an toàn không tạo voucher trùng hoặc trừ điểm 2 lần.
- Voucher `fixed_amount` phát hành trước cutover giữ nguyên `discount_type = 'fixed_amount'` trong DB và tiếp tục trừ trực tiếp vào `subtotal` theo nhánh `fixed_amount` trong `orderService.calculateOrderPricing`.
- [src/views/pages/account/rewards.pug](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/src/views/pages/account/rewards.pug#L235-L243) và [src/views/pages/admin/vouchers.pug](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/src/views/pages/admin/vouchers.pug#L33-L35) hiển thị chính xác loại & mô tả tách biệt giữa `'free_shipping'` và `'fixed_amount'` cũ.

---

## 6. Order Calculation

- Tập trung một hàm dùng chung `calculateOrderPricing({ subtotal, shippingFee, voucher })` (toán nguyên VNĐ với `Math.round`, chống số âm) và `_validateAndCalculateVoucher()` trong [src/services/order.service.js](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/src/services/order.service.js#L18-L165):
  - `free_shipping`: kiểm tra `shippingFee <= 0` -> throw `'Đơn hàng của bạn đã được miễn phí vận chuyển. Voucher này không thể áp dụng.'`; nếu `shippingFee > 0`, `shippingDiscountAmount = Math.min(shippingFee, cap)` (trần `40.000đ`), `discountAmount = 0`.
  - `fixed_amount` / `percentage`: chỉ giảm trên `subtotal`, `shippingDiscountAmount = 0`.
  - `createCodOrder` khóa giỏ, khóa voucher (`UPDLOCK, ROWLOCK`), tính lại toàn bộ số tiền phía server trong SQL Transaction và ghi cả `discount_amount` lẫn `shipping_discount_amount` vào `orders`.

---

## 7. Loyalty Points Calculation

- `updateOrderStatusByAdmin` (`COMPLETED`) ([order.service.js](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/src/services/order.service.js#L664-L695)) và `loyaltyService.awardOrderPurchasePoints` ([loyalty.service.js](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/src/services/loyalty.service.js#L374-L386)) tính `eligibleAmount = Math.max(0, subtotal - discount_amount)`.
- Vì `shipping_discount_amount` không nằm trong `discount_amount`, đơn `300.000đ` + ship `30.000đ` dùng mã `FREE_SHIPPING` (`total_amount = 300.000đ`) vẫn tích đủ 3% trên `300.000đ` = **`9.000` điểm** (đã xác minh `TC15`/`TC16` trên SQL Server).

---

## 8. Checkout & Customer Experience

- Thêm route `POST /checkout/apply-voucher` ([src/routes/checkout.routes.js](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/src/routes/checkout.routes.js#L8)) và `checkoutController.postApplyVoucher` ([src/controllers/checkout.controller.js](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/src/controllers/checkout.controller.js#L195-L246)) dùng `orderService.previewCheckoutVoucher` (**chỉ đọc**, có `requireCustomer`, CSRF và `voucherLimiter`, không bao giờ tiêu thụ voucher).
- Cập nhật [src/views/pages/checkout/index.pug](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/src/views/pages/checkout/index.pug#L205-L360): gọi `/checkout/apply-voucher`, hiển thị tách riêng `Tạm tính sản phẩm`, `Giảm giá sản phẩm (Voucher)`, `Phí vận chuyển toàn quốc`, `Giảm phí vận chuyển (Voucher)` và `TỔNG CỘNG COD`, cùng thông báo lỗi chính xác khi đơn đã miễn phí ship.

---

## 9. Order History & Admin Display

- Cập nhật tách dòng `Giảm giá sản phẩm (Voucher)` (`order.discount_amount > 0`) và `Giảm phí vận chuyển (Voucher)` (`order.shipping_discount_amount > 0`) đồng bộ tại:
  - [src/views/pages/checkout/success.pug](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/src/views/pages/checkout/success.pug#L71-L85)
  - [src/views/pages/account/order-detail.pug](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/src/views/pages/account/order-detail.pug#L145-L159)
  - [src/views/pages/admin/order-detail.pug](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/src/views/pages/admin/order-detail.pug#L171-L195)
- Đơn hàng lịch sử (`shipping_discount_amount = 0`) giữ nguyên hiển thị và không bị đổi tổng tiền; báo cáo doanh thu `SUM(total_amount)` trong `admin.controller.js` tự động phản ánh tổng tiền thực thu sau giảm ship.

---

## 10. Cancellation / Refund

- `_executeCancellation` trong [order.service.js](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/src/services/order.service.js#L408-L433) xóa `voucher_usages`, giảm `vouchers.used_count`, khôi phục `voucher_redemptions.status = 'AVAILABLE'` (`used_at = NULL`), và chặn hủy kép / hủy sau `PROCESSING`/`SHIPPING`/`COMPLETED`.
- Checkout lỗi giữa chừng rollback transaction hoàn toàn, giữ nguyên `AVAILABLE` & `used_count = 0` (`TC20`, `TC22` đã pass).

---

## 11. Regression Test Evidence

- **Unit & View Contract ([tests/test_free_shipping_unit.js](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/tests/test_free_shipping_unit.js)):** `11/11` PASS (`TC01`–`TC07`, `TC12`, `TC17`, `MIG-007`, `UI-RENDER`).
- **SQL Server 2022 Integration ([tests/test_free_shipping_integration.js](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/tests/test_free_shipping_integration.js)):** `7/7` suites PASS (phủ đủ `TC01`–`TC22`, Migration `007` thực tế, `POST /checkout/apply-voucher`, `loyalty_point_batches`, 3% points exclusion, legacy `fixed_amount`, concurrency lock `Promise.allSettled`, rollback OOS và cancel reuse).
- Đăng ký `test:free-shipping:unit`, `test:free-shipping` và tích hợp vào `test:all` trong [package.json](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/package.json#L25-L33).

---

## 12. Local Validation

- `node tests/setup_test_db.js` (trên `vamos_store_test_db`): Migration `006` & `007` apply thành công (`28` tables).
- `node tests/validate_pug.js`: `41/41` PASS.
- `node tests/test_free_shipping_unit.js`: `11/11` PASS.
- `node tests/test_free_shipping_integration.js` (trên `vamos_store_test_db`): `7/7` PASS.
- `node tests/test_csrf_multipart_review.js` (trên `vamos_store_test_db`): `8/8` PASS.
- `node tests/test_loyalty_module.js` (trên `vamos_store_test_db`): `29/29` PASS.
- `node tests/test_auth_flow.js` (trên `vamos_store_test_db`): `10/10` PASS.
- `node tests/test_audit_fixes.js`: `15/15` PASS.
- `node tests/test_db_guard.js`: `13/13` PASS.
- `node tests/test_loyalty_cycle_unit.js`: `44/44` PASS.
- `node tests/test_csrf_http_unit.js`: `9/9` PASS.
- `node tests/test_product_review_display.js`: `8/8` PASS.
- `node tests/test_validator.js`: `29/29` PASS.
- `git diff --check`: PASS (`exit 0`).
- *(Lưu ý môi trường cục bộ: `test_loyalty_cycle_integration.js` trên `vamos_store_test_db` cục bộ đạt `6/7`, chỉ `INT-07` yêu cầu test DB sạch hoàn toàn không có `point_transactions` tồn dư trước đó; trên CI container Docker sạch, toàn bộ `npm run test:all` gồm `INT-07` đều PASS.)*

---

## 13. Commit SHA

- `55fd45320b33fe50939a6fc7aba958f1fe8caba7` (`55fd453`) — `fix(vouchers): apply free shipping discount to delivery fee` (`15 files changed, 1242 insertions(+), 92 deletions(-)`).

---

## 14. Remote Push

- Push fast-forward thành công lên `origin/fix/master-repair-plan` (`2a5d541..55fd453`), không force push.
- PR `#1` vẫn `open`, `draft: True`, `mergeable: True`, `mergeable_state: clean`, `head_sha: 55fd45320b33fe50939a6fc7aba958f1fe8caba7`.

---

## 15. CI Push (`55fd45320b33fe50939a6fc7aba958f1fe8caba7`)

- **Run `45715351905`** (`push`): **`completed` / `success`**
  - `Build & Test (Node.js 22.x)` (`139559880195`): **`completed` / `success`** (`18/18` steps)
  - `Build & Test (Node.js 24.x)` (`139559879750`): **`completed` / `success`** (`18/18` steps)

---

## 16. CI Pull Request (`55fd45320b33fe50939a6fc7aba958f1fe8caba7`)

- **Run `45715372419`** (`pull_request`): **`completed` / `success`**
  - `Build & Test (Node.js 22.x)` (`139559950379`): **`completed` / `success`** (`18/18` steps, full `npm run test:all` trên SQL Server 2022)
  - `Build & Test (Node.js 24.x)` (`139559950751`): **`completed` / `success`** (`18/18` steps, full `npm run test:all` trên SQL Server 2022)

---

## 17. SonarCloud (`55fd45320b33fe50939a6fc7aba958f1fe8caba7`)

- **Check Run `139560414070` (`SonarCloud Code Analysis`):** **`completed` / `success`**
  - `Quality Gate passed`
  - `0 New issues`
  - `0 Accepted issues`
  - `0 Security Hotspots`
  - `2.0% Duplication on New Code`

---

## 18. Các rủi ro còn tồn tại

- Khi triển khai lên môi trường staging/production, bắt buộc chạy **Migration `005`, `006` và `007`** trước khi bật mã nguồn mới để tránh lỗi thiếu cột `orders.shipping_discount_amount` và constraint `'free_shipping'`.
- Kiểm thử `TC06` (phí ship `50.000đ` vượt trần `40.000đ`) dùng hook `shippingFeeOverride` được khóa cứng chỉ trong `process.env.NODE_ENV === 'test'`; ở môi trường thật hiện chỉ có `30.000đ`/`0đ` cho tới khi bổ sung bảng giá vận chuyển đa khu vực.
- Các finding khác (`MEDIUM-03` `stock_quantity`, `MEDIUM-04`, `MEDIUM-05`, `HIGH-01`) chưa nằm trong phạm vi đợt sửa này và vẫn chờ chỉ đạo tiếp theo.

---

## Kết luận độc lập

- **Business policy compliance:** `PASS`
- **Legacy voucher compatibility:** `PASS`
- **Database migration:** `PASS` (`007_vamos_club_true_free_shipping.sql`)
- **Order calculation:** `PASS`
- **Shipping discount persistence:** `PASS`
- **Loyalty points correctness:** `PASS`
- **Checkout:** `PASS`
- **Regression tests:** `PASS`
- **Push CI:** `PASS` (`45715351905`)
- **Pull Request CI:** `PASS` (`45715372419`)
- **SonarCloud:** `PASS` (`139560414070`)
- **MEDIUM-01:** `CLOSED`
