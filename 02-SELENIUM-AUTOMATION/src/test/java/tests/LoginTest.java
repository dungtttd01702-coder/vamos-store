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

/**
 * Kiểm thử tự động chức năng Đăng nhập (Login) trên VAMOS STORE (/auth/login).
 * Liên kết Test Case: TC_LOGIN_001 đến TC_LOGIN_020.
 */
public class LoginTest extends BaseTest {

    private LoginPage loginPage;

    @BeforeEach
    public void initPage() {
        loginPage = new LoginPage(driver, wait);
        loginPage.open();
    }

    @Test
    @Tag("smoke")
    @DisplayName("TC_LOGIN_001 - Trang Login tải thành công và hiển thị đầy đủ thành phần")
    public void testLoginPageLoaded() {
        Assertions.assertTrue(loginPage.isLoaded(), "Trang Login phải hiển thị đầy đủ Email, Password và nút Submit.");
        Assertions.assertTrue(loginPage.getPageTitle().contains("Đăng Nhập"));
        Assertions.assertTrue(loginPage.getCurrentUrl().contains("/auth/login"));
    }

    @Test
    @DisplayName("TC_LOGIN_002 - Kiểm tra hiển thị và khả năng nhập liệu các trường Login")
    public void testLoginFieldsAndMasking() {
        Assertions.assertAll(
                () -> Assertions.assertTrue(loginPage.isEmailDisplayedAndEnabled()),
                () -> Assertions.assertTrue(loginPage.isPasswordDisplayedAndEnabled()),
                () -> Assertions.assertEquals("password", loginPage.getPasswordInputType(),
                        "Ô mật khẩu phải có type='password' để che ký tự."),
                () -> Assertions.assertTrue(loginPage.isSubmitDisplayedAndEnabled()),
                () -> Assertions.assertEquals("ĐĂNG NHẬP NGAY", loginPage.getSubmitButtonText())
        );
    }

    @Test
    @Tag("smoke")
    @DisplayName("TC_LOGIN_003 - Đăng nhập thành công với tài khoản Customer demo")
    public void testCustomerLoginSuccess() {
        loginPage.loginAsDemoCustomerViaFiller();
        wait.until(ExpectedConditions.not(ExpectedConditions.urlContains("/auth/login")));

        Assertions.assertFalse(loginPage.getCurrentUrl().contains("/auth/login"),
                "Sau khi đăng nhập Customer thành công phải chuyển hướng khỏi trang Login.");
    }

    @Test
    @Tag("smoke")
    @DisplayName("TC_LOGIN_004 - Đăng nhập thành công với tài khoản Admin demo chuyển đến Dashboard")
    public void testAdminLoginSuccess() {
        loginPage.loginAsDemoAdminViaFiller();
        wait.until(ExpectedConditions.urlContains("/admin/dashboard"));

        Assertions.assertTrue(loginPage.getCurrentUrl().contains("/admin/dashboard"),
                "Tài khoản Admin phải được chuyển hướng vào /admin/dashboard.");
    }

    @Test
    @DisplayName("TC_LOGIN_005 - Đăng nhập thất bại khi Email không tồn tại trong hệ thống")
    public void testNonExistentEmail() {
        loginPage.login(TestData.NON_EXISTENT_EMAIL, TestData.WRONG_PASSWORD);

        Assertions.assertTrue(loginPage.isErrorDisplayed());
        Assertions.assertEquals(TestData.ERR_LOGIN_WRONG_CREDENTIALS, loginPage.getErrorMessage());
        Assertions.assertTrue(loginPage.getCurrentUrl().contains("/auth/login"));
    }

    @Test
    @DisplayName("TC_LOGIN_006 - Đăng nhập thất bại khi sai mật khẩu (kiểm tra phía Server)")
    public void testWrongPasswordWithDemoCustomerEmail() {
        // Điền email tài khoản Customer hợp lệ qua nút filler rồi ghi đè mật khẩu sai
        loginPage.fillDemoCustomerCredentials();
        loginPage.enterPassword(TestData.WRONG_PASSWORD);
        loginPage.clickSubmit();

        Assertions.assertTrue(loginPage.isErrorDisplayed());
        Assertions.assertEquals(TestData.ERR_LOGIN_WRONG_CREDENTIALS, loginPage.getErrorMessage());
    }

    @Test
    @DisplayName("TC_LOGIN_007 - Từ chối khi để trống Email (kiểm tra validation HTML5 & Server)")
    public void testEmptyEmail() {
        loginPage.enterPassword(TestData.WRONG_PASSWORD);
        loginPage.clickSubmit();
        Assertions.assertFalse(loginPage.getEmailValidationMessage().isEmpty(),
                "Trình duyệt phải báo lỗi bắt buộc nhập Email.");

        loginPage.disableClientValidation();
        loginPage.login(TestData.EMPTY, TestData.WRONG_PASSWORD);
        Assertions.assertEquals(TestData.ERR_LOGIN_EMPTY, loginPage.getErrorMessage());
    }

    @Test
    @DisplayName("TC_LOGIN_008 - Từ chối khi để trống Password (kiểm tra phía Server)")
    public void testEmptyPassword() {
        loginPage.disableClientValidation();
        loginPage.login(TestData.NON_EXISTENT_EMAIL, TestData.EMPTY);

        Assertions.assertTrue(loginPage.isErrorDisplayed());
        Assertions.assertEquals(TestData.ERR_LOGIN_EMPTY, loginPage.getErrorMessage());
    }

    @Test
    @DisplayName("TC_LOGIN_009 - Từ chối khi để trống cả Email và Password")
    public void testBothEmpty() {
        loginPage.disableClientValidation();
        loginPage.login(TestData.EMPTY, TestData.EMPTY);

        Assertions.assertTrue(loginPage.isErrorDisplayed());
        Assertions.assertEquals(TestData.ERR_LOGIN_EMPTY, loginPage.getErrorMessage());
    }

    @ParameterizedTest(name = "TC_LOGIN_010 - Email sai định dạng: {0}")
    @ValueSource(strings = {"abc", "abc@", "123@gmail", "   "})
    @DisplayName("TC_LOGIN_010 - Kiểm tra tham số hóa các Email sai định dạng hoặc chỉ chứa khoảng trắng")
    public void testInvalidEmailFormatsServerSide(String badEmail) {
        loginPage.disableClientValidation();
        loginPage.login(badEmail, TestData.WRONG_PASSWORD);

        Assertions.assertTrue(loginPage.isErrorDisplayed());
        String msg = loginPage.getErrorMessage();
        Assertions.assertTrue(
                msg.equals(TestData.ERR_LOGIN_EMAIL_FORMAT) || msg.equals(TestData.ERR_LOGIN_EMPTY),
                "Thông báo lỗi thực tế không hợp lệ: " + msg
        );
    }

    @Test
    @DisplayName("TC_LOGIN_011 - Chuyển hướng sang trang Đăng ký khi bấm liên kết Đăng ký")
    public void testNavigateToRegisterPage() {
        loginPage.clickRegisterLink();
        wait.until(ExpectedConditions.urlContains("/auth/register"));
        Assertions.assertTrue(loginPage.getCurrentUrl().contains("/auth/register"));
    }

    @Test
    @Tag("smoke")
    @DisplayName("TC_LOGIN_012 - Đăng xuất thành công bằng form Logout")
    public void testLogoutSuccess() {
        loginPage.loginAsDemoCustomerViaFiller();
        wait.until(ExpectedConditions.not(ExpectedConditions.urlContains("/auth/login")));

        loginPage.logoutViaPostFormIfVisible();
        wait.until(ExpectedConditions.urlContains("/"));
        loginPage.open();
        Assertions.assertTrue(loginPage.isLoaded(), "Sau khi đăng xuất phải mở lại được form Login.");
    }

    @Test
    @DisplayName("TC_LOGIN_013 - Chặn truy cập trang quản trị /admin/dashboard khi chưa đăng nhập")
    public void testUnauthenticatedAccessToAdminDashboardBlocked() {
        driver.get(TestData.ADMIN_DASHBOARD_URL);
        wait.until(ExpectedConditions.urlContains("/auth/login"));

        Assertions.assertTrue(loginPage.getCurrentUrl().contains("/auth/login"),
                "Người dùng chưa đăng nhập phải bị chuyển hướng về /auth/login khi vào trang Admin.");
    }
}
