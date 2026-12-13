package pages;

import data.TestData;
import org.openqa.selenium.Alert;
import org.openqa.selenium.By;
import org.openqa.selenium.JavascriptExecutor;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

import java.util.List;

/**
 * Page Object Model cho trang Quản lý Banners Admin (/admin/banners) thực thi CRUD.
 * Locator đối chiếu từ src/views/pages/admin/banners.pug.
 */
public class BannerCrudPage {

    private final WebDriver driver;
    private final WebDriverWait wait;

    private final By pageHeading = By.xpath("//h1[contains(normalize-space(), 'QUẢN LÝ BANNERS')]");
    private final By imageUrlInput = By.cssSelector("form[action='/admin/banners/create'] input[name='image_url']");
    private final By titleInput = By.cssSelector("form[action='/admin/banners/create'] input[name='title']");
    private final By linkUrlInput = By.cssSelector("form[action='/admin/banners/create'] input[name='link_url']");
    private final By displayOrderInput = By.cssSelector("form[action='/admin/banners/create'] input[name='display_order']");
    private final By createSubmitBtn = By.cssSelector("form[action='/admin/banners/create'] button[type='submit']");

    public BannerCrudPage(WebDriver driver, WebDriverWait wait) {
        this.driver = driver;
        this.wait = wait;
    }

    public void open() {
        driver.get(TestData.ADMIN_BANNERS_URL);
    }

    public boolean isLoaded() {
        WebElement h = wait.until(ExpectedConditions.visibilityOfElementLocated(pageHeading));
        return h.isDisplayed() && h.getText().contains("QUẢN LÝ BANNERS");
    }

    public void disableClientValidation() {
        ((JavascriptExecutor) driver).executeScript(
                "document.querySelector(\"form[action='/admin/banners/create']\").setAttribute('novalidate', 'true');"
        );
    }

    public void createBanner(String imageUrl, String title, String linkUrl, String displayOrder) {
        WebElement img = wait.until(ExpectedConditions.visibilityOfElementLocated(imageUrlInput));
        img.clear();
        img.sendKeys(imageUrl);

        WebElement t = driver.findElement(titleInput);
        t.clear();
        t.sendKeys(title);

        WebElement l = driver.findElement(linkUrlInput);
        l.clear();
        l.sendKeys(linkUrl);

        WebElement d = driver.findElement(displayOrderInput);
        d.clear();
        d.sendKeys(displayOrder);

        WebElement btn = wait.until(ExpectedConditions.elementToBeClickable(createSubmitBtn));
        ((JavascriptExecutor) driver).executeScript("arguments[0].scrollIntoView({block:'center'});", btn);
        btn.click();
    }

    public boolean isBannerVisibleInList(String title) {
        By locator = By.xpath("//h3[normalize-space()='" + title + "']");
        List<WebElement> found = driver.findElements(locator);
        return !found.isEmpty() && found.get(0).isDisplayed();
    }

    public boolean isBannerVisibleInStatsTable(String title) {
        By locator = By.xpath("//table//td//div[normalize-space()='" + title + "']");
        List<WebElement> found = driver.findElements(locator);
        return !found.isEmpty() && found.get(0).isDisplayed();
    }

    public String getBannerToggleButtonText(String title) {
        By btnLoc = By.xpath("//div[.//h3[normalize-space()='" + title + "']]//form[contains(@action,'/toggle')]/button[@type='submit']");
        return wait.until(ExpectedConditions.visibilityOfElementLocated(btnLoc)).getText().trim();
    }

    public void toggleBannerStatus(String title) {
        By btnLoc = By.xpath("//div[.//h3[normalize-space()='" + title + "']]//form[contains(@action,'/toggle')]/button[@type='submit']");
        WebElement btn = wait.until(ExpectedConditions.elementToBeClickable(btnLoc));
        ((JavascriptExecutor) driver).executeScript("arguments[0].scrollIntoView({block:'center'});", btn);
        btn.click();
    }

    public boolean isBannerPageHeadingPresent() {
        List<WebElement> found = driver.findElements(pageHeading);
        return !found.isEmpty() && found.get(0).isDisplayed();
    }

    public void deleteBanner(String title) {
        By cardHeadingLoc = By.xpath("//h3[normalize-space()='" + title + "']");
        WebElement cardHeading = wait.until(ExpectedConditions.visibilityOfElementLocated(cardHeadingLoc));
        By delLoc = By.xpath("//div[.//h3[normalize-space()='" + title + "']]//form[contains(@action,'/delete')]/button[@type='submit']");
        WebElement btn = wait.until(ExpectedConditions.elementToBeClickable(delLoc));
        ((JavascriptExecutor) driver).executeScript("arguments[0].scrollIntoView({block:'center'});", btn);
        btn.click();

        Alert alert = wait.until(ExpectedConditions.alertIsPresent());
        alert.accept();
        wait.until(ExpectedConditions.stalenessOf(cardHeading));
    }

    public String getTitleValidationMessage() {
        return driver.findElement(titleInput).getAttribute("validationMessage");
    }

    public String getImageUrlValidationMessage() {
        return driver.findElement(imageUrlInput).getAttribute("validationMessage");
    }

    public String getCurrentUrl() {
        return driver.getCurrentUrl();
    }
}
