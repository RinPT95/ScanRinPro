# ScanRinPro v4.0.0 — Ứng Dụng Quét Tài Liệu A4 AI (iOS & Android Offline) + Trung Tâm Xử Lý PDF Toàn Diện

🌐 **Mở hoặc Tải Ứng Dụng Công Khai (iPhone, iPad, Android & Máy tính PC):**  
👉 **[https://rinpt95.github.io](https://rinpt95.github.io)** *(hoặc mở trực tiếp hộp thoại tải App: **[https://rinpt95.github.io/?download=app](https://rinpt95.github.io/?download=app)**)*

* 🤖 **Tải trực tiếp bộ cài Android (`.APK` ký số bảo mật `v2+v3`):** [https://rinpt95.github.io/downloads/ScanRinPro.apk](https://rinpt95.github.io/downloads/ScanRinPro.apk)
* 🍎 **Tải gói cài đặt ứng dụng iOS (`.mobileconfig` Fullscreen iPhone/iPad):** [https://rinpt95.github.io/downloads/ScanRinPro-iOS.mobileconfig](https://rinpt95.github.io/downloads/ScanRinPro-iOS.mobileconfig)

---

## 1. Tính năng nổi bật (Phiên bản v4.0.0)

* **Ứng Dụng Di Động Tải Về Trên iOS & Android (Hoạt Động 100% Offline):**
  * Gói cài đặt **Android `.APK` độc lập** (`com.rinpham.scanrinpro`, Android 7.0 – 16) và **Gói ứng dụng iOS Fullscreen** (iOS/iPadOS 15+, biểu tượng Retina `180×180` không viền đen, hỗ trợ ảnh `.HEIC`, Lưu vào Tệp / AirDrop / Zalo).
  * Đóng gói nội bộ toàn bộ thư viện xử lý PDF & ảnh `.HEIC` (`public/vendor/*`) giúp quét tài liệu, làm sạch ảnh, ký số và xuất PDF **100% không cần mạng Internet**.
  * **Chế độ Quét Hàng Loạt Liên Tục (`Chụp hàng loạt`)**, bật/tắt **Đèn Flash (`⚡ Flash`)** chiếu sáng tài liệu, rung phản hồi xúc giác (Haptics) và hỗ trợ nút `Back` vật lý trên Android.
* **Tự Động Cập Nhật Phần Mềm Trực Tiếp Từ GitHub (In-App Auto-Updater):**
  * Tự kiểm tra ngầm phiên bản mới từ GitHub (`version.json` + GitHub Releases API) và cho phép **nâng cấp trực tiếp ngay bên trong ứng dụng trong 2 giây** mà giữ nguyên 100% dữ liệu Kho hồ sơ (`IndexedDB`).
* **Quét & Làm Sạch Ảnh (`OmniFix AI` 6 Lớp + Cọ Tẩy + So Sánh `‹ ›`):**
  * AI tự nhận diện 4 điểm khung giấy A4, chỉnh góc nhìn phối cảnh 3D khôi phục tỷ lệ chuẩn `1 : √2` không làm méo chữ, tự căn thẳng hàng chữ (`0.05°`).
  * Xóa bóng đổ, mảng sáng chói, vết nhăn/vết ố, chống thấm chữ mặt sau, tẩy chữ viết tay màu và **tự động xóa che ngón tay ở mép giấy**.
* **OCR 41 Ngôn Ngữ, Hình Ảnh Dịch, Ký Số, Khóa PDF 128-bit & Đồng Bộ Điện Thoại ↔ PC:**
  * OCR đầy đủ **41 ngôn ngữ** (+ song ngữ Việt-Anh) & kết xuất Hình ảnh dịch đúng tọa độ dòng chữ gốc.
  * Ghép/tách PDF, chèn chữ ký điện tử & con dấu tách nền trong suốt, khóa mật khẩu PDF 128-bit, chuyển đổi 2 chiều Word/Excel/JPG/TXT ↔ PDF với tên tệp sạch **0% dấu gạch dưới `_`**.
  * **Bản PC chuyên quản lý, chỉnh sửa & chuyển đổi tệp** (không quét bằng Webcam), nhận trang quét tức thì từ Điện thoại qua Mã 6 số / QR P2P.

---

## 2. Cách Phát Hành Bản Cập Nhật Mới Lên GitHub (Chỉ 3 Bước)

1. Cập nhật số phiên bản mới trong tệp `VERSION` (ví dụ `4.1.0`) và thêm nội dung mới lên đầu `CHANGELOG.md`.
2. Chạy `npm run sync:version` (hoặc `npm run build:apk` để biên dịch lại cả gói `.APK` mới) — hệ thống tự động sinh tệp `public/version.json`.
3. Đẩy lên GitHub (`git push` / tạo GitHub Release) — toàn bộ ứng dụng trên điện thoại & máy tính của người dùng sẽ tự báo có bản mới để cập nhật ngay trong App.

---

## 3. Khởi chạy nội bộ & Tự kiểm thử (`--selftest`)

* **Windows (1-Click):** Nhấp đúp `CHAY_SCANRINPRO_HTTP.bat`
* **macOS / Linux:** `./run_http_server.sh 8080`
* **Tự kiểm thử 19 bài test:** `npm run selftest` (`19 PASSED | 0 FAILED`)

---

**Bản quyền:** ScanRinPro v4.0.0 • Tiến Phạm — Ban QLDA ĐTXD công trình Nông Nghiệp — Thành Phố Đồng Nai.
