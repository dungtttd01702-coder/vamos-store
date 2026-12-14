# PROMPT 06 – SINH SELENIUM PAGE OBJECT MODEL & TEST SCRIPT
- **Ngày thực hiện:** 13/12/2026 | **Công cụ AI:** Antigravity Agent | **RAG:** `KB-01`, `KB-03`
- **Mục tiêu:** Xây dựng `02-SELENIUM-AUTOMATION/` kiểm thử Login, Register và Banner CRUD trên `http://localhost:3000`.
- **Prompt đầy đủ:** *"Dựa trên DOM thực tế của login.pug, register.pug và banners.pug, tạo BaseTest, TestData, LoginPage, RegisterPage, BannerCrudPage và LoginTest, RegisterTest, CrudTest bằng Selenium 4 + JUnit 5."*
- **Chỉnh sửa của sinh viên:** Không hardcode mật khẩu thật vào `TestData.java`, dùng `#btn-fill-test-account` / `#btn-fill-test-admin-account` trên localhost và thêm `disableClientValidation()` để kiểm thử thông báo lỗi phía Server.
