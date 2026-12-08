# VAMOS CLUB — KIỂM TOÁN NGHIỆP VỤ MEDIUM-01 & ĐỀ XUẤT QUYẾT ĐỊNH CHO VOUCHER `FREE_SHIPPING`

**Repository:** `dungtttd01702-coder/vamos-store`  
**Branch:** `fix/master-repair-plan`  
**Pull Request:** `#1` (`open`, `draft: true`, `mergeable: true`, `mergeable_state: clean`, chưa merge)  
**HEAD kiểm toán:** `2a5d5413af5ac974150729f9eec63ecd303e4e6f` (`2a5d541`)  
**Chế độ thực hiện:** **READ-ONLY BUSINESS RULE AUDIT** (chưa sửa code/test/schema/migration; chờ phê duyệt phương án A / B / C từ Chủ dự án)

---

## 1. Git Preflight

- `git branch --show-current`: `fix/master-repair-plan`
- `git rev-parse HEAD`: `2a5d5413af5ac974150729f9eec63ecd303e4e6f`
- `git rev-parse origin/fix/master-repair-plan`: `2a5d5413af5ac974150729f9eec63ecd303e4e6f`
- PR `#1` API: `state: open`, `draft: true`, `mergeable: true`, `mergeable_state: clean`, `head_sha: 2a5d5413af5ac974150729f9eec63ecd303e4e6f`.
- Working tree: Không có file tracked/staged nào bị sửa đổi (`git diff` rỗng). Các báo cáo untracked trước đó (`VAMOS_CLUB_PR1_PRE_MERGE_AUDIT.md`, `VAMOS_CLUB_CRITICAL01_CSRF_FIX_REPORT.md`, `VAMOS_CLUB_MEDIUM02_REVIEW_DISPLAY_FIX_REPORT.md`) được giữ nguyên vẹn.

---

## 2. Current Implementation (Hiện trạng triển khai thực tế)

1. **Định nghĩa phần thưởng trong Migration `005` ([database/migrations/005_vamos_club_loyalty_system.sql](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/database/migrations/005_vamos_club_loyalty_system.sql#L141-L220)):**
   - Bảng `point_reward_rules` dòng seed #4 (`L219`):
     - `title`: `N'Voucher Miễn Phí Vận Chuyển'`
     - `description`: `N'Giảm tối đa 40.000đ phí giao hàng toàn quốc'`
     - `reward_type`: `'FREE_SHIPPING'` (`CHECK` hợp lệ: `'VOUCHER'`, `'PHYSICAL_GIFT'`, `'FREE_SHIPPING'`)
     - `points_required`: **`300` điểm** (rẻ nhất trong 4 rule active; `Voucher Giảm 30.000đ` tốn tới `500` điểm)
     - `discount_type`: `'free_shipping'` (`CHECK` hợp lệ: `'fixed_amount'`, `'percentage'`, `'free_shipping'`)
     - `discount_value`: `40000` (`40.000đ`)
     - `min_order_amount`: `200000` (`200.000đ`)
     - `max_discount_amount`: `40000` (`40.000đ`)
     - `voucher_valid_days`: `15` ngày
     - `stock_quantity`: `9999` (chưa được `redeemVoucher` kiểm tra/trừ)
     - `is_active`: `1`
2. **Ràng buộc schema `vouchers` ([database/migrations/001_initial_schema.sql](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/database/migrations/001_initial_schema.sql#L71-L89)):**
   - Cột `discount_type` chỉ cho phép `CHECK (discount_type IN ('percentage', 'fixed_amount'))` (`L77`). Không có giá trị `'free_shipping'`.
3. **Chuyển đổi tại `redeemVoucher` ([src/services/loyalty.service.js](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/src/services/loyalty.service.js#L562-L578)):**
   - Do bảng `vouchers` không hỗ trợ `'free_shipping'`, dòng `L565` đã ép:
     `vReq.input('discType', rule.discount_type === 'free_shipping' ? 'fixed_amount' : rule.discount_type);`
   - Kết quả: Voucher sinh ra (`VAMOSCLUB-<HEX32>`) trở thành voucher **`fixed_amount` giảm `40.000đ` cho đơn từ `200.000đ`**, hạn 15 ngày, hoàn toàn giống hệt voucher giảm tiền hàng cố định.
4. **Tính tiền trong `order.service.js` ([src/services/order.service.js](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/src/services/order.service.js#L49-L154)):**
   - Phí vận chuyển hiện chỉ có 2 mức cố định: `const shippingFee = subtotal >= 500000 ? 0 : 30000;` (`L70`).
   - Voucher `fixed_amount` áp trực tiếp lên `subtotal`: `discountAmount = Math.min(Number(v.discount_value), subtotal)` (`L134`).
   - Tổng cuối cùng: `totalAmount = Math.max(0, subtotal - discountAmount + shippingFee)` (`L154`).
   - Do `totalAmount` cộng `shippingFee` sau khi đã trừ `40.000đ` khỏi `subtotal`, voucher `FREE_SHIPPING` thực chất đang **trừ vào tiền hàng hóa** ngay cả khi `shippingFee === 0` (`subtotal >= 500.000đ`) hoặc vượt quá `shippingFee = 30.000đ`.

---

## 3. Data Flow End-to-End

1. **Đổi điểm (`POST /account/rewards/redeem`):** `loyaltyController.postRedeemVoucher` -> `loyaltyService.redeemVoucher(userId, ruleId)` khóa `point_reward_rules` -> khóa ví -> khóa & trừ batch FEFO -> insert `vouchers` với **`discount_type = 'fixed_amount'`**, `discount_value = 40000`, `min_order_value = 200000`, `usage_limit = 1` -> insert `voucher_redemptions` (`AVAILABLE`) -> trừ `available_points` -> ghi `point_transactions` (`VOUCHER_REDEMPTION`).
2. **Hiển thị kho voucher (`GET /account/rewards` — [src/views/pages/account/rewards.pug](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/src/views/pages/account/rewards.pug#L170-L240)):**
   - Ở danh mục đổi thưởng (`L170-L179`): Hiện badge **`FREESHIP`**, tên **`Voucher Miễn Phí Vận Chuyển`**, mô tả **`Giảm tối đa 40.000đ phí giao hàng toàn quốc`**.
   - Ở kho voucher đã đổi (`L239`): Vì `v.discount_type === 'fixed_amount'`, giao diện lại hiện **`"Giảm 40.000 đ cho đơn từ 200.000 đ"`** -> **mâu thuẫn thông điệp ngay trên cùng một trang**.
3. **Checkout preview (`GET /checkout` — [src/controllers/checkout.controller.js](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/src/controllers/checkout.controller.js#L41-L43), [src/views/pages/checkout/index.pug](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/src/views/pages/checkout/index.pug#L139-L242)):**
   - Chỉ có 1 phương thức vận chuyển duy nhất (`shipping_method = 'standard'`, giá `30.000 ₫` hoặc `0 ₫` nếu `subtotal >= 500.000đ`).
   - Ô nhập `voucher_code` có nút `"Áp Dụng"` (`L218`) chỉ gọi `window.showToast(...)` để thông báo tĩnh, **không gọi API xem trước số tiền giảm**. Khách hàng chỉ biết tổng tiền sau khi submit `POST /checkout`.
4. **Đặt hàng & Lưu DB (`POST /checkout` -> `orderService.createCodOrder`):**
   - Kiểm tra điều kiện voucher (`is_active`, ngày hiệu lực, `subtotal >= min_order_value`, `usage_limit`, Q8 `voucher_usages`, sở hữu `voucher_redemptions`).
   - Lưu đơn hàng vào `orders`: `subtotal`, `discount_amount` (= `40.000`), `shipping_fee` (`30.000` hoặc `0`), `total_amount`, `voucher_id`, `voucher_code_snapshot`.
   - Đánh dấu `voucher_redemptions.status = 'USED'` và chèn `voucher_usages`.
5. **Hiển thị hóa đơn / Chi tiết đơn ([checkout/success.pug](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/src/views/pages/checkout/success.pug#L71-L84), [account/order-detail.pug](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/src/views/pages/account/order-detail.pug#L145-L158), [admin/order-detail.pug](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/src/views/pages/admin/order-detail.pug#L171-L194)):**
   - Toàn bộ đều in `Tiền hàng` (`subtotal`), `Giảm giá voucher` (`-discount_amount`), `Phí vận chuyển` (`shipping_fee`), `Tổng thanh toán COD` (`total_amount`). Với đơn `>= 500k`, khách thấy **Phí vận chuyển: Miễn phí** NHƯNG vẫn có **Giảm giá voucher: -40.000 đ**!
6. **Hoàn thành đơn & Tích điểm 3% ([order.service.js](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/src/services/order.service.js#L576-L582) & [loyalty.service.js](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/src/services/loyalty.service.js#L385)):**
   - `eligibleAmount = Math.max(0, subtotal - discount_amount)` (`Math.floor(eligibleAmount / 1000) * 30`).
   - Vì `FREE_SHIPPING` bị ghi vào `discount_amount`, nó đang bị trừ vào nền tính điểm 3% đơn hàng (khiến khách nhận ít hơn `1.200` điểm mua hàng, trái quy tắc "không tính/không trừ phí ship").

---

## 4. Công thức tính tiền hiện tại (Observed Verbatim)

- `unit_price = COALESCE(product.sale_price, product.base_price)` (`sale_price` giảm trực tiếp vào `unit_price`, không lưu cột `product_discount` riêng).
- `subtotal = SUM(unit_price * quantity)`
- `shippingFee = subtotal >= 500000 ? 0 : 30000` (áp dụng trong `cart.controller.js`, `checkout.controller.js`, `order.service.js:70`)
- Điều kiện đạt voucher: `subtotal >= voucher.min_order_value` (với `FREE_SHIPPING` là `200.000đ`)
- `discountAmount = Math.min(40000, subtotal)` (do `FREE_SHIPPING` đã đổi thành `fixed_amount` `40.000đ`)
- `totalAmount = Math.max(0, subtotal - discountAmount + shippingFee)`
- `eligibleAmountForLoyalty = Math.max(0, subtotal - discountAmount)` -> `points = Math.floor(eligibleAmountForLoyalty / 1000) * 30`

---

## 5. Bảng ví dụ tính tiền theo 10 tình huống

> [!NOTE]
> Trong source code hiện tại (`order.service.js:70`), chỉ tồn tại 2 mức `shippingFee`: **`30.000đ`** (khi `subtotal < 500.000đ`) và **`0đ`** (khi `subtotal >= 500.000đ`). Các mức phí ship `25.000đ`, `40.000đ`, `50.000đ` dưới đây được tính như **giả định minh họa** (trường hợp tương lai mở rộng bảng giá ship theo khu vực), đồng thời trình bày kết quả song song với mức ship thực tế trong code hiện tại (`30k / 0đ`).

| # | Tình huống (Subtotal / Ship / Điều kiện) | Hiện tại (`CODE THỰC TẾ`: `fixed_amount 40k`, ship code `30k/0đ`) | OPTION A (`TRUE FREE SHIPPING`: cap `40k` trên `shippingFee`) | OPTION B (`FIXED ORDER DISCOUNT`: giảm `40k` tiền hàng, đổi tên) | OPTION C (`FULL SHIPPING WAIVER`: miễn `100% shippingFee`) |
|---|---|---|---|---|---|
| **1** | Subtotal `300.000đ`, ship **giả định `25.000đ`** *(ship code thực tế `30.000đ`)* | Với ship 25k giả định: giảm `40k` vào hàng -> Tổng **`285.000đ`** *(Ship thực 30k: Tổng **`290.000đ`**)* | Ship 25k: giảm ship `25k` -> Tổng **`300.000đ`** *(Ship thực 30k: giảm `30k` -> **`300.000đ`**)* | Ship 25k: Tổng **`285.000đ`** *(Ship thực 30k: Tổng **`290.000đ`**)* | Ship 25k: giảm `25k` -> **`300.000đ`** *(Ship thực 30k: giảm `30k` -> **`300.000đ`**)* |
| **2** | Subtotal `450.000đ`, ship **giả định `40.000đ`** *(ship code thực tế `30.000đ`)* | Giả định 40k: Tổng **`450.000đ`** *(Ship thực 30k: Tổng **`440.000đ`**)* | Giả định 40k: giảm `40k` ship -> Tổng **`450.000đ`** *(Ship thực 30k: giảm `30k` -> **`450.000đ`**)* | Giả định 40k: Tổng **`450.000đ`** *(Ship thực 30k: Tổng **`440.000đ`**)* | Giả định 40k: giảm `40k` -> **`450.000đ`** *(Ship thực 30k: giảm `30k` -> **`450.000đ`**)* |
| **3** | Subtotal `490.000đ`, ship **giả định `50.000đ`** *(ship code thực tế `30.000đ`)* | Giả định 50k: Tổng **`500.000đ`** *(Ship thực 30k: Tổng **`480.000đ`**)* | Giả định 50k: giảm cap `40k`, khách trả `10k` ship -> Tổng **`500.000đ`** *(Ship thực 30k: giảm `30k` -> **`490.000đ`**)* | Giả định 50k: Tổng **`500.000đ`** *(Ship thực 30k: Tổng **`480.000đ`**)* | Giả định 50k: miễn toàn bộ `50k` -> Tổng **`490.000đ`** *(Ship thực 30k: **`490.000đ`**)* |
| **4** | Subtotal `500.000đ`, ship **`0đ`** (đạt ngưỡng freeship `>= 500k`) | Vẫn trừ `40k` vào hàng -> Tổng **`460.000đ`** *(lệch nghiệp vụ)* | `shippingFee = 0` -> Giảm **`0đ`** (nên chặn áp hoặc cảnh báo không có lợi ích) -> Tổng **`500.000đ`** | Giảm `40k` tiền hàng -> Tổng **`460.000đ`** (đúng tên nếu đổi thành voucher giảm 40k) | `shippingFee = 0` -> Giảm **`0đ`** -> Tổng **`500.000đ`** |
| **5** | Subtotal `600.000đ`, ship **`0đ`** | Vẫn trừ `40k` vào hàng -> Tổng **`560.000đ`** | Giảm **`0đ`** (nên chặn áp/cảnh báo khi ship = 0) -> Tổng **`600.000đ`** | Giảm `40k` tiền hàng -> Tổng **`560.000đ`** | Giảm **`0đ`** -> Tổng **`600.000đ`** |
| **6** | Subtotal `< 500k` sau product sale (VD: giá gốc `550k`, `sale_price` `450k`), ship thực `30k` | `subtotal = 450k` (tính theo `sale_price`) -> `ship = 30k`; trừ `40k` hàng -> Tổng **`440.000đ`** | `subtotal = 450k` -> `ship = 30k`; miễn ship `30k` -> Tổng **`450.000đ`** | `subtotal = 450k` -> `ship = 30k`; giảm `40k` -> Tổng **`440.000đ`** | `subtotal = 450k` -> `ship = 30k`; miễn ship `30k` -> Tổng **`450.000đ`** |
| **7** | Đơn có voucher giảm giá sản phẩm khác | Hệ thống **chỉ cho phép 1 `voucherCode`/đơn** (`checkout.controller.js:92`, `orders.voucher_id` đơn trị); không áp song song 2 voucher ở cả code hiện tại lẫn A/B/C | Tương tự (trừ phi cho phép 1 voucher hàng + 1 freeship ở Phase sau) | Tương tự | Tương tự |
| **8** | Đơn hàng bị hủy (`PENDING`/`CONFIRMED` -> `CANCELLED`) | `_executeCancellation` xóa `voucher_usages`, giảm `used_count`, khôi phục `voucher_redemptions.status = 'AVAILABLE'` (`order.service.js:415-432`) | Giữ nguyên hoàn trả redemption `AVAILABLE` | Giữ nguyên | Giữ nguyên |
| **9** | Đơn thất bại giữa checkout (hết hàng / DB error / roll-back) | Transaction rollback hoàn toàn (`order.service.js:343`): kho không trừ, voucher giữ `AVAILABLE` & `used_count` không tăng | Giữ nguyên transaction rollback | Giữ nguyên | Giữ nguyên |
| **10** | Voucher đã redemption (`AVAILABLE`) nhưng không dùng được (hết hạn `15` ngày, hoặc `subtotal < 200k`, hoặc Option A/C khi `ship = 0` nếu chặn) | Quá hạn / `subtotal < 200k` -> Checkout throw lỗi từ chối; điểm đã đổi **không tự hoàn** | Quá hạn / `< 200k` / (hoặc `ship = 0` nếu cấu hình chặn) -> Không áp được; cần ghi rõ chính sách trên UI trước khi đổi/áp | Tương tự hiện tại (`< 200k` hoặc quá hạn) | Tương tự Option A |

---

## 6. Các lỗi hoặc rủi ro thực tế từ hiện trạng

1. **Chênh lệch chi phí điểm bất hợp lý (`Arbitrage` nội bộ):** Rule #1 (`Voucher Giảm 30.000đ`, đơn `>= 300k`) tốn **500 điểm**, trong khi Rule #4 (`Voucher Miễn Phí Vận Chuyển`, đơn `>= 200k`) chỉ tốn **300 điểm** mà lại giảm thẳng **40.000đ** tiền hàng (`+10.000đ` lợi ích thực với chi phí `-200` điểm). Khách hợp lý sẽ chỉ đổi Rule #4 thay cho Rule #1.
2. **Thất thoát biên lợi nhuận trên đơn freeship `>= 500k`:** Đơn từ `500.000đ` vốn đã được cửa hàng tài trợ `shippingFee = 0đ`. Khách áp mã `FREE_SHIPPING` vẫn nhận thêm `40.000đ` giảm giá hàng chỉ với `300` điểm.
3. **Sai lệch mô tả sản phẩm & hóa đơn:** Khách đổi `"Voucher Miễn Phí Vận Chuyển"` nhưng kho voucher ghi `"Giảm 40.000 đ cho đơn từ 200.000 đ"` và hóa đơn hiển thị `"Phí vận chuyển: 30.000 ₫"` + `"Giảm giá voucher: -40.000 ₫"`.
4. **Ảnh hưởng sai tới điểm thưởng 3% mua hàng (`loyalty.service.js:385`, `order.service.js:577`):** Vì `40.000đ` được ghi vào `discount_amount` thay vì `shipping_discount`, đơn `300.000đ` dùng mã freeship chỉ được tính 3% trên `260.000đ` thay vì `300.000đ` (thiệt `1.200` điểm thưởng cho khách nếu bản chất là miễn phí ship).

---

## 7. So sánh ba phương án nghiệp vụ (OPTION A / B / C)

| Tiêu chí | OPTION A — TRUE FREE SHIPPING *(Khuyến nghị)* | OPTION B — FIXED ORDER DISCOUNT | OPTION C — FULL SHIPPING WAIVER |
|---|---|---|---|
| **Công thức giảm** | `shippingDiscount = Math.min(shippingFee, 40000)` (`cap` từ `discount_value` / `max_discount_amount`); chỉ trừ trên `shippingFee`, không trừ `subtotal`. | Giảm `40.000đ` vào `subtotal`; cần đổi tên & `reward_type = 'VOUCHER'`, không dùng tên `FREE_SHIPPING`. | `shippingDiscount = shippingFee` (miễn `100%` phí vận chuyển thực tế). |
| **Khi `shippingFee = 0` (`>= 500k`)** | Không tạo giảm giá (`0đ`); khuyến nghị từ chối/cảnh báo rõ khi checkout để tránh khách lãng phí voucher. | Vẫn giảm `40.000đ` vào tiền hàng. | Không tạo giảm giá (`0đ`). |
| **Khớp mô tả hiện tại (`005:219`)** | **Khớp 100%** tiêu đề `"Voucher Miễn Phí Vận Chuyển"` và mô tả `"Giảm tối đa 40.000đ phí giao hàng toàn quốc"`. | **Mâu thuẫn** với dữ liệu seed `005` & badge `FREESHIP` ở `rewards.pug`; đòi hỏi sửa dữ liệu rule & cân đối lại giá điểm `300` vs `500` (Rule #1). | Không khớp mô tả `"tối đa 40.000đ"` nếu sau này có mức ship `> 40.000đ`; hiện tại ship chỉ tối đa `30.000đ`. |
| **Rủi ro ngân sách nếu mở rộng ship** | Có trần rõ (`max 40.000đ`), an toàn tài chính khi bổ sung giao hỏa tốc/liên tỉnh. | Lỗ `10.000đ` + `200` điểm so với gói giảm `30k` nếu không tăng `points_required` lên > `500`. | Rủi ro ngân sách không giới hạn nếu sau này thêm giao nhanh/cồng kềnh hoặc phụ phí ship cao (`> 40k`). |
| **Yêu cầu cấu hình kèm theo** | Giữ `voucher_valid_days = 15`, `min_order_amount = 200000`; có thể giữ hoặc bỏ/tăng ngưỡng theo quyết định kinh doanh. | Đổi `reward_type = 'VOUCHER'`, `discount_type = 'fixed_amount'`, đổi tên thành `"Voucher Giảm 40.000đ"`, tăng `points_required` (vd `>= 600` điểm). | Bắt buộc chốt phạm vi: chỉ áp dụng `shipping_method = 'standard'`, không áp hỏa tốc/phụ phí ngoài, xác định có cần cap hoặc giới hạn ngân sách. |

---

## 8. Tác động Database

1. **Hiện trạng schema:**
   - `vouchers.discount_type` (`001:77`): `CHECK (discount_type IN ('percentage', 'fixed_amount'))` — thiếu `'free_shipping'`.
   - `orders` (`001:223-226`): có `subtotal`, `discount_amount`, `shipping_fee`, `total_amount` — **chưa có** cột `shipping_discount_amount` (cũng chưa có `product_discount_amount` vì `sale_price` đã gộp vào `unit_price`).
2. **Nếu chọn OPTION A hoặc OPTION C (có migration an toàn, không phá dữ liệu cũ):**
   - Bổ sung Migration `007` mở rộng `CHECK` của `vouchers.discount_type` thêm `'free_shipping'`.
   - Thêm `shipping_discount_amount DECIMAL(12, 0) NOT NULL DEFAULT 0 CHECK (shipping_discount_amount >= 0)` trên `orders` để tách bạch rõ:
     - `total_amount = Math.max(0, subtotal - discount_amount + Math.max(0, shipping_fee - shipping_discount_amount))`
     - `eligibleAmount = Math.max(0, subtotal - discount_amount)` (phí ship và giảm phí ship không ảnh hưởng điểm 3% mua hàng!).
   - Các đơn hàng lịch sử tự động nhận `shipping_discount_amount = 0` qua `DEFAULT 0`, **không cần sửa hay backfill dữ liệu cũ**, bảo toàn 100% tính bất biến sổ kế toán đơn cũ.
3. **Nếu chọn OPTION B:**
   - Không bắt buộc thay đổi schema `orders` hay `vouchers`; chỉ cần migration/SQL cập nhật metadata rule #4 trong `point_reward_rules` (`title`, `description`, `reward_type`, `discount_type`, và nên chỉnh `points_required`/`min_order_amount` để tránh lệch giá trị với rule #1).

---

## 9. Tác động dữ liệu & voucher lịch sử

- **Đơn hàng đã hoàn thành / đang xử lý (`orders` cũ):** Giữ nguyên toàn bộ `subtotal`, `discount_amount`, `shipping_fee`, `total_amount` và điểm đã cộng trước đó để bảo toàn đối soát COD và sổ cái bất biến `point_transactions`.
- **Voucher đã phát hành từ rule #4 (`voucher_redemptions.status = 'AVAILABLE'`, `vouchers.discount_type = 'fixed_amount'`, `name LIKE N'Voucher VAMOS Club - Voucher Miễn Phí Vận Chuyển%'`):**
  - *Trường hợp giữ quyền lợi đã cấp (ít tranh chấp nhất):* Cho phép voucher đã đổi trước thời điểm cutover tiếp tục dùng theo điều kiện lúc đổi (`fixed_amount 40k`), chỉ áp dụng logic mới cho voucher đổi từ sau khi deploy.
  - *Trường hợp chuẩn hóa đồng nhất (Option A/C):* Có thể update `discount_type = 'free_shipping'` cho các voucher `AVAILABLE` chưa dùng xuất phát từ `rule.reward_type = 'FREE_SHIPPING'` nếu chưa phát hành ra production thực tế (vì hiện nhánh `fix/master-repair-plan` chưa merge production!).
- **Voucher đã sử dụng (`USED`) / hết hạn (`EXPIRED`):** Không tác động.

---

## 10. Kiểm toán Test Coverage hiện có & Danh sách test cần bổ sung

### Hiện trạng coverage đã đọc trong `tests/`
- `test_loyalty_module.js`: Test `redeemVoucher` với `rule_id = 1` (`fixed_amount`), test sở hữu voucher (`CHK-01`), hoàn trả khi hủy (`CHK-02`). Không test `FREE_SHIPPING`, không assert `shippingFee` hay `totalAmount` sau giảm ship.
- `test_loyalty_cycle_unit.js` & `test_loyalty_cycle_integration.js`: Test FEFO batch, soft landing, `redeemVoucher` FEFO. Không test áp voucher ở `order.service.js`.
- `regression_suite.js`: Test `CONCUR-04..06` (2 user tranh 1 voucher `fixed_amount`) và `Q8-01..06` (1-use/customer & hoàn khi cancel). Không test `shippingFee = 0` khi `subtotal >= 500k`, không test `FREE_SHIPPING`.

### Danh sách test cần bổ sung sau khi chọn phương án
- **Nếu chọn OPTION A / C:**
  1. `redeemVoucher` với rule `FREE_SHIPPING` tạo voucher `discount_type = 'free_shipping'` (không chuyển thành `fixed_amount`).
  2. `createCodOrder` với `subtotal = 300.000đ` (`shippingFee = 30.000đ`): `shipping_discount_amount = 30.000đ` (không bị tràn sang giảm `10.000đ` vào `subtotal`), `discount_amount = 0`, `total_amount = 300.000đ`.
  3. Trường hợp giả định hoặc mở rộng phí ship `> 40.000đ` (Option A): `shipping_discount_amount` dừng ở trần `40.000đ` (hoặc toàn bộ `shippingFee` ở Option C).
  4. `createCodOrder` với `subtotal = 500.000đ` / `600.000đ` (`shippingFee = 0đ`): kiểm chứng hành vi đã phê duyệt (từ chối áp mã hay áp với `0đ` giảm giá).
  5. `updateOrderStatusByAdmin('COMPLETED')` với đơn dùng `FREE_SHIPPING`: kiểm chứng điểm 3% tính đúng trên `subtotal - discount_amount` (`300.000đ` -> `9.000` điểm, không bị trừ oan `30k`/`40k`).
  6. `cancelOrder`: hoàn trả `voucher_redemptions` về `AVAILABLE`, xóa `voucher_usages`.
  7. Giao diện `rewards.pug`, `checkout/success.pug`, `account/order-detail.pug`, `admin/order-detail.pug` hiển thị rõ miễn/giảm phí vận chuyển.
- **Nếu chọn OPTION B:** Test tên rule/loại `fixed_amount` mới, giá điểm không rẻ bất thường hơn rule `30k`, và hiển thị `Giảm 40.000đ` nhất quán trên `rewards.pug`.

---

## 11. Khuyến nghị của nhóm kỹ thuật

- **Khuyến nghị kỹ thuật ưu tiên: OPTION A (`TRUE FREE SHIPPING` với trần `max_discount_amount = 40.000đ`)**, đi kèm Migration nhỏ thêm `'free_shipping'` vào `vouchers.discount_type` và cột `orders.shipping_discount_amount`.
- **Lý do:**
  1. Khớp 100% tên gọi `"Voucher Miễn Phí Vận Chuyển"`, mô tả `"Giảm tối đa 40.000đ phí giao hàng toàn quốc"`, và badge `FREESHIP` đang hiển thị cho khách hàng.
  2. Giải quyết triệt để lỗ hổng chênh lệch điểm giữa Rule #4 (`300` điểm) và Rule #1 (`500` điểm) cũng như thất thoát `40.000đ` trên các đơn `>= 500.000đ` đã miễn phí ship sẵn.
  3. Có giới hạn trần `40.000đ` bảo vệ ngân sách khi cửa hàng mở rộng phương thức giao hàng liên tỉnh/hỏa tốc trong tương lai, và bảo vệ đúng công thức tích điểm 3% theo giá trị hàng hóa.
  4. Vì PR `#1` hiện vẫn ở trạng thái **Draft** chưa deploy production thực tế, đây là thời điểm ít chi phí và ít ảnh hưởng dữ liệu lịch sử nhất để chuẩn hóa trước khi phát hành VAMOS CLUB.

*(Không có code nào được chỉnh sửa trong báo cáo này — chờ Chủ dự án chốt phương án trước khi triển khai.)*

---

## 12. Các quyết định cần Chủ dự án / Business Owner phê duyệt

1. **Chốt phương án nghiệp vụ cho `FREE_SHIPPING`:** Chọn **OPTION A** (khuyến nghị), **OPTION B**, hay **OPTION C**?
2. **Nếu chọn OPTION A hoặc OPTION C — Hành vi khi `shippingFee === 0` (`subtotal >= 500.000đ`):**
   - *(Lựa chọn 2a — Khuyến nghị):* Từ chối áp mã `FREE_SHIPPING` kèm thông báo rõ *"Đơn hàng từ 500.000đ đã được miễn phí vận chuyển, mã Freeship không cần sử dụng cho đơn này"* để khách không mất oan voucher?
   - *(Lựa chọn 2b):* Vẫn cho phép áp mã nhưng mức giảm phí ship = `0đ`?
3. **Nếu chọn OPTION A hoặc OPTION C — Điều kiện `min_order_amount = 200.000đ` và `voucher_valid_days = 15`:** Giữ nguyên `200.000đ` / `15` ngày như Migration `005` hay điều chỉnh?
4. **Nếu chọn OPTION C — Phạm vi vận chuyển:** Có giới hạn chỉ áp cho giao hàng tiêu chuẩn (`standard`) và/hoặc có đặt trần tối đa hay miễn 100% không giới hạn?
5. **Nếu chọn OPTION B:** Chốt tên hiển thị mới (ví dụ `"Voucher Giảm 40.000đ"`) và mức điểm đổi mới (hiện `300` điểm đang rẻ hơn `Voucher Giảm 30.000đ` giá `500` điểm)?
6. **Chính sách áp dụng cho voucher đã phát hành (nếu có trước lúc cutover):** Chuyển thẳng sang logic mới (phù hợp nếu chỉ mới ở staging/test) hay giữ nguyên quyền lợi cho mã đã đổi trước thời điểm phát hành?
