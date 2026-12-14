# VAMOS CLUB — BÁO CÁO KIỂM TOÁN TIỀN MERGE CHO PR #1 (READ-ONLY PRE-MERGE AUDIT)

**Repository:** `dungtttd01702-coder/vamos-store`  
**Pull Request:** `#1` (`fix/master-repair-plan` -> `main`)  
**Head Commit kiểm toán:** `4694a1aa0144551ad5fbb956984709b7a79da3a5` (`4694a1a`)  
**Base Commit (`main`):** `b5c65d20dfa81068d0ae355b788fa6852a5aa0ba` (`b5c65d2`)  
**Chế độ thực hiện:** **READ-ONLY AUDIT** (không chỉnh sửa source code, test, migration hay DB; không commit, push hay merge PR)  
**Kết luận tổng thể:** **`NOT READY — FIX REQUIRED`**

---

## 1. Tóm tắt điều hành (Executive Summary)

PR `#1` tích hợp toàn bộ chuỗi nâng cấp lớn cho VAMOS STORE (dọn dẹp cấu trúc repository, phân tách portal Admin/Customer, Theme, i18n, Wishlist, Harden DB Guard, Playwright E2E và đặc biệt là **VAMOS CLUB Stage 1 + Stage 2**: ví điểm, lô điểm FEFO có hạn sử dụng, chu kỳ hạng 12 tháng, Soft Landing, đổi voucher, đánh giá đơn hàng kèm ảnh và script CLI xử lý chu kỳ / backfill).

Dù toàn bộ pipeline CI trên commit mới nhất `4694a1a` (Push Run `45676925101`, Pull Request Run `45676941988`, Node.js `22.x` & `24.x`, SQL Server `2022`, và SonarCloud `139427463169`) đều hoàn tất ở trạng thái `success`, kiểm toán truy vết end-to-end từ source code thực tế đã phát hiện **1 lỗi Critical làm gãy luồng nộp đánh giá ở môi trường thật** và một số vấn đề **High / Medium** cần xử lý hoặc phê duyệt trước khi mở Draft / merge vào `main`:

1. **CRITICAL-01 (`NEEDS FIX`):** Luồng nộp đánh giá kèm ảnh `POST /account/orders/:orderId/reviews` chắc chắn bị chặn **HTTP 403 CSRF verification failed** khi chạy với `NODE_ENV` khác `'test'` (`development`/`production`), vì `csrfMiddleware` chạy toàn cục trên `app.use(csrfMiddleware)` trước khi `reviewUploadMiddleware` (`multer`) parse `multipart/form-data`, trong khi `orders.pug` chỉ gửi `_csrf` qua `FormData` mà không đính kèm header `x-csrf-token`. CI bị che khuất lỗi này vì `NODE_ENV=test` bỏ qua `csrfMiddleware`.
2. **HIGH-01 (`NEEDS APPROVAL` / Deploy Gate):** Chưa có scheduler tự động trong ứng dụng để chạy `processLoyaltyCycle.js`; khi merge và deploy cần chạy Migration `006`, thực hiện backfill theo quy trình kiểm soát và cấu hình cron/Task Scheduler bên ngoài trước khi mở tính năng cho người dùng.
3. **MEDIUM-01 (`NEEDS APPROVAL`):** Voucher đổi điểm `FREE_SHIPPING` (`300` điểm, giảm tối đa `40.000đ`) đang được chuyển thành `fixed_amount` và trừ trực tiếp vào tiền hàng (`subtotal`) trong `order.service.js`, ngay cả khi đơn hàng `>= 500.000đ` đã miễn phí vận chuyển (`shippingFee = 0`), đồng thời làm giảm nền tính điểm 3% đơn hàng và rẻ hơn `Voucher Giảm 30.000đ` (`500` điểm).
4. **MEDIUM-02 (`NEEDS FIX`):** Trang chi tiết sản phẩm `src/views/pages/products/detail.pug` đang đọc sai tên trường (`rev.full_name` thay vì `rev.customer_name`, và tách `rev.quick_tags` thay vì dùng `rev.tagsList` đã parse), làm hiển thị tên mặc định `'Khách hàng VAMOS'` và dấu ngoặc JSON thô ở quick tags.
5. **MEDIUM-03 (`NEEDS APPROVAL`):** Cột `point_reward_rules.stock_quantity` và constraint `chk_reward_rules_stock` đã tồn tại ở Migration `005` nhưng `redeemVoucher` chưa kiểm tra hay trừ tồn kho quà/voucher.
6. **MEDIUM-04 & MEDIUM-05 (`NEEDS APPROVAL` / Review):** Migration runner `database/init_mssql.js` chạy từng batch `GO` riêng lẻ không có transaction bao ngoài; `database/mssql_schema.sql` chưa đồng bộ `004`–`006`; `GETDATE()` (local datetime không timezone) được dùng thống nhất trên SQL Server có thể gây lệch hiển thị `+7h` nếu DB và Node chạy khác timezone.

**Đề xuất:** Giữ nguyên PR `#1` ở trạng thái **Draft / chưa merge**. Khắc phục dứt điểm `CRITICAL-01` và `MEDIUM-02`, chốt quyết định nghiệp vụ cho `MEDIUM-01` & `MEDIUM-03`, chạy lại CI rồi mới đánh giá lại để mở Draft và merge.

---

## 2. Trạng thái Git & PR #1

| Thuộc tính | Giá trị xác minh trực tiếp | Trạng thái |
|---|---|---|
| Repository | `dungtttd01702-coder/vamos-store` | `VERIFIED` |
| Current Branch | `fix/master-repair-plan` | `VERIFIED` |
| Local `HEAD` | `4694a1aa0144551ad5fbb956984709b7a79da3a5` | `VERIFIED` |
| `origin/fix/master-repair-plan` | `4694a1aa0144551ad5fbb956984709b7a79da3a5` | `VERIFIED` |
| `origin/main` | `b5c65d20dfa81068d0ae355b788fa6852a5aa0ba` | `VERIFIED` |
| PR `#1` State / Draft | `state: "open"`, `draft: true` | `VERIFIED` |
| PR `#1` Mergeable | `mergeable: true`, `mergeable_state: "clean"` | `VERIFIED` |
| PR `#1` Totals (`pulls/1`) | `commits: 29`, `changed_files: 2253`, `additions: 55206`, `deletions: 133130` | `VERIFIED` |
| Working tree trước audit | Sạch hoàn toàn, `git diff --check` trả về mã thoát `0` | `VERIFIED` |

---

## 3. Danh sách commit và files changed của toàn PR (`origin/main..HEAD`)

PR `#1` gồm **29 commit** từ `413b35a` đến `4694a1a`:

- **Nhóm nền tảng QA, bảo mật, đa giao diện & phân quyền (Phases 0–7 & repo cleanup):**
  `413b35a`, `e4586a3`, `f1c55df`, `a909bb6`, `1ac9696`, `436851e`, `98946a8`, `e484f1f`, `80716f3`, `bb6df4f`, `c20727e`, `8135e19`, `eb822ab` (dọn dẹp `1635` file dưới `.agents/` và file cấu hình thừa), `873faab` (DB isolation guard).
- **Nhóm VAMOS CLUB Stage 1 & Tài liệu kiến trúc:**
  `ae31dba` (Migration `005`), `fec3dda` (loyalty/review services, routes, controllers, views, upload/rate-limit middleware), `d37bb9f` (checkout rate-limit, cancel order hoàn voucher, customer profile), `31cb2c7`, `4a7dcb2`, `56ae6c5`, `35a0cc1`.
- **Nhóm CI Hardening, SonarCloud & VAMOS CLUB Stage 2 (Expiration, Cycle, Backfill, Docs Audit):**
  `8883839`, `6a3ba27`, `c95ce03`, `3de0f61`, `c0e2424`, `d7a8510` (Migration `006`, `loyaltyCycle.js`, `processLoyaltyCycle.js`, `backfillLoyaltyHistory.js`, cập nhật `loyalty.service.js`), `2655814` (sửa assertion `INT-04` Soft Landing), `4694a1a` (đồng bộ tài liệu CI/Audit).

**Thống kê thay đổi toàn PR (`git diff --name-status origin/main...HEAD`):**
- `D:.agents` (`1635`), `A:docs` (`392`), `A:report` (`104`), `M:src` (`41`), `A:src` (`28`), `A:tests` (`17`), `M:report` (`11`), `M:tests` (`6`), `M:docs` (`3`), `A:database` (`3`), `M:database` (`2`), `M:.github`, `M:package.json`, `M:package-lock.json`, `M:.gitignore`, `M:README.md`, `M:plan.md`, `A/D` file báo cáo gốc.
- Nhóm mã nguồn cốt lõi loyalty/database bị tác động trực tiếp:
  - `database/`: `init_mssql.js`, `seed_products.js`, `migrations/004_create_wishlist_items.sql`, `005_vamos_club_loyalty_system.sql`, `006_vamos_club_expiration_and_tier_cycle.sql`.
  - `src/`: `app.js`, `config/app.config.js`, `config/database.js`, `config/db-guard.js`, `controllers/loyalty.controller.js`, `account.controller.js`, `checkout.controller.js`, `admin.controller.js`, `product.controller.js`, `middlewares/auth.middleware.js`, `rateLimit.middleware.js`, `upload.middleware.js`, `routes/loyalty.routes.js`, `index.js`, `services/loyalty.service.js`, `review.service.js`, `order.service.js`, `utils/loyaltyCycle.js`, `jobs/processLoyaltyCycle.js`, `jobs/backfillLoyaltyHistory.js`, `views/pages/account/rewards.pug`, `orders.pug`, `products/detail.pug`.

---

## 4. Kiến trúc & Luồng dữ liệu End-to-End

| Luồng | Route & Middleware | Controller -> Service -> DB/Worker | Đánh giá |
|---|---|---|---|
| **Trung tâm Thành viên** | `GET /account/rewards` (`requireCustomer`) | `loyaltyController.getRewardsCenter` -> `loyaltyService.getRewardsCenterData` (tự tạo ví nếu chưa có, đọc `loyalty_point_batches` chưa hết hạn, rule active, voucher đổi được, lịch sử `point_transactions`) | `PASS` (hiển thị đúng `usable_points` theo batch; có sai lệch nhỏ nếu `FREE_SHIPPING` hoặc expired voucher UI, xem Section 7 & 14) |
| **Đổi điểm lấy Voucher** | `POST /account/rewards/redeem` (`requireCustomer`, `csrfMiddleware`, `redeemLimiter`) | `loyaltyController.postRedeemVoucher` -> `loyaltyService.redeemVoucher` (Transaction `READ_COMMITTED` + lock `loyalty_wallets`, `point_reward_rules`, batch FEFO -> insert `point_transactions`, `vouchers`, `voucher_redemptions`) | `PASS` lõi FEFO/Concurrency; `NEEDS APPROVAL` cho `FREE_SHIPPING` & `stock_quantity` |
| **Áp & Hủy Voucher Loyalty khi Đặt hàng** | `POST /checkout/apply-voucher`, `POST /checkout/place-order`, Hủy đơn Customer/Admin | `order.service.js` (`createCodOrder`, `_executeCancellation`, `updateOrderStatusByAdmin`): lock `vouchers`, `voucher_usages`, `voucher_redemptions`; chặn dùng chéo user; hoàn trạng thái `AVAILABLE` khi hủy đơn | `PASS` phân quyền & hoàn voucher; `NEEDS APPROVAL` cho tính giảm giá `FREE_SHIPPING` |
| **Hoàn thành Đơn -> Cộng điểm & Xét hạng** | `POST /admin/orders/:id/status` -> `COMPLETED` | `order.service.js:567-582` cập nhật `COMPLETED` + `PAID` -> `loyaltyService.awardOrderPurchasePoints` (`FLOOR(eligible / 1000) * 30`, cả `usable` và `qualifying` với `isQualifying: true`) | `PASS` atomic trong cùng transaction & idempotent theo `UQ_pt_tx_order_earn` |
| **Đánh giá Đơn hàng kèm ảnh** | `GET /account/orders/:orderId/reviews`, `POST /account/orders/:orderId/reviews` | `requireCustomer` -> `csrfMiddleware` (toàn cục ở `src/app.js:61`) -> `reviewUploadMiddleware` -> `loyaltyController.postSubmitReview` -> `reviewService.createReview` -> `loyaltyService.awardReviewPoints` | **`NEEDS FIX` (`CRITICAL-01`)**: `csrfMiddleware` fail 403 trên `multipart/form-data` ngoài `NODE_ENV=test` |
| **Hiển thị Đánh giá Sản phẩm** | `GET /api/products/:productId/reviews` & SSR `GET /products/:slug` | `loyaltyService.getProductReviews` -> JSON / SSR `detail.pug` | **`NEEDS FIX` (`MEDIUM-02`)**: `detail.pug` đọc sai tên trường JSON `customer_name` / `tagsList` |
| **Xử lý Chu kỳ & Hết hạn điểm** | CLI `npm run loyalty:process` (`src/jobs/processLoyaltyCycle.js`) | `runExpirationSweep` (batch hết hạn -> `POINT_EXPIRATION`), `runCycleSettlement` (kết thúc chu kỳ -> tính lại hạng/Soft Landing -> mở chu kỳ mới) | `PASS` logic trên CI SQL Server 2022; `NEEDS APPROVAL` vì chưa có scheduler tự động |
| **Backfill Dữ liệu Lịch sử** | CLI `backfillLoyaltyHistory.js` (`--dry-run` / `--apply --confirm-apply`) | Tạo batch/cycle anchor cho dữ liệu cũ; khi APPLY khóa `loyalty_wallets` trước, re-read ledger và rollback nếu có mutation/anomaly | `PASS` (`BF-06`, `BF-07` & `INT-05` đã kiểm chứng) |

---

## 5. Phân tích Quy tắc Nghiệp vụ VAMOS CLUB

- **Ngưỡng hạng & Soft Landing (`src/services/loyalty.service.js`, `src/utils/loyaltyCycle.js`):** `BRONZE` (`< 2.000`), `SILVER` (`>= 2.000`), `GOLD` (`>= 5.000`), `PLATINUM` (`>= 12.000`), với danh sách thứ tự `TIER_ORDER = ['BRONZE', 'SILVER', 'GOLD', 'PLATINUM']`. Khi kết thúc chu kỳ 12 tháng, mỗi kỳ chỉ tụt tối đa 1 bậc (`resolveSoftLandingTier`). -> `VERIFIED / PASS`.
- **Tích điểm mua hàng:** `30` điểm cho mỗi `1.000đ` hợp lệ (`Math.floor(eligibleAmount / 1000) * 30`, tức 3% trên `subtotal - discount_amount`, không tính phí ship), cộng đồng thời điểm tiêu dùng (tạo batch hạn 12 tháng) và `qualifying_points_cycle` (`isQualifying: true`), chỉ phát sinh khi đơn chuyển sang `COMPLETED` và `PAID`. -> `VERIFIED / PASS`.
- **Tích điểm đánh giá:** `100` điểm cho text review hợp lệ (`>= 20` ký tự), `+100` điểm bonus nếu có ít nhất 1 ảnh hợp lệ, tổng `200` điểm/review; chỉ cho đơn `COMPLETED` thuộc về đúng customer; khóa `reviews` với `UPDLOCK, ROWLOCK` kết hợp unique key chống trùng review cùng `(order_id, variant_id)`. Chỉ cộng `usable_points`, không cộng `qualifying_points_cycle` (`isQualifying: false`). -> `VERIFIED / PASS`.
- **Quy tắc đổi điểm & voucher:**
  - `REWARD_01` (`Voucher Giảm 30.000đ`): `500` điểm, `fixed_amount`, `min_order_value = 300.000đ`, hạn `30` ngày.
  - `REWARD_02` (`Voucher Giảm 50.000đ`): `800` điểm, `fixed_amount`, `min_order_value = 500.000đ`, hạn `30` ngày.
  - `REWARD_03` (`Voucher Giảm 10%`): `1.200` điểm, `percent`, tối đa `100.000đ`, `min_order_value = 800.000đ`, hạn `30` ngày.
  - `FREE_SHIPPING` (`Voucher Miễn Phí Vận Chuyển`): `300` điểm, `discount_type = 'free_shipping'`, `discount_value = 40.000đ`, `min_order_value = 200.000đ`, hạn `15` ngày (`database/migrations/005_vamos_club_loyalty_system.sql:216-219`).
  - **Bất đồng bộ phát hiện (`MEDIUM-01`, `MEDIUM-03`):** `redeemVoucher` map `free_shipping` thành `fixed_amount` (`loyalty.service.js:565`), dẫn tới giảm `40.000đ` vào tiền hàng kể cả khi đơn hàng `>= 500.000đ` vốn đã miễn phí ship (`order.service.js:70,133-134`), rẻ hơn `300` điểm so với gói giảm `30.000đ` (`500` điểm); đồng thời `stock_quantity` trong `point_reward_rules` chưa được kiểm tra/trừ.

---

## 6. Kiểm toán Hệ thống Hạng thành viên & Chu kỳ 12 tháng (`loyaltyCycle.js`)

| Cơ chế | Hành vi xác minh | Trạng thái |
|---|---|---|
| **Mốc neo chu kỳ (`cycle_anchor_at`)** | Neo theo `users.created_at` (hoặc truyền vào từ ví/backfill); độ dài chu kỳ đúng 1 năm lịch từ mốc neo (`addUtcYearsClamped`), xử lý năm nhuận 29/02 -> 28/02 | `PASS` |
| **Catch-up nhiều chu kỳ bỏ lỡ** | Vòng lặp tiến từng chu kỳ kế tiếp từ `cycle_end_at <= now`; mỗi chu kỳ đi qua tính Soft Landing tối đa -1 bậc dựa trên `qualifying_points_cycle` của chu kỳ đó (`INT-04`: `6.000` đ ở Cycle 1 -> `GOLD`, Cycle 2 inactive -> `SILVER`, Cycle 3 inactive -> `BRONZE`) | `PASS` |
| **Reset `qualifying_points_cycle`** | Reset về `0` khi chốt sang chu kỳ mới; điểm tiêu dùng (`usable_points`) còn hạn trong các batch độc lập vẫn được bảo toàn | `PASS` |
| **Nâng hạng giữa chu kỳ** | `awardOrderPurchasePoints` cập nhật `tier_name` ngay nếu hạng mới tính theo `qualifying_points_cycle` cao hơn hạng hiện tại | `PASS` |
| **Ghi nhận lịch sử** | Ghi `loyalty_tier_cycles` (`UQ` theo `(wallet_id, cycle_number)`) với `ended_tier`, `next_tier`, `qualifying_points_earned` | `PASS` |

---

## 7. Kiểm toán Điểm, Batch, Hạn sử dụng (FEFO) & Hiển thị

| Thành phần | Hành vi xác minh | Trạng thái |
|---|---|---|
| **Hạn sử dụng batch** | Batch điểm tích hợp lệ hết hạn sau 12 tháng (`expires_at`); `getOrCreateWallet` & `getRewardsCenterData` tính điểm khả dụng theo tổng `remaining_points` của các batch chưa hết hạn (`expires_at > @now`), khớp ngay cả khi worker hết hạn chưa chạy (`SVC-08`..`SVC-11`) | `PASS` |
| **Khấu trừ FEFO** | `redeemVoucher` và `processLoyaltyCycle` khóa `loyalty_point_batches` (`UPDLOCK, ROWLOCK`), sắp xếp theo `expires_at ASC, batch_id ASC`, trừ lần lượt các batch còn `remaining_points > 0` và `expires_at > @now` | `PASS` |
| **Hậu hết hạn & chống trừ kép** | Worker `runExpirationSweep` chỉ quét các batch chưa mark expired, trừ đúng phần còn lại và ghi `POINT_EXPIRATION` kèm `point_batch_id` (`UQ` chống lặp); UI sau khi worker chạy không bị trừ kép (`SVC-11`) | `PASS` |
| **Cơ chế hủy đơn / hoàn điểm** | `order.service.js` thiết kế `COMPLETED` là trạng thái cuối (`VALID_TRANSITIONS['COMPLETED'] = []`), không có luồng hủy/hoàn tiền sau khi đã tích điểm nên chưa có luồng `REWARD_REVERSAL` ở v1.0 | `PASS` (theo thiết kế v1.0) |

---

## 8. Kiểm toán Database, Migrations (`001`–`006`), Constraints & Indexes

| Hạng mục | Bằng chứng & Đánh giá | Trạng thái |
|---|---|---|
| **Migration `005` (`loyalty` schema)** | Tạo `loyalty_wallets`, `point_transactions`, `point_reward_rules`, `voucher_redemptions`, `reviews`, `review_images`, bổ sung cột `users`/`vouchers`/`orders` cùng Check constraints & Unique constraints (`UQ` idempotency, `(order_id, variant_id)`) | `PASS` |
| **Migration `006` (Cycle & Batches)** | Tạo `loyalty_point_batches`, `loyalty_tier_cycles`, `chk_wallets_cycle_consistency` (đã đồng bộ comment/biểu thức sau Stage 2), `point_batch_id` + filtered unique index cho `POINT_EXPIRATION` | `PASS` |
| **Script chạy migration (`database/init_mssql.js`)** | `init_mssql.js:143-156` tách file theo `GO` và chạy từng batch **không có outer transaction** cho toàn file migration; an toàn khi mỗi batch DDL đều có guard idempotent `IF OBJECT_ID / COL_LENGTH IS NULL`, nhưng sẽ dở dang nếu một batch giữa file lỗi | **`NEEDS APPROVAL` (`MEDIUM-04`)** |
| **Đồng bộ tài liệu SQL tham khảo (`database/mssql_schema.sql`)** | `mssql_schema.sql` chưa cập nhật các bảng/cột của `004`, `005`, `006` | `LOW / DRIFT` |
| **Xử lý múi giờ (`GETDATE()`)** | Toàn bộ SQL và `getDbNow()` dùng `GETDATE()` (`DATETIME2` không timezone); trên Linux Docker CI (UTC) mọi kiểm thử khớp 100%, nhưng nếu SQL Server chạy ở local timezone khác Node/browser (`UTC+7`), `mssql` có thể diễn giải lại thành UTC làm lệch giờ hiển thị | **`NEEDS APPROVAL` (`MEDIUM-05`)** |

---

## 9. Kiểm toán Backfill Lịch sử (`backfillLoyaltyHistory.js`)

| Cơ chế | Hành vi xác minh | Trạng thái |
|---|---|---|
| **Guard mặc định an toàn** | Mặc định chạy `--dry-run` (không ghi DB); chế độ `--apply` bắt buộc kèm cờ `--confirm-apply`, nếu thiếu sẽ ném lỗi ngay (`BF-07`) | `PASS` |
| **Tính idempotent & Lock khi APPLY** | Lock `loyalty_wallets` trước trong transaction bằng `UPDLOCK, HOLDLOCK`, đọc lại ledger để phát hiện giao dịch mới phát sinh hoặc bất thường điểm; nếu phát hiện mutation/anomaly sẽ rollback toàn bộ (`BF-06`) | `PASS` |
| **Chiến lược kiểm thử trước deploy** | Đã kiểm chứng trên CI với test `INT-05` + unit test `BF-06`/`BF-07`; vẫn bắt buộc chạy `loyalty:backfill:dry` trên bản snapshot/staging dữ liệu thật trước khi chạy `--apply` | `PASS` |

---

## 10. Kiểm toán Security, Concurrency, RBAC, CSRF, Rate Limit, File Upload

| Hạng mục | Bằng chứng trực tiếp trong code | Trạng thái |
|---|---|---|
| **CSRF trên JSON/Form thường** | `csrfMiddleware` kiểm tra `req.body?._csrf || req.headers['x-csrf-token'] || req.headers['csrf-token']` với `crypto` session token; các endpoint form/JSON chuẩn đều gửi token hợp lệ | `PASS` |
| **CSRF trên Multipart Upload (`reviews`)** | `src/app.js:61` gắn `csrfMiddleware` **trước** router `loyaltyRoutes`; `loyaltyRoutes` gắn `reviewUploadMiddleware` (`multer`) sau cùng; `src/views/pages/account/orders.pug:550-567` gửi `FormData` chỉ chứa `_csrf` field mà **không có header `x-csrf-token`**. Ở `NODE_ENV !== 'test'`, `req.body` là `undefined` khi `csrfMiddleware` chạy -> trả **403 CSRF verification failed** | **`NEEDS FIX` (`CRITICAL-01`)** |
| **RBAC & Chống IDOR** | Routes `/account/rewards*`, `/account/orders/:orderId/reviews*` dùng `requireCustomer`; `orders`, `reviews`, `voucher_redemptions` đều ràng buộc `user_id = @userId` trên server | `PASS` |
| **Concurrency & Race condition** | Dùng SQL Server transaction với `UPDLOCK, ROWLOCK` trên `loyalty_wallets`, `loyalty_point_batches`, `point_reward_rules`, `vouchers`, `voucher_usages`, `voucher_redemptions`, `reviews` cùng `UNIQUE` index | `PASS` |
| **File Upload (`upload.middleware.js`)** | Kiểm tra magic bytes PNG/JPG/WEBP, giới hạn `<= 3` ảnh, `<= 2MB`/ảnh, tạo tên file UUID ngẫu nhiên, xóa file tạm khi rollback | `PASS` |
| **Rate Limit & Proxy Headers** | `redeemLimiter` (10 req / 60s) giới hạn đổi voucher, nhưng dùng `MemoryRateLimiter` (single-process), chưa cấu hình `app.set('trust proxy', 1)` trong `src/app.js` cho reverse proxy (`req.ip` & `cookie.secure`), và chưa gắn rate limit riêng cho review | `LOW (`LOW-02`)` |
| **DB Isolation Guard (`db-guard.js`)** | Chặn tuyệt đối trộn DB `test`/`development`/`production` (13/13 test pass); tuy nhiên biến `ALLOWED_PROD_DATABASES` chưa được enforce nghiêm ngặt nếu `DB_PROD_NAME` không set ở `NODE_ENV=production` | `PASS` (có lưu ý `LOW-08`) |

---

## 11. Kiểm toán Bộ Test, CI Pipeline & SonarCloud Quality Gate

### A. Kết quả chạy kiểm tra trực tiếp trong phiên audit (Zero-DB, cục bộ trên HEAD `4694a1a`)
- `node tests/test_loyalty_cycle_unit.js`: **`44 passed, 0 failed`** (`exit 0`).
- `node tests/test_db_guard.js`: **`13/13 tests passed`** (`exit 0`).
- `node tests/test_validator.js`: **`29 passed, 0 failed`** (`exit 0`).
- `node tests/validate_pug.js`: **`41/41` Pug templates compiled successfully** (`exit 0`).

### B. Trạng thái GitHub Actions & SonarCloud trên commit HEAD `4694a1a` (truy vấn qua GitHub API)
- **Pull Request CI Run `45676941988`** (`pull_request`, `head_sha: 4694a1aa0144551ad5fbb956984709b7a79da3a5`): `completed` — **`success`** (`Node.js 22.x` Job `139426867754`: `success`; `Node.js 24.x` Job `139426867054`: `success`).
- **Push CI Run `45676925101`** (`push`, `head_sha: 4694a1aa0144551ad5fbb956984709b7a79da3a5`): `completed` — **`success`** (`Node.js 22.x` Job `139426804735`: `success`; `Node.js 24.x` Job `139426804090`: `success`).
- **SonarCloud Check Run `139427463169`** (`SonarCloud Code Analysis` trên `4694a1a`): `completed` — **`success`**.

### C. Đánh giá độ phủ & khoảng trống kiểm thử
- **DB Integration & E2E trên máy cục bộ:** Không chạy trực tiếp trong phiên READ-ONLY audit này -> trạng thái **chỉ xác minh qua CI SQL Server 2022** (`VERIFIED ON CI`, `UNVERIFIED` cục bộ).
- **Khoảng trống lớn nhất trong bộ test CI:** `src/middlewares/csrf.middleware.js:28` tắt kiểm tra CSRF khi `NODE_ENV === 'test' && !req._testCsrfEnforce`, dẫn tới toàn bộ CI pass 100% dù `POST /account/orders/:orderId/reviews` bị lỗi 403 trên môi trường `development`/`production`.
- Thiếu test end-to-end kiểm tra `FREE_SHIPPING` voucher trên đơn hàng `>= 500.000đ` và test hiển thị tên người đánh giá + quick tags thực tế trên `detail.pug`.

---

## 12. Danh sách Findings theo Mức độ Nghiêm trọng (Critical / High / Medium / Low / Informational)

| ID | Mức độ | Trạng thái | Vị trí & Mô tả chi tiết | Tác động | Đề xuất xử lý |
|---|---|---|---|---|---|
| **CRITICAL-01** | **Critical** | `NEEDS FIX` | `src/app.js:61`, `src/middlewares/csrf.middleware.js:28-39`, `src/routes/loyalty.routes.js:21-26`, `src/views/pages/account/orders.pug:550-567`. `csrfMiddleware` chạy trước `multer` và `orders.pug` không gửi `x-csrf-token`. | Chức năng gửi đánh giá kèm ảnh hỏng hoàn toàn (`403 CSRF verification failed`) ngoài môi trường test. | Gửi thêm header `'X-CSRF-Token': '#{csrfToken}'` ở `orders.pug` (và/hoặc chạy `csrfMiddleware` sau `reviewUploadMiddleware`, dùng `csrfEnforcement` test cho route multipart). |
| **HIGH-01** | **High** | `NEEDS APPROVAL` | `src/jobs/processLoyaltyCycle.js:8,335-347`, `server.js:1-32`, Migration `006`. Không có scheduler tự động trong app; code mới phụ thuộc schema `006`. | Sau khi deploy nếu quên chạy Migration `006`, backfill hoặc quên đặt cron `loyalty:process`, endpoint `/account/rewards` và checkout sẽ lỗi cột thiếu hoặc không bao giờ hết hạn điểm / chốt chu kỳ cho user thụ động. | Thiết lập runbook deploy bắt buộc: (1) backup DB, (2) Migration `006`, (3) backfill `--dry-run` rồi `--apply`, (4) cài cron/Task Scheduler hằng ngày cho `npm run loyalty:process`. |
| **MEDIUM-01** | **Medium** | `NEEDS APPROVAL` | `005_vamos_club_loyalty_system.sql:219`, `loyalty.service.js:565`, `order.service.js:70,133-134,577`. Voucher `FREE_SHIPPING` (`300` đ) đổi thành `fixed_amount` (`40.000đ`) trừ vào `subtotal`. | Khách mua đơn `>= 500k` (đã freeship) vẫn được giảm `40k` tiền hàng chỉ với `300` điểm (rẻ hơn gói `30k` giá `500` điểm). | Chốt nghiệp vụ: sửa `order.service.js` chỉ trừ `free_shipping` vào `shippingFee` (`Math.min(discount_value, shippingFee)`) hoặc điều chỉnh lại quy tắc `FREE_SHIPPING`. |
| **MEDIUM-02** | **Medium** | `NEEDS FIX` | `loyalty.service.js:730,758-766`, `src/views/pages/products/detail.pug:370,373,389`. View đọc `rev.full_name` (trong khi API trả `customer_name`) và split `rev.quick_tags` thay vì đọc `rev.tagsList`. | Trang chi tiết sản phẩm luôn ẩn tên người mua thành `'Khách hàng VAMOS'` và render dấu `["..."]` thô ở quick tags. | Đồng bộ template `detail.pug` sử dụng `rev.customer_name` và `rev.tagsList`. |
| **MEDIUM-03** | **Medium** | `NEEDS APPROVAL` | `005:153,165`, `loyalty.service.js:469-597`. `point_reward_rules.stock_quantity` không được kiểm tra hoặc trừ trong `redeemVoucher`. | Không giới hạn được số lượng quà/voucher có hạn nếu admin đặt `stock_quantity > 0`. | Xác nhận xem v1.0 có dùng `stock_quantity` cho voucher không; nếu có, kiểm tra và trừ atomic trong `redeemVoucher`. |
| **MEDIUM-04** | **Medium** | `NEEDS APPROVAL` | `database/init_mssql.js:143-156`, `database/mssql_schema.sql`. Runner chạy từng batch `GO` không bọc outer transaction; `mssql_schema.sql` bị trễ so với `004`–`006`. | Migration lỗi giữa chừng khó rollback tự động nếu một batch non-idempotent trượt; người đọc `mssql_schema.sql` hiểu nhầm schema. | Đảm bảo backup DB trước khi migrate và cập nhật `mssql_schema.sql` ở đợt bảo trì sau. |
| **MEDIUM-05** | **Medium** | `NEEDS APPROVAL` | `loyalty.service.js:76-80`, `rewards.pug:98,103,242,243,270`, `005`/`006`. Dùng `GETDATE()` (`DATETIME2` không offset). | Lệch `+7h` hiển thị nếu SQL Server chạy local time `UTC+7` nhưng driver `tedious` đọc như UTC. | Đảm bảo SQL Server production chạy đồng bộ UTC (hoặc chuyển sang `SYSUTCDATETIME()`/`DATETIMEOFFSET` trong pha sau). |
| **LOW-01** | **Low** | `Informational` | `loyalty.service.js:624`. Idempotency key đổi điểm tạo bằng `Date.now() + random` trên server. | Bấm đúp nút đổi quà hoặc retry mạng có thể đổi thành 2 voucher liên tiếp trong cùng 60s. | Bổ sung client idempotency key hoặc khóa nút submit trên `rewards.pug`. |
| **LOW-02** | **Low** | `Informational` | `src/app.js`, `app.config.js:31`, `rateLimit.middleware.js`. Chưa có `app.set('trust proxy', 1)`; `MemoryRateLimiter` theo RAM từng process; thiếu rate-limit cho review. | Chạy sau Nginx/Cloudflare sẽ nhận nhầm IP proxy và có thể lỗi `cookie.secure`. | Bật `trust proxy` theo config môi trường nếu triển khai sau reverse proxy. |
| **LOW-03** | **Low** | `Informational` | `loyalty.service.js:8-19` vs `review.service.js:6-13`. Danh sách `ALLOWED_QUICK_TAGS` lệch số lượng (10 tag vs 6 tag). | Tag hợp lệ bị chặn hoặc thiếu đồng nhất giữa hai service. | Dùng chung 1 constant từ một nơi duy nhất. |
| **LOW-04** | **Low** | `Informational` | `review.service.js:154-198`. Chưa validate độ dài `comment.length > 2000` ở server trước khi insert `NVARCHAR(2000)`. | Client gửi quá 2000 ký tự sẽ văng lỗi DB 500 thay vì 400 validation đẹp. | Bổ sung check độ dài ở `review.service.js`. |
| **LOW-05** | **Low** | `Informational` | `loyalty.controller.js:63-65,127,138`, `upload.middleware.js:133-167`. Redirect fallback `?success`/`?error` chưa được `accountController.getOrders` đọc; gọi thừa `cleanupUploadedFiles`; `upload.middleware.js` luôn trả JSON khi lỗi kể cả non-AJAX. | Người dùng trình duyệt tắt JS hoặc submit thường sẽ không thấy banner flash message đẹp. | Đồng bộ flash/toast handling cho fallback non-AJAX. |
| **LOW-06** | **Low** | `Informational` | `rewards.pug:197,220-225`, `orders.pug:33`. Voucher quá hạn `end_date` nhưng `status='AVAILABLE'` vẫn hiện nhãn `'CHƯA SỬ DỤNG'`; `rewards.pug:197` nội suy chuỗi JS trong `onsubmit`; `orders.pug:33` hardcode `'Thành viên VIP'`. | Nhầm lẫn nhẹ trên UI tài khoản. | Cập nhật kiểm tra ngày hết hạn khi render badge và bind dữ liệu qua `data-*`. |
| **LOW-07** | **Low** | `Informational` | `loyalty.service.js:350-355,658-715`. `awardOrderPurchasePoints` tin tưởng caller đã kiểm tra `COMPLETED`/`PAID`; `getRewardsCenterData` đọc ví & batch không bọc snapshot transaction. | An toàn với caller hiện tại (`order.service.js`), chỉ cần giữ kỷ luật với caller mới. | Giữ nguyên hoặc thêm guard tùy chọn trong transaction. |
| **LOW-08** | **Low** | `Informational` | `src/config/db-guard.js:42-46,210-240`. `ALLOWED_PROD_DATABASES` chưa chặn cứng khi `DB_PROD_NAME` để trống ở `production`. | Cấu hình thiếu biến env có thể dẫn tới kết nối sai nếu fallback tên DB khác. | Enforce whitelist khi `NODE_ENV=production`. |
| **LOW-09** | **Low** | `Informational` | `docs/loyalty/VAMOS_CLUB_SPEC.md:150-163`. Vẫn còn câu chữ ghi trạng thái cũ ("27 bảng", "chưa chạy trên DB runtime"). | Gây hiểu nhầm trạng thái CI đã hoàn tất. | Cập nhật lại trạng thái SPEC sau khi merge. |
| **LOW-10** | **Low** | `Informational` | `order.service.js:8-15`, `005:114`. Enum `REWARD_REVERSAL`, `ADMIN_ADJUSTMENT` chưa có giao diện/API vận hành. | Không ảnh hưởng v1.0 do `COMPLETED` là trạng thái cuối. | Gắn nhãn "Deferred to Stage 3". |
| **LOW-11** | **Low** | `Informational` | `loyalty.service.js:747`. `WHERE review_id IN (${reviewIds.join(',')})`. | Hiện an toàn vì `reviewIds` là số nguyên trả về từ DB query trước đó, không nhận trực tiếp từ input người dùng. | Nên giữ thói quen dùng TVP/parameter nếu refactor sau này. |

---

## 13. Đánh giá Khả năng Deploy Production (Production Readiness)

1. **Thứ tự triển khai an toàn (Deployment Order):** Không được deploy app mới khi DB chưa chạy Migration `006`, vì `getOrCreateWallet`, `redeemVoucher` và `getRewardsCenterData` đều truy vấn trực tiếp các cột mới của `006` (`cycle_anchor_at`, `cycle_number`, `cycle_start_at`, `cycle_end_at`, `qualifying_points_cycle`, `loyalty_point_batches`).
2. **Thao tác bắt buộc trước khi mở lưu lượng thực tế:**
   - Backup đầy đủ cơ sở dữ liệu production.
   - Chạy Migration `005` (nếu chưa có) và `006`.
   - Chạy `npm run loyalty:backfill:dry` và kiểm tra kỹ báo cáo sai lệch trước khi chạy `node src/jobs/backfillLoyaltyHistory.js --apply --confirm-apply`.
   - Cấu hình tác vụ định kỳ (cron / Windows Task Scheduler / worker container) chạy `npm run loyalty:process` hằng ngày.
   - Đảm bảo múi giờ SQL Server đồng nhất (`UTC`) và cấu hình `trust proxy` nếu nằm sau Nginx/Cloudflare.
3. **Biến môi trường bắt buộc:** `NODE_ENV=production`, `DB_SERVER`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_PROD_NAME`, `SESSION_SECRET` (>= 32 ký tự), `ADMIN_DEFAULT_PASSWORD`.

---

## 14. Đánh giá Đồng bộ Tài liệu & Code

| Tài liệu | Mức độ khớp với code | Ghi chú |
|---|---|---|
| `docs/loyalty/VAMOS_CLUB_API.md` & `DATA_DICTIONARY.md` | Khớp cao với schema `005`/`006` và endpoint loyalty | `PASS` |
| `docs/loyalty/VAMOS_CLUB_STAGE_2_*` & `VAMOS_CLUB_INT04_*` | Khớp chính xác kết quả CI trên `2655814` và `4694a1a` | `VERIFIED` |
| `docs/loyalty/VAMOS_CLUB_SPEC.md` | Lệch nhẹ ở phần footer trạng thái (`L150-163` vẫn ghi chưa chạy CI và `"27 bảng"`) | `LOW-09` |
| `database/mssql_schema.sql` | Chưa chứa định nghĩa bảng của `004`, `005`, `006` | `LOW / DRIFT` |

---

## 15. Danh mục Các điểm Cần Quyết định từ Chủ dự án / Business Owner

1. **[MEDIUM-01] Chính sách `FREE_SHIPPING` Voucher (`300` điểm):** Chấp nhận hành vi hiện tại (trừ thẳng `40.000đ` vào `subtotal`, kể cả đơn đã freeship `>= 500k`) hay yêu cầu sửa `order.service.js` chỉ giảm trên `shippingFee` thực tế?
2. **[MEDIUM-03] Quản lý tồn kho phần thưởng (`point_reward_rules.stock_quantity`):** Trong v1.0 có giới hạn số lượng voucher đổi bằng `stock_quantity` hay bỏ qua không giới hạn?
3. **[HIGH-01] Hạ tầng chạy Scheduler & Timezone Production:** Đơn vị vận hành nào sẽ cấu hình cron `npm run loyalty:process` hằng ngày và SQL Server production có đặt chuẩn UTC hay `UTC+7`?
4. **[Phạm vi PR #1]:** PR `#1` hiện gộp cả `2.253` thay đổi từ repository cleanup (`.agents` `1635` files) + Phases 0–7 + VAMOS CLUB Stage 1 & 2. Chủ dự án xác nhận giữ nguyên 1 PR lớn hay tách nhánh kiểm toán.

---

## 16. Rủi ro còn lại (Residual Risks)

- **Rủi ro phát hiện muộn ở môi trường thật do `NODE_ENV=test` tắt CSRF:** Ngoài `CRITICAL-01` trên endpoint multipart review, bất kỳ endpoint mới nào dùng multipart trong tương lai nếu test chỉ chạy dưới `NODE_ENV=test` sẽ tiếp tục lọt lỗi CSRF tương tự.
- **Rủi ro phạm vi PR cực lớn (`2.253` changed files):** Dù phần VAMOS CLUB và test hồi quy đã chạy CI đầy đủ, việc PR `#1` chứa cả các chỉnh sửa diện rộng ở `src/` và dọn `.agents/` làm quá trình rollback bằng `git revert` trở nên nặng nề nếu phát sinh sự cố ngoài loyalty sau merge.
- **Chưa chạy E2E & DB Integration cục bộ trong phiên audit này:** Các kết quả liên quan tới SQL Server 2022 và Playwright được dựa trên CI Runs `45676941988` và `45676925101` của commit `4694a1a`.

---

## 17. Khuyến nghị Hành động Tiếp theo (Actionable Next Steps)

1. **Giữ nguyên PR `#1` ở trạng thái Draft, KHÔNG merge ngay.**
2. **Mở một task sửa lỗi tập trung (tối thiểu):**
   - Sửa `CRITICAL-01`: gửi header `x-csrf-token` từ `src/views/pages/account/orders.pug` và/hoặc đảm bảo middleware kiểm tra CSRF cho `POST /account/orders/:orderId/reviews` tương thích `multipart/form-data`, kèm **1 test ép `req._testCsrfEnforce = true`** chứng minh upload review kèm ảnh pass CSRF!
   - Sửa `MEDIUM-02`: sửa `src/views/pages/products/detail.pug` đọc đúng `rev.customer_name` và `rev.tagsList`.
3. **Xin quyết định nhanh từ Business Owner** về `MEDIUM-01` (`FREE_SHIPPING` trừ vào `shippingFee` vs `subtotal`) và `MEDIUM-03` (`stock_quantity`), nếu cần sửa thì xử lý chung trong cùng đợt fix nhỏ trước merge.
4. **Sau khi sửa và CI + SonarCloud xanh lại**, thực hiện vòng rà soát cuối trước khi bỏ Draft và merge vào `main`, sau đó chạy checklist deploy (`Backup -> Migration 006 -> Backfill Dry-run -> Backfill Apply -> Cron loyalty:process`).

---

## 18. Kết luận Cuối cùng (Final Verdict)

**KẾT LUẬN PR #1:** **`NOT READY — FIX REQUIRED`**

**Lý do chốt:** Toàn bộ nền tảng lõi VAMOS CLUB Stage 2 (cycle 12 tháng, Soft Landing, FEFO batch expiration, backfill safety, SQL Server 2022 CI và SonarCloud Quality Gate) đạt chất lượng tốt và đã được xác minh trên CI (`45676941988` / `45676925101` / `139427463169`); tuy nhiên **`CRITICAL-01` làm gãy 100% luồng gửi đánh giá kèm ảnh (`403 CSRF`) khi chạy với `NODE_ENV=production` hoặc `development`**, cùng với lỗi hiển thị `MEDIUM-02` trên trang chi tiết sản phẩm, nên PR `#1` **chưa sẵn sàng mở Draft hoặc merge vào `main`** trước khi khắc phục tối thiểu 2 lỗi này.
