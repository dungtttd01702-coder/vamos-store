# GIẢI THÍCH CẤU TRÚC 84 TEST CASES & XỬ LÝ TC_LOGIN_019 (SOF309)

---

## 1. Phân bổ chi tiết 84 Test Cases trong `ASSIGNMENT_TEST_CASES.xlsx`

| Phân hệ / Nhóm | Loại kiểm thử | Số TC | PASS | FAIL | BLOCKED | Kỹ thuật thiết kế áp dụng |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| `InputValidator` | Unit (JUnit 5) | 12 | 12 | 0 | 0 | Phân vùng tương đương (EP), Giá trị biên (BVA), định dạng Email/SĐT/Mật khẩu |
| `OrderStateMachine` | Unit (JUnit 5) | 10 | 10 | 0 | 0 | Bảng quyết định & Chuyển đổi trạng thái (State Transition Testing) |
| `PricingAndVoucherService` | Unit (JUnit 5 + Mockito) | 12 | 12 | 0 | 0 | EP, BVA, Mock `VoucherRepository`, tính giảm giá % / số tiền / `free_shipping` |
| **Login (`TC_LOGIN_001`–`020`)** | UI (Antigravity + Selenium) | 20 | 19 | 0 | **1** | Valid/Invalid credentials, tài khoản khóa, CSRF, redirect, Logout & Back (`Cache-Control`) |
| **Register (`TC_REG_001`–`015`)** | UI (Antigravity + Selenium) | 15 | 15 | 0 | 0 | BVA độ dài mật khẩu `6–100`, email trùng, regex SĐT/email, bắt buộc nhập |
| **Admin Banner CRUD (`TC_CRUD_001`–`015`)** | UI (Antigravity + Selenium) | 15 | 15 | 0 | 0 | Thêm, xem, sửa, bật/tắt trạng thái, sắp xếp `display_order`, xóa đúng banner đích |
| **TỔNG CỘNG** | **Unit + UI** | **84** | **83** | **0** | **1** | **Tỷ lệ đạt trên các ca khả thi: `83/83` (100%); tổng thể: `83/84` (98.81%)** |

---

## 2. Giải thích trung thực lý do `TC_LOGIN_019` có trạng thái `BLOCKED`

- **Nội dung `TC_LOGIN_019`:** *Kiểm tra liên kết "Quên mật khẩu?" trên trang `/auth/login` điều hướng đến trang đặt lại mật khẩu.*
- **Diễn biến thực tế qua 2 đợt kiểm thử:**
  1. **Đợt Baseline (Phase 1–5):** Trang `/auth/login` có thẻ `<a href="/auth/forgot-password">` dẫn tới lỗi **HTTP 404** → ghi nhận **`FAIL`** do liên kết hỏng.
  2. **Đợt Retest trên mã nguồn hiện tại (Phase 7–8):** Nhóm phát triển đã gỡ liên kết 404 trên `src/views/pages/auth/login.pug` và thay bằng thông báo rõ ràng rằng chức năng Quên mật khẩu hiện chưa hỗ trợ.
- **Lý do phân loại cuối cùng là `BLOCKED` (KHÔNG phải `PASS`, KHÔNG xóa TC):**
  - Theo tài liệu phạm vi dự án, chức năng *Quên mật khẩu qua email* thuộc phạm vi **Designed Only** (mới tạo bảng `password_reset_tokens` ở tầng CSDL, chưa triển khai route/controller/email service ở backend).
  - Do thiếu chức năng backend để thực thi đúng *Expected Result* gốc, test case bị **chặn thực thi (Blocked by unimplemented out-of-scope feature)**.
  - Nhóm giữ nguyên *Expected Result* gốc và giữ `TC_LOGIN_019` trong Excel, Word, PDF với trạng thái **`BLOCKED`** kèm giải trình đầy đủ — đảm bảo trung thực khoa học theo chuẩn kiểm thử phần mềm.

---

## 3. Phân biệt rõ vì sao số lượng invocations khác số Test Cases

- **JUnit (`34` methods → `79` invocations):** Một method gắn `@ParameterizedTest` sẽ chạy nhiều lần với nhiều bộ giá trị biên khác nhau (ví dụ kiểm tra 5 định dạng email sai liên tiếp trong 1 TC ID). Surefire đếm mỗi lần chạy là 1 invocation nên ra `79/79 PASS`.
- **Selenium (`30` methods → `37` invocations):** Bộ Selenium tự động hóa kiểm tra lại các luồng Login, Register, Banner CRUD trên trình duyệt Chrome thật. Kết quả `37/37 PASS` là bằng chứng tự động hóa bổ trợ, **không cộng dồn** vào `84` Test Cases chính.
