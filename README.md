# 🏕️ TripManager Cá nhân

TripManager Cá nhân là một ứng dụng web nhẹ, chạy trực tiếp trên trình duyệt giúp bạn dễ dàng lên kế hoạch, quản lý lịch trình và kiểm soát chi phí cho các chuyến đi của mình.

## ✨ Tính năng nổi bật

- **📊 Bảng Điều Khiển (Dashboard):** 
  - Xem tổng quan về số lượng sự kiện, tổng chi phí.
  - Biểu đồ trực quan thống kê sự kiện theo trạng thái (Sắp tới, Đang diễn ra, Đã xong) và loại hoạt động (Ăn uống, Ngắm cảnh, Bonding, Khác).
  - Theo dõi nhanh các hoạt động *đang diễn ra ngay lúc này*.
- **🗓️ Quản lý Lịch trình:** 
  - Thêm, sửa, xóa các sự kiện trong chuyến đi.
  - Tự động cập nhật trạng thái sự kiện theo thời gian thực dựa trên giờ hiện tại.
- **💰 Quản lý Chi phí:**
  - Tự động tổng hợp chi phí từ các sự kiện.
  - Hiển thị danh sách chi tiết các khoản chi.
- **💾 Lưu trữ Cục bộ (Local Storage):**
  - Dữ liệu của bạn được lưu an toàn ngay trên trình duyệt, không bị mất đi khi tải lại trang. Không cần cơ sở dữ liệu phức tạp.

## 🚀 Cài đặt và Sử dụng

Ứng dụng được viết hoàn toàn bằng HTML, CSS, và JavaScript thuần, không yêu cầu cài đặt server hay môi trường Node.js.

1. Tải toàn bộ mã nguồn về máy (đảm bảo 3 file nằm cùng một thư mục).
2. Click đúp để mở file `index.html` bằng bất kỳ trình duyệt web nào (Chrome, Edge, Safari...).
3. Bắt đầu thêm các sự kiện, chi phí để chuẩn bị cho chuyến đi của bạn!

## 🛠️ Công nghệ sử dụng

- **HTML5 & CSS3:** Xây dựng giao diện người dùng hiện đại, bố cục rõ ràng.
- **Vanilla JavaScript:** Xử lý logic nghiệp vụ, quản lý state, thời gian thực và tương tác với DOM.
- **[Chart.js](https://www.chartjs.org/):** Vẽ các biểu đồ cột và biểu đồ tròn thống kê trực quan.
- **[FontAwesome 6](https://fontawesome.com/):** Hiển thị các biểu tượng (icon) trên giao diện.

## 📂 Cấu trúc thư mục

```text
/
├── index.html   # Khung giao diện chính và liên kết các thư viện
├── style.css    # Định dạng màu sắc, bố cục, hiệu ứng (UI/UX)
└── script.js    # Logic xử lý dữ liệu, vẽ biểu đồ, cập nhật trạng thái
```