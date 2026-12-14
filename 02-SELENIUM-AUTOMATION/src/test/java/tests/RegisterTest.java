package tests;

import base.BaseTest;
import data.TestData;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.openqa.selenium.support.ui.ExpectedConditions;
import pages.LoginPage;
import pages.RegisterPage;

/**
 * Kiểm thử tự động chức năng Đăng ký tài khoản (Register) trên VAMOS STORE (/auth/register).
 * Liên kết Test Case: TC_REGISTER_001 đến TC_REGISTER_015.
 */
public class RegisterTest extends BaseTest {

    private RegisterPage registerPage;

    @BeforeEach
    public void initPage() {
        registerPage = new RegisterPage(driver, wait);
        registerPage.open();
    }

    @Test
    @Tag("smoke")
    @DisplayName("TC_REGISTER_001 - Trang Đăng ký tải thành công và hiển thị đủ 5 trường nhập liệu")
    public void testRegisterPageLoaded() {
        Assertions.assertTrue(registerPage.isLoaded(),
                "Trang Đăng ký phải hiển thị Họ tên, Email, SĐT, Mật khẩu, Xác nhận mật khẩu và nút Submit.");
        Assertions.assertEquals("password", registerPage.getPasswordInputType());
        Assertions.assertEquals("password", registerPage.getConfirmPasswordInputType());
    }

    @Test
    @Tag("smoke")
    @DisplayName("TC_REGISTER_002 - Đăng ký tài khoản mới thành công với dữ liệu hợp lệ")
    public void testRegisterSuccess() {
        String uniqueEmail = "vamos_qa_" + System.currentTimeMillis() + "@vamos.vn";
        registerPage.register(
                TestData.VALID_REG_NAME,
                uniqueEmail,
                TestData.VALID_REG_PHONE,
                TestData.VALID_REG_PASSWORD,
                TestData.VALID_REG_PASSWORD
        );

        wait.until(ExpectedConditions.not(ExpectedConditions.urlContains("/auth/register")));
        Assertions.assertFalse(registerPage.getCurrentUrl().contains("/auth/register"),
                "Đăng ký thành công phải tự động đăng nhập và chuyển hướng về trang chủ.");
    }

    @Test
    @DisplayName("TC_REGISTER_003 - Từ chối khi bỏ trống Họ và tên (kiểm tra phía Server)")
    public void testEmptyFullName() {
        registerPage.disableClientValidation();
        registerPage.register(
                TestData.EMPTY,
                "qa_empty_name@vamos.vn",
                TestData.VALID_REG_PHONE,
                TestData.VALID_REG_PASSWORD,
                TestData.VALID_REG_PASSWORD
        );

        Assertions.assertTrue(registerPage.isErrorDisplayed());
        Assertions.assertEquals(TestData.ERR_REG_EMPTY, registerPage.getErrorMessage());
    }

    @Test
    @DisplayName("TC_REGISTER_004 - Từ chối khi Họ và tên ngắn hơn 2 ký tự")
    public void testShortFullName() {
        registerPage.disableClientValidation();
        registerPage.register(
                "A",
                "qa_short_name@vamos.vn",
                TestData.VALID_REG_PHONE,
                TestData.VALID_REG_PASSWORD,
                TestData.VALID_REG_PASSWORD
        );

        Assertions.assertTrue(registerPage.isErrorDisplayed());
        Assertions.assertEquals(TestData.ERR_REG_FULLNAME, registerPage.getErrorMessage());
    }

    @ParameterizedTest(name = "TC_REGISTER_005 - Email sai định dạng: {0}")
    @ValueSource(strings = {"abc", "abc@", "user@domain"})
    @DisplayName("TC_REGISTER_005 - Từ chối Email không đúng định dạng")
    public void testInvalidEmailFormat(String badEmail) {
        registerPage.disableClientValidation();
        registerPage.register(
                TestData.VALID_REG_NAME,
                badEmail,
                TestData.VALID_REG_PHONE,
                TestData.VALID_REG_PASSWORD,
                TestData.VALID_REG_PASSWORD
        );

        Assertions.assertTrue(registerPage.isErrorDisplayed());
        Assertions.assertEquals(TestData.ERR_REG_EMAIL_FORMAT, registerPage.getErrorMessage());
    }

    @ParameterizedTest(name = "TC_REGISTER_006 - Số điện thoại sai định dạng VN: {0}")
    @ValueSource(strings = {"123456", "0123456789", "09012abc67"})
    @DisplayName("TC_REGISTER_006 - Từ chối số điện thoại không đúng chuẩn Việt Nam 10 chữ số")
    public void testInvalidPhoneNumber(String badPhone) {
        registerPage.disableClientValidation();
        registerPage.register(
                TestData.VALID_REG_NAME,
                "qa_bad_phone@vamos.vn",
                badPhone,
                TestData.VALID_REG_PASSWORD,
                TestData.VALID_REG_PASSWORD
        );

        Assertions.assertTrue(registerPage.isErrorDisplayed());
        Assertions.assertEquals(TestData.ERR_REG_PHONE, registerPage.getErrorMessage());
    }

    @Test
    @DisplayName("TC_REGISTER_007 - Từ chối mật khẩu ngắn hơn 6 ký tự (giá trị biên 5 ký tự)")
    public void testShortPassword() {
        registerPage.disableClientValidation();
        registerPage.register(
                TestData.VALID_REG_NAME,
                "qa_short_pw@vamos.vn",
                TestData.VALID_REG_PHONE,
                "12345",
                "12345"
        );

        Assertions.assertTrue(registerPage.isErrorDisplayed());
        Assertions.assertEquals(TestData.ERR_REG_PASSWORD, registerPage.getErrorMessage());
    }

    @Test
    @DisplayName("TC_REGISTER_008 - Từ chối khi Mật khẩu xác nhận không khớp")
    public void testPasswordMismatch() {
        registerPage.disableClientValidation();
        registerPage.register(
                TestData.VALID_REG_NAME,
                "qa_mismatch@vamos.vn",
                TestData.VALID_REG_PHONE,
                TestData.VALID_REG_PASSWORD,
                "DifferentPass@123"
        );

        Assertions.assertTrue(registerPage.isErrorDisplayed());
        Assertions.assertEquals(TestData.ERR_REG_CONFIRM, registerPage.getErrorMessage());
    }

    @Test
    @DisplayName("TC_REGISTER_009 - Từ chối đăng ký khi Email đã tồn tại trong CSDL")
    public void testDuplicateEmailRejected() {
        // Tạo trước 1 tài khoản mới
        String existingEmail = "vamos_dup_" + System.currentTimeMillis() + "@vamos.vn";
        registerPage.register(
                TestData.VALID_REG_NAME,
                existingEmail,
                TestData.VALID_REG_PHONE,
                TestData.VALID_REG_PASSWORD,
                TestData.VALID_REG_PASSWORD
        );
        wait.until(ExpectedConditions.not(ExpectedConditions.urlContains("/auth/register")));

        // Đăng xuất để quay lại thử đăng ký trùng chính email đó
        LoginPage loginPage = new LoginPage(driver, wait);
        loginPage.logoutViaPostFormIfVisible();

        registerPage.open();
        registerPage.register(
                TestData.VALID_REG_NAME,
                existingEmail,
                TestData.VALID_REG_PHONE,
                TestData.VALID_REG_PASSWORD,
                TestData.VALID_REG_PASSWORD
        );

        Assertions.assertTrue(registerPage.isErrorDisplayed());
        Assertions.assertEquals(TestData.ERR_REG_DUPLICATE_EMAIL, registerPage.getErrorMessage());
    }

    @Test
    @DisplayName("TC_REGISTER_010 - Kiểm tra validation bắt buộc phía trình duyệt khi để trống trường Họ tên")
    public void testClientSideRequiredValidation() {
        registerPage.clickSubmit();
        Assertions.assertFalse(registerPage.getFullNameValidationMessage().isEmpty(),
                "Trình duyệt phải hiển thị cảnh báo required khi để trống Họ và tên.");
    }
}
