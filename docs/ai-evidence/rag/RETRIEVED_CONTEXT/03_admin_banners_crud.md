# KB-03: QUẢN TRỊ BANNERS CRUD (`/admin/banners`)
- Nguồn: `src/routes/admin.routes.js`, `src/views/pages/admin/banners.pug`
- Bảo vệ bởi middleware `requireAdmin` (chặn Guest và Customer).
- Create: `POST /admin/banners/create` với `image_url` (url, required), `title` (text, required), `link_url` (text, required), `display_order` (number).
- Read: Hiển thị thẻ banner (`h3`) và bảng thống kê CSDL (`table`).
- Update: `POST /admin/banners/:id/toggle` đổi trạng thái `BẬT (Hiển thị)` <-> `TẮT (Ẩn)`.
- Delete: `POST /admin/banners/:id/delete` có hộp thoại `confirm('Bạn có chắc chắn muốn xóa banner này?')`.
