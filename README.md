# ScanRinPro v2.0.0 — Quét Tài Liệu A4 AI & Ghép Hồ Sơ PDF (Liquid Glass)

🌐 **Đường dẫn Web công khai (Mở ngay trên mọi Điện thoại iPhone, Android & Máy tính PC):**  
👉 **[https://rinpt95.github.io/ScanRinPro/](https://rinpt95.github.io/ScanRinPro/)**

Phần mềm quét tài liệu giấy A4 thông minh chạy trực tiếp trên trình duyệt cho mọi thiết bị (**PC Windows/macOS/Linux, Điện thoại Android & iPhone/iPad**) với giao diện quang học **Liquid Glass UI**.

---

## 1. Tính năng nổi bật

* **AI Tự Bắt 4 Điểm Trang A4 & Làm Phẳng Không Méo Chữ:** Tự động phát hiện 4 đỉnh tứ giác tờ giấy A4 chụp nghiêng phối cảnh 3D, khôi phục tỷ lệ thực chuẩn A4 (`1 : √2`) không làm bẹp/giãn nội dung.
* **Khử Bóng Đổ 2D & Căn Thẳng Dòng Chữ (`0.05°`):** Xóa sạch bóng điện thoại và vùng tối không đều trên mặt giấy về trắng phẳng tuyệt đối, giữ nguyên màu con dấu đỏ, chữ ký xanh và ảnh chân dung; tự căn các hàng chữ thẳng tắp.
* **Tối Ưu Quét Trên Điện Thoại (Android & iOS) Qua Nền HTTP:**
  * Hỗ trợ **Live AI Camera** (tự vẽ khung bắt 4 góc thời gian thực + tự chụp khi giữ yên trên `localhost`/HTTPS).
  * Tự động kích hoạt **Cầu Nối Camera Gốc HD (`12MP–48MP`)** ngay trên mạng `http://<IP_LAN>:8080` mà không bị trình duyệt di động chặn, hỗ trợ cả ảnh `.HEIC` của iPhone.
* **Giao Diện Thích Ứng Tự Động PC & Smartphone (Liquid Glass UI):**
  * **Trên PC:** Giao diện Full Studio 2 cột rộng rãi, hỗ trợ kéo thả tệp và dán nhanh `Ctrl + V`.
  * **Trên Smartphone:** Giao diện Mobile App có Thanh Dock nổi đáy màn hình, Ngăn cấu hình trượt mượt (Bottom Sheet), tay nắm kéo 4 góc cảm ứng lớn `44×44px` và kính lúp tự né ngón tay.
* **Ghép 2 Mặt Giấy Tờ / CCCD Chuẩn 1:1 Milimet:** Tự phân loại Mặt Trước / Mặt Sau khi nạp nhanh 2 ảnh, xuất PDF `150 / 300 / 600 DPI` và in trực tiếp `Ctrl + P` chuẩn tỷ lệ thật.
* **Xuất File PDF Tên Sạch Đẹp:** Tự động loại bỏ toàn bộ dấu gạch dưới `_` (shift gạch) và thay bằng khoảng trắng sạch đẹp; hỗ trợ nút Chia sẻ nhanh sang Zalo / Mail / Tệp trên điện thoại.

---

## 2. Hướng dẫn khởi chạy nhanh (1-Click HTTP)

### Cách 1 — Chạy trên Windows (1-Click cho cả PC & Điện thoại cùng Wi-Fi)
1. Nhấp đúp chạy tệp **`CHAY_SCANRINPRO_HTTP.bat`**.
2. Trình duyệt trên PC sẽ tự mở tại `http://localhost:8080/`.
3. Để quét bằng **Điện thoại Android hoặc iPhone**: bấm nút **"Mở Điện Thoại"** trên thanh công cụ PC và dùng camera điện thoại quét **Mã QR** trên màn hình (hoặc nhập địa chỉ `http://192.168.x.x:8080/` hiển thị trong cửa sổ).

### Cách 2 — Chạy trên macOS / Linux
```bash
./run_http_server.sh 8080
```

### Cách 3 — Triển khai trên Web Server có sẵn (Nginx / Apache / IIS) hoặc dùng bản 1 Tệp
* Copy toàn bộ thư mục **`public/`** vào thư mục gốc của máy chủ HTTP (Nginx / Apache / IIS), **HOẶC**
* Sử dụng trực tiếp tệp độc lập **`ScanRinPro_HTTP_SingleFile.html`** (đã tích hợp trọn bộ giao diện Liquid Glass, Logo, Icon và Engine Vision AI vào 1 tệp duy nhất).

---

## 3. Tự kiểm thử hệ thống (`--selftest`)

```bash
node tests/selftest.js
```

---

**Bản quyền:** ScanRinPro v2.0.0 • Tiến Phạm — Ban QLDA ĐTXD công trình Nông Nghiệp — Thành Phố Đồng Nai.
