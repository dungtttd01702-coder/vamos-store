package com.vamos.domain;

import java.time.LocalDateTime;

/**
 * Thực thể Voucher ánh xạ từ bảng vouchers trong MSSQL.
 */
public class Voucher {
    private final int id;
    private final String code;
    private final String discountType; // "fixed", "percentage", "free_shipping"
    private final long discountValue;
    private final long minOrderValue;
    private final int usageLimit;
    private final int usedCount;
    private final boolean active;
    private final LocalDateTime startDate;
    private final LocalDateTime endDate;

    public Voucher(
            int id,
            String code,
            String discountType,
            long discountValue,
            long minOrderValue,
            int usageLimit,
            int usedCount,
            boolean active,
            LocalDateTime startDate,
            LocalDateTime endDate
    ) {
        this.id = id;
        this.code = code;
        this.discountType = discountType;
        this.discountValue = discountValue;
        this.minOrderValue = minOrderValue;
        this.usageLimit = usageLimit;
        this.usedCount = usedCount;
        this.active = active;
        this.startDate = startDate;
        this.endDate = endDate;
    }

    public int getId() {
        return id;
    }

    public String getCode() {
        return code;
    }

    public String getDiscountType() {
        return discountType;
    }

    public long getDiscountValue() {
        return discountValue;
    }

    public long getMinOrderValue() {
        return minOrderValue;
    }

    public int getUsageLimit() {
        return usageLimit;
    }

    public int getUsedCount() {
        return usedCount;
    }

    public boolean isActive() {
        return active;
    }

    public LocalDateTime getStartDate() {
        return startDate;
    }

    public LocalDateTime getEndDate() {
        return endDate;
    }
}
