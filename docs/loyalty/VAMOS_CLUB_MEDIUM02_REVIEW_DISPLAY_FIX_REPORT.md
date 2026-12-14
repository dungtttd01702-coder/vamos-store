# VAMOS CLUB — BÁO CÁO KHẮC PHỤC MEDIUM-02: HIỂN THỊ TÊN KHÁCH HÀNG & QUICK TAGS REVIEW

**Repository:** `dungtttd01702-coder/vamos-store`  
**Branch:** `fix/master-repair-plan`  
**Pull Request:** `#1` (`open`, `draft: true`, `mergeable: true`, `mergeable_state: clean`, chưa merge)  
**Base Commit trước sửa:** `72c11bfa141cf4a50e66294051d7a5a3ed47af14` (`72c11bf`)  
**Các commit mới được tạo & push:**
1. `a5c7dc5a39b159e649b07b243c0f84ad10c0b453` (`a5c7dc5`) — `fix(reviews): correct customer name and quick tag display`
2. `2a5d5413af5ac974150729f9eec63ecd303e4e6f` (`2a5d541`) — `fix(tests): use float tolerance for avgRating in review display test`

---

## 1. Git Preflight

- Branch trước khi sửa: `fix/master-repair-plan`.
- `HEAD` cục bộ và `origin/fix/master-repair-plan` trùng khớp tại `72c11bfa141cf4a50e66294051d7a5a3ed47af14`.
- Working tree không có sửa đổi tracked/staged nào; hai báo cáo untracked trước đó (`docs/loyalty/VAMOS_CLUB_PR1_PRE_MERGE_AUDIT.md`, `docs/loyalty/VAMOS_CLUB_CRITICAL01_CSRF_FIX_REPORT.md`) được giữ nguyên vẹn và nằm ngoài phạm vi commit.
- PR `#1` ở trạng thái `open`, `draft: true`, `mergeable: true`, `head_sha: 72c11bfa141cf4a50e66294051d7a5a3ed47af14`.

---

## 2. Root Cause (Nguyên nhân gốc)

Truy vết đầy đủ chuỗi `SQL Server -> loyaltyService.getProductReviews() -> productController.detail() -> src/views/pages/products/detail.pug`:
1. Tại [src/services/loyalty.service.js](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/src/services/loyalty.service.js#L727-L768), SQL query lấy `u.full_name AS customer_name` (`L730`) và service parse sẵn `r.quick_tags` (chuỗi JSON hoặc CSV fallback) thành mảng `r.tagsList` (`L758-L766`).
2. [src/controllers/product.controller.js](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/src/controllers/product.controller.js#L114-L125) truyền nguyên `reviewsData` từ `loyaltyService.getProductReviews(product.id)` xuống view `pages/products/detail`.
3. Tuy nhiên, tại [src/views/pages/products/detail.pug](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/src/views/pages/products/detail.pug#L369-L395) trước khi sửa:
   - Avatar initial (`L370`) và tiêu đề tên khách (`L373`) đọc `rev.full_name` (luôn `undefined`), nên luôn fallback về chữ `'K'` và `'Khách hàng VAMOS'`.
   - Phần Quick Tags (`L388-L389`) bỏ qua `rev.tagsList` và gọi `rev.quick_tags.split(',')` trực tiếp trên chuỗi JSON do `review.service.js` lưu (ví dụ `'["Vừa vặn chuẩn size","Đế Phylon cực êm"]'`), làm hiển thị dấu ngoặc `["..."]` thô trên UI.

---

## 3. Review Data Contract trước khi sửa

| Nguồn | Trường trả về | Trường view cũ đọc | Trạng thái trước sửa |
|---|---|---|---|
| `loyaltyService.getProductReviews()` | `customer_name` (`u.full_name AS customer_name`) | `rev.full_name` | Sai tên trường (`undefined` -> `'Khách hàng VAMOS'`) |
| `loyaltyService.getProductReviews()` | `tagsList` (`string[]` đã parse từ JSON/CSV) | `rev.quick_tags.split(',')` | Bỏ qua `tagsList`, tách thô chuỗi JSON |
| `loyaltyService.getProductReviews()` | `rating`, `comment`, `points_earned`, `created_at`, `media[]` | Đọc khớp trường | Khớp |
| `loyaltyService.getProductReviews()` | `summary` (`avgRating`, `totalReviews`, `starCounts`, `starPercentages`) | Đọc khớp trường | Khớp |

Không phát hiện contract thứ hai ở controller khác (`GET /api/products/:productId/reviews` cũng dùng cùng `loyaltyService.getProductReviews()`).

---

## 4. Các file thay đổi

- [src/views/pages/products/detail.pug](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/src/views/pages/products/detail.pug#L367-L395): Đọc `rev.customer_name` với guard trim/fallback an toàn và dùng trực tiếp `rev.tagsList` (không parse lại `rev.quick_tags`, giữ nguyên Pug `=` auto-escaping).
- [tests/test_product_review_display.js](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/tests/test_product_review_display.js): Bộ test hợp đồng SQL -> Service -> View `detail.pug` cho các trường hợp `TC01`..`TC08`.
- [package.json](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/package.json#L25-L33): Thêm `test:review:display` và tích hợp `node tests/test_product_review_display.js` vào `test:all`.

---

## 5. Giải pháp

1. **Tên khách hàng (`detail.pug:368-374`):**
   - Chuẩn hóa `- const customerName = typeof rev.customer_name === 'string' && rev.customer_name.trim() ? rev.customer_name.trim() : 'Khách hàng VAMOS'`.
   - Render `= customerName.charAt(0).toUpperCase()` cho avatar và `= customerName` cho `h4` (giữ nguyên auto-escaping của Pug).
2. **Quick tags (`detail.pug:388-394`):**
   - Chuẩn hóa `- const tags = Array.isArray(rev.tagsList) ? rev.tagsList.map(t => (typeof t === 'string' ? t.trim() : '')).filter(Boolean) : []`.
   - Chỉ render khối tags khi `tags.length > 0`, hiển thị `= \`✓ ${tag}\`` với auto-escaping.
3. **Không đụng ngoài phạm vi:** Không thay đổi schema DB, `loyalty.service.js`, `review.service.js`, CSRF, upload middleware hay quy tắc điểm VAMOS CLUB.

---

## 6. Regression Tests ([tests/test_product_review_display.js](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/tests/test_product_review_display.js))

Chạy kiểm chứng thực tế qua chuỗi `loyaltyService.getProductReviews(42)` -> `pug.renderFile('src/views/pages/products/detail.pug')`:
- **TC01 — Customer name:** Hiển thị đúng `Nguyễn Minh Anh` từ `customer_name`.
- **TC02 — Quick tags:** Hiển thị riêng từng tag `✓ Vừa vặn chuẩn size`, `✓ Đế Phylon cực êm`, `✓ Đẹp như hình`, `✓ Giao hàng nhanh`; không chứa `["` hay `"]`.
- **TC03 — Empty tags:** `tagsList: []` / `quick_tags: null` render an toàn, không vỡ HTML.
- **TC04 — Null/missing/blank fields:** Chuỗi trắng, `null`, `undefined`, `{}` fallback về `'Khách hàng VAMOS'` và không xuất hiện `undefined`, `null`, `[object Object]`.
- **TC05 — Special characters (HTML escaping):** Payload `<script>alert("name-xss")</script>`, `<img ...>`, `<b ...>` trong `customer_name`, `comment`, `tagsList` đều bị escape thành `&lt;...&gt;`.
- **TC06 — Review content:** Giữ nguyên nội dung `rev.comment`.
- **TC07 — Rating & summary:** Hiển thị đúng `4.7`, `(3 đánh giá)`, `+300đ` (dùng tolerance `< 0.001` cho so sánh float theo chuẩn SonarCloud S1244).
- **TC08 — Regression:** Bảo toàn thứ tự reviews DESC và render đầy đủ ảnh `/uploads/reviews/rev_101_a.jpg`, `/uploads/reviews/rev_101_b.jpg`.

---

## 7. Kết quả Validation

- **Cục bộ trước commit `a5c7dc5`:**
  - `node tests/validate_pug.js`: **`41/41` templates PASS** (`exit 0`).
  - `node tests/test_product_review_display.js`: **`8/8` PASS** (`exit 0`).
  - `node tests/test_csrf_http_unit.js`: **`9/9` PASS** (`exit 0`).
  - `node tests/test_loyalty_cycle_unit.js`: **`44/44` PASS** (`exit 0`).
  - `node tests/test_db_guard.js`: **`13/13` PASS** (`exit 0`).
  - `node tests/test_validator.js`: **`29/29` PASS** (`exit 0`).
  - `git diff --check`: **PASS** (`exit 0`).
- **Cục bộ sau sửa float check ở commit `2a5d541`:**
  - `node --check tests/test_product_review_display.js`: **PASS** (`exit 0`).
  - `node tests/test_product_review_display.js`: **`8/8` PASS** (`exit 0`).
  - `git diff --check`: **PASS** (`exit 0`).

---

## 8. Commit SHA

- Commit sửa chính: `a5c7dc5a39b159e649b07b243c0f84ad10c0b453` (`fix(reviews): correct customer name and quick tag display`)
- Commit hoàn thiện test cho SonarCloud: `2a5d5413af5ac974150729f9eec63ecd303e4e6f` (`fix(tests): use float tolerance for avgRating in review display test`)

---

## 9. Remote Push

- Push fast-forward thành công lên `origin/fix/master-repair-plan` (`72c11bf..2a5d541`), không force push, không amend commit cũ.
- `HEAD` và `origin/fix/master-repair-plan` cùng ở `2a5d5413af5ac974150729f9eec63ecd303e4e6f`.
- PR `#1`: `state: open`, `draft: True`, `mergeable: True`, `mergeable_state: clean`, `head_sha: 2a5d5413af5ac974150729f9eec63ecd303e4e6f`.

---

## 10. Kết quả CI và SonarCloud (`2a5d5413af5ac974150729f9eec63ecd303e4e6f`)

- *(Lưu ý trung gian: Trên commit `a5c7dc5`, Push CI và PR CI đều đã PASS, riêng SonarCloud Check `139536793851` báo `Reliability Rating C` do cảnh báo S1244 tại `tests/test_product_review_display.js:225`; đã được sửa ngay tại `2a5d541`.)*
- **Push CI Run `45708939716`** (`push`, `head_sha: 2a5d5413af5ac974150729f9eec63ecd303e4e6f`): **`completed` / `success`**
  - `Build & Test (Node.js 22.x)` (`139538032757`): **`completed` / `success`** (18/18 steps `success`, gồm `npm run test:all` với `test_product_review_display.js` và toàn bộ SQL Server 2022 suite).
  - `Build & Test (Node.js 24.x)` (`139538032458`): **`completed` / `success`** (18/18 steps `success`).
- **Pull Request CI Run `45708964951`** (`pull_request`, `head_sha: 2a5d5413af5ac974150729f9eec63ecd303e4e6f`): **`completed` / `success`**
  - `Build & Test (Node.js 22.x)` (`139538115871`): **`completed` / `success`** (18/18 steps `success`).
  - `Build & Test (Node.js 24.x)` (`139538115369`): **`completed` / `success`** (18/18 steps `success`).
- **SonarCloud Code Analysis (`139538664993`):** **`completed` / `success`** (`Quality Gate passed`: `0 New issues`, `0 Accepted issues`, `0 Security Hotspots`, `2.2% Duplication on New Code`).

---

## 11. Những rủi ro còn tồn tại

- Nếu dữ liệu `reviews.quick_tags` trong DB bị ghi thủ công dưới dạng chuỗi JSON không phải mảng (ví dụ `"hello"` thay vì `["hello"]`), `loyalty.service.js:760` (`JSON.parse`) sẽ gán `tagsList` không phải Array và view sẽ bỏ qua tag đó một cách an toàn (không crash); hành vi này an toàn nhưng cần giữ chuẩn ghi JSON array của `review.service.js`.
- Các finding khác ngoài phạm vi nhiệm vụ (`MEDIUM-01` `FREE_SHIPPING`, `MEDIUM-03` `stock_quantity`, `MEDIUM-04` migration runner/docs drift, `MEDIUM-05` timezone, `HIGH-01` scheduler) vẫn giữ nguyên trạng để xử lý / xin phê duyệt theo đúng quy trình.

---

## Kết luận

- **Root cause:** `VERIFIED`
- **Customer name mapping:** `PASS`
- **Quick tags mapping:** `PASS`
- **HTML escaping:** `PASS`
- **Regression tests:** `PASS`
- **Push CI:** `PASS` (`45708939716`)
- **Pull Request CI:** `PASS` (`45708964951`)
- **SonarCloud:** `PASS` (`139538664993`)
- **MEDIUM-02:** `CLOSED`
