# GITHUB PRE-PUSH AUDIT — VAMOS STORE (JAV102)

**Ngày kiểm toán:** 17/12/2026  
**Workspace:** `C:\Users\Admin\Desktop\Project JAVA102`  
**Trạng thái thực thi:** **READ-ONLY AUDIT — CHƯA CHẠY `git commit` VÀ CHƯA CHẠY `git push` (ĐIỂM DỪNG BẮT BUỘC B5)**

---

## 1. Xác minh Branch, Remote & Trạng thái Đồng bộ Từ xa (`B1`, `B4`)

| Mục kiểm tra | Kết quả thực tế quan sát được |
|---|---|
| **Branch hiện tại (`git branch --show-current`)** | `assignment/advanced-testing` |
| **Upstream & Commit HEAD (`git branch -vv`, `git log -5`)** | `ffa8f0cc4430dd6496bed41c752d81c3e9f7b415` (`ffa8f0c docs: synchronize README, Data Dictionary, ERD, analysis/test docs, and PR #1 description (HIGH-11)`) → `[origin/assignment/advanced-testing]` |
| **Remote (`git remote -v`)** | `origin` = `https://github.com/dungtttd01702-coder/vamos-store.git` *(fetch & push)* |
| **Kiểm tra từ xa (`git ls-remote origin`, `git fetch --dry-run origin`)** | `refs/heads/assignment/advanced-testing` trên `origin` đang ở `ffa8f0c` (`0 ahead, 0 behind` qua `git rev-list --left-right --count HEAD...origin/assignment/advanced-testing`). Có PR #1 (`refs/pull/1/head -> main`, `main` đang ở `b5c65d2`). |
| **Các nhánh local khác (không chạm tới)** | `main`, `docs/asm-finalization`, `docs/publish-project-reports`, `feature/sepay-bank-transfer`, `fix/master-repair-plan`, `fix/vamos-store-consistency`, `fix/vamos-store-full-repair` |

---

## 2. Phân tích Tổng số File Thay đổi (`324` dòng `--short` / `2,363` đường dẫn `-uall`)

Đối chiếu `backups/phase_workspace_org_20261217/PRE_ORG_GIT_STATUS.txt` (`139` dòng trước Phase 2), `MOVE_MANIFEST.json` (`312` file di chuyển) và `git status --short -uall` hiện hành cho thấy các thay đổi KHÔNG chỉ thuộc Phase 2 mà gồm **5 nguồn riêng biệt**:

| Phân loại theo trạng thái Git (`-uall`) | Số lượng | Nguồn gốc thực tế |
|---|---:|---|
| **Staged (`R` / `RM` trong Git index)** | **176** | Toàn bộ 176 thao tác `git mv` từ Phase 2 tổ chức workspace (đã tự động stage vào index; trong đó 143 thuộc ASM/docs/CSDL-archive và 33 thuộc `report/CSDL/` + `report/ASSETS/CSDL/`) |
| **Unstaged Modified (`M`)** | **54** | `26` tệp code/DB/test phát sinh từ trước Phase 2 + Q2 (`tests/test_sepay_e2e_playwright.js`), `5` file index/README tổng hợp, `5` tài liệu SOF309 trong `docs/assignment/`, `18` file doc/PUML/PNG sửa sau khi `git mv` (`RM`) |
| **Deleted (`D` — đã tracked trước đó)** | **63** | Có sẵn **trước** Phase 2 trong `PRE_ORG_GIT_STATUS.txt`: `61` file Activity cũ tại `docs/diagrams/activity/` + `2` ảnh lớn Stitch tại `docs/stitch/images/` |
| **Untracked (`??`)** | **2,088** | Gồm `1,748` tệp sao lưu/mirror/LMS (`backups/`: `170`, `SCHOOL_SUBJECTS/`: `1,118`, `submission/`: `443`, `02-SELENIUM-AUTOMATION/screenshots/`: `17`), `56` file archive/draft không tracked, và các tài liệu/báo cáo/ảnh mới hợp lệ cho repo |
| **Tổng cộng (`-uall` / `--short`)** | **2,363** / **324** | — |

---

## 3. Kiểm tra An toàn, Secrets, PII & `.gitignore` (`B2`)

### 3.1. Kết quả Quét Secret & Credentials *(đã che toàn bộ giá trị nhạy cảm)*
- **`.env` (local credentials):** Đã bị `.gitignore` (dòng 9: `.env`) chặn hoàn toàn (`git check-ignore` = `True`); **không xuất hiện** trong staged/untracked Git.
- **`.env.example`, `.env.test.example`, `.env.production.example`:** Kiểm tra trực tiếp 100% nội dung — chỉ chứa placeholder (`replace_with_...`, `<REPLACE_WITH_...>`) và chuỗi test cô lập (`test_environment_session_secret_vamos_2026` trong `.env.test.example`), không chứa mật khẩu SQL Server, `SEPAY_WEBHOOK_SECRET`, API key hay private key thật.
- **`src/controllers/auth.controller.js` (`29`, `117`) & `src/views/pages/auth/login.pug` (`89`, `103`):** Chỉ đọc biến môi trường thông qua `config.testLoginFiller.password` / `config.testAdminLoginFiller.password` trong `src/config/app.config.js` (tự động khóa khi `NODE_ENV=production` và không cho phép ngoài loopback), **không** hardcode mật khẩu thật.
- **Lưu ý bảo mật cấu hình `src/config/app.config.js:79`:** Có fallback dev `'vamos_default_dev_session_secret_2026'` khi `NODE_ENV !== 'production'`; ở chế độ `production` đã có chốt fail-closed ở dòng 45–54 (`SESSION_SECRET`, `TRUST_PROXY`, `REDIS_URL`).
- **Thông tin cá nhân trong DOCX/PDF (`FINAL`):** Trang bìa các báo cáo chỉ ghi tên học thuật phục vụ nộp bài (`Trần Trung Dũng`, `ThS. Hoàng Hà`, `FPT Polytechnic Đà Nẵng`, mã lớp `SD22341`), không chứa CCCD, số điện thoại cá nhân, thông tin ngân hàng cá nhân hay credentials DB/SePay.

### 3.2. Khoảng trống `.gitignore` & Tệp Tuyệt đối Không Upload (`1,804` tệp / `~961 MB`)
Kiểm tra `git check-ignore` cho thấy `.gitignore` hiện tại **đã** bỏ qua `node_modules/`, `.env`, `docs/PROJECT_CONTEXT_FOR_AI.md` (nhờ rule dòng 21 `PROJECT_CONTEXT_FOR_AI.md`), `logs/`, `*.tmp` (`SUPERSEDED_20261208_37F77330.tmp`), `scratch/`, `target/`, nhưng **CHƯA chặn** 4 nhóm nặng/nội bộ sau:

| Nhóm loại khỏi GitHub | Số tệp | Dung lượng | Trạng thái `.gitignore` | Lý do loại khỏi commit/push |
|---|---:|---:|---|---|
| `backups/` | 170 | 261.98 MB | `ignored=False` | Toàn bộ snapshot sao lưu trước sửa đổi & ZIP bản nháp, chỉ lưu cục bộ |
| `SCHOOL_SUBJECTS/` | 1,118 | 514.14 MB | `ignored=False` | Thư viện phân loại 3 môn chứa nhiều bản sao trùng `.docx`/`.pdf`/`.zip` |
| `submission/` | 443 | 115.52 MB | `ignored=False` | 3 gói ZIP đóng gói nộp LMS (`JAV102`, `CSDL`, `SOF309`) |
| `02-SELENIUM-AUTOMATION/screenshots/` | 17 | 1.63 MB | `ignored=False` | Ảnh chụp runtime Selenium tự sinh trong quá trình chạy thử cục bộ |
| Bản archive/draft chưa tracked trong `report/{ASM,CSDL}/ARCHIVE/`, `WORKING/`, `reference/` | 56 | 67.72 MB | `ignored=False` | Các bản cũ (`ACTIVITY_REVISED`, `REMEDIATED`, `RELEASE_CANDIDATE`, `SYNC_DRAFT`) giữ cục bộ để đối chiếu, không cần đưa lên GitHub làm phình repository |

> **Cảnh báo rủi ro GitHub file size / repo bloat:** Không bao giờ dùng `git add .` vì sẽ đưa gần `~961 MB` rác/backup/mirror lên GitHub và có nguy cơ vướng giới hạn kích thước file (`labs/*.zip` 22.9–24.8 MB đã tracked từ các commit trước trên `origin`, nhưng `BAO_CAO_PHAN_TICH_VA_THIET_KE_VAMOS_STORE.*` trùng lặp hoặc các file `.zip` mới ở `submission/`/`SCHOOL_SUBJECTS/` không nên thêm mới).

---

## 4. Kế hoạch Phân nhóm Commit Đề xuất (`B3`)

> **Lưu ý quan trọng về Git Index hiện tại:** Trong Git index hiện có sẵn **`176` thao tác đổi tên `git mv`** (từ Phase 2, gồm cả ASM, docs và CSDL source/PUML). Khi thực hiện chuỗi lệnh bên dưới mà **không** chạy `git reset`, Commit 1 sẽ ghi nhận trọn vẹn `176` phép di chuyển/đổi tên cấu trúc thư mục cùng các file index mới, giúp lịch sử rename của Git được bảo toàn 100%, sau đó Commit 2 và Commit 3 xuất bản các bộ báo cáo/hình ảnh cập nhật mới nhất.

| Thứ tự | Nhóm Commit (`Conventional Commit`) | Phạm vi tệp đưa vào | Dung lượng xấp xỉ | Trạng thái xác minh |
|---:|---|---|---:|---|
| **1** | `chore(docs): organize project documentation` | `176` `git mv` renames đang staged + `report/README.md`, `report/ASSETS/ASSET_INDEX.md`, `report/WORKSPACE_*.md`, `report/GITHUB_PREPUSH_AUDIT.md`, `report/FINAL_PROJECT_RELEASE_STATUS.md`, `docs/PROJECT_DOCUMENTATION_INDEX.md`, `docs/DOCUMENTATION_INDEX.md`, `docs/README.md`, `README.md`, `docs/SEPAY_*.md`, `docs/qa/SEPAY_AND_REGRESSION_TEST_REPORT.md`, `docs/audit/*`, `DEFENSE_KIT/*`, `presentation/rebuilt/*` | ~7.3 MB mới *(+ renames đã tracked)* | **VERIFIED** (`567/567` Markdown links PASS) |
| **2** | `docs(asm): publish verified ASM report` | `report/ASM/README.md`, `report/ASM/FINAL/*` (`Bao_cao_ASM_VAMOS_STORE_ERD_REDESIGNED.{docx,pdf}`, `ERD_REDESIGN_REPORT.md`, `FINAL_ERD_RELEASE_AUDIT_20261217.md`), `report/ASSETS/ASM/diagrams/*`, `report/ASSETS/ASM/screenshots/*`, `report/ASSETS/SHARED/*` | ~25.8 MB | **VERIFIED** (`FINAL ERD RELEASE – PASS`, `90/90` trang) |
| **3** | `docs(csdl): publish verified database report` | `report/CSDL/README.md`, `report/CSDL/FINAL/BAO_CAO_CSDL_VAMOS_STORE_FINAL.{docx,pdf}`, `report/CSDL/SOURCE/*`, `report/CSDL/DIAGRAMS/README.md`, `report/ASSETS/CSDL/diagrams/*`, `report/ASSETS/CSDL/erd/*` | ~22.8 MB | **VERIFIED** (`64/64` trang PDF PASS, 29 bảng/248 cột/37 FK/68 Indexes) |
| **4** *(Điều kiện)* | `feat(ui,tests): update storefront UI, auth/admin views, seed images and tests` | `src/` (`20` file sửa + `src/views/pages/info/lookbook.pug`), `database/{init_mssql,seed_products}.js`, `tests/test_sepay_e2e_playwright.js`, `01-UNIT-TESTING/src/*`, `02-SELENIUM-AUTOMATION/src/*` | ~0.44 MB | **PARTIAL VERIFIED** — Pug `45/45` PASS, `test_validator.js` `29/29` PASS, `node -c` PASS; **CHƯA chạy lại** `mvn test`, Selenium & DB E2E |
| **5** *(Tùy chọn)* | `chore(sof309): sync SOF309 assignment docs and clean legacy activity stubs` | `docs/assignment/` (`M` + untracked `antigravity-test-evidence/`) và `63` `git rm` pre-existing (`docs/diagrams/activity/*`, `2` ảnh lớn `docs/stitch/images/`) | ~22.7 MB | **UNVERIFIED IN THIS SESSION** — Người dùng tự rà trước khi gộp |

---

## 5. Rủi ro & Điểm Cần Lưu ý Trước Khi Push

1. **Không dùng `git add .`:** Bắt buộc add theo từng danh sách đường dẫn rõ ràng ở Mục 6; khuyến nghị bổ sung `backups/`, `SCHOOL_SUBJECTS/`, `submission/`, `02-SELENIUM-AUTOMATION/screenshots/` vào `.gitignore` trong một commit riêng hoặc trước Commit 1 để tránh tai nạn staging.
2. **PR #1 đang mở trên GitHub:** `assignment/advanced-testing` đang có PR #1 hướng vào `main` (`b5c65d2`). Khi push lên `origin/assignment/advanced-testing`, mọi commit mới sẽ tự động cập nhật vào PR #1. Tuyệt đối **không** `--force` push và **không** push thẳng vào `main`.
3. **Commit 4 chưa chạy lại toàn bộ Java/Selenium/DB test:** Chỉ nên chạy Commit 4 sau khi bạn kiểm tra lại `git diff -- src/ 01-UNIT-TESTING/ 02-SELENIUM-AUTOMATION/` và chạy lại `mvn test` / bộ regression an toàn trên `vamos_store_test_db`.
4. **CRLF/LF warnings trên Windows:** `git diff` ghi nhận cảnh báo `LF will be replaced by CRLF` ở một số file `.java`/`.js`/`.pug` — chỉ là chuẩn hóa line-ending của Git trên Windows, không làm sai logic mã nguồn.

---

## 6. Lệnh Commit & Push Đề xuất *(CHƯA THỰC THI — CHỜ XÁC NHẬN NGƯỜI DÙNG)*

```powershell
# 0. Kiểm tra lại trạng thái trước khi thao tác (an toàn, chỉ đọc)
git status --short
git diff --cached --stat

# 1. Commit 1: Tổ chức tài liệu & hoàn tất ghi nhận 176 renames đã staged từ Phase 2
git add README.md docs/README.md docs/DOCUMENTATION_INDEX.md docs/PROJECT_DOCUMENTATION_INDEX.md `
  docs/SEPAY_FINAL_ACCEPTANCE_REPORT.md docs/SEPAY_LIVE_WEBHOOK_ROOT_CAUSE_AND_REPAIR_REPORT.md `
  docs/SEPAY_PAYMENT_AND_EXPIRATION_GUIDE.md docs/SEPAY_TEST_MODE_SETUP.md `
  docs/DOCUMENTATION_AUDIT_REPORT.md docs/WORKSPACE_CLEANUP_FINAL_REPORT.md docs/WORKSPACE_CLEANUP_INVENTORY.md `
  docs/audit/ docs/qa/SEPAY_AND_REGRESSION_TEST_REPORT.md docs/diagrams/activity/README.md `
  report/README.md report/ASSETS/ASSET_INDEX.md report/WORKSPACE_MIGRATION_PLAN.md `
  report/WORKSPACE_ORGANIZATION_REPORT.md report/GITHUB_PREPUSH_AUDIT.md report/FINAL_PROJECT_RELEASE_STATUS.md `
  DEFENSE_KIT/ presentation/rebuilt/
git commit -m "chore(docs): organize project documentation"

# 2. Commit 2: Xuất bản hồ sơ ASM FINAL (90 trang đã PASS kiểm định)
git add report/ASM/README.md report/ASM/FINAL/ report/ASSETS/ASM/diagrams/ report/ASSETS/ASM/screenshots/ report/ASSETS/SHARED/
git commit -m "docs(asm): publish verified ASM report"

# 3. Commit 3: Xuất bản báo cáo CSDL FINAL (64 trang, 29 bảng / 248 cột / 37 FK / 10 Migrations)
git add report/CSDL/README.md report/CSDL/FINAL/ report/CSDL/SOURCE/ report/CSDL/DIAGRAMS/README.md `
  report/ASSETS/CSDL/diagrams/ report/ASSETS/CSDL/erd/
git commit -m "docs(csdl): publish verified database report"

# 4. (CHỈ chạy sau khi đã review diff & chạy kiểm thử bổ sung cho code/tests)
# git add src/ database/init_mssql.js database/seed_products.js tests/test_sepay_e2e_playwright.js `
#   01-UNIT-TESTING/src/ 02-SELENIUM-AUTOMATION/src/
# git commit -m "feat(ui,tests): update storefront views, auth/admin UI, seed assets and test suites"

# 5. Push an toàn lên đúng nhánh đang theo dõi (tuyệt đối không --force)
git push origin assignment/advanced-testing
```
