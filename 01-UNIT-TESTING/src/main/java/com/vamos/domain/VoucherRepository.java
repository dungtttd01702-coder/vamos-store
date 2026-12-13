package com.vamos.domain;

import java.util.Optional;

/**
 * Giao diện truy vấn dữ liệu Voucher để cô lập bằng Mockito khi chạy Unit Test.
 */
public interface VoucherRepository {
    Optional<Voucher> findByCode(String code);

    boolean hasUserUsedVoucher(int voucherId, int userId);
}
