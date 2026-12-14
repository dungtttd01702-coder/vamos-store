# NHẬT KÝ SỬ DỤNG AI (AI USAGE LOG – Y6)

> **Môn học:** Kiểm thử nâng cao cùng AI (SOF309)  
> **Sinh viên:** Trần Trung Dũng (TD01702 – Lớp SD22341)  
> **Công cụ AI sử dụng:** Antigravity Coding Agent (hệ sinh thái Google Gemini) + Local RAG Retrieval (`docs/ai-evidence/rag/`).  
> *(Ghi chú trung thực: Các phiên bản model nội bộ không hiển thị mã build cụ thể sẽ được ghi đúng theo tên công cụ và ngày thực hiện, không bịa đặt phiên bản).*

| STT | Giai đoạn (Y6) | Tài liệu Prompt | Tài liệu RAG nạp vào | Kết quả AI sinh & Chỉnh sửa của sinh viên |
|---|---|---|---|---|
| 1 | Khảo sát Workspace & Công nghệ | `prompts/01_WORKSPACE_ANALYSIS.md` | Toàn bộ cây thư mục `dự án JAV` | Phát hiện VAMOS STORE dùng Node.js/Express + MSSQL, đề xuất tách bạch Node.js unit test thật và Java Reference Module JUnit 5. |
| 2 | Trích xuất tri thức RAG | `prompts/02_RAG_KNOWLEDGE_EXTRACTION.md` | `validator.js`, `auth.controller.js`, `05-business-rules.md`, `banners.pug` | Chuẩn hóa 3 đoạn `KB-01..KB-03` và `BUSINESS_RULES.md`. |
| 3 | Sinh Test Plan | `prompts/03_TEST_PLAN_GENERATION.md` | `KB-01`, `KB-02`, `KB-03` | Bổ sung rõ phạm vi ngoài (Out of Scope) và phân công cá nhân 100%. |
| 4 | Sinh Test Case (Unit, Login, Register, CRUD) | `prompts/04_TEST_CASE_GENERATION.md` | `KB-01`, `KB-02`, `KB-03` | Sửa độ dài mật khẩu từ `8` về đúng **`6` ký tự** theo `validator.js`; bổ sung test `confirm_password` & RBAC. |
| 5 | Sinh JUnit 5 + Mockito | `prompts/05_JUNIT_TEST_GENERATION.md` | `KB-01`, `KB-02` | Ánh xạ 1-1 hàm `InputValidator`, `OrderStateMachine`, `PricingAndVoucherService` (49/49 lượt chạy PASS). |
| 6 | Sinh Selenium POM & Test Script | `prompts/06_SELENIUM_POM_GENERATION.md` | `login.pug`, `register.pug`, `banners.pug` | Dùng `#btn-fill-test-account` / `#btn-fill-test-admin-account` thay vì hardcode mật khẩu. |
| 7 | Debug & Fix lỗi thực tế | `prompts/07_DEBUG_AND_FIX.md` | Ảnh lỗi `screenshots/` & log Surefire | Sửa locator `h1` trong `BannerCrudPage.java` và kiểm chứng lại 100%. |
| 8 | Sinh GitHub Actions Workflow | `prompts/08_GITHUB_ACTIONS_GENERATION.md` | Cấu trúc `01-UNIT-TESTING`, `02-SELENIUM-AUTOMATION` | Tách rõ chạy Unit/Smoke trên Ubuntu runner và upload Artifacts với `if: always()`. |
| 9 | Code Review & Tối ưu | `prompts/09_CODE_REVIEW.md` | Toàn bộ mã nguồn Java & `.gitignore` | Chấp thuận thêm `novalidate` helper, `scrollIntoView`, `target/` trong `.gitignore`; từ chối thêm thư viện báo cáo rườm rà. |
