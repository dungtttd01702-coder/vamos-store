package com.vamos.domain;

import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;

/**
 * Bộ Unit Test cho InputValidator (ánh xạ src/utils/validator.js).
 * Liên kết Test Case: TC_UNIT_001 đến TC_UNIT_009.
 */
public class InputValidatorTest {

    @ParameterizedTest(name = "TC_UNIT_001 - Email hợp lệ: {0}")
    @Tag("smoke")
    @ValueSource(strings = {
            "student@vamos.vn",
            "123@gmail.com",
            " abc@gmail.com ",
            "Abc.Def@Vamos.Edu.Vn"
    })
    @DisplayName("TC_UNIT_001 - Chấp nhận các địa chỉ Email hợp lệ")
    void testValidEmails(String email) {
        Assertions.assertTrue(InputValidator.isValidEmail(email),
                "Email hợp lệ phải được chấp nhận: " + email);
    }

    @ParameterizedTest(name = "TC_UNIT_002 - Email không hợp lệ: {0}")
    @ValueSource(strings = {
            "123@gmail",
            "abc",
            "abc@",
            "",
            "   "
    })
    @DisplayName("TC_UNIT_002 - Từ chối các địa chỉ Email sai định dạng hoặc rỗng")
    void testInvalidEmails(String email) {
        Assertions.assertFalse(InputValidator.isValidEmail(email),
                "Email sai định dạng phải bị từ chối: " + email);
    }

    @Test
    @DisplayName("TC_UNIT_003 - Từ chối Email null hoặc vượt quá 150 ký tự")
    void testNullAndOversizedEmail() {
        String longLocal = "a".repeat(145) + "@vamos.vn";
        Assertions.assertAll(
                () -> Assertions.assertFalse(InputValidator.isValidEmail(null)),
                () -> Assertions.assertFalse(InputValidator.isValidEmail(longLocal))
        );
    }

    @ParameterizedTest(name = "TC_UNIT_004 - Số điện thoại VN: {0} -> {1}")
    @CsvSource({
            "0901234567, true",
            "+84901234567, true",
            "0381234567, true",
            "123456, false",
            "0123456789, false",
            "09012abc67, false"
    })
    @DisplayName("TC_UNIT_004 - Kiểm tra định dạng số điện thoại Việt Nam")
    void testPhoneValidation(String phone, boolean expected) {
        Assertions.assertEquals(expected, InputValidator.isValidPhone(phone));
    }

    @ParameterizedTest(name = "TC_UNIT_005 - Kiểm tra biên độ dài mật khẩu: '{0}' -> {1}")
    @CsvSource({
            "12345, false",
            "123456, true",
            "Password123, true",
            "'', false"
    })
    @Tag("smoke")
    @DisplayName("TC_UNIT_005 - Kiểm tra giá trị biên độ dài tối thiểu 6 ký tự của mật khẩu")
    void testPasswordBoundary(String password, boolean expected) {
        Assertions.assertEquals(expected, InputValidator.isValidPassword(password));
    }

    @Test
    @DisplayName("TC_UNIT_006 - Kiểm tra biên họ tên (tối thiểu 2 ký tự sau khi trim)")
    void testFullNameValidation() {
        Assertions.assertAll(
                () -> Assertions.assertTrue(InputValidator.isValidFullName("Trần Trung Dũng")),
                () -> Assertions.assertTrue(InputValidator.isValidFullName("An")),
                () -> Assertions.assertFalse(InputValidator.isValidFullName("A")),
                () -> Assertions.assertFalse(InputValidator.isValidFullName("   ")),
                () -> Assertions.assertFalse(InputValidator.isValidFullName(null))
        );
    }

    @ParameterizedTest(name = "TC_UNIT_007 - Số lượng bán lẻ hợp lệ: {0}")
    @Tag("smoke")
    @ValueSource(strings = {"1", "5", "10"})
    @DisplayName("TC_UNIT_007 - Chấp nhận số lượng đặt hàng từ 1 đến 10 đôi")
    void testValidCartQuantities(String qty) {
        InputValidator.QuantityValidationResult res = InputValidator.validateCartQuantity(qty);
        Assertions.assertAll(
                () -> Assertions.assertTrue(res.isValid()),
                () -> Assertions.assertNotNull(res.getQuantity()),
                () -> Assertions.assertNull(res.getMessage())
        );
    }

    @ParameterizedTest(name = "TC_UNIT_008 - Số lượng không hợp lệ: '{0}'")
    @ValueSource(strings = {"0", "-1", "1.5", "1e1", "abc", "", "   "})
    @DisplayName("TC_UNIT_008 - Từ chối số lượng 0, âm, thập phân, ký tự hoặc rỗng")
    void testInvalidCartQuantities(String qty) {
        InputValidator.QuantityValidationResult res = InputValidator.validateCartQuantity(qty);
        Assertions.assertAll(
                () -> Assertions.assertFalse(res.isValid()),
                () -> Assertions.assertNull(res.getQuantity()),
                () -> Assertions.assertNotNull(res.getMessage())
        );
    }

    @Test
    @DisplayName("TC_UNIT_009 - Từ chối số lượng vượt mức bán lẻ (> 10) và trả về thông báo mua sỉ")
    void testWholesaleQuantityNotice() {
        InputValidator.QuantityValidationResult res = InputValidator.validateCartQuantity("11");
        Assertions.assertAll(
                () -> Assertions.assertFalse(res.isValid()),
                () -> Assertions.assertTrue(res.getMessage().contains("1900 2126"))
        );
    }
}
