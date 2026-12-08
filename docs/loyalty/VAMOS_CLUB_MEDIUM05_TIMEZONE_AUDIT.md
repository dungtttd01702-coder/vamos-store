# VAMOS STORE — MEDIUM-05: TIMEZONE & TEMPORAL CONSISTENCY AUDIT

**Repository:** `dungtttd01702-coder/vamos-store`  
**Branch:** `fix/master-repair-plan`  
**Commit Audited:** `c237b6a82795e0baff0572fcbd519c9853d0f5e0`  
**Audit Mode:** STRICTLY READ-ONLY AUDIT (không chỉnh sửa source/test/SQL/migration, không chạy migration/backfill, không sửa dữ liệu lịch sử)  
**Ngày kiểm toán:** 2026-11-26  

---

## KẾT LUẬN TỔNG THỂ

> **TRẠNG THÁI:** **`NOT READY — BUSINESS APPROVAL REQUIRED`**  
> *(Hệ thống đồng thời có **lỗi kỹ thuật nghiêm trọng `NEEDS FIX`** — lệch kép `+7h` khi hiển thị SSR trên host `+07:00`, parse ngày `<input type="date">` sai thành `00:00:00Z` khi tạo voucher admin, trộn `GETDATE()` với `new Date()`, sai ngày mã đơn `VAMYYMMDD` trong khung `00:00–06:59` giờ Việt Nam — và **các quyết định nghiệp vụ / dữ liệu lịch sử `NEEDS APPROVAL`** bắt buộc phải chốt trước khi sửa code để không làm sai lệch dữ liệu hiện có.)*

---

## 1. BỐI CẢNH & CẤU HÌNH RUNTIME THỰC TẾ

Kiểm tra read-only trực tiếp trên môi trường cục bộ và cấu hình triển khai của repository:

| Thành phần | Giá trị / Cấu hình quan sát được | Nguồn xác minh | Trạng thái |
| :--- | :--- | :--- | :--- |
| **Node.js `process.env.TZ`** | `(unset)` | Runtime probe (`node -e`) | `NEEDS FIX` |
| **Node.js `Intl` TimeZone** | `Asia/Saigon` (`getTimezoneOffset() = -420` phút = `+07:00`) | Runtime probe (`node -e`) | `VERIFIED` |
| **`mssql` / `tedious` `options.useUTC`** | **Không được cấu hình** trong `src/config/app.config.js` (`encrypt`, `trustServerCertificate` only) -> **`tedious` mặc định `useUTC = true`** | [app.config.js](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/config/app.config.js#L47-L50) | `NEEDS FIX` |
| **SQL Server `GETDATE()`** | `2026-11-26T15:13:50.523` (giờ local `+07:00`, lệch `420` phút so với `GETUTCDATE()`) | Live SQL `SELECT GETDATE(), GETUTCDATE(), SYSUTCDATETIME(), DATEDIFF(minute, GETUTCDATE(), GETDATE())` | `NEEDS FIX` |
| **SQL Server `GETUTCDATE()` / `SYSUTCDATETIME()`** | `2026-11-26T08:13:50.523` / `.527` (UTC `+00:00`) | Live SQL query | `VERIFIED` |
| **Kiểu cột thời gian trong Schema (28 bảng)** | Toàn bộ dùng `DATETIME2` (`DEFAULT GETDATE()`); **0 cột `DATETIMEOFFSET`** | `database/migrations/001`–`006` | `NEEDS APPROVAL` |
| **Docker / CI (`Dockerfile`, `docker-compose.yml`, `.github/workflows/ci.yml`)** | Không set `TZ` env trong `Dockerfile`, `docker-compose.yml`, hoặc `ci.yml` (`ubuntu-latest` + `mcr.microsoft.com/mssql/server:2022-latest` mặc định chạy UTC) | [Dockerfile](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/Dockerfile#L1-L37), [docker-compose.yml](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/docker-compose.yml#L1-L53), [ci.yml](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/.github/workflows/ci.yml#L15-L47) | `NEEDS FIX` |

### Kết quả tái hiện trực tiếp (Live Read-Only Reproduction Probe)

Chạy lúc **15:17:23 ngày 26/11/2026 giờ Việt Nam (`+07:00`)**, tức **`08:17:23 UTC`**:

1. `SELECT GETDATE() AS gd` qua `src/config/database.js` (`tedious` mặc định `useUTC: true`):
   - `row.gd.toISOString()` = **`2026-11-26T15:17:23.430Z`** *(Sai ngữ nghĩa UTC `+7h`: giờ local `15:17` bị gắn nhãn `Z` UTC)*
   - `row.gd.toLocaleString('vi-VN')` = **`22:17:23 26/11/2026`** *(**Lệch kép `+7h` so với thực tế / `+14h` so với UTC!** Sau 17:00 ICT sẽ nhảy sang **ngày mai** trên giao diện Pug SSR)*
2. `SELECT GETUTCDATE() AS gud` qua `tedious` `useUTC: true`:
   - `row.gud.toISOString()` = **`2026-11-26T08:17:23.430Z`**
   - `row.gud.toLocaleString('vi-VN')` (trên host `Asia/Saigon`) = **`15:17:23 26/11/2026`** *(Khớp chính xác thời điểm thực tế nếu host là `+07:00`, nhưng trên Linux/Docker UTC không chỉ định `timeZone: 'Asia/Ho_Chi_Minh'` vẫn sẽ hiển thị `08:17:23`)*
3. `new Date('2026-11-26')` (chuỗi từ `<input type="date">` ở `admin.controller.js`):
   - `.toISOString()` = **`2026-11-26T00:00:00.000Z`** *(00:00:00 đầu ngày thay vì cuối ngày cho `end_date`, và hiểu là UTC)*
4. `new Date()` (fallback khi admin bỏ trống ngày):
   - `.toISOString()` = **`2026-11-26T08:17:23.469Z`** *(Khi `useUTC: true` ghi xuống SQL `08:17:23`, rồi đem so với `GETDATE()` = `15:17:23` -> lệch `7 giờ` tức thì!)*

---

## 2. KIỂM TOÁN CHI TIẾT THEO TỪNG LAYER & DANH SÁCH PHÁT HIỆN

### Mức độ tổng hợp

| ID | Thành phần / File | Mức độ | Phân loại | Tóm tắt ngắn |
| :--- | :--- | :--- | :--- | :--- |
| **F-01** | `src/config/app.config.js`, `src/services/*`, `database/migrations/*` | **HIGH** | `NEEDS FIX` & `NEEDS APPROVAL` | Trộn `GETDATE()` (wall-clock host) với `tedious` `useUTC: true` và Node `new Date()` |
| **F-02** | Tất cả view Pug (`src/views/**/*.pug`) | **CRITICAL** | `NEEDS FIX` | `new Date(col).toLocaleString('vi-VN')` không có `timeZone` -> lệch kép `+7h` trên Windows `+07:00` hoặc hiển thị UTC trên Linux/Docker |
| **F-03** | `src/controllers/admin.controller.js`, `src/views/pages/admin/voucher-form.pug` | **CRITICAL** | `NEEDS FIX` | Parse `<input type="date">` bằng `new Date(str)` ra `00:00:00Z` -> voucher `end_date = hôm nay` hết hạn ngay từ `00:00:01`; fallback `new Date()` lệch 7h với `GETDATE()` |
| **F-04** | `src/services/order.service.js` (`createOrder`) | **MEDIUM** | `NEEDS FIX` | Sinh mã đơn `VAMYYMMDD` bằng `new Date().toISOString().slice(2, 10)` (theo UTC -> sai ngày từ `00:00–06:59` ICT) |
| **F-05** | `src/services/order.service.js`, `src/services/loyalty.service.js`, `src/views/pages/account/rewards.pug` | **MEDIUM** | `NEEDS FIX` & `NEEDS APPROVAL` | Hiệu lực voucher cá nhân `[nowTs, nowTs + validDays*24h]` bị lệch hiển thị ngày trên UI do F-02 và chưa chốt quy tắc hiển thị giờ/hạn cuối |
| **F-06** | `src/jobs/processLoyaltyCycle.js`, `src/jobs/backfillLoyaltyHistory.js`, `src/utils/loyaltyCycle.js` | **MEDIUM** | `VERIFIED` (nội bộ) / `NEEDS APPROVAL` (nguồn giờ DB) | Logic cycle 12 tháng, leap year, batch 365 ngày đồng bộ nội bộ nhờ cùng bám `GETDATE()` + UTC getters, nhưng lệ thuộc hoàn toàn vào việc SQL Server giữ nguyên TZ |
| **F-07** | Toàn bộ bảng `DATETIME2` trong DB production/staging hiện có | **HIGH** | `UNVERIFIED` & `NEEDS APPROVAL` | Không có cột offset/metadata nguồn TZ của dữ liệu lịch sử (`+07:00` hay `UTC`) |
| **F-08** | `tests/test_loyalty_cycle_unit.js`, `tests/test_loyalty_cycle_integration.js`, `tests/test_audit_fixes.js` | **MEDIUM** | `NEEDS FIX` | Test đang pass nhờ `nowOverride` / `txTimeOverride` UTC; thiếu test kiểm tra `GETDATE()` + `useUTC` + Pug SSR + `<input type="date">` + `VAMYYMMDD` |

---

### Chi tiết từng phát hiện

#### [F-01] `GETDATE()` (wall-clock phụ thuộc OS SQL Server) + `tedious` mặc định `useUTC: true` + `new Date()` lẫn lộn — **`NEEDS FIX` / `NEEDS APPROVAL`**
- **Vị trí:**
  - [src/config/app.config.js#L47-L50](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/config/app.config.js#L47-L50) (`useUTC` bị bỏ trống)
  - [src/services/loyalty.service.js#L78-L82](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/services/loyalty.service.js#L78-L82) (`SELECT GETDATE() AS db_now`)
  - [src/jobs/processLoyaltyCycle.js#L265-L268](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/jobs/processLoyaltyCycle.js#L265-L268) (`SELECT GETDATE() AS db_now`)
  - [src/jobs/backfillLoyaltyHistory.js#L88](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/jobs/backfillLoyaltyHistory.js#L88) & `#L175` (`SELECT GETDATE() AS db_now`)
  - [src/services/order.service.js#L97](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/services/order.service.js#L97), `#L406`, `#L415`, `#L536`, `#L725` (`GETDATE()`)
  - [src/services/review.service.js#L197](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/services/review.service.js#L197), `#L216` (`GETDATE()`)
  - Toàn bộ `database/migrations/001`–`006` (`DATETIME2` + `DEFAULT GETDATE()`)
- **Bằng chứng:** `mssql` v12 dùng `tedious` với mặc định `options.useUTC = true`. Khi SQL Server chạy trên OS `+07:00` (Windows dev/host), `GETDATE()` ghi `15:17:23` (giờ địa phương) vào cột `DATETIME2` không lưu offset. Khi Node đọc ra, `tedious` hiểu giá trị đó là `UTC`, tạo JS `Date` = `2026-11-26T15:17:23.430Z` — tức **lệch +7 giờ** so với thời điểm thật (`08:17:23Z`). Ngược lại, trong Docker `mcr.microsoft.com/mssql/server:2022-latest` hoặc CI Ubuntu (UTC), `GETDATE()` ghi giờ UTC.
- **Tác động:**
  1. Dữ liệu `DATETIME2` không tự nhất quán giữa môi trường Windows (`+07:00`) và Linux/Docker/CI (`UTC`).
  2. Mọi hàm JS lấy `new Date()` hoặc `Date.now()` đều lệch `7 giờ` so với `GETDATE()` trên môi trường SQL `+07:00`.
  3. Mọi API JSON trả về `Date` sẽ serialize ra ISO `Z` giả (`15:17:23Z` cho sự kiện xảy ra lúc `15:17:23 +07:00`), khiến trình duyệt browser ở Việt Nam tự cộng thêm `+7h` thành `22:17:23`.
- **Kịch bản tái hiện:** Probe thực tế ở Mục 1 đã tái hiện trực tiếp `GETDATE()` -> `15:17:23Z`.
- **Khuyến nghị:** Chuẩn hóa toàn hệ thống theo mô hình **UTC trong DB (`GETUTCDATE()` / `SYSUTCDATETIME()`) + `useUTC: true` tường minh trong `app.config.js`**, chỉ format/chuyển đổi sang `Asia/Ho_Chi_Minh` ở tầng hiển thị và quy tắc lịch nghiệp vụ. *(Cần phê duyệt Q-01 trước khi triển khai).*

---

#### [F-02] Server-side Pug views gọi `toLocaleString('vi-VN')` / `toLocaleDateString('vi-VN')` gây lệch kép `+7h` hoặc phụ thuộc OS TZ — **`NEEDS FIX`**
- **Vị trí:** Toàn bộ SSR Pug views hiển thị thời gian:
  - [src/views/pages/account/rewards.pug#L98](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/views/pages/account/rewards.pug#L98), `#L103`, `#L256-L257`, `#L284` (`cycle_end_at`, `expires_at`, `redeemed_at`, `end_date`, `pt.created_at`)
  - [src/views/pages/account/orders.pug#L102](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/views/pages/account/orders.pug#L102) (`o.created_at`)
  - [src/views/pages/account/order-detail.pug#L44](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/views/pages/account/order-detail.pug#L44), `#L174` (`order.created_at`, `h.created_at`)
  - [src/views/pages/products/detail.pug#L382](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/views/pages/products/detail.pug#L382) (`rev.created_at`)
  - [src/views/pages/admin/dashboard.pug#L206](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/views/pages/admin/dashboard.pug#L206)
  - [src/views/pages/admin/orders.pug#L168](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/views/pages/admin/orders.pug#L168)
  - [src/views/pages/admin/order-detail.pug#L15](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/views/pages/admin/order-detail.pug#L15), `#L137`
  - [src/views/pages/admin/customers.pug#L48](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/views/pages/admin/customers.pug#L48)
  - [src/views/pages/admin/customer-detail.pug#L20](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/views/pages/admin/customer-detail.pug#L20), `#L65`
  - [src/views/pages/admin/inventory-history.pug#L29](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/views/pages/admin/inventory-history.pug#L29)
  - [src/views/pages/admin/vouchers.pug#L46](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/views/pages/admin/vouchers.pug#L46) (`v.start_date`, `v.end_date`)
- **Bằng chứng:** Các template đều viết dạng `new Date(x).toLocaleString('vi-VN')` hoặc `.toLocaleDateString('vi-VN')` mà **không truyền `timeZone: 'Asia/Ho_Chi_Minh'`** (chú ý: `'vi-VN'` chỉ quy định locale định dạng ngày/tháng, **không đổi múi giờ** — múi giờ lấy theo OS của tiến trình Node.js).
- **Tác động:**
  - Trên Windows dev/host (`Asia/Saigon` +07) kết hợp `GETDATE()` + `useUTC: true`: bị **cộng +7h lần hai**. Ví dụ đặt hàng / tích điểm lúc `17:30 26/11/2026` -> lưu DB `17:30` -> Tedious đọc thành `17:30Z` -> UI hiển thị **`00:30 27/11/2026`** (sai giờ và **sai ngày sang ngày hôm sau** đối với đơn/giao dịch từ `17:00–23:59` ICT!).
  - Trên Docker/Cloud Linux mặc định UTC: nếu DB lưu UTC (`GETUTCDATE()`) mà không có `timeZone: 'Asia/Ho_Chi_Minh'`, UI lại hiển thị giờ UTC (chậm 7 tiếng so với người dùng Việt Nam).
- **Kịch bản tái hiện:** Probe ở Mục 1 tại `15:17:23` cho ra `LOCAL_FORMAT_VI: 22:17:23 26/11/2026`.
- **Khuyến nghị:** Tạo shared view helper (`formatVietnamDate`, `formatVietnamDateTime`) dùng `Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', ... })` gắn vào `res.locals` cho toàn bộ Pug views (sau khi DB chuẩn hóa UTC).

---

#### [F-03] Tạo Voucher Admin parse `<input type="date">` thành `00:00:00Z` & fallback `new Date()` lệch clock — **`NEEDS FIX`**
- **Vị trí:**
  - [src/views/pages/admin/voucher-form.pug#L48-L52](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/views/pages/admin/voucher-form.pug#L48-L52) (`<input type="date" name="start_date">`, `<input type="date" name="end_date">`)
  - [src/controllers/admin.controller.js#L837-L864](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/controllers/admin.controller.js#L837-L864) (`postCreateVoucher`)
  - [src/services/order.service.js#L97](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/services/order.service.js#L97) (`WHERE ... AND start_date <= GETDATE() AND end_date >= GETDATE()`)
- **Bằng chứng:**
  1. `new Date('2026-11-26')` trong ECMAScript parse chuỗi ISO chỉ có ngày (`YYYY-MM-DD`) là **UTC `00:00:00.000Z`**. Khi `query()` ([src/config/database.js#L96-L98](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/config/database.js#L96-L98)) bind JS `Date` với `tedious` `useUTC: true`, SQL Server nhận đúng `2026-11-26 00:00:00.000`.
  2. `order.service.js#L97` kiểm tra `end_date >= GETDATE()`. Vì `end_date` bị lưu thành `00:00:00`, **ngay từ `00:00:01` của ngày kết thúc `2026-11-26`, voucher đã hết hạn** (mất trọn ngày cuối cùng). Nếu admin tạo voucher chạy trong ngày (`start_date = 2026-11-26`, `end_date = 2026-11-26`), `eDate < sDate` không báo lỗi nhưng voucher **chết ngay khi vừa tạo**!
  3. Nếu admin bỏ trống ngày (`L862-L863`), `startDate: new Date()`, `endDate: new Date(Date.now() + 30d)` gửi **giờ UTC** (`08:17:23`) vào DB, nhưng `order.service.js#L97` lại so sánh với **`GETDATE()` (`15:17:23` trên host `+07:00`)** -> voucher **mất oan 7 tiếng hiệu lực** ngay lúc tạo.
- **Kịch bản tái hiện:**
  1. Admin tạo voucher với `start_date = '2026-11-26'`, `end_date = '2026-11-26'`.
  2. `admin.controller.js:840` cho qua (`eDate < sDate` = `false`); DB `chk_vouchers_dates` (`end_date >= start_date`) cho qua.
  3. Khách hàng áp mã lúc `10:00 26/11/2026`: `end_date` (`2026-11-26 00:00:00`) `< GETDATE()` (`2026-11-26 10:00:00`) -> lỗi `"Mã giảm giá không tồn tại hoặc đã hết hạn."`.
- **Khuyến nghị:** Chuyển `start_date` thành `YYYY-MM-DD 00:00:00.000 +07:00` (tức `T17:00:00.000Z` hôm trước UTC) và `end_date` thành `YYYY-MM-DD 23:59:59.999 +07:00` (tức ngày hôm sau `16:59:59.999Z` UTC); fallback dùng DB UTC clock hoặc `nowUtc + 30d`. *(Cần phê duyệt Q-02).*

---

#### [F-04] Mã đơn hàng `VAMYYMMDD-XXXX` dùng ngày UTC từ `.toISOString()` — **`NEEDS FIX`**
- **Vị trí:** [src/services/order.service.js#L292-L294](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/services/order.service.js#L292-L294)
- **Bằng chứng:**
  ```js
  const orderDateStr = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const candidateCode = `VAM${orderDateStr}-${randomSuffix}`;
  ```
- **Tác động:** Khách hàng đặt đơn lúc **`02:00 sáng ngày 27/11/2026` giờ Việt Nam (`+07:00`)** tương ứng **`19:00 ngày 26/11/2026` UTC** -> `toISOString()` sinh mã **`VAM261126-xxxx`** (ngày hôm qua) trong khi toàn bộ chứng từ/email/vận đơn Việt Nam là ngày `27/11/2026`.
- **Khuyến nghị:** Format `YYMMDD` theo `Asia/Ho_Chi_Minh` (`+07:00`). *(Xác nhận tại Q-03).*

---

#### [F-05] Voucher cá nhân VAMOS Club (`15 ngày` / `30 ngày`): đối chiếu timestamp tạo vs kiểm tra checkout & hiển thị — **`NEEDS FIX` / `NEEDS APPROVAL`**
- **Vị trí:**
  - [src/services/loyalty.service.js#L675-L683](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/services/loyalty.service.js#L675-L683): `start_date = @nowTs`, `end_date = DATEADD(day, @validDays, @nowTs)` (`15` ngày cho `FREE_SHIPPING`, `30` ngày mặc định)
  - [src/services/order.service.js#L97](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/services/order.service.js#L97): `start_date <= GETDATE() AND end_date >= GETDATE()`
  - [src/views/pages/account/rewards.pug#L256-L257](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/views/pages/account/rewards.pug#L256-L257): `Đổi ngày` và `HSD` dùng `toLocaleDateString('vi-VN')` (không hiển thị giờ hết hạn `HH:mm`)
- **Bằng chứng & Tác động:**
  1. Ở SQL cùng TZ (`GETDATE()`), `@nowTs = GETDATE()`, `end_date = DATEADD(day, 15, @nowTs)` chính xác là **15 × 24h = 360 giờ** kể từ thời điểm đổi. Nhưng khi hiển thị lên UI `rewards.pug` trên host `+07:00`, lỗi F-02 làm ngày `HSD` nhảy sang **ngày +1** nếu khách đổi sau `17:00` ICT (ví dụ đổi `18:00 01/11` -> DB `end_date = 18:00 16/11` -> UI cộng `+7h` hiển thị `HSD: 17/11`, nhưng `16/11 18:01` đã bị chặn ở checkout!).
  2. Ngay cả khi bỏ lỗi F-02, UI chỉ ghi ngày `HSD: 16/11/2026` mà không ghi giờ (`18:00`) hoặc hết ngày (`23:59`), có thể gây hiểu lầm cho khách nếu khách đổi buổi sáng và dùng buổi tối ngày thứ 15. *(Cần phê duyệt Q-03).*

---

#### [F-06] VAMOS Club 365-day Point Expiration, 12-Month Tier Cycle, Soft Landing & Backfill — **`VERIFIED` (toán học nội bộ) / `NEEDS FIX` (nguồn giờ DB)**
- **Vị trí:**
  - [src/utils/loyaltyCycle.js#L49-L76](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/utils/loyaltyCycle.js#L49-L76), `#L160`, `#L256`, `#L447`
  - [src/jobs/processLoyaltyCycle.js#L265-L319](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/jobs/processLoyaltyCycle.js#L265-L319)
  - [src/jobs/backfillLoyaltyHistory.js#L88-L241](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/jobs/backfillLoyaltyHistory.js#L88-L241)
  - [src/services/loyalty.service.js#L210-L287](file:///c:/Users/Admin/Desktop/d%E1%BB%B1%20%C3%A1n%20JAV/src/services/loyalty.service.js#L210-L287), `#L562-L636`, `#L776-L814`
- **Kiểm tra chi tiết từng quy tắc:**
  1. **Điểm hết hạn sau 365 ngày (`addDaysUTC`):** Dùng `base.getTime() + 365 * 86_400_000`. Xác minh live: `2024-01-15T10:00:00Z` + 365 ngày = `2025-01-14T10:00:00Z` (do 2024 nhuận 366 ngày); `2024-02-29T10:00:00Z` + 365 ngày = `2025-02-28T10:00:00Z`. Vì toán học thuần epoch ms (UTC không có DST), kết quả khớp 100% `DATEADD(day, 365, dt)` trên SQL `DATETIME2`.
  2. **Chu kỳ hạng 12 tháng & Năm nhuận (`addYearsFromAnchor`):** Dùng `getUTCFullYear() + years` và clamp `clampedDay = Math.min(anchor.getUTCDate(), maxDayInTargetMonth)` (`2024-02-29` -> `2025-02-28` -> `2026-02-28` -> `2027-02-28` -> `2028-02-29`), giữ nguyên `anchor` để không bị trượt ngày vĩnh viễn sau năm nhuận. Khớp chính xác hành vi `DATEADD(year, n, anchor)` trên SQL `DATETIME2`.
  3. **Biên chu kỳ & Rollover:**
     - `txTime <= cycle_end_at` tính vào chu kỳ sắp kết thúc (`loyaltyCycle.js#L160`: `while (asOf.getTime() > bounds.cycle_end_at.getTime())`).
     - Worker quét Phase 2: `WHERE cycle_end_at < @nowTs` (`processLoyaltyCycle.js#L306`) — khớp toán học với `nowTs > cycle_end_at`.
  4. **Biên hết hạn điểm 365 ngày:**
     - Khả dụng khi `expires_at > @nowTs` (`loyalty.service.js#L599`, `#L636`, `#L812`, `loyaltyCycle.js#L256`).
     - Quá hạn khi `expires_at <= @nowTs` (`processLoyaltyCycle.js#L278`, `loyaltyCycle.js#L447`).
     - Ranh giới khép kín hoàn toàn (`> @nowTs` vs `<= @nowTs`, không trùng lặp hay hở tại `expires_at === nowTs`).
  5. **Điều kiện ổn định mong manh (Fragile Invariant):** Toàn bộ các phép tính trên hiện đang hoạt động đúng *chỉ vì* `getDbNow()` dùng `SELECT GETDATE()`, rồi `tedious` đọc wall-clock đó thành fake-UTC `Date`, sau đó `loyaltyCycle` lại dùng `getUTC*` đọc ngược lại đúng các con số wall-clock ban đầu và ghi xuống `sql.DateTime2` bằng `getUTC*`. **Chỉ cần đổi timezone của SQL Server hoặc đổi nguồn truyền thành `new Date()`**, chuỗi khép kín giả-UTC này sẽ gãy `7 giờ`. Cần thay `GETDATE()` bằng `SYSUTCDATETIME()`/`GETUTCDATE()` để `Date` thực sự là UTC thật.
  6. *(Ghi chú bổ sung)* `processLoyaltyCycle.js` chưa có scheduler tự động trong `server.js` (thuộc phạm vi `HIGH-01`, ngoài phạm vi `MEDIUM-05`, vẫn nêu rõ để không nhầm lẫn).

---

#### [F-07] Rủi ro dữ liệu lịch sử (`DATETIME2` không lưu offset) — **`UNVERIFIED` & `NEEDS APPROVAL`**
- **Vị trí:** Tất cả cột thời gian hiện có trong DB (`orders.created_at`, `vouchers.start_date/end_date`, `voucher_redemptions.redeemed_at/used_at`, `point_transactions.created_at`, `loyalty_point_batches.expires_at/created_at`, `user_points_wallets.cycle_anchor_at/cycle_start_at/cycle_end_at`, `reviews.created_at`, `inventory_transactions.created_at`, `users.created_at`).
- **Bằng chứng:** Schema chỉ dùng `DATETIME2` + `DEFAULT GETDATE()`. Không có cột metadata ghi lại server nào (`Windows +07:00` vs `Docker Linux UTC` vs `test seed`) đã tạo bản ghi.
- **Tác động:**
  - Nếu hệ thống chuyển chuẩn DB sang UTC (`GETUTCDATE()`), các bản ghi cũ được tạo từ SQL Server `+07:00` sẽ trông như nằm ở **tương lai +7h** nếu không được chuẩn hóa.
  - Ngược lại, nếu một số bản ghi được tạo qua `admin.controller.js` (`new Date()` = UTC) hoặc từ container Docker UTC, việc trừ hàng loạt `-7h` sẽ **làm hỏng nặng hơn** các bản ghi đã là UTC sẵn (lùi thành `-7h`, sai hoàn toàn ngày hết hạn/chu kỳ).
- **Khuyến nghị:** Không tự ý backfill/dịch dữ liệu lịch sử bằng script mù. Cần chủ dự án xác nhận môi trường nguồn của DB thực tế và phương án cutover (Mục Q-04).

---

#### [F-08] Khoảng trống kiểm thử (`TC01`–`TC15` Coverage Audit) — **`NEEDS FIX`**
- **Vị trí:** `tests/test_loyalty_cycle_unit.js`, `tests/test_loyalty_cycle_integration.js`, `tests/test_free_shipping_integration.js`, `tests/test_voucher_stock.js`, `tests/test_audit_fixes.js`.
- **Thực trạng:** Bộ test loyalty hiện đã kiểm tra rất kỹ toán học nội tại nhờ cơ chế inject `nowOverride` / `txTimeOverride` UTC (`CYC-01..20`, `EXP-01..05`, `BF-01..07`, `INT-01..07`). Tuy nhiên, đối chiếu ma trận 15 kịch bản temporal thực tế cho thấy **các luồng dùng đồng hồ thật / UI SSR / Admin voucher đang bị bỏ sót**:

| Mã | Kịch bản kiểm thử (Temporal TC) | Thực trạng hiện có | Kết luận |
| :--- | :--- | :--- | :--- |
| **TC01** | DB `GETUTCDATE()` vs `GETDATE()` parity khi `SQL=+07:00`, `Node=+07:00` | Chưa có test; thực tế đang lệch `420` phút | `GAP` |
| **TC02** | DB UTC + Node UTC + hiển thị giờ Việt Nam (`Asia/Ho_Chi_Minh`) | Chưa có test; `ci.yml` chạy Ubuntu UTC không kiểm tra string UI ngày | `GAP` |
| **TC03** | Chống double-offset trên SSR Pug (`17:30 ICT` không bị nhảy thành `00:30` ngày hôm sau) | Chưa có test | `GAP` |
| **TC04** | Voucher Admin `<input type="date">` `start_date = 00:00 +07` & `end_date = 23:59:59.999 +07` | Chưa có test (`ADM-VOUCHER-02` chỉ kiểm tra `new Date('2026-11-01') < new Date('2026-12-01')`) | `GAP` |
| **TC05** | Same-day voucher (`start_date = end_date = hôm nay`) dùng được đến `23:59:59` ICT | Chưa có test (hiện tại FAIL trên code thật) | `GAP` |
| **TC06** | Admin tạo voucher bỏ trống ngày (`new Date()`) khớp với checkout clock | Chưa có test (hiện lệch 7h nếu DB `+07:00`) | `GAP` |
| **TC07** | Loyalty voucher `FREE_SHIPPING` 15 ngày: boundary trước và sau thời điểm hết hạn | Có kiểm tra expired voucher bằng SQL update lùi ngày (`test_free_shipping_integration.js`, `test_voucher_stock.js`), chưa kiểm tra sát biên 1s & hiển thị UI `rewards.pug` | `PARTIAL` |
| **TC08** | Mã đơn `VAMYYMMDD` lúc `00:00–06:59 +07:00` (17:00–23:59 UTC hôm trước) | Chưa có test (hiện sinh sai ngày hôm qua) | `GAP` |
| **TC09** | Tích điểm `ORDER_PURCHASE` & `REVIEW_REWARD` cùng thời điểm ghi vào `point_transactions` & `loyalty_point_batches` | Có kiểm tra bằng `txTimeOverride` (`SVC-02`, `INT-02`), chưa kiểm tra đồng hồ DB thật + SSR hiển thị | `PARTIAL` |
| **TC10** | Điểm hết hạn đúng 365 ngày (năm thường 365d & năm nhuận 366d): `> now` hợp lệ, `<= now` hết hạn | Có (`EXP-01`, `EXP-05`, `SVC-08..11`, `INT-04`) dùng UTC | `COVERED (Logic)` |
| **TC11** | Chu kỳ 12 tháng: biên `<= cycle_end_at` giữ ở chu kỳ cũ, `+1ms` rollover sang chu kỳ mới | Có (`CYC-07`, `CYC-08`, `CYC-18`) | `COVERED (Logic)` |
| **TC12** | Neo năm nhuận `2024-02-29` qua 4 năm (`2025-02-28` -> `2028-02-29`) | Có (`CYC-11`) | `COVERED (Logic)` |
| **TC13** | Worker downtime multi-cycle Soft Landing & retry idempotency | Có (`CYC-17`, `CYC-19`, `INT-04`, `INT-05`) | `COVERED (Logic)` |
| **TC14** | Backfill dry-run & apply đối soát lịch sử không mutate khi có sai lệch | Có (`BF-01..07`, `INT-06`, `INT-07`) | `COVERED (Logic)` |
| **TC15** | `useUTC: true` tường minh trong `app.config.js` & không có `GETDATE()` mới lọt vào codebase | Chưa có static/config guard test | `GAP` |

---

## 3. BẢNG CHUẨN HÓA TOÀN BỘ TRƯỜNG THỜI GIAN (DATA FIELD MATRIX)

| Data field | Hiện tại | Vấn đề | Khuyến nghị |
| :--- | :--- | :--- | :--- |
| `app.config.js -> db.options.useUTC` | Không set (mặc định Tedious `true`) | Ngầm định, dễ hiểu nhầm khi DB dùng `GETDATE()` local | Khai báo tường minh `useUTC: true` + ghép với lưu trữ UTC chuẩn |
| `users.created_at`, `updated_at` | `DATETIME2 DEFAULT GETDATE()` | Phụ thuộc TZ của host SQL (`+07` ở Win, `UTC` ở Linux) | Lưu UTC `SYSUTCDATETIME()` |
| `orders.created_at`, `updated_at` | `DATETIME2 DEFAULT GETDATE()`, `UPDATE ... GETDATE()` | Double `+7h` trên SSR Pug Windows; sai lệch cross-env | Lưu UTC `SYSUTCDATETIME()`, render theo `Asia/Ho_Chi_Minh` |
| `orders.order_code` (`VAMYYMMDD-XXXX`) | `new Date().toISOString().slice(2,10)` | Lấy ngày UTC -> sai ngày từ `00:00–06:59` ICT | Format `YYMMDD` theo `Asia/Ho_Chi_Minh` |
| `order_status_histories.created_at` | `DATETIME2 DEFAULT GETDATE()` | Double `+7h` khi render `order-detail.pug` | Lưu UTC `SYSUTCDATETIME()`, render `Asia/Ho_Chi_Minh` |
| `inventory_transactions.created_at` | `DATETIME2 DEFAULT GETDATE()` | Double `+7h` trên `admin/inventory-history.pug` | Lưu UTC `SYSUTCDATETIME()`, render `Asia/Ho_Chi_Minh` |
| `reviews.created_at`, `updated_at`, `review_media.created_at` | `GETDATE()` trong `review.service.js` | Khác nguồn giờ với `point_transactions` nếu không chung UTC | Lưu UTC `SYSUTCDATETIME()` (`GETUTCDATE()`), truyền cùng `nowUtc` |
| `vouchers.start_date`, `end_date` (Admin form) | `new Date('YYYY-MM-DD')` = `00:00:00Z`; fallback `new Date()` | `end_date` hết hạn từ `00:00:01`; fallback lệch 7h với `GETDATE()` | `start_date`: `00:00:00.000 +07:00` -> UTC; `end_date`: `23:59:59.999 +07:00` -> UTC; fallback dùng `nowUtc` |
| `vouchers.start_date`, `end_date` (Loyalty redeem) | `nowTs = GETDATE()`, `DATEADD(day, @validDays, @nowTs)` | Lệ thuộc host SQL TZ; UI cộng thêm `+7h` sai ngày hiển thị | `nowTs = SYSUTCDATETIME()` + render giờ/ngày theo `Asia/Ho_Chi_Minh` *(chốt Q-03)* |
| `voucher_usages.used_at`, `voucher_redemptions.redeemed_at/used_at` | `GETDATE()` & `nowTs` lẫn lộn | `order.service.js` dùng `GETDATE()`, `loyalty.service.js` dùng `nowTs` | Thống nhất `SYSUTCDATETIME()` |
| `point_transactions.created_at` | `txTime` (từ `GETDATE()`), default `GETDATE()` | Double `+7h` trên bảng lịch sử `rewards.pug` | Thống nhất `SYSUTCDATETIME()`, render `Asia/Ho_Chi_Minh` |
| `loyalty_point_batches.expires_at`, `created_at` | `addDaysUTC(txTime, 365)` từ `GETDATE()` | An toàn nội bộ nếu SQL TZ cố định, gãy nếu đổi host TZ hoặc trộn UTC | Thống nhất gốc `txTime` là UTC thật (`SYSUTCDATETIME()`) |
| `user_points_wallets.cycle_anchor_at`, `cycle_start_at`, `cycle_end_at` | `addYearsFromAnchor(anchor, n)` từ `GETDATE()` | Gãy nếu SQL TZ đổi giữa Win/Linux hoặc mixed data | Thống nhất UTC thật (`SYSUTCDATETIME()`), render `Asia/Ho_Chi_Minh` |
| Tất cả UI Pug (`toLocaleDateString` / `toLocaleString`) | Không truyền `timeZone` | Double `+7h` trên host `+07:00`, sai giờ trên Docker UTC | Dùng helper `Asia/Ho_Chi_Minh` bắt buộc cho mọi view SSR |

---

## 4. CÁC QUYẾT ĐỊNH NGHIỆP VỤ CẦN PHÊ DUYỆT (`NEEDS APPROVAL`)

Trước khi mở task sửa code `MEDIUM-05`, chủ dự án cần chốt rõ **4 quyết định sau**:

1. **Q-01 — Chuẩn lưu trữ thời gian gốc (Canonical Storage Timezone):**
   - *Phương án khuyến nghị:* Lưu toàn bộ `DATETIME2` trong SQL Server theo **UTC (`GETUTCDATE()` / `SYSUTCDATETIME()`)**, giữ nguyên **`options.useUTC = true` tường minh** trong `tedious`, và chỉ quy đổi sang **`Asia/Ho_Chi_Minh` (`+07:00`)** ở lớp trình bày (`Pug` helpers), sinh mã `VAMYYMMDD`, và chuyển đổi biên ngày `<input type="date">`.
   - *(Lý do không nên dùng `+07:00` làm chuẩn DB: Docker `mssql:2022-latest` và GitHub Actions `ubuntu-latest` chạy UTC mặc định; lưu UTC trong DB giúp ứng dụng không bao giờ phụ thuộc timezone hệ điều hành của máy chủ DB hay Node.js.)*

2. **Q-02 — Quy tắc ngày hiệu lực Voucher Admin (`<input type="date">`):**
   - Xác nhận khi Admin chọn `start_date = 2026-11-26`, `end_date = 2026-11-26`:
     - `start_date` tính từ **`00:00:00.000` giờ Việt Nam (`+07:00`)**;
     - `end_date` tính hết ngày **`23:59:59.999` giờ Việt Nam (`+07:00`)**;
     - Nếu Admin bỏ trống: `start_date = thời điểm tạo (UTC)`, `end_date = start_date + 30 ngày` (hay cuối ngày +30 ngày theo giờ VN?).

3. **Q-03 — Hiển thị & biên hạn Voucher cá nhân VAMOS Club (`15 ngày` / `30 ngày`) + Mã đơn `VAMYYMMDD`:**
   - Voucher đổi điểm (`FREE_SHIPPING` 15 ngày, voucher khác 30 ngày): giữ nguyên **`15 × 24h` chính xác từ lúc đổi** (kèm hiển thị rõ `HSD: HH:mm dd/MM/yyyy` theo giờ Việt Nam trên `rewards.pug`), **hay** làm tròn đến **`23:59:59.999 +07:00` của ngày thứ N**?
   - Mã đơn `VAMYYMMDD`: xác nhận dùng **ngày lịch Việt Nam (`Asia/Ho_Chi_Minh`)** thay cho ngày UTC.

4. **Q-04 — Xử lý dữ liệu `DATETIME2` lịch sử khi chuyển chuẩn:**
   - Database production/staging hiện tại có đang chứa dữ liệu thực được tạo bằng SQL Server `+07:00` không, hay mới là môi trường test/chưa go-live?
   - Phương án cắt chuyển: **(A)** Reset/re-seed sạch DB test + áp dụng chuẩn UTC từ đầu *(nếu chưa có dữ liệu thật)*; hay **(B)** Cần viết script migration có kiểm tra/đối soát để dịch dữ liệu lịch sử `+07:00 -> UTC` (và đánh dấu rõ rủi ro không phân biệt được dòng UTC sẵn như ở F-07)?
