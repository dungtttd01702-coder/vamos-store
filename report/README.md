# TRUNG TÂM TÀI LIỆU BÁO CÁO ĐỒ ÁN VAMOS STORE (`START HERE`)

Đây là trang bắt đầu chính thức dành cho sinh viên và giảng viên tra cứu bộ hồ sơ **ASM**, hồ sơ **Phân tích & Thiết kế Hệ thống**, và liên kết tới hồ sơ **Cơ sở dữ liệu** của dự án **VAMOS STORE**.

---

## 1. BẠN CẦN TÌM GÌ?

| Mục tiêu tra cứu | Tài liệu chuẩn nên mở (`Final`) | Ghi chú |
| :--- | :--- | :--- |
| **1. Báo cáo ASM cần nộp** (Word & PDF) | [`ASM/FINAL/Bao_cao_ASM_VAMOS_STORE_FINAL.pdf`](ASM/FINAL/Bao_cao_ASM_VAMOS_STORE_FINAL.pdf) • [`.docx`](ASM/FINAL/Bao_cao_ASM_VAMOS_STORE_FINAL.docx) | Bản chuẩn duy nhất xuất từ `BAO_CAO_ASM_MASTER.md` |
| **2. Mã nguồn Markdown ASM** | [`ASM/SOURCE/BAO_CAO_ASM_MASTER.md`](ASM/SOURCE/BAO_CAO_ASM_MASTER.md) • [`chapters/`](ASM/SOURCE/chapters/) | 9 phần `01_front_matter` đến `09_references` |
| **3. Báo cáo Phân tích & Thiết kế** | [`ANALYSIS_DESIGN/FINAL/BAO_CAO_PHAN_TICH_VA_THIET_KE_VAMOS_STORE.pdf`](ANALYSIS_DESIGN/FINAL/BAO_CAO_PHAN_TICH_VA_THIET_KE_VAMOS_STORE.pdf) | Xem thêm chỉ mục tại [`ANALYSIS_DESIGN/README.md`](ANALYSIS_DESIGN/README.md) |
| **4. Báo cáo CSDL & ERD 28 bảng** | [`docs/BAO_CAO_CSDL/README.md`](../docs/BAO_CAO_CSDL/README.md) • [`BAO_CAO_CSDL_VAMOS_STORE.pdf`](../docs/BAO_CAO_CSDL/BAO_CAO_CSDL_VAMOS_STORE.pdf) | Bản kiểm toán mới nhất SQL Server 2025 (`28` bảng / `233` cột) |
| **5. Sơ đồ ERD toàn hệ thống (28 bảng)** | [`H17_ERD_FULL_ALL_TABLES.png`](../docs/BAO_CAO_CSDL/images/H17_ERD_FULL_ALL_TABLES.png) • [`ERD_TOAN_HE_THONG_DAY_DU.puml`](../docs/BAO_CAO_CSDL/diagrams/source/ERD_TOAN_HE_THONG_DAY_DU.puml) | Đầy đủ 28 bảng, 233 cột và 36 khóa ngoại |
| **6. Data Dictionary (Từ điển dữ liệu)** | [`docs/BAO_CAO_CSDL/DATA_DICTIONARY.md`](../docs/BAO_CAO_CSDL/DATA_DICTIONARY.md) | Chi tiết từng cột, kiểu T-SQL, PK/FK/CHECK/Indexes |
| **7. Hướng dẫn demo & trả lời phản biện** | [`ASM/QA/FINAL_QA_ISSUES.md`](ASM/QA/FINAL_QA_ISSUES.md) • [`VAMOS_STORE_HUONG_DAN_ON_VAN_DAP_CSDL.md`](../docs/BAO_CAO_CSDL/VAMOS_STORE_HUONG_DAN_ON_VAN_DAP_CSDL.md) | Kèm checklist trước giờ bảo vệ |
| **8. Kết quả kiểm thử & Bằng chứng** | [`ASM/EVIDENCE/REPORT_EVIDENCE_MAP.md`](ASM/EVIDENCE/REPORT_EVIDENCE_MAP.md) • [`docs/qa/VAMOS_FINAL_VALIDATION_AUDIT.md`](../docs/qa/VAMOS_FINAL_VALIDATION_AUDIT.md) | Phân định rõ Unit / Integration / E2E / `NOT VERIFIED` |
| **9. Bản ASM cũ & Tài liệu lịch sử (Archive)** | [`ASM/ARCHIVE/`](ASM/ARCHIVE/) • [`Bao_cao_ASM_VAMOS_STORE_FINAL.pdf`](ASM/ARCHIVE/Bao_cao_ASM_VAMOS_STORE_FINAL.pdf) | Bảo toàn bản ASM cũ (`.docx`, `.pdf`, `.html`, `.md`) để đối chiếu/khôi phục |

---

## 2. CẤU TRÚC THƯ MỤC `report/`

```text
report/
├── README.md                          # Trang bắt đầu (file này)
├── DOCUMENTATION_INDEX.md             # Bảng kiểm kê Final / Reference / Historical
├── ASM/
│   ├── FINAL/                         # Bản DOCX & PDF ASM chuẩn duy nhất
│   ├── SOURCE/                        # BAO_CAO_ASM_MASTER.md, bìa & 9 chương nguồn
│   ├── EVIDENCE/                      # Bản đồ chứng cứ kiểm thử & đối chiếu code
│   ├── QA/                            # Hồ sơ kiểm toán & hướng dẫn phản biện ASM
│   └── ARCHIVE/                       # Các bản HTML/audit lịch sử
├── ANALYSIS_DESIGN/
│   ├── README.md                      # Chỉ mục hồ sơ Phân tích & Thiết kế
│   ├── FINAL/                         # BAO_CAO_PHAN_TICH_VA_THIET_KE_VAMOS_STORE.docx/.pdf
│   └── SOURCE/                        # Bản Markdown, HTML, bìa & danh mục sơ đồ
├── HO_SO_BAO_CAO_PHAN_TICH_THIET_KE_VAMOS_STORE/
├── images/                            # 24 ảnh sơ đồ & UI dùng trong ASM
└── analysis_design_images/            # Bộ ảnh dùng trong báo cáo Phân tích Thiết kế
```
