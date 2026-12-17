# HỒ SƠ BÁO CÁO ASM — VAMOS STORE (JAV102)

> Xem tổng thể tất cả báo cáo tại [`report/README.md`](../README.md) và toàn bộ ảnh/sơ đồ ASM tại [`ASSETS/ASSET_INDEX.md`](../ASSETS/ASSET_INDEX.md).

---

## 1. Bản Chính thức Duy nhất (`FINAL/`)

| Tệp | Vai trò | Trạng thái |
|---|---|---|
| [`FINAL/Bao_cao_ASM_VAMOS_STORE_ERD_REDESIGNED.pdf`](FINAL/Bao_cao_ASM_VAMOS_STORE_ERD_REDESIGNED.pdf) | **Bản PDF chính thức để nộp & bảo vệ** (`90` trang, footer `1–89`, `4` ERD Landscape mới `Hình 9–12`) | **FINAL ERD RELEASE – PASS** |
| [`FINAL/Bao_cao_ASM_VAMOS_STORE_ERD_REDESIGNED.docx`](FINAL/Bao_cao_ASM_VAMOS_STORE_ERD_REDESIGNED.docx) | **Bản Word nguồn khớp 100% PDF** | **FINAL ERD RELEASE – PASS** |
| [`FINAL/ERD_REDESIGN_REPORT.md`](FINAL/ERD_REDESIGN_REPORT.md) | Báo cáo chi tiết thiết kế lại 4 ERD (`29 bảng / 248 cột / 37 FK`) | Verified |
| [`FINAL/FINAL_ERD_RELEASE_AUDIT_20261217.md`](FINAL/FINAL_ERD_RELEASE_AUDIT_20261217.md) | Biên bản kiểm định độc lập đủ `90/90` trang (PASS) | Verified |

---

## 2. Nguồn Biên soạn & Tài liệu Hỗ trợ (`SOURCE/` & `WORKING/`)

- **Bản đang soạn / chờ nghiệm thu (`WORKING/`):** Hiện trống (mọi thay đổi đã hợp nhất vào `FINAL/`).
- **Markdown Master & Bìa (`SOURCE/`):** [`SOURCE/BAO_CAO_ASM_MASTER.md`](SOURCE/BAO_CAO_ASM_MASTER.md), [`SOURCE/chapters/`](SOURCE/chapters/), [`SOURCE/BIA_ASSIGNMENT_VAMOS_STORE.docx`](SOURCE/BIA_ASSIGNMENT_VAMOS_STORE.docx).
- **Hồ sơ QA & Bằng chứng (`SOURCE/QA/`, `SOURCE/EVIDENCE/`):** Chứa [`FINAL_QA_REPORT.md`](SOURCE/QA/FINAL_QA_REPORT.md), [`FINAL_QA_ISSUES.md`](SOURCE/QA/FINAL_QA_ISSUES.md), [`FINAL_QA_CHECKLIST.md`](SOURCE/QA/FINAL_QA_CHECKLIST.md), [`FINAL_QA_CHANGELOG.md`](SOURCE/QA/FINAL_QA_CHANGELOG.md) và [`REPORT_EVIDENCE_MAP.md`](SOURCE/EVIDENCE/REPORT_EVIDENCE_MAP.md) kèm `ui_screenshots/`.

---

## 3. Kho Lưu trữ Các Phiên bản Cũ (`ARCHIVE/`)

Toàn bộ phiên bản trước đây được giữ nguyên vẹn SHA-256 theo từng mốc ngày (không xóa):

| Thư mục trong `ARCHIVE/` | Nội dung |
|---|---|
| [`20261217_release_candidate/`](ARCHIVE/20261217_release_candidate/) | Bản `Bao_cao_ASM_VAMOS_STORE_RELEASE_CANDIDATE.{docx,pdf}` (91 tr., trước khi hợp nhất lại ERD) + `PATCH_REPORT_20261217.md` + `FINAL_ACCEPTANCE_AUDIT_20261217.md` |
| [`20261217_remediated/`](ARCHIVE/20261217_remediated/) | Bản `Bao_cao_ASM_VAMOS_STORE_REMEDIATED.{docx,pdf}` (90 tr., 17/12) + `FINAL_REMEDIATION_REPORT.md` + `RELEASE_AUDIT_REPORT_20261217.md` |
| [`20261217_activity_revised/`](ARCHIVE/20261217_activity_revised/) | Bản `Bao_cao_ASM_VAMOS_STORE_ACTIVITY_REVISED.{docx,pdf}` + `ACTIVITY_DIAGRAM_REDESIGN_REPORT.md` |
| [`20261217_legacy_final/`](ARCHIVE/20261217_legacy_final/) | Bản `Bao_cao_ASM_VAMOS_STORE_FINAL.{docx,pdf}` trước đợt Master Remediation |
| [`20261215_docs_jav102/`](ARCHIVE/20261215_docs_jav102/) | Chỉ mục `README.md` / `ASSET_INDEX.md` cũ từng đặt trong `docs/JAV102/` |
| [`20261121_analysis_design/`](ARCHIVE/20261121_analysis_design/) | Toàn bộ hồ sơ `BAO_CAO_PHAN_TICH_VA_THIET_KE_VAMOS_STORE.*` (`21/11/2026`) cùng `HO_SO_BAO_CAO_...` & bản trùng SHA-256 |
| [`20261208_legacy_tmp/`](ARCHIVE/20261208_legacy_tmp/) | Tệp tạm `SUPERSEDED_20261208_37F77330.tmp` (giữ đối chiếu SHA-256) |
| Thư mục gốc `ARCHIVE/` | `BAO_CAO_DATN_VAMOS_STORE.md`, `BAO_CAO_VAMOS_STORE_*.html`, `Bao_cao_ASM_VAMOS_STORE_FINAL.{docx,pdf}` (17/11), `SUPERSEDED_20261215_Bao_cao_ASM_VAMOS_STORE_SYNC_DRAFT.*`, `REPORT_AUDIT.md`, `20261208_DOCUMENTATION_INDEX.md` |
