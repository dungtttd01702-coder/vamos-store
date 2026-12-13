# NHẬT KÝ TRUY XUẤT DỮ LIỆU (RETRIEVAL LOG)

| Lượt truy xuất | Truy vấn nghiệp vụ | Đoạn KB được truy xuất | Tài liệu đích sử dụng ngữ cảnh | Kết quả kiểm chứng với mã nguồn |
|---|---|---|---|---|
| `RET-01` | Quy tắc validation email, phone, password, quantity | `KB-01` (`01_auth_and_validator.md`) | `01-UNIT-TESTING`, `UNIT_TEST_CASES`, `REGISTER_TEST_CASES` | Phát hiện mật khẩu tối thiểu **6 ký tự** (`validator.js:41`), không phải 8 ký tự. |
| `RET-02` | Vòng đời đơn hàng, hủy đơn, voucher 1 lần/user | `KB-02` (`02_orders_and_vouchers.md`) | `OrderStateMachineTest`, `PricingAndVoucherServiceTest` | Xác nhận đúng `BR-ORD-01/02`, `BR-PRC-03/05`. |
| `RET-03` | Locator & luồng Login, Register, Admin Banner CRUD | `KB-01`, `KB-03` (`03_admin_banners_crud.md`) | `02-SELENIUM-AUTOMATION`, `LOGIN/REGISTER/CRUD_TEST_CASES` | Xác nhận ID `#email`, `#password`, `#full_name`, `#confirm_password`, `form[action='/admin/banners/create']`. |
