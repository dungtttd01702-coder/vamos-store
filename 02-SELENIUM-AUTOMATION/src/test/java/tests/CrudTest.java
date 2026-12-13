package tests;

import base.BaseTest;
import data.TestData;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.openqa.selenium.support.ui.ExpectedConditions;
import pages.BannerCrudPage;
import pages.LoginPage;

/**
 * Kiểm thử tự động CRUD trên giao diện Admin Quản lý Banners (/admin/banners) của VAMOS STORE.
 * Bao gồm: Create, Read (danh sách & bảng SQL), Update (Toggle BẬT/TẮT), Delete (xác nhận Alert) và Validation/RBAC.
 * Liên kết Test Case: TC_CRUD_001 đến TC_CRUD_015.
 */
public class CrudTest extends BaseTest {

    private LoginPage loginPage;
    private BannerCrudPage bannerPage;

    @BeforeEach
    public void initPages() {
        loginPage = new LoginPage(driver, wait);
        bannerPage = new BannerCrudPage(driver, wait);
    }

    private void loginAsAdminAndOpenBanners() {
        loginPage.open();
        loginPage.loginAsDemoAdminViaFiller();
        wait.until(ExpectedConditions.urlContains("/admin/dashboard"));
        bannerPage.open();
        Assertions.assertTrue(bannerPage.isLoaded(), "Trang Quản lý Banners Admin phải tải thành công.");
    }

    @Test
    @Tag("smoke")
    @DisplayName("TC_CRUD_001 - Admin truy cập trang Quản lý Banners thành công")
    public void testOpenAdminBannersPage() {
        loginAsAdminAndOpenBanners();
        Assertions.assertTrue(bannerPage.getCurrentUrl().contains("/admin/banners"));
    }

    @Test
    @Tag("smoke")
    @DisplayName("TC_CRUD_002 - CREATE & READ: Tạo Banner mới và kiểm tra hiển thị trong danh sách + bảng CSDL")
    public void testCreateAndReadBanner() {
        loginAsAdminAndOpenBanners();
        String bannerTitle = "QA_BANNER_CREATE_" + System.currentTimeMillis();

        bannerPage.createBanner(
                TestData.SAMPLE_BANNER_IMAGE_URL,
                bannerTitle,
                TestData.SAMPLE_BANNER_LINK_URL,
                "1"
        );
        wait.until(ExpectedConditions.urlContains("/admin/banners"));

        Assertions.assertAll(
                () -> Assertions.assertTrue(bannerPage.isBannerVisibleInList(bannerTitle),
                        "Banner mới tạo phải xuất hiện trong danh sách Banner."),
                () -> Assertions.assertTrue(bannerPage.isBannerVisibleInStatsTable(bannerTitle),
                        "Banner mới tạo phải xuất hiện trong bảng Thống kê từ CSDL SQL Server.")
        );

        // Dọn dẹp dữ liệu test sau khi kiểm tra xong
        bannerPage.deleteBanner(bannerTitle);
        wait.until(ExpectedConditions.urlContains("/admin/banners"));
        Assertions.assertFalse(bannerPage.isBannerVisibleInList(bannerTitle));
    }

    @Test
    @DisplayName("TC_CRUD_003 - UPDATE: Chuyển đổi trạng thái Banner từ BẬT sang TẮT và ngược lại")
    public void testUpdateBannerToggleStatus() {
        loginAsAdminAndOpenBanners();
        String bannerTitle = "QA_BANNER_UPDATE_" + System.currentTimeMillis();

        bannerPage.createBanner(TestData.SAMPLE_BANNER_IMAGE_URL, bannerTitle, TestData.SAMPLE_BANNER_LINK_URL, "2");
        wait.until(ExpectedConditions.urlContains("/admin/banners"));

        // Mặc định ban đầu là BẬT (Hiển thị)
        Assertions.assertTrue(bannerPage.getBannerToggleButtonText(bannerTitle).contains("BẬT"));

        // Cập nhật sang TẮT (Ẩn)
        bannerPage.toggleBannerStatus(bannerTitle);
        wait.until(ExpectedConditions.urlContains("/admin/banners"));
        Assertions.assertTrue(bannerPage.getBannerToggleButtonText(bannerTitle).contains("TẮT"),
                "Trạng thái Banner sau khi toggle lần 1 phải chuyển thành TẮT (Ẩn).");

        // Cập nhật lại sang BẬT
        bannerPage.toggleBannerStatus(bannerTitle);
        wait.until(ExpectedConditions.urlContains("/admin/banners"));
        Assertions.assertTrue(bannerPage.getBannerToggleButtonText(bannerTitle).contains("BẬT"),
                "Trạng thái Banner sau khi toggle lần 2 phải quay lại BẬT (Hiển thị).");

        // Dọn dẹp
        bannerPage.deleteBanner(bannerTitle);
        wait.until(ExpectedConditions.urlContains("/admin/banners"));
    }

    @Test
    @Tag("smoke")
    @DisplayName("TC_CRUD_004 - DELETE: Xóa Banner vừa tạo và xác nhận không còn tồn tại trong danh sách & bảng")
    public void testDeleteBanner() {
        loginAsAdminAndOpenBanners();
        String bannerTitle = "QA_BANNER_DELETE_" + System.currentTimeMillis();

        bannerPage.createBanner(TestData.SAMPLE_BANNER_IMAGE_URL, bannerTitle, TestData.SAMPLE_BANNER_LINK_URL, "3");
        wait.until(ExpectedConditions.urlContains("/admin/banners"));
        Assertions.assertTrue(bannerPage.isBannerVisibleInList(bannerTitle));

        bannerPage.deleteBanner(bannerTitle);
        wait.until(ExpectedConditions.urlContains("/admin/banners"));

        Assertions.assertAll(
                () -> Assertions.assertFalse(bannerPage.isBannerVisibleInList(bannerTitle),
                        "Banner sau khi xóa không được phép hiển thị trong danh sách."),
                () -> Assertions.assertFalse(bannerPage.isBannerVisibleInStatsTable(bannerTitle),
                        "Banner sau khi xóa không được phép còn trong bảng CSDL.")
        );
    }

    @Test
    @DisplayName("TC_CRUD_005 - VALIDATION: Không cho phép tạo Banner khi để trống URL ảnh")
    public void testCreateBannerValidationMissingImageUrl() {
        loginAsAdminAndOpenBanners();
        bannerPage.createBanner(TestData.EMPTY, "Banner Thiếu Ảnh", TestData.SAMPLE_BANNER_LINK_URL, "1");

        Assertions.assertFalse(bannerPage.getImageUrlValidationMessage().isEmpty(),
                "Trường image_url bắt buộc phải cảnh báo khi để trống.");
    }

    @Test
    @DisplayName("TC_CRUD_006 - VALIDATION: Không cho phép tạo Banner khi để trống Tiêu đề chiến dịch")
    public void testCreateBannerValidationMissingTitle() {
        loginAsAdminAndOpenBanners();
        bannerPage.createBanner(TestData.SAMPLE_BANNER_IMAGE_URL, TestData.EMPTY, TestData.SAMPLE_BANNER_LINK_URL, "1");

        Assertions.assertFalse(bannerPage.getTitleValidationMessage().isEmpty(),
                "Trường title bắt buộc phải cảnh báo khi để trống.");
    }

    @Test
    @DisplayName("TC_CRUD_007 - RBAC: Customer không có quyền truy cập trang CRUD /admin/banners")
    public void testCustomerCannotAccessAdminBannersCrud() {
        loginPage.open();
        loginPage.loginAsDemoCustomerViaFiller();
        wait.until(ExpectedConditions.not(ExpectedConditions.urlContains("/auth/login")));

        bannerPage.open();
        Assertions.assertFalse(bannerPage.isBannerPageHeadingPresent(),
                "Tài khoản Customer không được phép mở giao diện quản trị CRUD Banners.");
    }
}
