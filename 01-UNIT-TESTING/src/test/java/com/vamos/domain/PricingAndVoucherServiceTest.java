package com.vamos.domain;

import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Optional;

/**
 * Bộ Unit Test cho PricingAndVoucherService dùng JUnit 5 + Mockito (BR-PRC-03, BR-PRC-05).
 * Liên kết Test Case: TC_UNIT_014 đến TC_UNIT_018.
 */
@ExtendWith(MockitoExtension.class)
public class PricingAndVoucherServiceTest {

    @Mock
    private VoucherRepository voucherRepository;

    private PricingAndVoucherService service;
    private LocalDateTime now;

    @BeforeEach
    void setUp() {
        service = new PricingAndVoucherService(voucherRepository);
        now = LocalDateTime.of(2026, 12, 13, 10, 0);
    }

    private Voucher buildActiveFixedVoucher() {
        return new Voucher(
                1,
                "VAMOS50K",
                "fixed",
                50_000L,
                500_000L,
                100,
                10,
                true,
                now.minusDays(5),
                now.plusDays(5)
        );
    }

    @Test
    @Tag("smoke")
    @DisplayName("TC_UNIT_014 - Áp dụng voucher hợp lệ và tính tổng thanh toán chính xác")
    void testApplyValidVoucherAndCalculateTotal() {
        Voucher voucher = buildActiveFixedVoucher();
        Mockito.when(voucherRepository.findByCode("VAMOS50K")).thenReturn(Optional.of(voucher));
        Mockito.when(voucherRepository.hasUserUsedVoucher(1, 10)).thenReturn(false);

        long discount = service.calculateVoucherDiscount("vamos50k", 10, 1_200_000L, now);
        long finalTotal = service.calculateFinalTotal(1_200_000L, PricingAndVoucherService.DEFAULT_SHIPPING_FEE, discount);

        Assertions.assertEquals(50_000L, discount);
        Assertions.assertEquals(1_180_000L, finalTotal);
        Mockito.verify(voucherRepository, Mockito.times(1)).findByCode("VAMOS50K");
        Mockito.verify(voucherRepository, Mockito.times(1)).hasUserUsedVoucher(1, 10);
    }

    @Test
    @DisplayName("TC_UNIT_015 - Ném ngoại lệ khi khách hàng đã sử dụng voucher trước đó (BR-PRC-05)")
    void testRejectAlreadyUsedVoucher() {
        Voucher voucher = buildActiveFixedVoucher();
        Mockito.when(voucherRepository.findByCode("VAMOS50K")).thenReturn(Optional.of(voucher));
        Mockito.when(voucherRepository.hasUserUsedVoucher(1, 10)).thenReturn(true);

        IllegalArgumentException ex = Assertions.assertThrows(IllegalArgumentException.class,
                () -> service.calculateVoucherDiscount("VAMOS50K", 10, 1_200_000L, now));

        Assertions.assertTrue(ex.getMessage().contains("1 lần/khách hàng"));
    }

    @Test
    @DisplayName("TC_UNIT_016 - Ném ngoại lệ khi đơn hàng chưa đạt giá trị tối thiểu (BR-PRC-03)")
    void testRejectOrderBelowMinimumValue() {
        Voucher voucher = buildActiveFixedVoucher();
        Mockito.when(voucherRepository.findByCode("VAMOS50K")).thenReturn(Optional.of(voucher));

        IllegalArgumentException ex = Assertions.assertThrows(IllegalArgumentException.class,
                () -> service.calculateVoucherDiscount("VAMOS50K", 10, 499_000L, now));

        Assertions.assertTrue(ex.getMessage().contains("giá trị tối thiểu"));
        Mockito.verify(voucherRepository, Mockito.never()).hasUserUsedVoucher(Mockito.anyInt(), Mockito.anyInt());
    }

    @Test
    @DisplayName("TC_UNIT_017 - Ném ngoại lệ khi voucher không tồn tại hoặc hết hạn")
    void testRejectNonExistentOrExpiredVoucher() {
        Mockito.when(voucherRepository.findByCode("UNKNOWN")).thenReturn(Optional.empty());

        Assertions.assertThrows(IllegalArgumentException.class,
                () -> service.calculateVoucherDiscount("UNKNOWN", 10, 1_000_000L, now));

        Voucher expired = new Voucher(
                2, "OLD2025", "fixed", 50_000L, 0L, 100, 0, true,
                now.minusDays(20), now.minusDays(1)
        );
        Mockito.when(voucherRepository.findByCode("OLD2025")).thenReturn(Optional.of(expired));

        Assertions.assertThrows(IllegalArgumentException.class,
                () -> service.calculateVoucherDiscount("OLD2025", 10, 1_000_000L, now));
    }

    @Test
    @DisplayName("TC_UNIT_018 - Giảm theo phần trăm (%) không vượt quá tổng tiền hàng")
    void testPercentageDiscountCappedAtSubtotal() {
        Voucher pctVoucher = new Voucher(
                3, "SALE20", "percentage", 20L, 0L, 0, 0, true,
                now.minusDays(1), now.plusDays(1)
        );
        Mockito.when(voucherRepository.findByCode("SALE20")).thenReturn(Optional.of(pctVoucher));
        Mockito.when(voucherRepository.hasUserUsedVoucher(3, 10)).thenReturn(false);

        long discount = service.calculateVoucherDiscount("SALE20", 10, 1_000_000L, now);
        Assertions.assertEquals(200_000L, discount);
    }
}
