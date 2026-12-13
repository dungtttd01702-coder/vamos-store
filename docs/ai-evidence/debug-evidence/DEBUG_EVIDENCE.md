# MINH CHỨNG DEBUG THỰC TẾ (Y6 – DEBUG & FIX)

## Lỗi 1: `BannerCrudPage.isLoaded()` trả về `false` trên `/admin/banners`
- **Triệu chứng / Stack Trace:**
  ```text
  org.opentest4j.AssertionFailedError: Trang Quản lý Banners Admin phải tải thành công. ==> expected: <true> but was: <false>
      at tests.CrudTest.loginAsAdminAndOpenBanners(CrudTest.java:35)
  ```
- **Nguyên nhân:** Ảnh chụp màn hình `testOpenAdminBannersPage_*.png` cho thấy trang `/admin/banners` đã tải đúng, nhưng layout `admin-nav.pug` có thẻ `<h1>` đầu tiên là `"Quản Lý Banner Trang Chủ | VAMOS STORE"`, nên `By.cssSelector("h1")` lấy nhầm thẻ `<h1>` của thanh điều hướng thay vì `<h1>QUẢN LÝ BANNERS & SLIDER TRANG CHỦ</h1>`.
- **Cách khắc phục:** Đổi locator `pageHeading` trong `BannerCrudPage.java` thành `By.xpath("//h1[contains(normalize-space(), 'QUẢN LÝ BANNERS')]")`.

## Lỗi 2: `TimeoutException` ở `LoginPage.logoutViaPostFormIfVisible()` trong `testLogoutSuccess`
- **Triệu chứng / Stack Trace:** `ExpectedConditions.elementToBeClickable(logoutButton)` hết thời gian chờ 10s.
- **Nguyên nhân:** Trong `header.pug`, form `form[action='/auth/logout']` nằm trong menu thả xuống (dropdown) của biểu tượng người dùng nên ban đầu bị ẩn (`isDisplayed() == false`), nhưng `driver.findElements(logoutButton)` vẫn khác rỗng khiến code chờ click phần tử đang ẩn.
- **Cách khắc phục:** Kiểm tra `buttons.get(0).isDisplayed()` trước khi click trực tiếp; nếu đang ẩn trong dropdown thì submit form `/auth/logout` an toàn qua `JavascriptExecutor`.
