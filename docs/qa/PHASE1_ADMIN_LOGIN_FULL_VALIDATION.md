# PHASE 1 ADMIN LOGIN FIX & FULL TEST VALIDATION REPORT

- **Ngày cập nhật:** 2026-11-28
- **Repository:** `dungtttd01702-coder/vamos-store`
- **Branch:** `fix/master-repair-plan` (`HEAD = f4bc4cf8637cadf38dfcbc248304328c435764fc`)
- **Trạng thái tổng thể:** **PARTIAL / BLOCKED AT INTERACTIVE SECRET INPUT** *(Chưa kết luận `FULL VALIDATION PASSED`)*

---

## 1. Điều tra nguyên nhân lỗi Environment Propagation / Validation ở lần chạy `05:09`

Từ log thực tế [`admin_validation_run.log`](file:///C:/Users/Admin/.gemini/antigravity/brain/5fcc3edd-8016-454e-a62c-c5ab459e187c/scratch/admin_validation_run.log) và kiểm chứng bằng thực nghiệm với chuỗi giả lập trong PowerShell → `npm.cmd` → `node`:

1. **PowerShell → `cmd.exe` → `npm.cmd` → `node` & `dotenv`:**
   - Khi gán chuỗi không rỗng qua `SecureStringToBSTR` → `PtrToStringBSTR` → `$env:ADMIN_DEFAULT_PASSWORD`, tiến trình con `node` gọi trực tiếp lẫn qua `npm.cmd exec -- node` đều **nhận đúng toàn bộ chuỗi và độ dài** (`STATUS=ACCEPTED`, `NODE_ENV=test`), và `require('dotenv').config()` tại [`src/config/app.config.js:1`](../../src/config/app.config.js#L1) **không ghi đè** biến môi trường đã đặt (`DOTENV_ADMIN_PASS_SET: false`, không dùng `override: true`).
2. **Hai nguyên nhân thực sự dẫn đến lỗi khó chẩn đoán ở lần chạy trước:**
   - **Thứ nhất — Gộp 3 trạng thái lỗi làm một trong [`tests/setup_test_db.js`](../../tests/setup_test_db.js):** Hàm `validateAdminPasswordFromEnv()` trước đây gộp cả `UNSET`, `EMPTY` và `BELOW_MIN_LENGTH` thành một thông báo chung (`ADMIN_DEFAULT_PASSWORD environment variable is required and must be at least 8 characters.`). Vì vậy khi fail không thể phân biệt người dùng nhập chuỗi rỗng, bị rớt biến môi trường, hay nhập ngắn hơn 8 ký tự.
   - **Thứ hai — Windows tự xóa biến môi trường rỗng + Script `run_admin_validation.ps1` báo `SET` mù quáng:** Trên Windows, gán `$env:ADMIN_DEFAULT_PASSWORD = ""` (khi nhấn Enter trống hoặc paste rỗng trong `Read-Host -AsSecureString`) sẽ **xóa biến khỏi environment block** khiến `node` nhận `UNSET` (`length=0`), nhưng `run_admin_validation.ps1` phiên bản cũ vẫn in `Credential environment: SET` mà không kiểm tra qua tiến trình con `node`, đồng thời dùng `cmd.exe /c ...` gây trộn encoding UTF-16LE/UTF-8 trong log và không cho nhập lại.

*(Không kết luận mật khẩu Admin sai hay DB test hỏng từ lỗi env này; `vamos_store_test_db` đã xác nhận đủ 28 bảng và migration `001–009` bình thường.)*

---

## 2. File đã sửa

1. **[`tests/setup_test_db.js`](../../tests/setup_test_db.js)** *(file code duy nhất được sửa trong repo)*:
   - Thêm [`classifyAdminPasswordFromEnv()`](../../tests/setup_test_db.js#L29-L51) phân loại chính xác 5 trạng thái mà tuyệt đối không lộ secret:
     - `UNSET`
     - `EMPTY`
     - `BELOW_MIN_LENGTH`
     - `REJECTED_BY_WEAK_PASSWORD_POLICY`
     - `ACCEPTED`
   - Cập nhật [`validateAdminPasswordFromEnv()`](../../tests/setup_test_db.js#L53-L79) giữ nguyên policy (`>= 8` ký tự, chặn 8 mật khẩu yếu từ `database/init_mssql.js`) nhưng báo lỗi riêng biệt kèm tag trạng thái + độ dài (không lộ secret).
   - Trong [`syncTestAdminPassword()`](../../tests/setup_test_db.js#L88-L176): log an toàn `[TEST DB BOOTSTRAP] ADMIN_DEFAULT_PASSWORD diagnostic: <STATUS> (length=<N>).` trước khi sync `admin@vamos.vn` trên `vamos_store_test_db` bằng `bcryptjs` (`10` rounds) & parameterized SQL `UPDATE` chỉ sửa `password_hash` khi `!isMatch`.
2. **[`run_admin_validation.ps1`](file:///C:/Users/Admin/.gemini/antigravity/brain/5fcc3edd-8016-454e-a62c-c5ab459e187c/scratch/run_admin_validation.ps1)** *(script scratch ngoài repo)*:
   - Fix UTF-8 không BOM (`[Console]::OutputEncoding`, `[System.IO.File]::AppendAllText`), bỏ `cmd.exe /c` trung gian và gọi trực tiếp `& npm.cmd` / `& node`.
   - Trước khi chạy `test:db-setup`, spawn tiến trình con `node` (`Test-NodeChildEnvState`) để xác minh trạng thái `UNSET` / `EMPTY` / `BELOW_MIN_LENGTH` / `REJECTED_BY_WEAK_PASSWORD_POLICY` / `ACCEPTED` + `length`.
   - Nếu `EMPTY` hoặc chưa đạt policy, hiển thị lý do cụ thể (không lộ mật khẩu), dọn sạch BSTR/biến cũ và cho phép nhập lại qua `Read-Host -AsSecureString`.
   - Giữ `ADMIN_DEFAULT_PASSWORD` xuyên suốt toàn bộ quá trình test và dọn sạch (`Remove-Item Env:ADMIN_DEFAULT_PASSWORD`, `ZeroFreeBSTR`, `$sec.Dispose()`) trong `finally`.

---

## 3. Kết quả kiểm tra Environment Propagation & Chẩn đoán an toàn

| Kiểm tra | Kết quả | Bằng chứng thực tế |
|---|---|---|
| PowerShell AST Parse (`run_admin_validation.ps1`) | **PASS** | `PS_AST_PARSE=OK` |
| Syntax (`node --check tests/setup_test_db.js`) | **PASS** | `NODE_SYNTAX_CHECK=OK` (`EXIT 0`) |
| 5-state classification + sync unit assertions | **PASS** | `DIAGNOSTIC_CLASSIFICATION_CHECKS=PASS (11/11)` & `POST_EDIT_SYNC_AND_DIAG_CHECKS=PASS` |
| `SecureStringToBSTR -> PtrToStringBSTR -> npm.cmd -> node + dotenv` (chuỗi giả lập) | **PASS** | `EMPTY -> UNSET (LEN=0)`, `BELOW_MIN -> BELOW_MIN_LENGTH (LEN=5)`, `WEAK -> REJECTED_BY_WEAK_PASSWORD_POLICY (LEN=8)`, `VALID -> ACCEPTED (LEN=15)`, `NODE_ENV=test` giữ nguyên |
| Thực thi live `node tests/setup_test_db.js` khi biến `UNSET` | **PASS (Fail-closed đúng thiết kế)** | Log rõ `[TEST DB BOOTSTRAP] ADMIN_DEFAULT_PASSWORD diagnostic: UNSET (length=0)` & `[TEST ADMIN SYNC ERROR] [UNSET]` (`EXIT 1`, không sửa DB) |

---

## 4. Kết quả DB Setup, Phase 1 (`ROLE-01`, `ROLE-02`, `ROLE-ERR`) & `test:all`

| Nhóm / Script | Trạng thái | Ghi chú |
|---|---|---|
| `#1–#12` (`validate_pug.js` .. `test_voucher_stock_unit.js`) | **PASS (12/12)** | Đã chạy thực tế với `NODE_ENV=test` → `EXIT 0` |
| `#13` `npm.cmd run test:db-setup` (đồng bộ DB thật với mật khẩu Admin của bạn) | **BLOCKED** | Chưa chạy được trong shell `run_command` của agent vì môi trường này không giữ được console tương tác cho `Read-Host -AsSecureString` (`ADMIN_DEFAULT_PASSWORD: UNSET`) |
| `#15` `npm.cmd run test:role` (`ROLE-01`, `ROLE-02`, `ROLE-ERR`) | **BLOCKED / NOT RUN** | Chờ chạy sau bước `test:db-setup` có mật khẩu Admin trong terminal tương tác |
| `#14`, `#16–#32` (`test_auth_flow.js` .. `regression_suite.js`) | **NOT RUN** | Dừng đúng quy tắc khi chưa hoàn tất DB setup bằng credential Admin |

---

## 5. Git Status trước và sau & Xác nhận bảo mật

- **File modified thuộc chuỗi task Phương án B:** `M tests/setup_test_db.js`.
- **File báo cáo QA:** `docs/qa/PHASE1_ADMIN_LOGIN_FULL_VALIDATION.md` (cập nhật) và `docs/qa/PHASE1_ADMIN_LOGIN_ROOT_CAUSE_AUDIT.md` (cũ).
- **Bảo toàn nguyên vẹn:** 19 file Phase 1+2 modified cũ, `src/public/images/placeholders/placeholder-banner.svg`, 13 báo cáo `docs/loyalty/*.md`; `0` staged (`git diff --cached --name-only` trống); không commit/push/reset/stash.
- **Bảo mật:** Không in `.env`, mật khẩu, password hash, cookie, session ID hoặc token vào console, log hay báo cáo.

---

## 6. Bước chạy một lần duy nhất trong Terminal tương tác của IDE

Chạy lại đúng 1 lệnh sau trong **Integrated Terminal (PowerShell)** của IDE; script mới sẽ chẩn đoán trạng thái nhận biến từ child `node` (`UNSET` / `EMPTY` / `BELOW_MIN_LENGTH` / `REJECTED_BY_WEAK_PASSWORD_POLICY` / `ACCEPTED` + độ dài), cho phép nhập lại nếu gõ nhầm, rồi chạy `test:db-setup` → `test:role` → `test:all` và dọn sạch biến trong `finally`:

```powershell
& "C:\Users\Admin\.gemini\antigravity\brain\5fcc3edd-8016-454e-a62c-c5ab459e187c\scratch\run_admin_validation.ps1"
```
