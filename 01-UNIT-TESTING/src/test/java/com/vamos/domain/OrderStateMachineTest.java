package com.vamos.domain;

import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

/**
 * Bộ Unit Test cho OrderStateMachine (BR-ORD-01 & BR-ORD-02).
 * Liên kết Test Case: TC_UNIT_010 đến TC_UNIT_013.
 */
public class OrderStateMachineTest {

    private OrderStateMachine stateMachine;

    @BeforeAll
    static void initSuite() {
        System.out.println("[JUnit 5] Bắt đầu kiểm thử OrderStateMachine (BR-ORD-01, BR-ORD-02)...");
    }

    @AfterAll
    static void finishSuite() {
        System.out.println("[JUnit 5] Hoàn tất kiểm thử OrderStateMachine.");
    }

    @BeforeEach
    void setUp() {
        stateMachine = new OrderStateMachine();
    }

    @AfterEach
    void tearDown() {
        stateMachine = null;
    }

    @Test
    @Tag("smoke")
    @DisplayName("TC_UNIT_010 - Khách hàng chỉ được tự hủy đơn khi đang ở trạng thái PENDING")
    void testCustomerCancelPermission() {
        Assertions.assertAll(
                () -> Assertions.assertTrue(stateMachine.canCustomerCancel(OrderStateMachine.PENDING)),
                () -> Assertions.assertFalse(stateMachine.canCustomerCancel(OrderStateMachine.CONFIRMED)),
                () -> Assertions.assertFalse(stateMachine.canCustomerCancel(OrderStateMachine.PROCESSING)),
                () -> Assertions.assertFalse(stateMachine.canCustomerCancel(OrderStateMachine.SHIPPING)),
                () -> Assertions.assertFalse(stateMachine.canCustomerCancel(OrderStateMachine.COMPLETED))
        );
    }

    @Test
    @DisplayName("TC_UNIT_011 - Staff/Admin được hủy đơn ở PENDING và CONFIRMED, bị chặn từ PROCESSING")
    void testStaffCancelPermission() {
        Assertions.assertAll(
                () -> Assertions.assertTrue(stateMachine.canStaffCancel(OrderStateMachine.PENDING)),
                () -> Assertions.assertTrue(stateMachine.canStaffCancel(OrderStateMachine.CONFIRMED)),
                () -> Assertions.assertFalse(stateMachine.canStaffCancel(OrderStateMachine.PROCESSING)),
                () -> Assertions.assertFalse(stateMachine.canStaffCancel(OrderStateMachine.SHIPPING)),
                () -> Assertions.assertFalse(stateMachine.canStaffCancel(OrderStateMachine.COMPLETED))
        );
    }

    @ParameterizedTest(name = "TC_UNIT_012 - Chuyển trạng thái hợp lệ: {0} -> {1}")
    @CsvSource({
            "PENDING, CONFIRMED",
            "PENDING, CANCELLED",
            "CONFIRMED, PROCESSING",
            "CONFIRMED, CANCELLED",
            "PROCESSING, SHIPPING",
            "SHIPPING, COMPLETED"
    })
    @DisplayName("TC_UNIT_012 - Cho phép các bước chuyển trạng thái hợp lệ theo vòng đời đơn hàng")
    void testValidTransitions(String fromStatus, String toStatus) {
        Assertions.assertTrue(stateMachine.isValidTransition(fromStatus, toStatus));
    }

    @ParameterizedTest(name = "TC_UNIT_013 - Chuyển trạng thái không hợp lệ: {0} -> {1}")
    @CsvSource({
            "PENDING, COMPLETED",
            "PROCESSING, CANCELLED",
            "COMPLETED, CANCELLED",
            "CANCELLED, PENDING"
    })
    @DisplayName("TC_UNIT_013 - Từ chối nhảy cóc hoặc đảo ngược trạng thái kết thúc")
    void testInvalidTransitions(String fromStatus, String toStatus) {
        Assertions.assertFalse(stateMachine.isValidTransition(fromStatus, toStatus));
    }
}
