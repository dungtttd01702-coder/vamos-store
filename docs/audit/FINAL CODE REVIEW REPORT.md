# FINAL INDEPENDENT CODE REVIEW REPORT — VAMOS STORE PR #1

> **Repository:** `dungtttd01702-coder/vamos-store`  
> **Pull Request:** [PR #1 (Draft)](https://github.com/dungtttd01702-coder/vamos-store/pull/1) (`main` ← `fix/master-repair-plan`)  
> **Head SHA đã review:** `e104aaa781e5b6e6aeb24e14027cccd4d3b8e229` (58 commits kể từ `main` `b5c65d2`)  
> **Ngày review:** 14/12/2026  
> **Chế độ review:** Độc lập, **READ-ONLY** (không sửa source code, không sửa DB/`.env`/Production/SePay Live, không merge)  
> **Đánh giá cuối cùng (Verdict):** **`NO-GO`** *(Chưa đạt điều kiện merge vào `main` — giữ PR #1 ở trạng thái Draft cho đến khi khắc phục các lỗi `CRITICAL` và `HIGH` bắt buộc)*

---

## 1. Tổng hợp số lượng phát hiện theo mức độ

*(Đã loại bỏ trùng lặp giữa 4 luồng review độc lập; phân biệt rõ **Confirmed Bug**, **Potential Risk**, và **Documentation Issue**.)*

| Mức độ | Tổng số | Confirmed Bug | Potential Risk | Documentation Issue |
|---|---:|---:|---:|---:|
| **CRITICAL** | **2** | 2 | 0 | 0 |
| **HIGH** | **11** | 10 | 0 | 1 |
| **MEDIUM** | **15** | 10 | 2 | 3 |
| **LOW** | **11** | 3 | 7 | 1 |
| **Tổng cộng** | **39** | **25** | **9** | **5** |

---

## 2. Phát hiện chi tiết theo mức độ

### A. CRITICAL (Bắt buộc sửa trước khi merge — Gây crash ngay khi khởi động Production)

#### [CRIT-01] Confirmed Bug — Production workers (`loyalty-worker`, `sepay-expiration-worker`) crash-loop ngay khi khởi động do thiếu `REDIS_URL`
- **Nhóm:** 5 & 6 (Workers, Redis, Docker)
- **File & Dòng:** `docker-compose.prod.yml:84-135`, `src/config/app.config.js:49-54`, `src/workers/loyaltyWorker.js:16`, `src/jobs/expireSePayOrders.js:15`
- **Nguyên nhân:** `app.config.js:51-53` ném lỗi ngay khi nạp module nếu `NODE_ENV=production` mà thiếu `REDIS_URL`. Cả `loyaltyWorker.js` và `expireSePayOrders.js` đều `require('../config/app.config')`, nhưng hai service worker trong `docker-compose.prod.yml` đặt `NODE_ENV=production` mà **không truyền `REDIS_URL`**.
- **Cách tái hiện:** Chạy `docker compose -f docker-compose.prod.yml --env-file .env.production up` hoặc chạy `NODE_ENV=production TRUST_PROXY=false SESSION_SECRET=<32chars> node src/workers/loyaltyWorker.js` không có `REDIS_URL` → tiến trình thoát ngay với exit code `1`. *(Job C trên CI chỉ chạy `docker compose config`, chưa khởi chạy container thật.)*
- **Tác động:** Cả 2 worker crash-loop vô hạn trên Production; đơn SePay quá hạn không bao giờ tự hủy/hoàn kho (do `app` tắt in-process expiration) và chu kỳ điểm thưởng/hạng thành viên không bao giờ chạy.

#### [CRIT-02] Confirmed Bug — Container `app` crash ngay khi boot (`EACCES`) vì `USER node` không có quyền tạo `/app/src/public/uploads/reviews`
- **Nhóm:** 6 (Docker, Production Config)
- **File & Dòng:** `Dockerfile:29-32`, `src/middlewares/upload.middleware.js:7-10`, `src/routes/index.js:13`, `docker-compose.prod.yml:37-83`
- **Nguyên nhân:** `COPY --from=builder /app/src ./src` trong `Dockerfile` tạo `/app/src/public` thuộc sở hữu `root:root` (`0755`), sau đó chuyển sang `USER node`. Khi `node server.js` khởi động, `upload.middleware.js:7-10` chạy đồng bộ `fs.mkdirSync('/app/src/public/uploads/reviews', { recursive: true })` → lỗi `EACCES`. Ngoài ra `docker-compose.prod.yml` chưa mount persistent volume cho `/app/src/public/uploads`.
- **Cách tái hiện:** Build `Dockerfile` và chạy `node server.js` dưới `USER node` → crash ngay với `EACCES: permission denied, mkdir '/app/src/public/uploads'`. *(Job B trên CI chỉ kiểm tra `fs.existsSync('/app/src/public/css/style.css')`, chưa boot `src/app.js`.)*
- **Tác động:** Container web `app` không thể khởi động trong Docker Production; nếu có tạo sẵn thư mục bằng root thì mọi thao tác upload ảnh đánh giá vẫn lỗi `EACCES` và ảnh bị mất mỗi lần recreate container.

---

### B. HIGH (Bắt buộc sửa trước khi merge)

#### [HIGH-01] Confirmed Bug — Stored XSS qua `!{JSON.stringify(...)}` trong thẻ `<script>` tại trang chi tiết sản phẩm (không có CSP)
- **Nhóm:** 7 (Frontend, Security)
- **File & Dòng:** `src/views/pages/products/detail.pug:441-449`, `src/app.js:43-54`
- **Nguyên nhân:** `window.PRODUCT_DATA` nội suy `product.name`, `product.product_code`, `product.variants` bằng `!{JSON.stringify(...)}` không escape ký tự `<` (`</script>`), đồng thời `src/app.js` chưa thiết lập `Content-Security-Policy`.
- **Cách tái hiện:** Tạo/sửa sản phẩm có tên chứa `</script><script>alert(1)</script>` → mở `/products/<slug>` → trình duyệt đóng thẻ `<script>` và thực thi mã JS độc hại (có thể đọc `window.CSRF_TOKEN`).
- **Tác động:** Stored XSS trên trang sản phẩm, có thể đánh cắp CSRF token và thực thi hành động trái phép dưới quyền người dùng/admin.

#### [HIGH-02] Confirmed Bug — Nút xóa 1-click trên `/account/wishlist` bị lỗi HTTP 403 CSRF ngoài môi trường `test`
- **Nhóm:** 7 & 1 (Frontend, CSRF)
- **File & Dòng:** `src/views/pages/account/wishlist.pug:146-153`, `src/middlewares/csrf.middleware.js:28-39`
- **Nguyên nhân:** `removeWishlistItem(productId)` gọi `fetch('/api/wishlist/toggle', { method: 'POST', ... })` nhưng **thiếu header `X-CSRF-Token`**. Lỗi bị che trong test tự động vì `csrfMiddleware` bỏ qua khi `NODE_ENV=test`.
- **Cách tái hiện:** Chạy ở `development`/`production`, đăng nhập Customer có wishlist → vào `/account/wishlist` → bấm bỏ lưu → server trả `403 Forbidden`.
- **Tác động:** Tính năng xóa sản phẩm yêu thích tại `/account/wishlist` hỏng hoàn toàn ở môi trường thật.

#### [HIGH-03] Confirmed Bug — `idempotency_key` do client gửi khi đổi voucher không gắn scope người dùng, cho phép đầu độc key hệ thống
- **Nhóm:** 5 (VAMOS CLUB, Loyalty)
- **File & Dòng:** `src/controllers/loyalty.controller.js:51-60`, `src/services/loyalty.service.js:306, 394, 450-463, 738-747`, `src/jobs/processLoyaltyCycle.js:356-362`, `database/mssql_schema.sql:608-610`
- **Nguyên nhân:** `point_transactions` dùng unique index toàn cục `uq_point_tx_idempotency(idempotency_key)`. `postRedeemVoucher` nhận nguyên `Idempotency-Key` từ client và ghi thẳng vào bảng mà không thêm prefix theo user (`REDEEM_U<userId>_`).
- **Cách tái hiện:** User có đủ điểm gửi `POST /account/rewards/redeem` với header `Idempotency-Key: EXP_BATCH_42` hoặc `ORDER_PURCHASE_105`.
- **Tác động:** Chặn vĩnh viễn việc hết hạn batch điểm `#42` (gây `[INVARIANT VIOLATION]` làm loyalty worker bị `degraded`), hoặc khiến đơn hàng `#105` / đánh giá của người khác nhận `0` điểm do bị hiểu nhầm là idempotent; gây lỗi SQL `2601` khi 2 user dùng chung key.

#### [HIGH-04] Confirmed Bug — Đơn `BANK_TRANSFER` chưa thanh toán (`UNPAID`) có thể bị Admin chuyển sang `CONFIRMED`/`PROCESSING`/`SHIPPING` và kẹt vĩnh viễn
- **Nhóm:** 3 & 4 (Orders, SePay)
- **File & Dòng:** `src/services/order.service.js:11-18, 714, 774, 864-902`, `src/controllers/admin.controller.js:189-194`
- **Nguyên nhân:** `updateOrderStatusByAdmin()` chỉ chặn `BANK_TRANSFER` + `UNPAID` khi `newStatus === 'COMPLETED'` (L890), không chặn ở `CONFIRMED`/`PROCESSING`/`SHIPPING`.
- **Cách tái hiện:** Admin chuyển đơn `BANK_TRANSFER` đang `PENDING/UNPAID` sang `CONFIRMED` → worker hết hạn bỏ qua (chỉ quét `PENDING`) → chuyển tiếp sang `PROCESSING`/`SHIPPING` → không thể `CANCELLED` (bị ma trận trạng thái cấm) cũng không thể `COMPLETED` (bị L890 cấm).
- **Tác động:** Đơn chưa trả tiền vượt qua cơ chế tự hủy, giữ kho/voucher vô hạn hoặc rơi vào trạng thái ngõ cụt không thể kết thúc.

#### [HIGH-05] Confirmed Bug — Nguy cơ Deadlock (SQL 1205) do không sắp xếp thứ tự khóa `product_variants` và đảo thứ tự khóa `vouchers` ↔ `product_variants`
- **Nhóm:** 2 & 3 (Transactions, Orders, Inventory)
- **File & Dòng:** `src/services/order.service.js:236-253, 273-300, 325-341, 514-528, 567-592`
- **Nguyên nhân:** (1) `createOrder()` và `_executeCancellation()` không `ORDER BY variant_id ASC` trước khi khóa từng dòng `product_variants WITH (UPDLOCK, ROWLOCK)`. (2) `createOrder()` khóa `vouchers` trước rồi `product_variants`, trong khi `_executeCancellation()` khóa `product_variants` trước rồi `vouchers` (đảo khóa AB-BA).
- **Cách tái hiện:** Hai checkout đồng thời chứa các variant `[V1, V2]` ngược thứ tự, hoặc 1 checkout dùng voucher `X` + variant `V1` chạy song song với lệnh hủy/hết hạn đơn chứa voucher `X` + variant `V1`.
- **Tác động:** SQL Server hủy transaction bằng Error `1205` (deadlock victim) và không có cơ chế retry.

#### [HIGH-06] Confirmed Bug — `sepay-expiration-worker` kế thừa HTTP `HEALTHCHECK` cổng 3000 từ `Dockerfile` (luôn ở trạng thái `unhealthy`)
- **Nhóm:** 6 (Docker)
- **File & Dòng:** `docker-compose.prod.yml:84-105`, `Dockerfile:36-37`, `src/workers/sepayExpirationWorker.js:1-106`
- **Nguyên nhân:** `sepay-expiration-worker` không ghi đè `healthcheck:` trong `docker-compose.prod.yml` và không chạy HTTP server cổng 3000, nên probe `/health/live` kế thừa từ `Dockerfile` luôn lỗi `ECONNREFUSED`.
- **Cách tái hiện:** Chạy container `sepay-expiration-worker` từ `docker-compose.prod.yml` → Docker đánh dấu `unhealthy` sau `start_period + 3 retries`.
- **Tác động:** Cảnh báo lỗi giả liên tục trên hệ thống giám sát / orchestrator.

#### [HIGH-07] Confirmed Bug — Tách biệt vai trò Admin/Customer chưa triệt để trên `/cart` và khi Admin đăng nhập
- **Nhóm:** 1 (Auth, RBAC)
- **File & Dòng:** `src/controllers/cart.controller.js:539-681`, `src/routes/cart.routes.js:12-20`, `src/controllers/auth.controller.js:260-278`
- **Nguyên nhân:** `updateItem`, `clearCart`, `removeItem` thiếu kiểm tra chặn `user.role === 'ADMIN'`; đồng thời `AuthController.postLogin` (L260–278) vẫn tạo bản ghi `carts` và gộp `guestCart` vào DB cho tài khoản `ADMIN`.
- **Cách tái hiện:** Guest thêm hàng vào giỏ rồi đăng nhập bằng tài khoản `ADMIN` → tạo row `carts`/`cart_items` cho Admin; Admin gọi `POST /cart/update|remove|clear` vẫn thực thi thay vì bị chặn.
- **Tác động:** Vi phạm nguyên tắc tách biệt hoàn toàn vai trò Admin/Customer; làm bẩn dữ liệu giỏ hàng khách.

#### [HIGH-08] Confirmed Bug — Thiếu rate limiting chống brute-force ở tầng ứng dụng cho `/auth/login` và `/auth/register`
- **Nhóm:** 1 (Auth, Security)
- **File & Dòng:** `src/routes/auth.routes.js:7-12`, `src/controllers/auth.controller.js:209-311`, `src/middlewares/rateLimit.middleware.js:50-68`
- **Nguyên nhân:** `rateLimit.middleware.js` chỉ có `voucherLimiter` và `redeemLimiter`; `/auth/login` và `/auth/register` không gắn rate limiter ở Express (chỉ phụ thuộc vào cấu hình Nginx mẫu bên ngoài).
- **Cách tái hiện:** Gửi liên tục `POST /auth/login` tới bất kỳ email nào → mọi request đều chạy `bcrypt.compare` không bị giới hạn `429`.
- **Tác động:** Dễ bị tấn công dò mật khẩu / credential stuffing và cạn kiệt CPU do `bcrypt.compare` nếu không có hoặc bị cấu hình sai ở lớp proxy.

#### [HIGH-09] Confirmed Bug — `db-guard.js` khai báo `ALLOWED_PROD_DATABASES` nhưng không thực thi allowlist (kể cả nhánh `allowMasterAdmin`)
- **Nhóm:** 2 (Database Guard)
- **File & Dòng:** `src/config/db-guard.js:44-48, 134-141, 212-242`
- **Nguyên nhân:** `ALLOWED_PROD_DATABASES` được export nhưng không hề được kiểm tra trong `validateDatabaseConnection()`. Khi `DB_PROD_NAME` chưa đặt ở `production`, bất kỳ tên DB nào không chứa `test` đều lọt qua; khi `ALLOW_PRODUCTION_INIT=true` với `allowMasterAdmin`, `targetDatabase: 'vamos_store_test_db'` cũng lọt qua.
- **Cách tái hiện:** Gọi `validateDatabaseConnection({ database: 'rogue_db' }, 'production')` (không có `DB_PROD_NAME`) → trả về `true`.
- **Tác động:** Phá vỡ cam kết fail-closed zero-wildcard allowlist ở môi trường Production.

#### [HIGH-10] Confirmed Bug — Race condition trong `database.js` `getPool()` trả về pool trước khi hoàn tất xác minh `SELECT DB_NAME()`
- **Nhóm:** 2 (Database)
- **File & Dòng:** `src/config/database.js:12-47`
- **Nguyên nhân:** `getPool()` gán `pool = await sql.connect(config.db)` ở L22 trước khi kiểm tra `SELECT DB_NAME()` ở L25–34 và không dùng `poolPromise` singleton.
- **Cách tái hiện:** Hai request đồng thời gọi `getPool()` lúc khởi động lạnh → request 2 nhận `pool` chưa qua bước xác minh `DB_NAME()`.
- **Tác động:** Có thể bỏ qua lớp phòng thủ kiểm tra đúng DB khi cold-start đồng thời hoặc gây lỗi đóng pool đột ngột.

#### [HIGH-11] Documentation Issue — Lệch lớn giữa tài liệu đã commit trong PR #1 (`HEAD e104aaa`) và working tree
- **Nhóm:** 8 (Docs, ERD, Data Dictionary)
- **File & Dòng:** `HEAD:README.md` (vẫn ghi 19 bảng, 35/36 Pug), `HEAD:docs/BAO_CAO_CSDL/DATA_DICTIONARY.md` (vẫn ghi 28 bảng / 9 migrations), `HEAD:docs/BAO_CAO_CSDL/diagrams/source/ERD_TOAN_HE_THONG_DAY_DU.puml` (28 thực thể, thiếu `sepay_transactions`). Các bản cập nhật mới hơn đang nằm ở working tree chưa commit.
- **Tác động:** Nếu merge PR #1 ở `e104aaa`, nhánh `main` sẽ chứa `README.md`, Data Dictionary và ERD lạc hậu, mâu thuẫn trực tiếp với `database/mssql_schema.sql` (29 bảng, 10 migrations) và `docs/PR_1_DESCRIPTION.md`.

---

### C. MEDIUM (Nên sửa trước hoặc ngay sau khi mở Review)

| Mã | Loại | File & Dòng | Tóm tắt & Tác động |
|---|---|---|---|
| **MED-01** | Confirmed Bug | `src/services/order.service.js:75, 208-226, 377-413`; `sepay.service.js:158-161` | Đơn giảm giá 100% (`totalAmount === 0`) vẫn cho chọn `BANK_TRANSFER`, sau đó `generateQrUrl()` báo lỗi `amt <= 0` khiến đơn không thể thanh toán và tự hủy sau 15 phút. |
| **MED-02** | Confirmed Bug | `src/services/order.service.js:584-591` | `_executeCancellation()` đặt `voucher_redemptions.status = 'AVAILABLE'` mà thiếu `AND status = 'USED'`, có thể khôi phục nhầm voucher đã bị `REVOKED`/`EXPIRED`. |
| **MED-03** | Confirmed Bug | `src/services/sepay.service.js:420-437, 548-593` | Replay đối soát giao dịch từng `NO_PAYMENT_CODE` không kiểm tra khớp lại `transfer_amount`/`account_number` gốc và không cập nhật cột sổ cái (`transfer_amount`, `raw_payload`) khi đổi sang `PROCESSED`. |
| **MED-04** | Confirmed Bug | `src/controllers/cart.controller.js:212, 415, 586-612, 670` | `Number.parseInt(productId/itemId, 10)` không kiểm tra `NaN` → truyền `NaN` vào `mssql` gây HTTP 500 thay vì 400. |
| **MED-05** | Confirmed Bug | `src/controllers/product.controller.js:44`, `product.repository.js:68, 91` | `GET /products?page=-1` truyền `OFFSET` âm vào MSSQL gây HTTP 500 công khai. |
| **MED-06** | Confirmed Bug | `src/views/pages/auth/login.pug:37`, `src/routes/auth.routes.js:1-18` | Link `"Quên mật khẩu?"` (`/auth/forgot-password`) trả về HTTP 404 (chưa có route/controller dù schema có `password_reset_tokens`). |
| **MED-07** | Potential Risk | `src/middlewares/csrf.middleware.js:8-11, 35` | Fail-open (`if (!req.session) return next()`) khi session không nạp được; so sánh token bằng `!==` thay vì `crypto.timingSafeEqual`. |
| **MED-08** | Confirmed Bug | `server.js:50-72`, `nginx.vamos-store.conf:13`, `docker-compose.prod.yml:44` | `server.close()` không gọi `server.closeIdleConnections()`, bị giữ bởi Nginx `keepalive 32` vượt quá `stop_grace_period: 30s` khiến Docker gửi `SIGKILL` bỏ qua đóng Redis/SQL pool. |
| **MED-09** | Confirmed Bug | `src/config/redis-session.js:29-40` | `reconnectStrategy` bỏ cuộc vĩnh viễn sau 20 lần (~39 giây, `REDIS_RECONNECT_EXHAUSTED`), khiến web app lỗi `500`/`503` mãi mãi sau sự cố Redis > 40s cho đến khi restart tay; thiếu `disableOfflineQueue`. |
| **MED-10** | Confirmed Bug | `src/jobs/expireSePayOrders.js:24-30`, `sepayExpirationWorker.js:88-92` | `lockPool` không gắn listener `'error'` (có thể crash tiến trình khi SQL Server reset socket); worker thoát trên `SIGTERM` không gọi `closePool()`. |
| **MED-11** | Confirmed Bug | `deploy/production/nginx.vamos-store.conf:46` vs `upload.middleware.js:120-123` | Nginx giới hạn `client_max_body_size 10M` trong khi backend cho upload tối đa 5 ảnh × 5 MB = 25 MB → trả `413` với đánh giá hợp lệ nhiều ảnh. |
| **MED-12** | Confirmed Bug | `src/controllers/home.controller.js:81-99` | Protocol-relative Open Redirect tại `GET /set-locale/en` khi `Referrer: //evil.com` vượt qua `ref.startsWith('/')`. |
| **MED-13** | Confirmed Bug | `src/views/partials/header.pug:45`, `cart/index.pug`, `checkout/payment.pug`, `main.js:1794`, `layouts/main.pug:3` | Dark Mode bị vỡ trên header sticky (inline white background) và trang Cart/Payment; nút submit SePay trên `/checkout` bị `main.js:1794` ghi đè chữ `"Đang xác nhận đơn hàng COD..."`; `main.pug` hardcode `lang="vi"` và Cart/Payment chưa dịch i18n. |
| **MED-14** | Potential Risk | `src/services/order.service.js:502, 665, 930` (và 8 vị trí khác) | Gọi trần `await transaction.rollback()` trong `catch` không bọc `try/catch`, có thể ném lỗi phụ che mất lỗi gốc khi SQL Server đã tự abort transaction. |
| **MED-15** | Documentation Issue | `docs/SEPAY_PRODUCTION_CONFIGURATION_GUIDE.md:21,37,58`; `docs/PR_1_DESCRIPTION.md:16`; `docs/SEPAY_AUTONOMOUS_EXECUTION_PLAN.md:15,25,31-34`; `docs/SEPAY_FINAL_PRODUCTION_READINESS.md:26-27`; `docs/BAO_CAO_CSDL/*.md` | (1) Sai chi tiết kỹ thuật so với code thật: ghi `UX_orders_payment_code` & `NVARCHAR(50)` (thật: `uq_orders_payment_code` & `NVARCHAR(32)`), ghi HSTS `31536000` & `DENY` & `Permissions-Policy` (thật: `15552000`, `SAMEORIGIN`, không có `Permissions-Policy`). (2) Còn thông tin máy cục bộ (`ADMIN\Admin`, CPU/RAM/PIDs) và mã giao dịch sự cố cũ trong các file `docs/SEPAY_*.md` đã commit. (3) Nhiều file trong `docs/BAO_CAO_CSDL/` & ảnh ERD PNG vẫn ở mốc 28 bảng. |

---

### D. LOW (Cải thiện chất lượng & vệ sinh mã nguồn)

1. **[LOW-01] Confirmed Bug** (`src/services/review.service.js:6-13` vs `loyalty.service.js:8-19`): `review.service.js` chỉ giữ 6/10 `ALLOWED_QUICK_TAGS`, làm mất +100 điểm thưởng cho 4 tag hợp lệ (`'Đi đúng size'`, `'Chuẩn size'`, `'Rất êm chân'`, `'Êm chân'`).
2. **[LOW-02] Confirmed Bug** (`src/controllers/admin.controller.js:439-498`): `postEditProduct` thiếu kiểm tra `name`/`base_price`/`sale_price` và không bọc transaction.
3. **[LOW-03] Confirmed Bug** (`src/views/layouts/main.pug:57` + 10 child views; `checkout/index.pug:358`): Lồng 2 thẻ `<main>` trái chuẩn HTML5 landmark; typo class `py-2.rounded-lg` (dấu chấm thay vì khoảng trắng).
4. **[LOW-04] Potential Risk** (`src/controllers/auth.controller.js:243-258`; `cart.controller.js`): Kiểm tra `user.status === 'locked'` trước `bcrypt.compare` gây lộ trạng thái khóa tài khoản; `/cart` không kiểm tra `users.status`.
5. **[LOW-05] Potential Risk** (`src/controllers/auth.controller.js:17-53`): `resolveTestLoginFiller()` thiếu kiểm tra loopback/DB cục bộ như `resolveTestAdminLoginFiller()`.
6. **[LOW-06] Potential Risk** (`src/services/order.service.js:239-240, 338`; `cart.controller.js:593-600`): TOCTOU trạng thái `active` của variant/product khi checkout và thiếu kiểm tra `active` ở `updateItem`.
7. **[LOW-07] Potential Risk** (`src/config/app.config.js:67,107,127`; `sepayExpirationWorker.js:55`): Chuẩn hóa `NODE_ENV` không đồng nhất (`.trim().toLowerCase()` vs `=== 'test'`).
8. **[LOW-08] Potential Risk** (`src/jobs/expireSePayOrders.js:24-30, 103-109`): Dùng chung `lockPool` (`max: 1`) cho cả `sp_getapplock` và transaction nghiệp vụ.
9. **[LOW-09] Potential Risk** (`src/routes/index.js:33-40`; `nginx.vamos-store.conf:83-90`): Route `/health` cũ đi qua session/CSRF và không bị Nginx chặn; Nginx `/health/(live|ready)` chưa cho phép IPv6 `::1`.
10. **[LOW-10] Potential Risk** (`src/routes/health.routes.js:51-55`; `loyaltyScheduler.service.js:144,264`; `review.service.js:170-180`): Probe DB và Redis chạy tuần tự (tối đa `2x timeout`); `lastErrorSummary` ở cổng `:3100` chưa sanitize; lỗi trùng review đồng thời trả raw SQL message ra HTTP 400.
11. **[LOW-11] Documentation Issue** (`database/mssql_schema.sql:4,8,13,806`): Comment đầu file vẫn ghi `"28 bảng thực thể sau Migrations 001–008"` dù DDL và `SnapshotVersions` đã cập nhật đủ tới Migration `010` (29 bảng).

---

## 3. Các vùng đã xác minh AN TOÀN (Verified Clean)
- **SQL Injection:** Không phát hiện lỗ hổng SQLi có thể khai thác (toàn bộ `ORDER BY` dùng allowlist tĩnh, `LIKE` dùng tham số hóa, DDL động trong migrations dùng `QUOTENAME()`/`REPLACE`).
- **SePay Webhook Raw Body, HMAC & Race PAID vs CANCELLED:** `/webhook` mount trước `express.json()`/session/CSRF với `express.raw()`; dùng `crypto.timingSafeEqual` cho HMAC & API key; `UPDLOCK, ROWLOCK` + filtered unique index `uq_sepay_transactions_order_processed` ngăn thanh toán/hủy trùng.
- **Session Fixation & Production Guard cơ bản:** Tái tạo session ID khi login/register; chặn `MemoryStore`, `TRUST_PROXY=true`, thiếu `SESSION_SECRET`.
- **Voucher Concurrency (`order.service.js`):** Khóa `vouchers WITH (UPDLOCK, ROWLOCK)` + `UQ_voucher_user_usage` + `WHERE used_count < usage_limit`.
- **Migrations `001`–`010`:** Idempotent, non-destructive, có checksum SHA-256 và `sp_getapplock`.

---

## 4. Phạm vi đã review & chưa review

- **Đã review trực tiếp trong source code:**
  - Nhóm 1–2: `src/app.js`, `src/config/{app.config,database,db-guard}.js`, toàn bộ `src/middlewares/`, `src/routes/`, `auth.controller.js`, `admin.controller.js`, `account.controller.js`, `cart.controller.js`, `product.controller.js`, `product.repository.js`, `database/init_mssql.js`, `database/migrations/001–010`, `database/mssql_schema.sql`.
  - Nhóm 3–4: `order.service.js`, `cart.controller.js`, `checkout.controller.js`, `sepay.controller.js`, `sepay.service.js`, `expireSePayOrders.js`, `sepayExpirationWorker.js`, `webhook.routes.js`.
  - Nhóm 5–6: `loyalty.service.js`, `review.service.js`, `loyaltyScheduler.service.js`, `loyalty.controller.js`, `upload.middleware.js`, `processLoyaltyCycle.js`, `loyaltyWorker.js`, `healthServer.js`, `server.js`, `redis-session.js`, `health.routes.js`, `Dockerfile`, `.dockerignore`, `docker-compose.prod.yml`, `.env.production.example`, `nginx.vamos-store.conf`, `.github/workflows/production-readiness.yml`.
  - Nhóm 7–8: 44 template Pug (đọc sâu các trang chính + quét toàn bộ cho `!=`/`!{`/`<script>`/`<main>`), `src/public/js/main.js`, `src/public/css/input.css`, `i18n.middleware.js`, `home.controller.js`, `docs/PR_1_DESCRIPTION.md`, `docs/SEPAY_*.md`, `docs/BAO_CAO_CSDL/*`, `README.md`, metadata `report/ASM/FINAL/`.
- **Chưa review sâu / ngoài phạm vi tĩnh:**
  - `src/jobs/backfillLoyaltyHistory.js` (script backfill thủ công).
  - Nội dung nhị phân bên trong các file `.docx`/`.pdf` (chỉ kiểm tra metadata & đối chiếu với file nguồn Markdown/audit).
  - Không chạy container `docker compose up` thật trên môi trường Production (máy local Windows 10 `19041.264` không có Docker CLI).

---

## 5. Danh sách lỗi BẮT BUỘC sửa trước khi merge PR #1
1. **`CRIT-01`:** Sửa `app.config.js` / `docker-compose.prod.yml` để worker Production không yêu cầu `REDIS_URL` (hoặc cấp cấu hình rõ ràng), đảm bảo cả 2 worker khởi động thành công khi `NODE_ENV=production`.
2. **`CRIT-02`:** Trong `Dockerfile`, tạo sẵn `/app/src/public/uploads/reviews` và `chown -R node:node /app/src/public/uploads` trước `USER node`, đồng thời thêm persistent volume trong `docker-compose.prod.yml`; bổ sung bước smoke test `node -e "require('./src/app')"` vào CI Job B.
3. **`HIGH-01`:** Escape `<` (`\u003c`) khi nhúng JSON vào `<script>` trong `src/views/pages/products/detail.pug:444-448` (hoặc truyền qua `data-*` attribute / `application/json` script tag).
4. **`HIGH-02`:** Gửi header `'X-CSRF-Token': window.CSRF_TOKEN` trong `removeWishlistItem()` tại `src/views/pages/account/wishlist.pug:149-153`.
5. **`HIGH-03`:** Gắn namespace theo người dùng (`REDEEM_U${userId}_${rawKey}`) cho `idempotency_key` do client gửi ở `loyalty.controller.js` / `loyalty.service.js`.
6. **`HIGH-04`:** Chặn Admin chuyển đơn `BANK_TRANSFER` đang `UNPAID` sang `CONFIRMED`/`PROCESSING`/`SHIPPING` trong `updateOrderStatusByAdmin()`.
7. **`HIGH-05`:** Sắp xếp `variant_id ASC` trước khi khóa `product_variants` và thống nhất thứ tự khóa (`vouchers` → `product_variants`) giữa `createOrder()` và `_executeCancellation()`.
8. **`HIGH-06`:** Tắt hoặc thay `healthcheck:` phù hợp cho `sepay-expiration-worker` trong `docker-compose.prod.yml`.
9. **`HIGH-07`:** Bổ sung chặn `ADMIN` trên `cart.controller.js` (`updateItem`, `clearCart`, `removeItem`) và bỏ tạo/gộp cart cho `ADMIN` trong `auth.controller.js:postLogin`.
10. **`HIGH-08`:** Bổ sung rate limiter ứng dụng cho `/auth/login` và `/auth/register`.
11. **`HIGH-09` & `HIGH-10`:** Thực thi `ALLOWED_PROD_DATABASES` trong `db-guard.js` (kể cả `allowMasterAdmin`) và dùng `poolPromise` singleton chờ xong `SELECT DB_NAME()` trong `database.js`.
12. **`HIGH-11`:** Quyết định rõ và đồng bộ `README.md`, `DATA_DICTIONARY.md`, `ERD_TOAN_HE_THONG_DAY_DU.puml` vào PR #1 (cùng sửa các sai lệch kỹ thuật `MED-15`).

---

## 6. Bằng chứng kiểm thử hiện có & Giới hạn xác minh
- **Bằng chứng CI trên `e104aaa`:** 16/16 checks PASS trên GitHub Actions (`Production Readiness CI` 4/4, `VAMOS STORE CI` 2/2, `Advanced Testing CI/CD` 1/1, `SonarCloud Quality Gate` `OK` / Security Rating `A`, `Code Scanning` 0 new alerts).
- **Giới hạn xác minh:** CI chưa boot thực tế `docker compose -f docker-compose.prod.yml up` (nên bỏ lọt `CRIT-01`, `CRIT-02`, `HIGH-06`); `csrfMiddleware` tắt trong `NODE_ENV=test` (nên bỏ lọt `HIGH-02`); chưa có kiểm thử XSS/Fuzz cho Pug detail page (`HIGH-01`) và chưa kiểm chứng hạ tầng Production/SePay LIVE thật.

---

## 7. Đánh giá cuối cùng & Trạng thái khắc phục (Cập nhật sau PLAN 00 → PLAN 08)

### Trạng thái toàn bộ các lỗi `CRITICAL` & `HIGH` (**13/13 CLOSED**)
| Mã | Mức độ | Trạng thái hiện tại | Bằng chứng |
|---|---|---|---|
| **CRIT-01** | CRITICAL | **CLOSED (Phase 1)** | `a8105e1` — Worker `REDIS_URL` + `vamos_internal`, verified trong Job B & Job C |
| **CRIT-02** | CRITICAL | **CLOSED (Phase 1)** | `a8105e1` — `Dockerfile` `chown node:node` (`0755`) + named volume `review_uploads`, verified trong Job B (`USER node`) |
| **HIGH-01** | HIGH | **CLOSED (Phase 1)** | `a8105e1` — `serializeSafeJson` tại `products/detail.pug`, verified `REM-01` |
| **HIGH-02** | HIGH | **CLOSED (Phase 1)** | `a8105e1` — `X-CSRF-Token` tại `account/wishlist.pug`, verified `REM-02` |
| **HIGH-06** | HIGH | **CLOSED (Phase 1.1)** | `e8edadf` — `checkSepayWorkerHealth.js` không tự khớp, verified 2 trạng thái trong Job B |
| **HIGH-03** | HIGH | **CLOSED (Phase 2A + PLAN 01)** | `33d1ae0`, `1600e91` — Scope `REDEEM_U<userId>_` + SHA-256 fallback + xung đột `409 IDEMPOTENCY_KEY_CONFLICT` khi tái sử dụng key cho reward khác, verified `P2A-01..04`, `P2A-13` |
| **HIGH-04** | HIGH | **CLOSED (Phase 2A)** | `33d1ae0`, `7c0a085` — Chặn `BANK_TRANSFER` `UNPAID` chuyển `CONFIRMED`/`PROCESSING`/`SHIPPING`/`COMPLETED` trong SQL transaction có `UPDLOCK`, verified `P2A-05..08` & `TC20` |
| **HIGH-05** | HIGH | **CLOSED (Phase 2A)** | `33d1ae0` — Thứ tự khóa toàn cục `orders -> vouchers -> product_variants (variant_id ASC)` + safe rollback, verified `P2A-09..12` |
| **HIGH-07** | HIGH | **CLOSED (Phase 2B)** | `3b0b3ac` — Chặn `ADMIN` trên `/cart/update`, `/cart/clear`, `/cart/remove` và bỏ tạo/gộp cart cho Admin tại `postLogin`, verified `P2B-01`, `test_phase1_role_separation.js` (11/11) |
| **HIGH-08** | HIGH | **CLOSED (Phase 2B)** | `3b0b3ac` — Rate limiter cho `/auth/login` (IP + account chuẩn hóa chữ thường) và `/auth/register`, verified `P2B-03` |
| **HIGH-09** | HIGH | **CLOSED (Phase 2B)** | `edeb00a` — Thực thi `ALLOWED_PROD_DATABASES` trong `db-guard.js` (cả normal & `allowMasterAdmin`), verified `P2B-04`, `test_db_guard.js` (13/13) |
| **HIGH-10** | HIGH | **CLOSED (Phase 2B)** | `edeb00a` — Single-flight `createPoolManager()` chờ hoàn tất `SELECT DB_NAME()` trước khi công bố pool, verified `P2B-05` |
| **HIGH-11** | HIGH | **CLOSED (PLAN 08)** | Đồng bộ `README.md`, `DATA_DICTIONARY.md`, `ERD_TOAN_HE_THONG_DAY_DU.puml`, `DOCUMENTATION_INDEX.md`, `docs/analysis/*`, `docs/testing/*` vào PR #1 |

### Trạng thái MEDIUM & LOW
- **MEDIUM Đã sửa (12/15):** `MED-01` (chặn `BANK_TRANSFER` tổng `0 đ`), `MED-02` (`voucher_redemptions` `AND status = 'USED'`), `MED-04` (validate `itemId` tránh `NaN` 500), `MED-05` (clamp `page >= 1`), `MED-07` (CSRF fail-closed khi `!req.session` + `timingSafeEqual`), `MED-08` (`server.closeIdleConnections()` + deadline 15s), `MED-09` (Redis reconnect không bỏ cuộc vĩnh viễn), `MED-10` (`lockPool.on('error')` + `closePool()`), `MED-11` (Nginx `client_max_body_size 26M`), `MED-12` (chặn protocol-relative `//evil.com`), `MED-13` (`html(lang=currentLocale)` + nhãn submit SePay đúng), `MED-15` (sửa `uq_orders_payment_code`, `NVARCHAR(32)`, HSTS `15552000`, `SAMEORIGIN`).
- **MEDIUM Accepted Risk có căn cứ (3/15):** `MED-03` (chỉ có thể kích hoạt khi kẻ gửi đã có secret HMAC hợp lệ của SePay; giữ phạm vi tối thiểu), `MED-06` (`/auth/forgot-password` là tính năng Designed-Only, không có mail server Production trong đồ án), `MED-14` (các điểm rollback trọng yếu trong `order.service.js`/`loyalty.service.js` đã bọc `try/catch`; các controller phụ giữ phạm vi tối thiểu).
- **LOW:** Đã sửa `LOW-01` (đủ 10 `ALLOWED_QUICK_TAGS`), `LOW-09` (`allow ::1;`), `LOW-10` (song song hóa probe `/health/ready` bằng `Promise.all`), `LOW-11` (comment `mssql_schema.sql`), và `SonarCloud S7773` (`Number.NaN`); `LOW-03` (`py-2.rounded-lg` xác minh là **False Positive** vì cú pháp Pug hợp lệ); các `LOW` còn lại ghi nhận **Accepted Risk** (không ảnh hưởng bảo mật/nghiệp vụ).

**Đánh giá tổng thể PR #1:** **`READY FOR HUMAN REVIEW — NOT MERGED`** *(0 CRITICAL, 0 HIGH còn mở; giữ nguyên Draft, chờ con người review và hoàn tất hạ tầng Production + thử LIVE riêng biệt).*
