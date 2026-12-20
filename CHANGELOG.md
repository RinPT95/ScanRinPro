# LỊCH SỬ CẬP NHẬT — SCANRINPRO

## Phiên bản 4.1.0 (2026-12-20)

- Nâng cấp giao diện Camera Quét AI lên Full màn hình tràn viền 100% (tích hợp khung dẫn hướng 4 góc A4, nút chuyển Full màn / Toàn khung cảm biến và thanh điều khiển nổi không che khuất nút Flash).
- Tối ưu thuật toán AI nhận diện 4 góc tài liệu (kiểm định vector pháp tuyến cạnh thẳng, độ tương phản trong/ngoài mép giấy, độ phẳng nền giấy và lọc mượt chống rung tay EMA, triệt tiêu bắt nhầm nền sàn/vật thể nhiễu).
- Chuẩn hóa tên hiển thị ứng dụng bên ngoài thuần túy là ScanRinPro (không gắn hậu tố v...), đồng thời tập trung đầy đủ số Phiên bản, Bản quyền và Tự cập nhật GitHub vào mục Thông tin phần mềm bên trong ứng dụng.

## Phiên bản 4.0.0 (2026-12-20)

- Chuyển đổi hoàn chỉnh sang Ứng dụng tải về trên iOS (.mobileconfig / Fullscreen App / Xcode) và Android (.APK đã ký chứng chỉ bảo mật v2+v3).
- Đóng gói nội bộ toàn bộ thư viện xử lý PDF & ảnh iPhone (.HEIC) giúp quét tài liệu, làm sạch OmniFix, ký số và xuất PDF hoạt động 100% Offline không cần mạng.
- Bổ sung chế độ Quét Hàng Loạt Liên Tục (Batch Scan), bật/tắt Đèn Flash chiếu sáng, Rung phản hồi xúc giác (Haptics) và hỗ trợ nút Back vật lý trên Android.
- Nâng cấp Cầu nối lưu & chia sẻ tệp gốc (Native Filesystem & Share Sheet) tương thích trực tiếp với ứng dụng Tệp iOS, Zalo, AirDrop và bộ nhớ Android (tên file sạch 0% dấu gạch dưới `_`).
- Tích hợp Hệ thống Tự động kiểm tra & Cập nhật phần mềm trực tiếp từ GitHub ngay bên trong ứng dụng (giữ nguyên 100% dữ liệu Kho hồ sơ).

## Phiên bản 3.0.0 (2026-12-19)

- Làm sạch ảnh OmniFix AI 6 lớp (xóa bóng đổ, mảng sáng chói, vết nhăn, chống thấm mặt sau, khử vân sóng màn hình, tẩy chữ viết tay màu & xóa che ngón tay mép giấy) kèm Cọ tẩy AI và thanh trượt `‹ ›` So sánh Trước/Sau.
- Nhận diện chữ OCR đầy đủ 41 ngôn ngữ (+ song ngữ Việt - Anh) và Dịch thuật phủ trực tiếp lớp chữ dịch lên hình ảnh gốc.
- Bộ công cụ Xử lý PDF toàn diện: ghép/tách trang, nén 3 mức, chèn chữ ký điện tử & con dấu tự tách nền trong suốt, đóng dấu mờ Watermark và khóa mật khẩu PDF 128-bit.
- Chuyển đổi định dạng hai chiều giữa PDF và Word (`.doc`), Excel (`.xls`), Ảnh (`.jpg`), Văn bản (`.txt`); Kho hồ sơ thư mục & Đồng bộ Mã 6 số Điện thoại ↔ Máy tính; Bản PC chuyên quản lý & chuyển đổi tệp (không quét Webcam).

## Phiên bản 2.0.0 (2026-12-19)

- Thiết kế toàn bộ giao diện quang học Liquid Glass UI (chế độ Sáng & Tối) tự thích ứng Máy tính và Điện thoại.
- AI tự bắt 4 điểm góc trang giấy A4 chụp nghiêng phối cảnh 3D, khôi phục tỷ lệ chuẩn `1 : √2` không méo chữ và tự căn thẳng hàng chữ (`0.05°`).
- Ghép 2 mặt giấy tờ / CCCD chuẩn tỷ lệ thực 1:1 milimet trên trang A4 và chuẩn hóa xuất tệp PDF không chứa dấu gạch dưới (`_`).
