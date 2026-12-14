# QUY TRÌNH RAG (RETRIEVAL-AUGMENTED GENERATION) ĐÃ ÁP DỤNG

## 1. Giới hạn môi trường & Giải pháp minh bạch
Do môi trường thực hành hiện tại không dùng dịch vụ Vector Database đám mây hay API Embedding trả phí, nhóm thực hiện triển khai **phương án Local Deterministic Retrieval (truy xuất ngữ cảnh cục bộ theo từ khóa & chỉ mục)** minh bạch:
1. **Thu thập tài liệu gốc:** Đọc trực tiếp `docs/analysis/05-business-rules.md`, `src/utils/validator.js`, `src/controllers/auth.controller.js`, `src/views/pages/auth/login.pug`, `register.pug`, `src/views/pages/admin/banners.pug`.
2. **Làm sạch & Phân đoạn (Chunking):** Tách thành 3 đoạn kiến thức độc lập lưu trong `RETRIEVED_CONTEXT/`.
3. **Đánh chỉ mục (`KNOWLEDGE_BASE_INDEX.md`):** Gắn mã `KB-01`, `KB-02`, `KB-03` kèm đường dẫn nguồn gốc.
4. **Truy xuất & Nạp ngữ cảnh (`RETRIEVAL_LOG.md`):** Khi sinh Test Plan và từng nhóm Test Case (Unit, Login, Register, CRUD), truy xuất đúng đoạn `KB-*` tương ứng đưa vào Prompt của Gen AI.
5. **Đối chiếu mã nguồn & Hiệu chỉnh:** So sánh kết quả AI sinh ra với code thật (ví dụ sửa độ dài mật khẩu từ `8` ký tự do AI đoán nhầm về đúng **`6` ký tự** theo `validator.js`).
