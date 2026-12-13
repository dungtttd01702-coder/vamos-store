package pages;

import data.TestData;
import org.openqa.selenium.By;
import org.openqa.selenium.JavascriptExecutor;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

/**
 * Page Object Model cho trang Đăng nhập VAMOS STORE (/auth/login).
 * Locator đối chiếu từ src/views/pages/auth/login.pug.
 */
public class LoginPage {

    private final WebDriver driver;
    private final WebDriverWait wait;

    private final By emailInput = By.id("email");
    private final By passwordInput = By.id("password");
    private final By submitButton = By.cssSelector("form[action='/auth/login'] button[type='submit']");
    private final By loginHeading = By.cssSelector("h2");
    private final By errorBanner = By.cssSelector("div.bg-red-50.text-red-700");
    private final By customerFillerBtn = By.id("btn-fill-test-account");
    private final By adminFillerBtn = By.id("btn-fill-test-admin-account");
    private final By registerLink = By.cssSelector("a[href='/auth/register']");
    private final By logoutButton = By.cssSelector("form[action='/auth/logout'] button[type='submit']");

    public LoginPage(WebDriver driver, WebDriverWait wait) {
        this.driver = driver;
        this.wait = wait;
    }

    public void open() {
        driver.get(TestData.LOGIN_URL);
    }

    public boolean isLoaded() {
        WebElement heading = wait.until(ExpectedConditions.visibilityOfElementLocated(loginHeading));
        return heading.isDisplayed()
                && driver.findElement(emailInput).isDisplayed()
                && driver.findElement(passwordInput).isDisplayed()
                && driver.findElement(submitButton).isDisplayed();
    }

    public void enterEmail(String email) {
        WebElement el = wait.until(ExpectedConditions.visibilityOfElementLocated(emailInput));
        el.clear();
        el.sendKeys(email);
    }

    public void enterPassword(String password) {
        WebElement el = wait.until(ExpectedConditions.visibilityOfElementLocated(passwordInput));
        el.clear();
        el.sendKeys(password);
    }

    public void clickSubmit() {
        wait.until(ExpectedConditions.elementToBeClickable(submitButton)).click();
    }

    public void login(String email, String password) {
        enterEmail(email);
        enterPassword(password);
        clickSubmit();
    }

    /**
     * Tắt kiểm tra HTML5 phía trình duyệt (novalidate) để kiểm thử thông báo lỗi phía Server (AuthController).
     */
    public void disableClientValidation() {
        ((JavascriptExecutor) driver).executeScript(
                "document.querySelector(\"form[action='/auth/login']\").setAttribute('novalidate', 'true');"
        );
    }

    public void fillDemoCustomerCredentials() {
        wait.until(ExpectedConditions.elementToBeClickable(customerFillerBtn)).click();
    }

    public void loginAsDemoCustomerViaFiller() {
        fillDemoCustomerCredentials();
        clickSubmit();
    }

    public void loginAsDemoAdminViaFiller() {
        wait.until(ExpectedConditions.elementToBeClickable(adminFillerBtn)).click();
        clickSubmit();
    }

    public String getErrorMessage() {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(errorBanner)).getText().trim();
    }

    public boolean isErrorDisplayed() {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(errorBanner)).isDisplayed();
    }

    public String getEmailValidationMessage() {
        return driver.findElement(emailInput).getAttribute("validationMessage");
    }

    public String getPasswordInputType() {
        return driver.findElement(passwordInput).getAttribute("type");
    }

    public boolean isEmailDisplayedAndEnabled() {
        WebElement el = wait.until(ExpectedConditions.visibilityOfElementLocated(emailInput));
        return el.isDisplayed() && el.isEnabled();
    }

    public boolean isPasswordDisplayedAndEnabled() {
        WebElement el = wait.until(ExpectedConditions.visibilityOfElementLocated(passwordInput));
        return el.isDisplayed() && el.isEnabled();
    }

    public boolean isSubmitDisplayedAndEnabled() {
        WebElement el = wait.until(ExpectedConditions.visibilityOfElementLocated(submitButton));
        return el.isDisplayed() && el.isEnabled();
    }

    public String getSubmitButtonText() {
        return driver.findElement(submitButton).getText().trim();
    }

    public void clickRegisterLink() {
        wait.until(ExpectedConditions.elementToBeClickable(registerLink)).click();
    }

    public void logoutViaPostFormIfVisible() {
        var buttons = driver.findElements(logoutButton);
        if (!buttons.isEmpty() && buttons.get(0).isDisplayed()) {
            wait.until(ExpectedConditions.elementToBeClickable(logoutButton)).click();
        } else {
            ((JavascriptExecutor) driver).executeScript(
                    "var f = document.querySelector(\"form[action='/auth/logout']\"); if (f) f.submit();"
            );
        }
    }

    public String getCurrentUrl() {
        return driver.getCurrentUrl();
    }

    public String getPageTitle() {
        return driver.getTitle();
    }
}
