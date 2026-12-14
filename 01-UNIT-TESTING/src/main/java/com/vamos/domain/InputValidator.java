package com.vamos.domain;

import java.util.regex.Pattern;

/**
 * Lớp kiểm tra tính hợp lệ dữ liệu đầu vào (Java Reference Module).
 * Ánh xạ 1-1 từ mã nguồn thực tế src/utils/validator.js của VAMOS STORE.
 */
public final class InputValidator {

    public static final int MAX_RETAIL_QUANTITY = 10;

    private static final Pattern EMAIL_PATTERN =
            Pattern.compile("^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$");

    private static final Pattern PHONE_PATTERN =
            Pattern.compile("^(0|\\+84)(3[2-9]|5[2689]|7[06-9]|8[1-9]|9[0-9])[0-9]{7}$");

    private static final Pattern POSITIVE_INT_PATTERN =
            Pattern.compile("^[1-9]\\d*$");

    private InputValidator() {
    }

    /**
     * Kiểm tra định dạng Email (tối đa 150 ký tự, có tên miền hợp lệ).
     */
    public static boolean isValidEmail(String email) {
        if (email == null) {
            return false;
        }
        String trimmed = email.trim();
        if (trimmed.isEmpty() || trimmed.length() > 150) {
            return false;
        }
        return EMAIL_PATTERN.matcher(trimmed).matches();
    }

    /**
     * Kiểm tra số điện thoại Việt Nam (10 chữ số, đầu 03/05/07/08/09 hoặc +84).
     */
    public static boolean isValidPhone(String phone) {
        if (phone == null) {
            return false;
        }
        String cleanPhone = phone.trim().replaceAll("[\\s.-]", "");
        return PHONE_PATTERN.matcher(cleanPhone).matches();
    }

    /**
     * Kiểm tra mật khẩu (độ dài từ 6 đến 100 ký tự theo validator.js).
     */
    public static boolean isValidPassword(String password) {
        if (password == null) {
            return false;
        }
        return password.length() >= 6 && password.length() <= 100;
    }

    /**
     * Kiểm tra họ và tên (từ 2 đến 100 ký tự sau khi cắt khoảng trắng 2 đầu).
     */
    public static boolean isValidFullName(String name) {
        if (name == null) {
            return false;
        }
        String trimmed = name.trim();
        return trimmed.length() >= 2 && trimmed.length() <= 100;
    }

    /**
     * Kiểm tra số lượng đặt hàng bán lẻ (từ 1 đến 10 đôi).
     */
    public static QuantityValidationResult validateCartQuantity(String rawQuantity) {
        if (rawQuantity == null || rawQuantity.trim().isEmpty()) {
            return QuantityValidationResult.invalid("Vui lòng cung cấp số lượng sản phẩm hợp lệ.");
        }
        String str = rawQuantity.trim();
        if (!POSITIVE_INT_PATTERN.matcher(str).matches()) {
            return QuantityValidationResult.invalid("Số lượng sản phẩm không hợp lệ (phải là số nguyên dương từ 1 đến 10).");
        }
        int num;
        try {
            num = Integer.parseInt(str);
        } catch (NumberFormatException ex) {
            return QuantityValidationResult.invalid("Số lượng sản phẩm không hợp lệ (phải là số nguyên dương từ 1 đến 10).");
        }
        if (num > MAX_RETAIL_QUANTITY) {
            return QuantityValidationResult.invalid(
                    "Đơn hàng bán lẻ trên website tối đa 10 đôi/sản phẩm. Nếu quý khách có nhu cầu mua sỉ số lượng lớn ("
                            + num + " đôi), vui lòng liên hệ Hotline 1900 2126 để nhận báo giá sỉ ưu đãi!"
            );
        }
        return QuantityValidationResult.valid(num);
    }

    public static final class QuantityValidationResult {
        private final boolean valid;
        private final Integer quantity;
        private final String message;

        private QuantityValidationResult(boolean valid, Integer quantity, String message) {
            this.valid = valid;
            this.quantity = quantity;
            this.message = message;
        }

        public static QuantityValidationResult valid(int quantity) {
            return new QuantityValidationResult(true, quantity, null);
        }

        public static QuantityValidationResult invalid(String message) {
            return new QuantityValidationResult(false, null, message);
        }

        public boolean isValid() {
            return valid;
        }

        public Integer getQuantity() {
            return quantity;
        }

        public String getMessage() {
            return message;
        }
    }
}
