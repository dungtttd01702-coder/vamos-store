# KB-01: XÁC THỰC & VALIDATION (VAMOS STORE)
- Nguồn: `src/utils/validator.js`, `src/controllers/auth.controller.js`, `src/views/pages/auth/login.pug`, `src/views/pages/auth/register.pug`
- Email: regex `^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$`, max 150 ký tự.
- Phone: regex `^(0|\+84)(3[2-9]|5[2689]|7[06-9]|8[1-9]|9[0-9])[0-9]{7}$`.
- Password: `6..100` ký tự. Full name: `2..100` ký tự.
- Login error messages: `Vui lòng nhập đầy đủ email và mật khẩu.`, `Địa chỉ email không đúng định dạng (ví dụ: user@example.com).`, `Email hoặc mật khẩu không chính xác.`.
- Register error messages: `Vui lòng điền đầy đủ các thông tin bắt buộc.`, `Họ và tên phải có độ dài từ 2 đến 100 ký tự.`, `Mật khẩu phải có độ dài tối thiểu 6 ký tự.`, `Mật khẩu xác nhận không khớp.`, `Địa chỉ email này đã được sử dụng. Vui lòng đăng nhập hoặc dùng email khác.`.
