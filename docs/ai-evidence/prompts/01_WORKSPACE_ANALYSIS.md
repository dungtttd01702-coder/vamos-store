# PROMPT 01 – KHẢO SÁT WORKSPACE & ĐÁNH GIÁ CÔNG NGHỆ
- **Ngày thực hiện:** 13/12/2026 | **Công cụ AI:** Antigravity Agent
- **Mục tiêu:** Xác định dự án web thực tế, công nghệ, CSDL, Git remote và tính khả thi của JUnit 5.
- **Prompt đầy đủ:** *"Khảo sát toàn bộ Workspace, xác định dự án web đã làm ở môn trước, kiểm tra ngôn ngữ lập trình, framework, database, các Controller/Service/View và trạng thái Git. Không giả vờ JUnit có thể gọi trực tiếp hàm JavaScript nếu dự án dùng Node.js."*
- **Kết quả AI & Chỉnh sửa:** AI xác định chính xác `C:\Users\Admin\Desktop\dự án JAV` (VAMOS STORE - Node.js/Express + Pug + MSSQL) là dự án gốc, đang chạy trên `localhost:3000` với 40 sản phẩm trong `vamos_store_db`. Sinh viên chấp thuận phương án chạy unit test Node.js gốc song song với Java Reference Module (`01-UNIT-TESTING/`) và Selenium Web UI trực tiếp trên VAMOS STORE (`02-SELENIUM-AUTOMATION/`).
