# PROMPT 04 – SINH BỘ TEST CASE CHI TIẾT DÙNG RAG
- **Ngày thực hiện:** 13/12/2026 | **Công cụ AI:** Antigravity Agent | **RAG:** `KB-01`, `KB-02`, `KB-03`
- **Mục tiêu:** Sinh Test Case cho Unit Test, Login, Register và Banner CRUD.
- **Prompt đầy đủ:** *"Từ các đoạn KB-01..KB-03, thiết kế bộ Test Case không trùng lặp cho Unit Test (18 ca), Login (13+ ca), Register (10+ ca), và Admin Banner CRUD (7+ ca) theo đủ 13 cột chuẩn."*
- **Chỉnh sửa của sinh viên:** Bản AI nháp ban đầu giả định mật khẩu tối thiểu 8 ký tự; sau khi đối chiếu `src/utils/validator.js` dòng 41 (`password.length >= 6`), sinh viên sửa toàn bộ Test Data và Expected Result về đúng **tối thiểu 6 ký tự** (`12345` là biên không hợp lệ, `123456` hợp lệ).
