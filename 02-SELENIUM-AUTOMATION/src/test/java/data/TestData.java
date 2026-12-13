package data;

/**
 * Dữ liệu kiểm thử tập trung cho VAMOS STORE (không lưu mật khẩu thật vào mã nguồn).
 */
public final class TestData {

    private TestData() {
    }

    public static final String BASE_URL = System.getProperty("vamos.baseUrl", "http://localhost:3000");
    public static final String LOGIN_URL = BASE_URL + "/auth/login";
    public static final String REGISTER_URL = BASE_URL + "/auth/register";
    public static final String ADMIN_DASHBOARD_URL = BASE_URL + "/admin/dashboard";
    public static final String ADMIN_BANNERS_URL = BASE_URL + "/admin/banners";

    // Dữ liệu kiểm thử âm tính cho Login
    public static final String NON_EXISTENT_EMAIL = "not_exist_user_999@vamos.vn";
    public static final String WRONG_PASSWORD = "WrongPassword@999";
    public static final String INVALID_EMAIL_FORMAT = "abc@invalid";
    public static final String EMPTY = "";
    public static final String WHITESPACE = "   ";

    // Thông báo lỗi thực tế từ AuthController (src/controllers/auth.controller.js)
    public static final String ERR_LOGIN_EMPTY = "Vui lòng nhập đầy đủ email và mật khẩu.";
    public static final String ERR_LOGIN_EMAIL_FORMAT = "Địa chỉ email không đúng định dạng (ví dụ: user@example.com).";
    public static final String ERR_LOGIN_WRONG_CREDENTIALS = "Email hoặc mật khẩu không chính xác.";

    public static final String ERR_REG_EMPTY = "Vui lòng điền đầy đủ các thông tin bắt buộc.";
    public static final String ERR_REG_FULLNAME = "Họ và tên phải có độ dài từ 2 đến 100 ký tự.";
    public static final String ERR_REG_EMAIL_FORMAT = "Địa chỉ email không đúng định dạng. Email phải có phần mở rộng tên miền hợp lệ (ví dụ: tenban@gmail.com).";
    public static final String ERR_REG_PHONE = "Số điện thoại không đúng định dạng Việt Nam (10 chữ số, bắt đầu bằng 03, 05, 07, 08, 09).";
    public static final String ERR_REG_PASSWORD = "Mật khẩu phải có độ dài tối thiểu 6 ký tự.";
    public static final String ERR_REG_CONFIRM = "Mật khẩu xác nhận không khớp.";
    public static final String ERR_REG_DUPLICATE_EMAIL = "Địa chỉ email này đã được sử dụng. Vui lòng đăng nhập hoặc dùng email khác.";

    // Dữ liệu kiểm thử hợp lệ cho Register (dùng email sinh theo timestamp để độc lập)
    public static final String VALID_REG_NAME = "Trần Trung Dũng QA";
    public static final String VALID_REG_PHONE = "0905123456";
    public static final String VALID_REG_PASSWORD = "VamosTest@2026";

    // Dữ liệu kiểm thử Banner CRUD
    public static final String SAMPLE_BANNER_IMAGE_URL = "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800";
    public static final String SAMPLE_BANNER_LINK_URL = "/products";
}
