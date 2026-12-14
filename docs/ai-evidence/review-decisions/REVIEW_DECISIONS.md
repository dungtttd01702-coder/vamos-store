# QUYẾT ĐỊNH CODE REVIEW & TỐI ƯU (Y6)

| STT | Đề xuất của AI | Mức độ | Quyết định | Lý do |
|---|---|---|---|---|
| 1 | Dùng `#btn-fill-test-account` / `#btn-fill-test-admin-account` thay cho mật khẩu cứng | Cao (Bảo mật) | **CHẤP NHẬN** | Tránh tuyệt đối việc lộ mật khẩu/secret lên GitHub. |
| 2 | Dùng `AfterTestExecutionCallback` chụp screenshot trước `@AfterEach` | Cao | **CHẤP NHẬN** | Đảm bảo `driver` chưa bị `quit()` khi chụp ảnh màn hình lỗi. |
| 3 | Thêm `target/` vào `.gitignore` | Cao | **CHẤP NHẬN** | Không đẩy file `.class` và thư mục build Maven lên Git. |
| 4 | Thêm thư viện ExtentReports bên cạnh Surefire | Trung bình | **TỪ CHỐI** | Giữ kiến trúc đơn giản, dễ hiểu cho sinh viên; Maven Surefire XML/TXT và screenshot PNG đã đáp ứng đầy đủ yêu cầu. |
