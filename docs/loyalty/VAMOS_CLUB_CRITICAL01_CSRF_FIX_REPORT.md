# VAMOS CLUB — BÁO CÁO KHẮC PHỤC CRITICAL-01: CSRF MULTIPART REVIEW UPLOAD

**Repository:** `dungtttd01702-coder/vamos-store`  
**Branch:** `fix/master-repair-plan`  
**Pull Request:** `#1` (`open`, `draft: true`, `mergeable: true`, chưa merge)  
**Base Commit trước sửa:** `4694a1aa0144551ad5fbb956984709b7a79da3a5` (`4694a1a`)  
**Các commit mới được tạo & push:**
1. `e3276f6b924de5cb3c40cc7bcbb1b7d55044e896` (`e3276f6`) — `fix(security): enforce CSRF on multipart review uploads`
2. `72c11bfa141cf4a50e66294051d7a5a3ed47af14` (`72c11bf`) — `fix(tests): use crypto PRNG and align qualifying points assertion in CSRF test`

---

## 1. Git Preflight

- Branch trước khi sửa: `fix/master-repair-plan`.
- `HEAD` cục bộ và `origin/fix/master-repair-plan` trước khi sửa trùng khớp tuyệt đối ở `4694a1aa0144551ad5fbb956984709b7a79da3a5`.
- Working tree không có sửa đổi tracked/staged nào; chỉ có file báo cáo untracked `docs/loyalty/VAMOS_CLUB_PR1_PRE_MERGE_AUDIT.md` được giữ nguyên độc lập ngoài các commit fix.
- PR `#1` trước sửa: `state: open`, `draft: true`, `mergeable: true`, `head_sha: 4694a1aa0144551ad5fbb956984709b7a79da3a5`.

---

## 2. Nguyên nhân gốc (Root Cause)

- Trong [src/app.js](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/src/app.js#L45-L64), body parsers (`express.json()`, `express.urlencoded({ extended: true })`) và `csrfMiddleware` (`L61`) được mount **toàn cục trước** khi mount router (`L64`).
- Hai body parser mặc định của Express không parse `multipart/form-data`. Vì vậy khi request `POST /account/orders/:orderId/reviews` đi vào `csrfMiddleware`, `req.body` là `undefined`.
- Trong [src/middlewares/csrf.middleware.js](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/src/middlewares/csrf.middleware.js#L28-L39), middleware trích xuất token theo thứ tự:
  `req.body?._csrf || req.headers['x-csrf-token'] || req.headers['csrf-token']`.
  Đồng thời tại `L28`, `if (process.env.NODE_ENV === 'test' && !req._testCsrfEnforce)` bỏ qua kiểm tra CSRF khi chạy test thông thường.
- Ở frontend [src/views/pages/account/orders.pug](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/src/views/pages/account/orders.pug#L550-L567), hàm `submitReviewForm()` dùng `fetch` với `FormData` và chỉ append `_csrf` vào `FormData` body (`L551`), trong khi `headers` chỉ có `'Accept': 'application/json'` và **thiếu header `'X-CSRF-Token'`**.
- Hệ quả: Ở môi trường thật (`NODE_ENV=development` hoặc `production`), `req.body` là `undefined` và header `x-csrf-token` không tồn tại -> `csrfMiddleware` luôn trả về **HTTP 403 (`CSRF verification failed`)** làm gãy toàn bộ luồng gửi đánh giá kèm ảnh. Toàn bộ CI trước đó pass vì `NODE_ENV=test` bỏ qua `csrfMiddleware`.

---

## 3. Luồng Middleware trước và sau khi sửa

### Trước khi sửa
`Request POST /account/orders/:orderId/reviews (multipart/form-data)`  
-> `express.json()` / `express.urlencoded()` (bỏ qua multipart -> `req.body === undefined`)  
-> `session` -> `sessionContextMiddleware` -> `i18nMiddleware`  
-> `csrfMiddleware` (`NODE_ENV !== 'test'`): `req.body?._csrf` (`undefined`) || `req.headers['x-csrf-token']` (**`undefined`**) -> **403 CSRF verification failed** (không bao giờ tới `requireCustomer`, `reviewUploadMiddleware`, `postSubmitReview`).

### Sau khi sửa
`Request POST /account/orders/:orderId/reviews (multipart/form-data + header X-CSRF-Token)`  
-> `express.json()` / `express.urlencoded()` (`req.body === undefined`)  
-> `session` -> `sessionContextMiddleware` -> `i18nMiddleware`  
-> `csrfMiddleware`: đọc `req.headers['x-csrf-token']` **trước khi chạm vào Multer/disk**:
  - Nếu thiếu hoặc sai token -> chặn **403** ngay lập tức, **0 file** được ghi xuống đĩa.
  - Nếu token khớp `req.session.csrfToken` -> `next()`  
-> `requireCustomer` (xác thực customer, chặn Guest `401` / Admin `403`)  
-> `reviewUploadMiddleware` (`multer` + kiểm tra MIME/extension + magic bytes JPEG/PNG/WEBP)  
-> `loyaltyController.postSubmitReview` -> `reviewService.createReview` (`cleanupUploadedFiles` khi lỗi).

---

## 4. Giải pháp đã triển khai

- **Frontend (`src/views/pages/account/orders.pug`):**
  - Lấy `var csrfToken = window.CSRF_TOKEN || '#{csrfToken}';`.
  - Gửi `'X-CSRF-Token': csrfToken` trong `headers` của `fetch('/account/orders/' + currentReviewOrderId + '/reviews', ...)`.
  - Không tự đặt `'Content-Type': 'multipart/form-data'` để trình duyệt tự thiết lập `boundary` chuẩn cho `FormData`.
  - Giữ nguyên `formData.append('_csrf', csrfToken)`.
- **Backend CSRF (`src/middlewares/csrf.middleware.js`):** Giữ nguyên hoàn toàn logic kiểm tra token nghiêm ngặt và không đưa route review vào bất kỳ ngoại lệ/bypass nào; cơ chế `_testCsrfEnforce` chỉ bật kiểm tra trong `NODE_ENV=test` khi chạy qua test wrapper (`testApp`) và không có bất kỳ tác động bypass nào khi `NODE_ENV=production`.
- **Giới hạn phạm vi:** Không thay đổi nghiệp vụ VAMOS CLUB, điểm thưởng, upload limit, hay xử lý các finding khác (`MEDIUM-01..05`, `HIGH-01`).

---

## 5. Các file thay đổi

- [src/views/pages/account/orders.pug](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/src/views/pages/account/orders.pug#L550-L569): Gửi header `'X-CSRF-Token'` trong `submitReviewForm()`.
- [package.json](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/package.json#L24-L32): Thêm script `test:csrf:unit`, `test:csrf` và tích hợp vào `test:all`.
- [tests/test_csrf_http_unit.js](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/tests/test_csrf_http_unit.js): Bộ test HTTP Express zero-DB kiểm chứng trực tiếp chuỗi middleware thật (`_testCsrfEnforce = true`), upload Multer thật, cleanup thật, và HTML render từ `orders.pug`.
- [tests/test_csrf_multipart_review.js](file:///c:/Users/Admin/Desktop/dự%20án%20JAV/tests/test_csrf_multipart_review.js): Bộ test tích hợp đầy đủ HTTP + Express (`_testCsrfEnforce = true`) + SQL Server (`vamos_store_test_db` có Migration `006`) chạy trong CI `npm run test:all`.

---

## 6. Security Regression Tests đã triển khai

Cả hai bộ test `tests/test_csrf_http_unit.js` (9 cases, zero-DB cục bộ) và `tests/test_csrf_multipart_review.js` (8 cases, tích hợp SQL Server 2022 trên CI) đều bao phủ:
- **UI-CSRF-01:** Xác minh `orders.pug` render `'X-CSRF-Token': csrfToken` và không ép `Content-Type: multipart/form-data`.
- **HOOK-01:** Xác minh `_testCsrfEnforce = false` không bao giờ tắt CSRF khi `NODE_ENV=production`.
- **REPRO-01 (Tái hiện lỗi gốc):** Gửi `FormData` chỉ có `_csrf` nhưng thiếu header `X-CSRF-Token` -> bị chặn `403` trước handler và tạo `0` file upload.
- **TC01 (Hợp lệ):** Gửi `FormData` kèm ảnh JPEG hợp lệ + `X-CSRF-Token` hợp lệ -> `200 OK`, tạo review + `review_media` + cộng `300` điểm (`available_points` và `qualifying_points_cycle` khớp `ELIGIBLE_CYCLE_EARN_TYPES`).
- **TC02 (Thiếu CSRF):** Multipart không có token -> `403`, không gọi handler, `0` file rác, `0` row DB.
- **TC03 (Sai CSRF):** Multipart gửi token giả mạo -> `403`, không gọi handler, `0` file rác, `0` row DB.
- **TC04 (Không ảnh hưởng POST hiện tại):** JSON/urlencoded POST (`/auth/login`, `/api/wishlist/toggle`) vẫn chặn `403` khi thiếu token và hoạt động đúng khi có token.
- **TC05 (Upload failure):** Ảnh giả mạo (`<?php ... ?>`) và rating không hợp lệ (`99`) trả `400` và xóa sạch file tạm (`cleanupUploadedFiles`).
- **TC06 (Auth & Ownership & Loyalty invariance):** Guest (`401`), Admin (`403`), non-owner Customer (`400`) đều bị chặn đúng với `0` file thừa trên đĩa; công thức `calculateReviewPoints` không đổi.

---

## 7. Kết quả Validation

### A. Kiểm tra cục bộ (trên máy phát triển trước và sau khi sửa `72c11bf`)
- `node --check src/middlewares/csrf.middleware.js`, `src/routes/loyalty.routes.js`, `src/controllers/loyalty.controller.js`, `tests/test_csrf_http_unit.js`, `tests/test_csrf_multipart_review.js`: **PASS** (`exit 0`).
- `node tests/validate_pug.js`: **`41/41` templates PASS** (`exit 0`).
- `node tests/test_db_guard.js`: **`13/13` PASS** (`exit 0`).
- `node tests/test_loyalty_cycle_unit.js`: **`44/44` PASS** (`exit 0`).
- `node tests/test_validator.js`: **`29/29` PASS** (`exit 0`).
- `node tests/test_csrf_http_unit.js` (chạy lại sau edit cuối cùng trước commit `72c11bf`): **`9/9` PASS** (`exit 0`).
- `node tests/test_auth_flow.js` (chạy đối với `vamos_store_test_db` trên luồng auth): **`10/10` PASS** (`exit 0`).
- `git diff --check`: **PASS** (`exit 0`).

### B. Lưu ý lần chạy `e3276f6` trên CI (đã được sửa ở `72c11bf`)
- Push lần 1 (`e3276f6`) phát hiện 2 lỗi nhỏ ở test mới trên CI: (1) SonarCloud gắn Security Rating `C` cho `Math.random()` tại `tests/test_csrf_multipart_review.js:118`; (2) `TC01` assertion ở `L306` kiểm tra `qualifying_points_cycle === 0` trong khi VAMOS CLUB định nghĩa `ELIGIBLE_CYCLE_EARN_TYPES` gồm cả `REVIEW_REWARD` (`+300` qualifying points).
- Cả 2 điểm đã được sửa ở commit `72c11bf` bằng `crypto.randomBytes(4).toString('hex')` và assertion `walletBefore.qualifying_points_cycle + 300`.

---

## 8. Commit SHA

- Commit sửa lỗi chính: `e3276f6b924de5cb3c40cc7bcbb1b7d55044e896` (`fix(security): enforce CSRF on multipart review uploads`)
- Commit hoàn thiện test & SonarCloud Security Rating: `72c11bfa141cf4a50e66294051d7a5a3ed47af14` (`fix(tests): use crypto PRNG and align qualifying points assertion in CSRF test`)

---

## 9. Remote Push

- Đã push fast-forward lên `origin/fix/master-repair-plan` (`e3276f6..72c11bf`), không force push, không amend commit cũ.
- `git rev-parse HEAD` == `git rev-parse origin/fix/master-repair-plan` == `72c11bfa141cf4a50e66294051d7a5a3ed47af14`.
- PR `#1`: `state: open`, `draft: True`, `mergeable: True`, `head_sha: 72c11bfa141cf4a50e66294051d7a5a3ed47af14`.

---

## 10. Kết quả CI mới nhất (`72c11bfa141cf4a50e66294051d7a5a3ed47af14`)

- **Push CI Run `45703494663`** (`push`, `head_sha: 72c11bfa141cf4a5a3ed47af14`): **`completed` / `success`**
  - `Build & Test (Node.js 22.x)` (`139519374553`): **`completed` / `success`** (18/18 steps `success`, bao gồm Step 14 `npm run test:all` với cả `test_csrf_http_unit.js` và `test_csrf_multipart_review.js` trên SQL Server 2022).
  - `Build & Test (Node.js 24.x)` (`139519375799`): **`completed` / `success`** (18/18 steps `success`).
- **Pull Request CI Run `45703518485`** (`pull_request`, `head_sha: 72c11bfa141cf4a50e66294051d7a5a3ed47af14`): **`completed` / `success`**
  - `Build & Test (Node.js 22.x)` (`139519453664`): **`completed` / `success`** (18/18 steps `success`).
  - `Build & Test (Node.js 24.x)` (`139519454268`): **`completed` / `success`** (18/18 steps `success`).
- **SonarCloud Code Analysis** (`139520055356`): **`completed` / `success`** (`Quality Gate passed`: `0 New issues`, `0 Security Hotspots`, `2.3% Duplication on New Code`).

---

## 11. Các giới hạn còn tồn tại

- Trên máy cục bộ không chạy Migration `006` nên `tests/test_csrf_multipart_review.js` bản SQL đầy đủ được xác minh thông qua GitHub Actions SQL Server 2022 CI (`npm run test:all`), còn bản `tests/test_csrf_http_unit.js` (full Express + Multer + `_testCsrfEnforce=true` với DB stub in-memory) chạy PASS trực tiếp cả cục bộ lẫn CI.
- Trong `tests/test_csrf_http_unit.js` và `tests/test_csrf_multipart_review.js` dùng `req._testCsrfEnforce = true` ở wrapper app test-only; như `HOOK-01` đã chứng minh, cờ này chỉ bật CSRF trong `NODE_ENV=test` và không thể tắt CSRF trong `production`.
- Các phát hiện khác trong báo cáo pre-merge audit (`MEDIUM-01..05`, `HIGH-01`, đặc biệt là `MEDIUM-02` trên `detail.pug`) nằm ngoài phạm vi task này và vẫn cần xử lý/phê duyệt trước khi mở Draft / merge PR `#1`.

---

## Kết luận

- **Root cause:** `VERIFIED`
- **Fix:** `PASS`
- **CSRF security:** `PASS`
- **Regression tests:** `PASS`
- **CI:** `PASS` (`45703494663`, `45703518485`, SonarCloud `139520055356` trên `72c11bf`)
