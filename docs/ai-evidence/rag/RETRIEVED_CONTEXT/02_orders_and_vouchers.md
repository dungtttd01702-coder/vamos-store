# KB-02: ĐƠN HÀNG & VOUCHER (VAMOS STORE)
- Nguồn: `docs/analysis/05-business-rules.md`
- `BR-ORD-01`: `PENDING -> CONFIRMED -> PROCESSING -> SHIPPING -> COMPLETED`; hủy hợp lệ từ `PENDING` hoặc `CONFIRMED`.
- `BR-ORD-02`: Customer chỉ hủy được khi `PENDING`; Staff/Admin hủy được khi `PENDING` hoặc `CONFIRMED`.
- `BR-PRC-03`: Voucher phải `is_active = true`, trong hạn `start_date..end_date`, còn lượt `used_count < usage_limit`, `subtotal >= min_order_value`, giảm không vượt `subtotal`.
- `BR-PRC-05`: Mỗi khách hàng chỉ dùng 1 voucher tối đa 1 lần (`UNIQUE(voucher_id, user_id)`).
