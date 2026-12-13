package pages;

import data.TestData;
import org.openqa.selenium.By;
import org.openqa.selenium.JavascriptExecutor;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

/**
 * Page Object Model cho trang Đăng ký VAMOS STORE (/auth/register).
 * Locator đối chiếu từ src/views/pages/auth/register.pug.
 */
public class RegisterPage {

    private final WebDriver driver;
    private final WebDriverWait wait;

    private final By fullNameInput = By.id("full_name");
    private final By emailInput = By.id("email");
    private final By phoneInput = By.id("phone");
    private final By passwordInput = By.id("password");
    private final By confirmPasswordInput = By.id("confirm_password");
    private final By submitButton = By.cssSelector("form[action='/auth/register'] button[type='submit']");
    private final By heading = By.cssSelector("h2");
    private final By errorBanner = By.cssSelector("div.bg-red-50.text-red-700");

    public RegisterPage(WebDriver driver, WebDriverWait wait) {
        this.driver = driver;
        this.wait = wait;
    }

    public void open() {
        driver.get(TestData.REGISTER_URL);
    }

    public boolean isLoaded() {
        WebElement h = wait.until(ExpectedConditions.visibilityOfElementLocated(heading));
        return h.isDisplayed()
                && driver.findElement(fullNameInput).isDisplayed()
                && driver.findElement(emailInput).isDisplayed()
                && driver.findElement(phoneInput).isDisplayed()
                && driver.findElement(passwordInput).isDisplayed()
                && driver.findElement(confirmPasswordInput).isDisplayed()
                && driver.findElement(submitButton).isDisplayed();
    }

    public void disableClientValidation() {
        ((JavascriptExecutor) driver).executeScript(
                "document.querySelector(\"form[action='/auth/register']\").setAttribute('novalidate', 'true');"
        );
    }

    public void fillForm(String fullName, String email, String phone, String password, String confirmPassword) {
        WebElement fn = wait.until(ExpectedConditions.visibilityOfElementLocated(fullNameInput));
        fn.clear();
        fn.sendKeys(fullName);

        WebElement em = driver.findElement(emailInput);
        em.clear();
        em.sendKeys(email);

        WebElement ph = driver.findElement(phoneInput);
        ph.clear();
        ph.sendKeys(phone);

        WebElement pw = driver.findElement(passwordInput);
        pw.clear();
        pw.sendKeys(password);

        WebElement cpw = driver.findElement(confirmPasswordInput);
        cpw.clear();
        cpw.sendKeys(confirmPassword);
    }

    public void clickSubmit() {
        wait.until(ExpectedConditions.elementToBeClickable(submitButton)).click();
    }

    public void register(String fullName, String email, String phone, String password, String confirmPassword) {
        fillForm(fullName, email, phone, password, confirmPassword);
        clickSubmit();
    }

    public String getErrorMessage() {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(errorBanner)).getText().trim();
    }

    public boolean isErrorDisplayed() {
        return wait.until(ExpectedConditions.visibilityOfElementLocated(errorBanner)).isDisplayed();
    }

    public String getFullNameValidationMessage() {
        return driver.findElement(fullNameInput).getAttribute("validationMessage");
    }

    public String getEmailValidationMessage() {
        return driver.findElement(emailInput).getAttribute("validationMessage");
    }

    public String getPasswordInputType() {
        return driver.findElement(passwordInput).getAttribute("type");
    }

    public String getConfirmPasswordInputType() {
        return driver.findElement(confirmPasswordInput).getAttribute("type");
    }

    public String getCurrentUrl() {
        return driver.getCurrentUrl();
    }
}
