# SXS Tracker

Theo dõi EXP và lập kế hoạch Primostar trong **Sword × Staff**. Nhập cấp và tốc độ giường để biết còn bao lâu đến mục tiêu, khi nào cần nhận EXP và cuối mùa có thể đạt cấp nào.

**[Tải APK Android 0.0.3](https://github.com/appletheprod/sxs-tracker/releases/download/v0.0.3/Sword-Staff-0.0.3.apk)** · [Bản phát hành](https://github.com/appletheprod/sxs-tracker/releases/latest) · [Hướng dẫn Android](android/README.md) · [Bản web](web/README.md)

Android 8.0 trở lên. Ứng dụng hoạt động ngoại tuyến, lưu dữ liệu trên máy và không truy cập tài khoản game. Để tải từ kho riêng tư, hãy đăng nhập GitHub bằng tài khoản có quyền truy cập.

<img src="docs/android-2.4.0.png" align="right" width="245" alt="SXS Tracker trên Android 14 với cấp hiện tại, đồng hồ đếm ngược, EXP giường và dự báo cuối mùa">

## Đọc ảnh Character và Bed

Ở bước **Nhân vật và giường**, chọn **Đọc ảnh Character hoặc Bed**. Nếu đã có hồ sơ, vào **Chỉnh sửa → Chỉnh sửa toàn bộ → Tiếp tục**. Chọn lần lượt hai ảnh dọc nguyên màn hình, chụp gần nhau sau khi nhận EXP. Kiểm tra số rồi lưu. Lưu toàn bộ sẽ đặt lại tiến trình theo dữ liệu mới.

- **Character** điền cấp và EXP hiện tại sau khi đối chiếu mốc lên cấp với bảng EXP của mùa đã chọn. Số K/M là ước tính. Tracker giữ giá trị chi tiết nếu cùng cấp và nằm trong khoảng hiển thị.
- **Bed** điền EXP/giờ và EXP chưa nhận tại thời điểm chụp. Tracker đối chiếu hai số sức chứa để ước tính số giờ. Kiểm tra lại giới hạn trong game.
- Ảnh được xử lý trên máy. Bản thử nghiệm hỗ trợ giao diện tiếng Anh như ảnh mẫu. Ảnh cắt, bố cục khác hoặc ký tự khó đọc có thể gây sai số. Chưa có đồng bộ trực tiếp khi bấm nhận, Speed Up hay Temporal Crystal.

## Dùng lần đầu

1. **Chọn mùa.** Nhập ngày hiện tại, số ngày của mùa và giờ reset theo giờ Việt Nam. Ưu tiên lịch máy chủ nếu khác lịch gợi ý.
2. **Nhập nhân vật và giường.** Điền EXP trên thanh, EXP mỗi giờ và lượng đang chờ nhận. Ví dụ ở S1, cấp 100 + 7 tương ứng tổng cấp 107.
3. **Chọn mục tiêu.** Bật nhắc nếu muốn nhận thông báo khi giường tích đủ EXP. Khi thu giường trong game, bấm **Nhận EXP giường** trong ứng dụng để cập nhật thanh nhân vật.

## Đọc màn hình chính

- **Còn thiếu** là lượng EXP từ thanh nhân vật đến mốc đang theo dõi. **Tích thêm** đã trừ phần có sẵn trong giường.
- **Chỉnh sửa → Chỉ đổi EXP/giờ** giữ phần đã tích. Chọn **Chỉnh sửa toàn bộ** để nhập lại tiến trình theo game.
- **Dự báo cuối mùa** cho biết cấp dự kiến và tốc độ cần đạt. Có thể tính thêm lượt ngủ miễn phí và Temporal Crystal mà không thay đổi EXP thực.
- **Speedup và Temporal Crystal** cộng 2 giờ EXP vào giường mỗi lượt. Bấm nhận khi đã thu giường trong game.

<br clear="right">

## Primostar trên Android

Chọn mùa và nhập cấp từng món, vật liệu đang có, thu nhập theo giờ và phần thưởng mỗi ngày. Ứng dụng cập nhật số sao ngay khi nhập. So sánh dự báo cuối mùa với số sao nếu nâng đủ cấp đích, rồi xem vật liệu còn thiếu. Xem [cách tính và giới hạn dự báo](android/README.md#primostar).

## Cài đặt và cập nhật

Mở tệp APK trong phần **Assets** của [bản 0.0.3](https://github.com/appletheprod/sxs-tracker/releases/tag/v0.0.3). Nếu đang dùng bản cũ cùng chữ ký, chọn cập nhật trực tiếp để giữ hồ sơ. Gỡ ứng dụng hoặc xóa dữ liệu sẽ làm mất hồ sơ trên máy.

Android có thể gửi nhắc muộn. Nếu đã buộc dừng ứng dụng, hãy mở lại để khôi phục lịch còn hiệu lực. Xem [cách xử lý khi chưa nhận được nhắc](android/README.md#thông-báo).

## Phiên bản

Các bản thử nghiệm dùng dãy `0.0.x`, bắt đầu từ `0.0.1`. Beta bắt đầu ở `0.1.1` và bản chính thức bắt đầu ở `1.0.0`. Nếu đã cài bản mang số cũ 2.6.0, có thể cập nhật lên 0.0.3 mà không cần gỡ ứng dụng.

## Phát triển

| Thư mục | Nội dung |
| --- | --- |
| [android/](android/) | Ứng dụng Android, công cụ đóng gói và kiểm thử trên máy ảo |
| [android/assets/](android/assets/) | Giao diện pixel art, bảng EXP và công thức tính |
| [web/](web/) | Phiên bản web độc lập chạy bằng Node.js 22 |

Chạy kiểm thử từ thư mục gốc với Node.js 22.

```sh
(cd android && node test.cjs && node planner-test.cjs && node probe-test.cjs)
(cd web && node test.cjs && node schedule.cjs)
```

Xem [hướng dẫn build và kiểm thử APK](android/README.md#build-apk) hoặc [chạy bản web trên máy](web/README.md). Khóa ký và dữ liệu người dùng được giữ ngoài kho mã nguồn.
