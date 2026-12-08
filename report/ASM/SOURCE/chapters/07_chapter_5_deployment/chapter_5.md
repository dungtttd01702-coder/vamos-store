<!-- PAGEBREAK -->

# CHƯƠNG V: TRIỂN KHAI

Chương này trình bày trung thực trạng thái triển khai thực tế của hệ thống VAMOS STORE, phân biệt rõ ba mức độ: **Đã kiểm chứng thực tế**, **Đã kiểm tra cấu hình** và **Kế hoạch dự kiến**.

## 1. TÊN MIỀN

- **Trạng thái thực tế:** **Chưa đăng ký tên miền riêng.** Hệ thống hiện tại vận hành trên môi trường máy cục bộ tại địa chỉ `http://localhost:3000`. Không sử dụng ảnh chụp giả hoặc khai báo tên miền thương mại chưa tồn tại.

## 2. VPS

- **Trạng thái thực tế:** **Chưa thuê và triển khai trên Cloud VPS.** Toàn bộ quá trình chạy ứng dụng và kiểm thử được thực hiện trên máy trạm Windows 11 cục bộ kết nối tới Microsoft SQL Server tại `127.0.0.1:1433`.

## 3. CẤU HÌNH MÔI TRƯỜNG

- **Trạng thái:** **Đã kiểm tra cấu hình** qua `.env.example` và `src/config/app.config.js`.
- Các biến môi trường bắt buộc gồm: `NODE_ENV`, `PORT` (`3000`), `DB_SERVER`, `DB_PORT` (`1433`), `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `SESSION_SECRET`. Toàn bộ giá trị nhạy cảm được tách khỏi mã nguồn.

## 4. HƯỚNG DẪN CÀI ĐẶT

- **Trạng thái:** **Đã kiểm chứng thực tế** trên máy trạm Windows (Node.js v24.21.0):
```bash
# 1. Cài đặt các gói phụ thuộc
npm install

# 2. Biên dịch CSS Tailwind từ input.css sang style.css
npm run build:css
```

## 5. CẤU HÌNH SQL SERVER

- **Trạng thái:** **Đã kiểm chứng thực tế** trên Microsoft SQL Server 2025 RTM cục bộ (`vamos_store_db` cho môi trường phát triển và `vamos_store_test_db` cho kiểm thử).
- Hệ thống áp dụng tuần tự 9 tệp migration (`001`–`009`) trong `database/migrations/` kèm kiểm tra mã băm SHA-256 qua bảng `schema_migrations`, tạo đủ 28 bảng vật lý (233 cột, 36 khóa ngoại).

## 6. CHẠY ỨNG DỤNG

- **Trạng thái:** **Đã kiểm chứng thực tế.**
- Lệnh khởi chạy máy chủ web:
```bash
node server.js
```
- Khi khởi động thành công, server lắng nghe tại `http://localhost:3000`, kết nối thành công tới `127.0.0.1:1433/vamos_store_db` và phục vụ đầy đủ các trang Storefront, Tài khoản Customer, VAMOS CLUB và Admin Portal.

## 7. TRIỂN KHAI DOCKER COMPOSE

- **Trạng thái:** **Đã kiểm tra cấu hình (`Dockerfile` và `docker-compose.yml`); chưa xác minh chạy thực tế (`NOT VERIFIED`)** do máy trạm hiện tại chưa cài đặt Docker CLI/Daemon.
- `Dockerfile` sử dụng kiến trúc multi-stage từ image `node:20-alpine` (`builder` biên dịch Tailwind CSS, `runner` chạy bằng user `node` không đặc quyền tại cổng `3000`).
- `docker-compose.yml` điều phối 3 dịch vụ: `app` (Express Web Server), `loyalty-worker` (chạy nền theo profile `loyalty-worker`) và `mssql` (`mcr.microsoft.com/mssql/server:2022-latest`), bắt buộc truyền `${DB_PASSWORD:?...}` và `${SESSION_SECRET:?...}` qua biến môi trường.

## 8. KẾ HOẠCH TRIỂN KHAI CLOUD VPS (DỰ KIẾN)

Trong giai đoạn đưa hệ thống ra môi trường Internet (Production), nhóm hoạch định quy trình triển khai dự kiến gồm các bước:
1. Thuê Cloud VPS (Ubuntu Server LTS) và cấu hình tường lửa (chỉ mở cổng `80`, `443`, `22`).
2. Đăng ký tên miền và trỏ bản ghi DNS (`A Record`) về địa chỉ IP của VPS.
3. Cài đặt Docker & Docker Compose hoặc Node.js + PM2 để duy trì tiến trình `app` và `loyalty-worker` tự khởi động khi reboot.
4. Cấu hình Nginx làm Reverse Proxy chuyển tiếp lưu lượng HTTPS tới cổng `3000` và cấp chứng chỉ SSL miễn phí qua Let's Encrypt (`certbot`).
5. Thiết lập sao lưu định kỳ cơ sở dữ liệu SQL Server và theo dõi log hệ thống.
