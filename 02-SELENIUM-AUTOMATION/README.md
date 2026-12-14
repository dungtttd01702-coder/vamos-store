# 02-SELENIUM-AUTOMATION – Kiểm thử Tự động Giao diện Web UI (VAMOS STORE)

## 1. Phạm vi kiểm thử thực tế trên VAMOS STORE (`http://localhost:3000`)
- **`LoginPage` & `LoginTest`:** Kiểm thử trang `/auth/login` (UI, đăng nhập Customer/Admin, sai thông tin, bỏ trống, email sai định dạng, liên kết đăng ký, đăng xuất, chặn truy cập Admin khi chưa đăng nhập).
- **`RegisterPage` & `RegisterTest`:** Kiểm thử trang `/auth/register` (UI, đăng ký mới thành công vào MSSQL, bỏ trống, tên < 2 ký tự, email sai định dạng, SĐT VN sai, mật khẩu < 6 ký tự, xác nhận mật khẩu không khớp, trùng email).
- **`BannerCrudPage` & `CrudTest`:** Kiểm thử CRUD trên trang `/admin/banners` (Create, Read trong danh sách & bảng SQL, Update trạng thái BẬT/TẮT, Delete kèm hộp thoại `confirm()`, kiểm tra trường bắt buộc, phân quyền RBAC).

## 2. Cách chạy
> Yêu cầu: Khởi động VAMOS STORE trước (`npm start` tại thư mục gốc để chạy ở `http://localhost:3000`).

Chạy toàn bộ Web UI tests (mở Chrome trực quan):
```bash
mvn clean test
```
Chạy chế độ Headless Chrome:
```bash
mvn clean test -Dheadless=true
```
Chỉ chạy nhóm Smoke Test:
```bash
mvn test -Dgroups=smoke -Dheadless=true
```
Ảnh lỗi (nếu có) tự động lưu tại `screenshots/`, báo cáo Surefire lưu tại `target/surefire-reports/`.
