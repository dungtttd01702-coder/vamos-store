# 01-UNIT-TESTING – Dự án Kiểm thử Đơn vị (JUnit 5 + Mockito)

## 1. Mục tiêu và tính minh bạch công nghệ
Ứng dụng gốc **VAMOS STORE** được viết bằng **Node.js / Express (JavaScript)**. Vì JUnit 5 không thể gọi trực tiếp các hàm JavaScript, dự án này thực hiện song song 2 lớp kiểm chứng:
1. **Chạy Unit Test gốc bằng Node.js** trên chính các file `.js` thực tế (`tests/test_validator.js`, `tests/test_voucher_stock_unit.js`).
2. **Xây dựng Module tham chiếu Java 17 (`com.vamos.domain.*`)** ánh xạ 1-1 các quy tắc nghiệp vụ từ `src/utils/validator.js` và `docs/analysis/05-business-rules.md` (`BR-ORD-01`, `BR-ORD-02`, `BR-PRC-03`, `BR-PRC-05`) để thực hành đầy đủ **JUnit 5 + Mockito + Maven Surefire**.

## 2. Cách chạy kiểm thử
Chạy toàn bộ Unit Test:
```bash
mvn clean test
```
Chỉ chạy nhóm Smoke Test (`@Tag("smoke")`):
```bash
mvn test -Dgroups=smoke
```
Báo cáo kết quả được xuất tại `target/surefire-reports/`.
