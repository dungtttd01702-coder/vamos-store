# TRUNG TÂM TÀI LIỆU BÁO CÁO ĐỒ ÁN VAMOS STORE (`report/`)

> Mở file này để tra cứu mọi **Báo cáo ASM**, **Báo cáo CSDL**, **Nguồn biên soạn** và **Hình ảnh/Sơ đồ**. Toàn bộ ảnh và nguồn sơ đồ nằm tập trung tại [`ASSETS/ASSET_INDEX.md`](ASSETS/ASSET_INDEX.md).

---

## 1. Tra cứu Nhanh theo Mục tiêu

| Bạn muốn tìm | Đường dẫn chính thức | Tình trạng & Ghi chú |
|---|---|---|
| **Báo cáo ASM Chính thức (Nộp & Bảo vệ)** | [`ASM/FINAL/Bao_cao_ASM_VAMOS_STORE_ERD_REDESIGNED.pdf`](ASM/FINAL/Bao_cao_ASM_VAMOS_STORE_ERD_REDESIGNED.pdf) · [`.docx`](ASM/FINAL/Bao_cao_ASM_VAMOS_STORE_ERD_REDESIGNED.docx) | **FINAL ERD RELEASE – PASS** (`90` trang, `4` ERD Landscape mới `Hình 9–12`) |
| **Chỉ mục chi tiết khu vực ASM** | [`ASM/README.md`](ASM/README.md) | Phân rõ `FINAL/`, `WORKING/`, `SOURCE/`, `ARCHIVE/` |
| **Báo cáo CSDL Chính thức (`FINAL`)** | [`CSDL/FINAL/BAO_CAO_CSDL_VAMOS_STORE_FINAL.pdf`](CSDL/FINAL/BAO_CAO_CSDL_VAMOS_STORE_FINAL.pdf) · [`.docx`](CSDL/FINAL/BAO_CAO_CSDL_VAMOS_STORE_FINAL.docx) | **FINAL (`64` trang, PASS 64/64)** — Đồng bộ hoàn toàn `29 bảng / 248 cột / 49 PK-UQ / 37 FK / 60 CHECK / 68 Indexes (8 Filtered) / 10 Migrations` + 17 hình mới |
| **Chỉ mục chi tiết khu vực CSDL** | [`CSDL/README.md`](CSDL/README.md) | Chứa Data Dictionary 29 bảng, kiểm chứng SQL Server, đối chiếu ERD & bản cũ 28 bảng |
| **Toàn bộ Hình ảnh, Sơ đồ `.puml/.svg/.png`, Screenshot** | [`ASSETS/ASSET_INDEX.md`](ASSETS/ASSET_INDEX.md) | Danh mục đầy đủ ASM (`architecture`, `use-case`, `activity`, `erd`, `sitemap`, `screenshots`), CSDL & `SHARED/logos/` |
| **Slide PowerPoint Bảo vệ (15 slide)** | [`presentation/rebuilt/VAMOS_STORE_FINAL_PRESENTATION.pptx`](../presentation/rebuilt/VAMOS_STORE_FINAL_PRESENTATION.pptx) · [`.pdf`](../presentation/rebuilt/VAMOS_STORE_FINAL_PRESENTATION.pdf) | Kèm [`SPEAKER_NOTES.md`](../presentation/rebuilt/SPEAKER_NOTES.md) |
| **Bộ câu hỏi & Kịch bản Demo Bảo vệ** | [`DEFENSE_KIT/FILE_INDEX.md`](../DEFENSE_KIT/FILE_INDEX.md) | Bộ ôn vấn đáp & demo JAV102 / SOF309 |
| **Chỉ mục Tài liệu Kỹ thuật (`docs/`)** | [`docs/PROJECT_DOCUMENTATION_INDEX.md`](../docs/PROJECT_DOCUMENTATION_INDEX.md) | Cầu nối từ báo cáo sang tài liệu kiến trúc, SePay, VAMOS CLUB, QA |

---

## 2. Cấu trúc Thư mục Chuẩn Sau Tổ chức

```text
report/
├── README.md                          # Trang điều hướng trung tâm này
├── WORKSPACE_MIGRATION_PLAN.md        # Kế hoạch kiểm kê Giai đoạn 1
├── WORKSPACE_ORGANIZATION_REPORT.md   # Báo cáo nghiệm thu Giai đoạn 2
├── ASM/
│   ├── README.md
│   ├── FINAL/                         # Duy nhất Bao_cao_ASM_VAMOS_STORE_ERD_REDESIGNED.{docx,pdf} + audit ERD
│   ├── WORKING/                       # Bản đang soạn/chờ nghiệm thu
│   ├── SOURCE/                        # BAO_CAO_ASM_MASTER.md, chapters/, bìa, QA/, EVIDENCE/
│   └── ARCHIVE/                       # Các phiên bản ASM trước (Release Candidate, Remediated, Activity Revised, Legacy Final, PTTK 21/11)
├── CSDL/
│   ├── README.md
│   ├── FINAL/                         # Duy nhất BAO_CAO_CSDL_VAMOS_STORE_FINAL.{docx,pdf} (64p, 29 bảng)
│   ├── WORKING/                       # Trống sạch sau khi xuất bản FINAL
│   ├── SOURCE/                        # BAO_CAO_CSDL_VAMOS_STORE.md, DATA_DICTIONARY.md, tài liệu đối chiếu & ôn vấn đáp
│   ├── DIAGRAMS/                      # Chỉ mục mã nguồn PlantUML CSDL
│   └── ARCHIVE/                       # 20261201_28_tables/ (57p) & 20261213_sync_draft/ (61p)
└── ASSETS/
    ├── ASSET_INDEX.md                 # Chỉ mục tất cả ảnh & sơ đồ
    ├── ASM/                           # diagrams/{architecture,use-case,activity,erd,sitemap}, screenshots/, reference/
    ├── CSDL/                          # erd/, diagrams/, reference/
    └── SHARED/logos/                  # Logo & khung viền FPT Polytechnic
```

---

## 3. Kho Bài tập & Gói Nộp Đã Đóng Băng (`Q4 — Giữ nguyên`)

- **Gói nộp LMS (`15/12/2026`):** [`submission/`](../submission/) (`JAV102_FINAL_SUBMISSION.zip`, `CSDL_FINAL_SUBMISSION.zip`, `SOF309_FINAL_SUBMISSION.zip`) — giữ nguyên trạng thái, không chỉnh sửa.
- **Thư viện lưu trữ theo môn:** [`SCHOOL_SUBJECTS/`](../SCHOOL_SUBJECTS/) — giữ nguyên để tra cứu lịch sử phân loại 3 môn.
- **Kho sao lưu trước các đợt sửa:** [`backups/`](../backups/) — giữ nguyên đầy đủ checksum & rollback manifests.
