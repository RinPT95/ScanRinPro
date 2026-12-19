# ScanRinPro v3.0.0 — Quét & Làm Sạch Tài Liệu A4 AI, OCR 41 Ngôn Ngữ & Xử Lý PDF Toàn Diện (Liquid Glass)

🌐 **Đường dẫn Web công khai ngắn gọn (Mở ngay trên mọi Điện thoại iPhone, Android & Máy tính PC):**  
👉 **[https://rinpt95.github.io](https://rinpt95.github.io)** *(hoặc [https://rinpt95.github.io/ScanRinPro/](https://rinpt95.github.io/ScanRinPro/))*

Hệ thống quét tài liệu thông minh, làm sạch ảnh AI, nhận diện chữ OCR 41 ngôn ngữ & dịch hình ảnh, ký số, đặt mật khẩu và chuyển đổi PDF đa định dạng chạy trực tiếp trên trình duyệt cho **Điện thoại Android, iPhone/iPad & Máy tính PC** với giao diện quang học **Liquid Glass UI**.

---

## 1. Tính năng chính (Phiên bản v3.0.0)

* **Quét & Làm Sạch Ảnh (`OmniFix AI` 6 Lớp + Cọ Tẩy + So Sánh `‹ ›`):**
  * AI tự nhận diện 4 điểm khung giấy A4, chỉnh góc nhìn phối cảnh 3D khôi phục tỷ lệ chuẩn `1 : √2` không làm méo chữ, tự căn thẳng hàng chữ (`0.05°`).
  * Xóa bóng đổ, mảng sáng chói (flash), vết nhăn/vết ố, chống thấm chữ mặt sau, khử vân sóng màn hình, tẩy chữ viết tay màu và **tự động xóa che ngón tay ở mép giấy**; hỗ trợ Cọ tẩy thông minh AI và thanh trượt đối chiếu Trước/Sau trực tiếp.
* **OCR 41 Ngôn Ngữ & Hình Ảnh Dịch (AI Photo Translation):**
  * Nhận diện chữ giao diện hỗ trợ đầy đủ **41 ngôn ngữ** (+ chế độ song ngữ Việt + Anh tự động).
  * Dịch văn bản đa ngôn ngữ và kết xuất **Hình ảnh dịch** (phủ lớp chữ đã dịch vào đúng tọa độ dòng chữ gốc trên trang tài liệu).
* **Xử Lý PDF, Chữ Ký Điện Tử, Mật Khẩu & Đồng Bộ Đám Mây:**
  * Ghép nhiều tệp, tách trang theo dải (`1-3, 5`), sắp xếp/xoay/xóa trang, nén dung lượng PDF 3 mức.
  * **Chèn chữ ký điện tử & con dấu** (ký tay trực tiếp hoặc tải ảnh chữ ký/dấu trên giấy để AI tự tách nền trong suốt), đóng dấu mờ Watermark và **đặt mật khẩu khóa PDF mã hóa 128-bit**.
  * **Chuyển đổi định dạng hai chiều:** Mở trực tiếp `.docx`, `.xlsx`, `.xls`, `.csv`, `.txt` thành trang A4 PDF; xuất ngược tài liệu quét sang **Word (`.doc`), Excel (`.xls`), Ảnh (`.jpg`) và Văn bản (`.txt`)** với tên tệp sạch đẹp **0% dấu gạch dưới `_`**.
  * **Kho Hồ sơ & Đồng bộ Đám mây Điện thoại ↔ PC:** Lưu trữ hồ sơ theo thư mục kèm tìm kiếm chữ OCR; chuyển tức thì trang vừa quét từ Điện thoại sang Máy tính qua **Mã 6 số / QR P2P** hoặc gói đám mây `.scanrin.json` (iCloud / Google Drive / OneDrive).
* **Chế Độ Bản PC Chuyên Biệt & Bản Điện Thoại Quét AI:**
  * **Trên Máy tính (PC):** Giao diện Trung tâm Quản lý, Chỉnh sửa, OCR, Ký số & Chuyển đổi tệp chuyên nghiệp (**không quét trực tiếp bằng Webcam**, có nút nhận đồng bộ nhanh từ Điện thoại).
  * **Trên Điện thoại (Android & iOS):** Giao diện máy quét di động với Thanh Dock nổi `QUÉT AI`, Live AI Camera tự bắt 4 góc và cầu nối Camera gốc HD `12MP–48MP`.

---

## 2. Hướng dẫn sử dụng & Khởi chạy nhanh

1. **Dùng trực tuyến mọi lúc mọi nơi (Khuyên dùng):** Mở **[https://rinpt95.github.io](https://rinpt95.github.io)** trên Điện thoại để chụp quét tài liệu, sau đó bấm **Kho & Đồng Bộ → Tạo Mã Đồng Bộ 6 Số** để chuyển sang Máy tính chỉnh sửa, ký số hoặc xuất Word/Excel/PDF.
2. **Chạy máy chủ HTTP nội bộ trên Windows (1-Click):** Nhấp đúp tệp **`CHAY_SCANRINPRO_HTTP.bat`**.
3. **Chạy trên macOS / Linux:** `./run_http_server.sh 8080`
4. **Bản 1 tệp độc lập:** Mở trực tiếp **`ScanRinPro_HTTP_SingleFile.html`**.

---

## 3. Tự kiểm thử hệ thống (`--selftest`)

```bash
node tests/selftest.js
```

---

**Bản quyền:** ScanRinPro v3.0.0 • Tiến Phạm — Ban QLDA ĐTXD công trình Nông Nghiệp — Thành Phố Đồng Nai.
