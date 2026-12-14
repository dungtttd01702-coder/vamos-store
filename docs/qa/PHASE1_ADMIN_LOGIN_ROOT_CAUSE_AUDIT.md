# READ-ONLY ROOT CAUSE AUDIT — PHASE 1 ADMIN LOGIN FAILURE (`ROLE-ERR`: HTTP 200 vs 302)

- **Ngày kiểm tra:** 2026-11-28
- **Repository:** `dungtttd01702-coder/vamos-store`
- **Branch:** `fix/master-repair-plan` (`HEAD = f4bc4cf8637cadf38dfcbc248304328c435764fc`)
- **Môi trường DB xác minh:** `NODE_ENV=test`, `DB_NAME=vamos_store_test_db`
- **Trạng thái kết luận:** **CONFIRMED (Credential Mismatch giữa `ADMIN_DEFAULT_PASSWORD` phiên mới và `password_hash` lưu cũ ngày `2026-11-26` trong `vamos_store_test_db` do cơ chế bảo toàn tài khoản sẵn có của `database/init_mssql.js`)** — kèm ghi nhận phần chưa chạy trực tiếp với `SecureString` của người dùng ở Mục 10.

---

## 1. Executive Summary

Khi người dùng chạy `npm.cmd run test:all` với `ADMIN_DEFAULT_PASSWORD` thiết lập qua PowerShell `SecureString`, 14 script đầu tiên (gồm `tests/setup_test_db.js` và `tests/test_auth_flow.js`) đều **PASS**, nhưng `tests/test_phase1_role_separation.js` thất bại tại bước đăng nhập Admin: **kỳ vọng HTTP `302` nhưng thực tế nhận HTTP `200`**.

Đối chiếu mã nguồn end-to-end và truy vấn chỉ đọc bảng `users` trong `vamos_store_test_db` cho thấy:
1. Toàn bộ hạ tầng HTTP test (`fetch` thủ công, cookie `vamos_sid`, CSRF bypass trong `NODE_ENV=test`, `requireGuest`, `isValidEmail`, chuyển hướng Admin `302 -> /admin/dashboard`) đều hoạt động bình thường (đã được chứng minh thêm qua `tests/test_auth_flow.js` ngay trước đó).
2. Tài khoản Admin trong `vamos_store_test_db` (`id = 1`, `email = 'admin@vamos.vn'`, `role = 'ADMIN'`, `status = 'active'`) đã tồn tại từ **`2026-11-26T08:58:09.060Z`** (`hash_len = 60`, `hash_prefix = "$2a$"`).
3. `database/init_mssql.js:296-300` cố tình giữ nguyên tài khoản và `password_hash` cũ khi phát hiện `admin@vamos.vn` đã tồn tại (`"Preserving existing account and credentials"`).
4. Trong `AuthController.postLogin()` (`src/controllers/auth.controller.js:52-159`), nhánh duy nhất có thể trả về HTTP `200` đối với `admin@vamos.vn` đang `active` là dòng `98-106`: **`!isMatch` (`await bcrypt.compare(password, user.password_hash) === false`)**, render lại trang `pages/auth/login` với lỗi `'Email hoặc mật khẩu không chính xác.'`.

---

## 2. Exact Failing Test và Source Location

- **File test:** [`tests/test_phase1_role_separation.js`](../../tests/test_phase1_role_separation.js)
- **Vị trí lỗi:**
  - Truy vấn Admin email tại [`tests/test_phase1_role_separation.js:86-88`](../../tests/test_phase1_role_separation.js#L86-L88):
    `SELECT TOP 1 id, email, role FROM users WHERE role = 'ADMIN'`
  - Gửi `POST /auth/login` tại [`tests/test_phase1_role_separation.js:91-95`](../../tests/test_phase1_role_separation.js#L91-L95):
    `body: new URLSearchParams({ email: adminEmail, password: getTestAdminPassword(), _csrf: csrfToken }).toString()`
  - Assertion thất bại tại [`tests/test_phase1_role_separation.js:98`](../../tests/test_phase1_role_separation.js#L98):
    `assert.strictEqual(adminLogin.status, 302, 'Admin login status');`
  - Khối `catch` tại [`tests/test_phase1_role_separation.js:162-164`](../../tests/test_phase1_role_separation.js#L162-L164) in ra:
    `✖ [FAIL] ROLE-ERR: Unexpected exception in test suite ...` (`ROLE-01` PASS, `ROLE-02` PASS).
- **Hàm nguồn cung cấp mật khẩu:** `getTestAdminPassword()` tại [`tests/test_bootstrap.js:28-37`](../../tests/test_bootstrap.js#L28-L37) đọc từ `process.env.ADMIN_DEFAULT_PASSWORD.trim()`.

---

## 3. Expected vs Actual Behavior

| Tiêu chí | Expected Behavior | Actual Behavior |
|---|---|---|
| `ROLE-01`, `ROLE-02` (Guest redirects) | HTTP `302` → `/auth/login` | **PASS** (HTTP `302`) |
| `POST /auth/login` với `admin@vamos.vn` | HTTP `302`, `Location: /admin/dashboard`, cấp cookie `vamos_sid` mới sau `req.session.regenerate()` | **FAIL (`ROLE-ERR`)**: HTTP `200` (render lại form `pages/auth/login`, không redirect) |
| Tiếp tục `ROLE-03` .. `ROLE-11` | Kiểm tra cô lập Admin portal & Customer denial (`403`) | Không thực thi do exception tại dòng `98` nhảy vào `catch` |

---

## 4. Luồng Request / Response thực tế

1. `tests/setup_test_db.js` gọi `init('vamos_store_test_db')` (`database/init_mssql.js:295-300`): tìm thấy `admin@vamos.vn` đã tồn tại từ `2026-11-26T08:58:09.060Z` nên in `"Admin account (admin@vamos.vn) already exists. Preserving existing account and credentials."` và **không cập nhật `password_hash`**.
2. `tests/test_phase1_role_separation.js` chạy `req('/auth/login')` (`GET`):
   - `express-session` + `csrfMiddleware` (`src/middlewares/csrf.middleware.js:14-19`) tạo session guest và `_csrf` token, trả `Set-Cookie: vamos_sid=...` và form HTML có `<input type="hidden" name="_csrf" value="...">`.
3. Test chạy `req('/auth/login', { method: 'POST', headers: { Cookie: initialCookie }, ... })` với `redirect: 'manual'`, `Content-Type: application/x-www-form-urlencoded`, và body gồm 3 field khớp chính xác với `login.pug` + `postLogin`:
   - `email = 'admin@vamos.vn'`
   - `password = getTestAdminPassword()` (từ `process.env.ADMIN_DEFAULT_PASSWORD`)
   - `_csrf = csrfToken`
4. Middleware chain trước `postLogin`:
   - `csrfMiddleware` (`src/middlewares/csrf.middleware.js:28-30`): khi `NODE_ENV === 'test'` và không có `_testCsrfEnforce`, cho đi qua (và khi không bypass thì `Cookie` + `_csrf` cũng khớp; lỗi CSRF nếu xảy ra trả HTTP `403`, không phải `200`).
   - `requireGuest` (`src/middlewares/auth.middleware.js:258-272`): `req.session.user` chưa tồn tại (session guest), gọi `next()` (nếu có user sẽ trả `302`, không phải `200`).
5. Bên trong `AuthController.postLogin()` (`src/controllers/auth.controller.js:52-159`):
   - Dòng `57` (`!email || !password`): Không kích hoạt vì `adminEmail = 'admin@vamos.vn'` và `getTestAdminPassword()` throw nếu chuỗi rỗng.
   - Dòng `69` (`!isValidEmail('admin@vamos.vn')`): Không kích hoạt vì `'admin@vamos.vn'` khớp `EMAIL_REGEX` (`src/utils/validator.js:6`).
   - Dòng `79` (`userRes.recordset.length === 0`): Không kích hoạt vì DB có bản ghi `id = 1, email = 'admin@vamos.vn'`.
   - Dòng `89` (`user.status === 'locked'`): Không kích hoạt vì DB có `status = 'active'`.
   - **Dòng `98-106` (`!isMatch`):** `bcrypt.compare(password, user.password_hash)` trả `false` → `res.render('pages/auth/login', { error_msg: 'Email hoặc mật khẩu không chính xác.', ... })` → **HTTP `200`**.

---

## 5. Root Cause có bằng chứng Source & Database

- **Root Cause trực tiếp:** **Credential Mismatch** giữa giá trị `ADMIN_DEFAULT_PASSWORD` mà người dùng cung cấp trong phiên test hiện tại (`2026-11-28`) với `password_hash` của bản ghi `admin@vamos.vn` đã tồn tại từ lần seed trước đó (`2026-11-26T08:58:09.060Z`) trong `vamos_store_test_db`.
- **Nguyên nhân cơ chế:** `database/init_mssql.js:296-300` chỉ seed password cho `admin@vamos.vn` **một lần duy nhất khi bảng chưa có dòng `admin@vamos.vn`**, và luôn giữ nguyên `password_hash` cũ ở mọi lần chạy lại `setup_test_db.js` (`"Preserving existing account and credentials"`). Khi `ADMIN_DEFAULT_PASSWORD` được nhập mới hoặc khác với mật khẩu lúc khởi tạo DB ban đầu, `setup_test_db.js` báo thành công nhưng DB vẫn giữ hash cũ, dẫn đến `bcrypt.compare` trong `AuthController.postLogin()` trả `false` và render lại form đăng nhập HTTP `200`.

---

## 6. Phân loại vấn đề

| Loại nguyên nhân | Kết luận | Giải thích có bằng chứng |
|---|---|---|
| **Credential Mismatch (Test DB vs Env Secret)** | **ĐÚNG — NGUYÊN NHÂN GỐC** | `admin@vamos.vn` tạo từ `2026-11-26T08:58:09.060Z`; `init_mssql.js:297-300` bảo toàn `password_hash` cũ không đối chiếu lại với `ADMIN_DEFAULT_PASSWORD` hiện tại. |
| **Test Configuration** | **LIÊN QUAN GIÁN TIẾP** | `tests/setup_test_db.js` không có cơ chế đồng bộ mật khẩu test Admin trong `vamos_store_test_db` khi `ADMIN_DEFAULT_PASSWORD` thay đổi giữa các phiên local. Bản thân `test_phase1_role_separation.js` truyền đúng email, field và cookie. |
| **CSRF / Session / Cookie** | **LOẠI TRỪ** | Lỗi CSRF trả `403`, `requireGuest` trả `302`; cùng mẫu request (`fetch` manual + `vamos_sid` + `_csrf`) đã pass 10/10 ở `tests/test_auth_flow.js` chạy ngay trước `test_phase1`. |
| **Application Bug (`postLogin` / Auth / Validator / Redirect)** | **LOẠI TRỪ** | `postLogin` trả HTTP `200` khi `!isMatch` là hành vi SSR đúng thiết kế để hiển thị lỗi `'Email hoặc mật khẩu không chính xác.'`, và redirect `302 -> /admin/dashboard` khi `user.role === 'ADMIN'` tại dòng `144-149`. |

---

## 7. Phạm vi ảnh hưởng

Toàn bộ các suite sử dụng `getTestAdminPassword()` để đăng nhập hoặc so khớp hash với `admin@vamos.vn` trong `vamos_store_test_db` đều bị ảnh hưởng nếu mật khẩu env không khớp hash ngày `2026-11-26`:
1. [`tests/test_phase1_role_separation.js`](../../tests/test_phase1_role_separation.js#L94-L98) — fail tại `ROLE-ERR` (`200 !== 302`).
2. [`tests/test_phase5_functional.js`](../../tests/test_phase5_functional.js#L131) — `loginUser(server, 'admin@vamos.vn', getTestAdminPassword())`.
3. [`tests/test_phase6_data_integrity.js`](../../tests/test_phase6_data_integrity.js#L36) — `loginAdmin(server)` với `admin@vamos.vn`.
4. [`tests/test_phase7_browser_matrix.js`](../../tests/test_phase7_browser_matrix.js#L153) — Playwright admin login vào `/admin/dashboard`.
5. [`tests/test_wishlist_server.js`](../../tests/test_wishlist_server.js#L298) — admin role isolation test.
6. [`tests/regression_suite.js`](../../tests/regression_suite.js#L111-L112) — kiểm tra trực tiếp `bcrypt.compare(adminPassword, admin.password_hash)` (`AUTH-02`).
7. [`tests/test_responsive_qa.js`](../../tests/test_responsive_qa.js#L252) — bước Admin Context đăng nhập `admin@vamos.vn`.

*(Lưu ý: `tests/test_migration_schema_parity.js` không bị ảnh hưởng vì tự tạo DB test sạch mới/upgrade riêng với password tạm khi `ADMIN_DEFAULT_PASSWORD` chưa có.)*

---

## 8. Đề xuất sửa tối thiểu (Chờ phê duyệt)

> **Nguyên tắc an toàn:** Tuyệt đối **không** sửa `database/init_mssql.js` để ghi đè `password_hash` trên `vamos_store_db` (dev) hay production — hành vi `"Preserving existing account and credentials"` trong `init_mssql.js` là đúng chuẩn bảo vệ môi trường thật.

### Phương án A — Không sửa code (Khuyến nghị ưu tiên nếu giữ nguyên mật khẩu cũ)
- Export đúng giá trị `ADMIN_DEFAULT_PASSWORD` đã dùng lúc seed `vamos_store_test_db` ngày `2026-11-26` vào phiên PowerShell khi chạy `npm.cmd run test:all`.

### Phương án B — Sửa tối thiểu chỉ trong `tests/setup_test_db.js` (Cô lập tuyệt đối `NODE_ENV=test` & `vamos_store_test_db`)
Nếu muốn môi trường test local/CI tự đồng bộ `vamos_store_test_db` mỗi khi người dùng đổi `ADMIN_DEFAULT_PASSWORD` mới (nhưng vẫn bảo toàn tuyệt đối DB dev/prod):
- Chỉ trong [`tests/setup_test_db.js`](../../tests/setup_test_db.js) (đã có `require('./test_bootstrap')` ép `NODE_ENV = 'test'` và `vamos_store_test_db`):
  - Nếu `process.env.ADMIN_DEFAULT_PASSWORD` được cấu hình hợp lệ (đạt tối thiểu 8 ký tự và không nằm trong danh sách mật khẩu yếu như `init_mssql.js`), kiểm tra `bcrypt.compare(adminPass, row.password_hash)` cho `admin@vamos.vn` trên `vamos_store_test_db`.
  - Chỉ `UPDATE users SET password_hash = @newHash, status = 'active', role = 'ADMIN' WHERE email = 'admin@vamos.vn'` khi `!isMatch` (hoặc khi `status !== 'active'`), kèm guard Runtime DB `SELECT DB_NAME() === 'vamos_store_test_db'`.

*(Không thay đổi bất kỳ dòng nào trong `src/`, `database/init_mssql.js`, `auth.middleware.js`, `csrf.middleware.js`, hay assertions của các bài test.)*

---

## 9. Test cần chạy lại sau khi được phê duyệt

1. Nếu áp dụng Phương án A (dùng lại mật khẩu gốc `2026-11-26`) hoặc Phương án B (sau khi cập nhật `tests/setup_test_db.js`):
   - `node tests/test_phase1_role_separation.js`
   - `node tests/test_phase5_functional.js`
   - `node tests/test_phase6_data_integrity.js`
   - `node tests/test_phase7_browser_matrix.js`
   - `node tests/test_wishlist_server.js`
   - `node tests/regression_suite.js` (xác nhận `118/118`)
2. Chạy lại toàn bộ `npm.cmd run test:all` (32/32 scripts).

---

## 10. Những phần chưa thể xác minh trong lượt điều tra này

- **Giá trị `ADMIN_DEFAULT_PASSWORD` thực tế người dùng đã nhập qua `SecureString`:** Phiên agent chạy tách biệt nên `process.env.ADMIN_DEFAULT_PASSWORD` ở đây đang `UNSET`; do đó **chưa chạy tái hiện `bcrypt.compare(secureStringValue, dbHash)` hoặc đọc nguyên văn HTML response body từ lần chạy của người dùng**.
- Tuy nhiên, bằng chứng loại trừ toàn bộ các nhánh còn lại trong `postLogin` (`email`, `isValidEmail`, `user exists`, `status === 'active'`, `csrfMiddleware`, `requireGuest`) và kết quả PASS 10/10 của `tests/test_auth_flow.js` cho thấy `!isMatch` (credential mismatch với hash ngày `2026-11-26`) là cơ chế duy nhất trong mã nguồn hiện tại có thể trả HTTP `200` ở `POST /auth/login`.
