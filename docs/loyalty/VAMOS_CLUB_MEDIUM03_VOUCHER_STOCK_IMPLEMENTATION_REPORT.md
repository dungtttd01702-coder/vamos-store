# VAMOS CLUB — MEDIUM-03 VOUCHER STOCK IMPLEMENTATION & VERIFICATION REPORT

**Mã phát hiện:** `MEDIUM-03` (`point_reward_rules.stock_quantity`)  
**Repository:** `dungtttd01702-coder/vamos-store`  
**Branch / PR:** `fix/master-repair-plan` / PR `#1` (`open`, `draft: true`, `mergeable: true`, `mergeable_state: clean`)  
**Commit xác minh:** `cb98198c30956e88e912a6813a319479a8791b98` (`fix(loyalty): enforce atomic voucher stock redemption`)  
**Base Commit trước fix:** `55fd45320b33fe50939a6fc7aba958f1fe8caba7`  
**Synthetic Merge Commit SHA (PR #1):** `5031bbb607175947c09ad6b20b699450fd6358e0` (parents: `b5c65d20dfa81068d0ae355b788fa6852a5aa0ba` & `cb98198c30956e88e912a6813a319479a8791b98`)

---

## KẾT LUẬN ĐỘC LẬP

| Hạng mục | Kết luận | Căn cứ xác minh |
| :--- | :---: | :--- |
| **Stock semantics** | **PASS** | `point_reward_rules.stock_quantity` hữu hạn, không `NULL`, `0` = hết lượt đổi, giữ nguyên seed `9999` |
| **Atomic stock decrement** | **PASS** | `UPDATE point_reward_rules SET stock_quantity = stock_quantity - 1 ... WHERE id = @ruleId AND is_active = 1 AND stock_quantity > 0` + check `rowsAffected[0] === 1` |
| **Negative stock prevention** | **PASS** | Guard JS + SQL `WHERE stock_quantity > 0` + DB `chk_reward_rules_stock CHECK (stock_quantity >= 0)` (`TC06`, `TC21`) |
| **Concurrent redemption** | **PASS** | `TC14` (2 customer HTTP song song trên `stock = 1`), `TC15` (4 customer trên `stock = 2`), `TC20` (2 `ConnectionPool` SPID độc lập) |
| **Transaction rollback** | **PASS** | `TC11 & TC12`: failure injection tại `before_voucher_insert`, `before_redemption_insert`, `before_point_transaction_insert` rollback toàn phần |
| **Idempotency** | **PASS** | `TC16`: retry tuần tự & song song cùng `idempotencyKey` (kể cả khi `stock` còn `1 -> 0`) chỉ phát hành 1 voucher và trừ 1 stock |
| **Legacy voucher lifecycle** | **PASS** | `TC18 & TC19`: hủy đơn trả voucher cá nhân về `AVAILABLE` không hoàn stock rule; voucher hết hạn không hoàn stock rule |
| **Rewards UI** | **PASS** | `rewards.pug`: hiển thị `Còn X lượt đổi` khi `> 0`, giữ nguyên card với nhãn `HẾT LƯỢT ĐỔI` & nút `disabled` khi `= 0` (`TC07`, `TC08`, `TC13`) |
| **Database consistency** | **PASS** | `TC22`: đối soát cross-table `stock_quantity`, `vouchers`, `voucher_redemptions`, `point_transactions`, `user_points_wallets`, `loyalty_point_batches` khớp 100% |
| **Regression tests** | **PASS** | CI `npm run test:all` qua 100% trên Node.js `22.x` & `24.x` (`regression_suite.js` `118/118`, `test_loyalty_module.js` `29/29`, `test_loyalty_cycle_integration.js` `7/7`) |
| **Push CI (`45769937871`)** | **PASS** | `completed / success` cả Node.js `22.x` & `24.x` (`139739881847`, `139739882280`) |
| **Pull Request CI (`45769949327`)** | **PASS** | `completed / success` cả Node.js `22.x` & `24.x` (`139739920221`, `139739920020`) |
| **SonarCloud (`139740317161`)** | **PASS** | Quality Gate `Passed` (`OK`), `0` New Bugs, `0` Vulnerabilities, `0` Code Smells, `0` Security Hotspots, `2.1%` Duplication |
| **MEDIUM-03** | **CLOSED** | Toàn bộ invariant, concurrent SQL Server integration & CI/SonarCloud đã được xác minh trên commit `cb98198c` |

---

## 1. GIT PREFLIGHT & TÍNH TOÀN VẸN COMMIT (`cb98198c`)

- **Local `HEAD`:** `cb98198c30956e88e912a6813a319479a8791b98`
- **Remote `origin/fix/master-repair-plan` (`git ls-remote`):** `cb98198c30956e88e912a6813a319479a8791b98` (khớp tuyệt đối, fast-forward từ `55fd45320b33fe50939a6fc7aba958f1fe8caba7`)
- **PR `#1` Head SHA:** `cb98198c30956e88e912a6813a319479a8791b98` (Draft, Open, Mergeable `clean`, synthetic merge `5031bbb607175947c09ad6b20b699450fd6358e0`)
- **Phạm vi file trong commit `cb98198` (7 files, `+1185 / -55`):**
  - `src/services/loyalty.service.js` (`+118 / -64` tổng hợp trong diff)
  - `src/controllers/loyalty.controller.js` (`+10 / -1`)
  - `src/views/pages/account/rewards.pug` (`+13 / -1`)
  - `package.json` (`+3 / -1`)
  - `tests/test_loyalty_cycle_unit.js` (`+2 / -2` — đồng bộ mock `stock_quantity: 10` ở `SVC-02` và `15` ở `SVC-08..11`)
  - `tests/test_voucher_stock_unit.js` (mới, 384 dòng)
  - `tests/test_voucher_stock.js` (mới, 641 dòng)
- **Bảo vệ báo cáo cũ:** Toàn bộ 6 file untracked trước đó trong `docs/loyalty/` không bị stage nhầm, không bị sửa đổi hay xóa.

---

## 2. STOCK SEMANTICS ĐÃ TRIỂN KHAI & NGUYÊN NHÂN GỐC (ROOT CAUSE)

- **Root cause trước fix:** [loyalty.service.js:502-505](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/services/loyalty.service.js#L502-L505) đã khóa dòng `point_reward_rules WITH (UPDLOCK, ROWLOCK)`, nhưng không kiểm tra `rule.stock_quantity <= 0` và không bao giờ chạy `UPDATE` giảm `stock_quantity`; đồng thời [rewards.pug](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/views/pages/account/rewards.pug) chỉ kiểm tra `is_active` và điểm khả dụng.
- **Semantics đã khóa theo phê duyệt:** `stock_quantity` là số lượng hữu hạn (`NOT NULL`, `>= 0`), mỗi voucher phát hành thành công trừ đúng `1`, `0` = hết lượt đổi (không dùng `NULL` hay unlimited), không sửa seed `9999` hiện có, không tạo Admin UI và không hoàn stock rule khi hủy đơn hoặc hết hạn voucher cá nhân.

---

## 3. ATOMIC STOCK DECREMENT, TRANSACTION BOUNDARY & LOCKING

Trong `LoyaltyService.redeemVoucher` ([src/services/loyalty.service.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/services/loyalty.service.js)):

1. Mở duy nhất **1 `sql.Transaction`** cho toàn bộ thao tác đổi thưởng.
2. Fast-path kiểm tra `_findIdempotentRedemption(transaction, userId, customIdempotencyKey)` trước khi khóa rule.
3. `_lockAndValidateRule`: đọc `SELECT * FROM point_reward_rules WITH (UPDLOCK, ROWLOCK) WHERE id = @ruleId`. Ngay sau khi lấy lock, **kiểm tra lại idempotency thêm 1 lần** (`cachedAfterLock`) để nếu request cùng key vừa commit và tiêu thụ nốt stock cuối (`1 -> 0`) thì request đến sau trả về kết quả cached (`idempotent: true`) thay vì báo hết kho sai. Tiếp theo kiểm tra tồn tại, `is_active`, `reward_type !== 'PHYSICAL_GIFT'` và `Number.isInteger(currentStock) && currentStock > 0`, nếu `<= 0` ném lỗi `Voucher này đã hết lượt đổi.`.
4. Khóa `user_points_wallets` (`getOrCreateWallet`) và `loyalty_point_batches WITH (UPDLOCK, ROWLOCK)` đúng theo Lock Hierarchy cố định `point_reward_rules -> user_points_wallets -> loyalty_point_batches` (tránh deadlock chéo bảng).
5. Kiểm tra `wallet.available_points` và điểm batch còn hạn FEFO (`usableUnexpiredPoints >= rule.points_required`).
6. `_decrementRuleStock`: thực thi nguyên tử trong cùng transaction:
   ```sql
   UPDATE point_reward_rules
   SET stock_quantity = stock_quantity - 1,
       updated_at = @nowTs
   WHERE id = @ruleId
     AND is_active = 1
     AND stock_quantity > 0
   ```
   Kiểm tra `stockRes.rowsAffected[0] === 1`; nếu không khớp lập tức throw `OUT_OF_STOCK_MSG` và rollback toàn bộ transaction.
7. Trừ các batch FEFO -> chèn `vouchers` -> chèn `voucher_redemptions` -> cập nhật `user_points_wallets` -> ghi `point_transactions` (có `uq_point_tx_idempotency`) -> `transaction.commit()`.
8. Bất kỳ lỗi nào trước `commit()` đều chạy `transaction.rollback()` thực sự (không dùng compensation cộng tay).

---

## 4. IDEMPOTENCY, CONCURRENCY, ROLLBACK & LIFECYCLE

- **Idempotency (`TC16`):** Đã nối `req.body?.idempotency_key` / header `Idempotency-Key` (cắt tối đa 100 ký tự) tại [loyalty.controller.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/controllers/loyalty.controller.js) sang `redeemVoucher`. Thử nghiệm cả replay tuần tự (sau khi stock về `0`) và 2 request chạy song song cùng `idempotencyKey` khi `stock = 1`: chỉ tạo 1 voucher, trừ 1 stock và 1 lần điểm.
- **Multi-Customer Concurrency (`TC14`, `TC15`, `TC20`, `TC21`):**
  - `TC14`: 2 tài khoản khách hàng riêng biệt đăng nhập phiên HTTP + CSRF token riêng và gửi `POST /account/rewards/redeem` đồng thời vào rule `stock = 1`: đúng 1 request HTTP `200`, đúng 1 request HTTP `400` (`Voucher này đã hết lượt đổi.`), DB ghi nhận `stock_quantity = 0`, 1 voucher, 1 `voucher_redemptions`, 1 ví bị trừ điểm.
  - `TC15`: 4 khách hàng đua song song vào rule `stock = 2`: đúng 2 thắng, 2 fail, `stock_quantity = 0`.
  - `TC20`: Mở 2 `sql.ConnectionPool` độc lập (xác nhận `@@SPID` khác nhau), giữ `UPDLOCK, ROWLOCK` trên `ruleX` trong khi connection 2 cập nhật nguyên tử `ruleY` không bị block/deadlock.
- **Rollback (`TC11`, `TC12`, `TC06`):** Dùng `_testFailAt` chỉ hoạt động khi `process.env.NODE_ENV === 'test'` (đã assert ở `TC06` bị bỏ qua hoàn toàn khi `NODE_ENV='production'`) chèn lỗi ngay sau bước trừ stock tại 3 mốc `before_voucher_insert`, `before_redemption_insert`, `before_point_transaction_insert` trên SQL Server thật -> `stock_quantity`, `user_points_wallets`, `loyalty_point_batches`, `vouchers`, `voucher_redemptions` và `point_transactions` đều giữ nguyên như trước giao dịch.
- **Vòng đời voucher (`TC18`, `TC19`):** Khi hủy đơn hàng (`_executeCancellation`), voucher cá nhân trở về `AVAILABLE` cho khách dùng lại nhưng `point_reward_rules.stock_quantity` giữ nguyên (không cộng `+1`). Khi voucher cá nhân hết hạn `end_date`, checkout từ chối và `stock_quantity` không hoàn lại.

---

## 5. CUSTOMER REWARDS UI ([rewards.pug](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/views/pages/account/rewards.pug))

- Backend `loyaltyService.getRewardsCenterData` trả về `SELECT * FROM point_reward_rules` chứa `stock_quantity` cho view.
- Khi `rule.is_active && stock_quantity > 0`: hiển thị `Số lượng còn lại: Còn X lượt đổi`; nút đổi bật nếu đủ điểm còn hạn.
- Khi `rule.is_active && stock_quantity <= 0`: vẫn giữ reward card, hiển thị `Số lượng còn lại: HẾT LƯỢT ĐỔI`, disable nút với nhãn `HẾT LƯỢT ĐỔI` (ngay cả khi khách đủ điểm).
- Kết hợp đúng các nhánh disable (`!rule.is_active` -> `🔒 SẮP MỞ ĐỔI QUÀ`, `isOutOfStock` -> `HẾT LƯỢT ĐỔI`, thiếu điểm -> `Thiếu ... điểm còn hạn`).

---

## 6. TỔNG HỢP CÁC LẦN CHẠY LOCAL & PHÂN TÍCH NGUYÊN NHÂN `EXIT CODE 1`

| Lần / Test command | Exit code | Kết quả thực tế | Nguyên nhân chính xác |
| :--- | :---: | :--- | :--- |
| Lần 1 (Preflight chuỗi `&&` trên PowerShell) | `1` | ParserError trước khi chạy test | Lỗi cú pháp shell PowerShell 5 không hỗ trợ toán tử `&&` (đã chuyển sang `;`) — không phải lỗi test/code |
| Lần 2 (`git diff --check` + unit batch) | `1` | `git diff --check` báo trailing whitespace ở `rewards.pug:192` | Lỗi định dạng khoảng trắng cuối dòng trong template mới thêm (đã sửa bằng `'Số lượng còn lại: '`) |
| Lần 3 (`task-20563`: `validate_pug` .. `test_voucher_stock_unit.js`) | `1` | `validate_pug` (41/41), `test_validator` (29/29), `test_db_guard` (13/13), `test_loyalty_cycle_unit` (PASS), `test_csrf_http_unit` (9/9), `test_product_review_display`, `test_free_shipping_unit` (11/11) đều PASS; `test_voucher_stock_unit.js` **6/8 PASS, 2 FAIL (`TC07`, `TC08`)** | Thiếu trường `lifetime_earned_points` & `lifetime_redeemed_points` trong mock `wallet` của `renderRewardsPage` (assertion lỗi ở fixture test, đã sửa xong) |
| Lần 4 (`test_voucher_stock.js` lần đầu) | `1` | `test_voucher_stock_unit.js` **8/8 PASS**; `test_voucher_stock.js` **1/9 PASS (`TC20`), 8 FAIL** | Fixture `createIsolatedCustomer` cập nhật `qualifying_points_cycle` khi `cycle_number = 0`, vi phạm `chk_wallets_cycle_consistency` (đã sửa fixture test) |
| Lần 5 (`test_voucher_stock.js` lần 2) | `1` | **8/9 PASS, 1 FAIL (`TC18 & TC19`)** | Fixture `createTestCartProduct` thiếu cột bắt buộc `product_code` của bảng `products` (đã sửa fixture test) |
| Lần 6 (`test_voucher_stock.js` lần 3) | `1` | **8/9 PASS, 1 FAIL (`TC18 & TC19`)** | Giỏ hàng bị làm trống sau `createCodOrder` ở `TC18`, nên `TC19` gặp lỗi giỏ trống trước bước check voucher hết hạn (đã thêm lại item vào giỏ trước `TC19`) |
| Lần 7 (`task-20585`: bộ local sau edit cuối cùng của `cb98198`) | `1` *(do `regression_suite.js`)* | `test_voucher_stock_unit.js` **8/8 PASS**; `test_voucher_stock.js` **9/9 PASS (`TC09–TC22`)**; `test_loyalty_module.js` **29/29 PASS**; `test_csrf_multipart_review.js` **9/9 PASS** *(banner ghi `9/8`)*; `test_free_shipping_integration.js` **7/7 PASS**; `test_auth_flow.js` **10/10 PASS**; `regression_suite.js` PASS `VAL-01..14`, `SEC-01..08` rồi dừng tại dòng `106` | **Lỗi môi trường local:** biến `ADMIN_DEFAULT_PASSWORD` chưa được khai báo trên máy local (`[TEST CONFIG ERROR]`), trong khi CI truyền từ GitHub Secrets (`secrets.ADMIN_DEFAULT_PASSWORD`) |

---

## 7. DATABASE ISOLATION & QUYẾT ĐỊNH MIGRATION

- **Database kiểm thử:** `vamos_store_test_db` trên `127.0.0.1:1433` với `NODE_ENV=test` (kiểm tra runtime bởi `db-guard.js` và `DB_NAME()` check đầu script).
- **Cô lập dữ liệu:** Mỗi test trong `test_voucher_stock.js` tạo `point_reward_rules`, `users`, `carts`, `products` riêng theo `runId` và xóa theo đúng danh sách ID đã theo dõi trong `finally`; không dùng `DELETE` tổng quát và không chạm 6 rule seed hay `test_loyalty_cycle_integration.js` (`INT-07`).
- **Migration decision:** **Không tạo migration mới.** Schema ở [005_vamos_club_loyalty_system.sql:153,165](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/database/migrations/005_vamos_club_loyalty_system.sql#L153-L165) đã có đủ `stock_quantity INT NOT NULL DEFAULT 0` và `CONSTRAINT chk_reward_rules_stock CHECK (stock_quantity >= 0)`.

---

## 8. BẰNG CHỨNG GITHUB ACTIONS CI (PUSH & PULL REQUEST)

### 8.1. Push CI — Run `45769937871`
- **Event / Branch / SHA:** `push` / `fix/master-repair-plan` / `cb98198c30956e88e912a6813a319479a8791b98`
- **Status / Conclusion:** `completed` / `success` (`2026-11-26T06:41:28Z` → `2026-11-26T06:43:33Z`)
- **Jobs:**
  - `Build & Test (Node.js 22.x)` (`139739881847`): `completed` / `success` — toàn bộ steps `[1..14, 26..29]` đều `completed/success`.
  - `Build & Test (Node.js 24.x)` (`139739882280`): `completed` / `success` — toàn bộ steps `[1..14, 26..29]` đều `completed/success`.
- **Xác minh Raw Log Step 14 (`Run Complete Test Suite Unified Check (npm run test:all)` — `1327` dòng, `hasError: false` trên cả 22.x & 24.x):**
  - `test_voucher_stock_unit.js`: `Summary: 8 passed, 0 failed` (`TC01`–`TC08` PASS)
  - `test_voucher_stock.js`: `Summary: 9 passed, 0 failed` (`TC09`–`TC22` PASS)
  - `test_loyalty_cycle_integration.js`: `Summary: 7 passed, 0 failed` (`INT-07`, `INT-01`..`INT-06` PASS)
  - `test_loyalty_module.js`: `[LOYALTY TEST SUITE]: ALL 29/29 TESTS PASSED PERFECTLY!`
  - `regression_suite.js`: `TEST EXECUTION SUMMARY: 118 PASSED, 0 FAILED`

### 8.2. Pull Request CI — Run `45769949327`
- **Event / PR / Synthetic Merge SHA:** `pull_request` / PR `#1` (`cb98198c30956e88e912a6813a319479a8791b98` → `main`) / `5031bbb607175947c09ad6b20b699450fd6358e0` (parent commits `b5c65d20dfa81068d0ae355b788fa6852a5aa0ba` và `cb98198c30956e88e912a6813a319479a8791b98`)
- **Status / Conclusion:** `completed` / `success` (`2026-11-26T06:41:34Z` → `2026-11-26T06:43:43Z`)
- **Jobs:**
  - `Build & Test (Node.js 22.x)` (`139739920221`): `completed` / `success` — toàn bộ steps `[1..14, 26..29]` đều `completed/success`.
  - `Build & Test (Node.js 24.x)` (`139739920020`): `completed` / `success` — toàn bộ steps `[1..14, 26..29]` đều `completed/success`.
- **Xác minh Raw Log Step 14 (`1327` dòng, `hasError: false` trên cả 22.x & 24.x):**
  - Toàn bộ dòng `PASS` của `test_voucher_stock_unit.js` (`8/8`), `test_voucher_stock.js` (`9/9`: `TC09 & TC10`, `TC11 & TC12`, `TC13`, `TC14`, `TC15`, `TC16 & TC17`, `TC18 & TC19`, `TC20`, `TC21 & TC22`), `test_loyalty_cycle_integration.js` (`7/7`), `test_loyalty_module.js` (`29/29`), và `regression_suite.js` (`118/118`) đã được đọc trực tiếp và xác nhận không có step nào skip/fail.

---

## 9. SONARCLOUD QUALITY GATE (`cb98198c`)

- **Check Run ID:** `139740317161` (`SonarCloud Code Analysis`, gắn với `head_sha = cb98198c30956e88e912a6813a319479a8791b98`)
- **Quality Gate:** `Passed` (`OK`)
- **Bugs / Reliability:** `0` (`new_reliability_rating = 1.0` / `A`)
- **Vulnerabilities / Security:** `0` (`new_security_rating = 1.0` / `A`)
- **Code Smells / Maintainability:** `0` (`new_code_smells = 0`, `new_maintainability_rating = 1.0` / `A`)
- **Security Hotspots:** `0` (`new_security_hotspots = 0`, `new_security_hotspots_reviewed = 100.0%`)
- **Duplication on New Code:** `2.09%` (`2.0875%`, yêu cầu `<= 3.0%`)

---

## 10. HẠN CHẾ ĐÃ BIẾT (THEO ĐÚNG PHẠM VI PHÊ DUYỆT)

- Chưa có Admin UI để tạo/sửa `point_reward_rules`, chỉnh `stock_quantity` hoặc xem audit log biến động tồn kho quà (thuộc nhiệm vụ riêng).
- Bộ đếm giới hạn tần suất `redeemLimiter` ở tầng HTTP dùng bộ nhớ trong process (`MemoryRateLimiter`); kiểm soát chống double-spend chính ở tầng DB nhờ `UPDLOCK, ROWLOCK`, atomic `UPDATE` và `uq_point_tx_idempotency`.
- Badge hiển thị trong danh sách `"Kho voucher của bạn"` trên `rewards.pug` kiểm tra `redemption_status === 'AVAILABLE'` (chưa có job nền chuyển `voucher_redemptions.status` sang `'EXPIRED'`); tuy nhiên checkout vẫn chặn đúng mã quá hạn qua `vouchers.end_date >= GETDATE()`.
