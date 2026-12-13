package com.vamos.domain;

import java.util.Map;
import java.util.Set;

/**
 * Máy trạng thái đơn hàng VAMOS STORE.
 * Ánh xạ quy tắc BR-ORD-01 và BR-ORD-02 trong docs/analysis/05-business-rules.md.
 */
public class OrderStateMachine {

    public static final String PENDING = "PENDING";
    public static final String CONFIRMED = "CONFIRMED";
    public static final String PROCESSING = "PROCESSING";
    public static final String SHIPPING = "SHIPPING";
    public static final String COMPLETED = "COMPLETED";
    public static final String CANCELLED = "CANCELLED";

    private static final Map<String, Set<String>> ALLOWED_TRANSITIONS = Map.of(
            PENDING, Set.of(CONFIRMED, CANCELLED),
            CONFIRMED, Set.of(PROCESSING, CANCELLED),
            PROCESSING, Set.of(SHIPPING),
            SHIPPING, Set.of(COMPLETED),
            COMPLETED, Set.of(),
            CANCELLED, Set.of()
    );

    /**
     * Customer chỉ được phép tự hủy đơn khi đơn hàng đang ở trạng thái PENDING (BR-ORD-02).
     */
    public boolean canCustomerCancel(String currentStatus) {
        return PENDING.equals(currentStatus);
    }

    /**
     * Staff/Admin được phép hủy đơn khi đơn đang ở PENDING hoặc CONFIRMED (BR-ORD-02).
     */
    public boolean canStaffCancel(String currentStatus) {
        return PENDING.equals(currentStatus) || CONFIRMED.equals(currentStatus);
    }

    /**
     * Kiểm tra chuyển đổi trạng thái hợp lệ theo BR-ORD-01.
     */
    public boolean isValidTransition(String fromStatus, String toStatus) {
        if (fromStatus == null || toStatus == null) {
            return false;
        }
        Set<String> allowed = ALLOWED_TRANSITIONS.get(fromStatus);
        return allowed != null && allowed.contains(toStatus);
    }
}
