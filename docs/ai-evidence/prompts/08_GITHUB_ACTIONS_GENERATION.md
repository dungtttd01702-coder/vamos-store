# PROMPT 08 – SINH GITHUB ACTIONS CI/CD WORKFLOW
- **Ngày thực hiện:** 13/12/2026 | **Công cụ AI:** Antigravity Agent
- **Mục tiêu:** Tạo `.github/workflows/automation-tests.yml` tự động chạy Unit Test, Smoke Test, Node.js Unit Test và upload Artifacts.
- **Chỉnh sửa của sinh viên:** Đảm bảo không dùng `continue-on-error: true` che giấu lỗi test, dùng `if: always()` cho bước `upload-artifact@v4`, và không chạy Selenium localhost trên Ubuntu runner khi chưa có MSSQL seed.
