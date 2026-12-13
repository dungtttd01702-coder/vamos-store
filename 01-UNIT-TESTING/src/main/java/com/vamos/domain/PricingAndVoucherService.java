package com.vamos.domain;

import java.time.LocalDateTime;

/**
 * Dịch vụ tính giá và kiểm tra điều kiện áp dụng Voucher.
 * Ánh xạ quy tắc BR-PRC-03, BR-PRC-04 và BR-PRC-05 của VAMOS STORE.
 */
public class PricingAndVoucherService {

    public static final long DEFAULT_SHIPPING_FEE = 30_000L;

    private final VoucherRepository voucherRepository;

    public PricingAndVoucherService(VoucherRepository voucherRepository) {
        this.voucherRepository = voucherRepository;
    }

    /**
     * Tính số tiền được giảm khi áp dụng voucher hợp lệ.
     * Ném IllegalArgumentException nếu vi phạm bất kỳ quy tắc BR-PRC-03 / BR-PRC-05 nào.
     */
    public long calculateVoucherDiscount(String code, int userId, long subtotal, LocalDateTime now) {
        if (subtotal < 0) {
            throw new IllegalArgumentException("Tổng tiền hàng không được âm.");
        }
        if (code == null || code.trim().isEmpty()) {
            throw new IllegalArgumentException("Mã giảm giá không được để trống.");
        }

        Voucher voucher = voucherRepository.findByCode(code.trim().toUpperCase())
                .orElseThrow(() -> new IllegalArgumentException("Mã giảm giá không tồn tại."));

        if (!voucher.isActive()) {
            throw new IllegalArgumentException("Mã giảm giá hiện đang tạm khóa.");
        }
        if (now.isBefore(voucher.getStartDate()) || now.isAfter(voucher.getEndDate())) {
            throw new IllegalArgumentException("Mã giảm giá chưa đến hạn hoặc đã hết hạn sử dụng.");
        }
        if (voucher.getUsageLimit() > 0 && voucher.getUsedCount() >= voucher.getUsageLimit()) {
            throw new IllegalArgumentException("Mã giảm giá đã hết lượt sử dụng.");
        }
        if (subtotal < voucher.getMinOrderValue()) {
            throw new IllegalArgumentException("Đơn hàng chưa đạt giá trị tối thiểu để áp dụng mã giảm giá.");
        }
        if (voucherRepository.hasUserUsedVoucher(voucher.getId(), userId)) {
            throw new IllegalArgumentException("Bạn đã sử dụng mã giảm giá này trước đó (giới hạn 1 lần/khách hàng).");
        }

        long discount;
        if ("percentage".equalsIgnoreCase(voucher.getDiscountType())) {
            discount = Math.round(subtotal * (voucher.getDiscountValue() / 100.0));
        } else if ("free_shipping".equalsIgnoreCase(voucher.getDiscountType())) {
            discount = DEFAULT_SHIPPING_FEE;
        } else {
            discount = voucher.getDiscountValue();
        }

        // BR-PRC-03: Số tiền giảm không vượt quá tổng tiền hàng (trừ trường hợp free_shipping chỉ miễn phí ship)
        if (!"free_shipping".equalsIgnoreCase(voucher.getDiscountType())) {
            discount = Math.min(discount, subtotal);
        }
        return Math.max(0L, discount);
    }

    /**
     * Tính tổng thanh toán cuối cùng = subtotal + shippingFee - discount (>= 0).
     */
    public long calculateFinalTotal(long subtotal, long shippingFee, long discount) {
        if (subtotal < 0 || shippingFee < 0 || discount < 0) {
            throw new IllegalArgumentException("Giá trị tiền không hợp lệ.");
        }
        return Math.max(0L, subtotal + shippingFee - discount);
    }
}
