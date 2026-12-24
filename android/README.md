# SXS Tracker cho Android

[APK 2.4.0](https://github.com/appletheprod/sxs-tracker/releases/download/v2.4.0/Sword-Staff-2.4.0.apk) · [Ghi chú phát hành](https://github.com/appletheprod/sxs-tracker/releases/tag/v2.4.0) · [Tổng quan](../README.md)

Gói `vn.sx.bed` · versionCode 8 · Android 8.0 trở lên (API 26) · target API 34.

## Thiết lập theo máy chủ

Ngày mở mùa là ngày 1. Dùng giờ reset quy đổi sang giờ Việt Nam (UTC+7). Mùa không tự chuyển. Khi sang mùa mới, dùng **Chỉnh sửa toàn bộ** để nhập dữ liệu hiện tại trong game.

| Mùa | Số ngày mặc định | Trần cấp thường |
| --- | ---: | ---: |
| S1 | 45 | 100 |
| S2 | 67 | 130 |
| S3 | 112 | 160 |
| S4 | 109 | 190 |
| S5 | 109 | 220 |
| S6 | 115 | 250 |

Lịch S1 tính từ ngày mở máy chủ, gồm 11 ngày trước Aqualis. Nếu hồ sơ cũ đếm từ Aqualis trong 33–35 ngày, chọn **Dự báo cuối mùa → Lịch mùa và EXP bổ sung → Dùng lịch tham khảo**. Ứng dụng cộng 11 vào cả ngày hiện tại và tổng số ngày để giữ ngày kết thúc. Kiểm tra lại trước khi lưu.

## EXP nhân vật và giường

- Nhập tổng cấp hoặc chọn Season Level. Ở S2, 130 + 3 tương ứng Lv. 133. Dùng dấu chấm tách hàng nghìn và dấu phẩy cho phần lẻ, ví dụ 35.000,5 EXP/giờ.
- Giường tích theo thời gian đã trôi qua, kể cả khi đóng ứng dụng. Sức chứa bằng tốc độ nhân số giờ lưu trữ, mặc định 36 giờ. Nếu vừa thu giường trong game, nhập 0 ở ô EXP chưa nhận.
- Thanh nhân vật hiển thị tiến độ tới cấp kế tiếp. Mục tiêu có thể xa hơn một cấp. Nếu cần nhiều lần nhận, hãy thu trước khi đầy.
- Khi chạm trần thường, app tạm dừng để bạn đối chiếu EXP dư. Chọn **Nhập EXP mùa đã mở khóa** khi game cho phép. EXP thường và EXP mùa được tính riêng.
- **Chỉ đổi EXP/giờ** giữ cả phần lẻ đến thời điểm lưu. Nếu sức chứa mới nhỏ hơn lượng đã tích, hãy nhận trước. **Chỉnh sửa toàn bộ** tính lại từ dữ liệu nhập, đặt lại phần lẻ và lịch sử nhận gần nhất.

## Dự báo cuối mùa

Dự báo giả định tốc độ hiện tại giữ nguyên, nhận giường trước khi đầy và mở khóa cấp mùa ngay khi chạm trần. Kết quả phụ thuộc ngày kết thúc thực tế. Cấp cuối bảng EXP không phải cam kết có thể đạt trong mùa.

Mặc định chỉ tính EXP giường. Mỗi lượt ngủ miễn phí hoặc Temporal Crystal dự kiến tương đương 2 giờ. Đánh dấu nếu hôm nay đã ngủ và chỉ nhập số viên còn định dùng. Các giả định này chỉ thay đổi dự báo. Khi dùng vật phẩm trong game, cập nhật số liệu thực và giảm số viên còn dự kiến.

## Thông báo

Bật **Nhắc lên cấp** và cấp quyền thông báo. App dùng AlarmManager để nhắc một lần khi đủ EXP cho mốc đang theo dõi. Nếu lượng cần vượt sức chứa giường, lịch nhắc chỉ được đặt khi có thể đạt mốc trong lần tích cuối. Kiểm tra quyền thông báo, ngày kết thúc mùa và trạng thái giường nếu chưa thấy lịch. Android có thể trì hoãn thông báo. Sau khi buộc dừng, mở lại app để khôi phục lịch còn hiệu lực.

**Thử trên hồ sơ thử nghiệm.** Chọn S1, Lv. 100, mục tiêu Lv. 101, EXP trên thanh 886.000, tốc độ 3.600 EXP/giờ và giường có 26 EXP. Sau 60 giây giường có 86 EXP. Nhận đúng lúc đó sẽ lên Lv. 101 với 0 EXP dư. Mỗi giây nhận muộn thêm tương ứng 1 EXP dư ở tốc độ này.

## Build APK

App dùng WebView với tài nguyên nội bộ, SharedPreferences và BroadcastReceiver. Trình đóng gói Python tạo manifest nhị phân, mã DEX và chữ ký APK v2. Chạy từ thư mục gốc với Python 3 và Node.js 22.

```sh
cd android
python3 -m venv "$HOME/.venvs/sxs-tracker"
. "$HOME/.venvs/sxs-tracker/bin/activate"
python3 -m pip install cryptography
export SXS_SIGNING_KEY="$HOME/sxs-tracker-signing.pem"
node test.cjs
python3 package.py Sword-Staff-2.4.0.apk
python3 verify.py Sword-Staff-2.4.0.apk
python3 receiver_test.py Sword-Staff-2.4.0.apk
```

Nếu tệp khóa chưa tồn tại, trình đóng gói sẽ tạo khóa mới. Giữ khóa ngoài repo và sao lưu riêng. Muốn cập nhật bản đã phát hành, cần dùng đúng khóa ký cũ. Bản tự build bằng khóa khác chỉ nên cài trên máy thử riêng.

## Kiểm thử trên emulator

Chạy tiếp trong cùng môi trường và thư mục để ký gói kiểm thử bằng cùng khóa.

```sh
python3 build_probe.py
python3 verify.py SXS-Probe.apk --probe
cd ..
shasum -a 256 android/Sword-Staff-2.4.0.apk android/SXS-Probe.apk
```

Hai script macOS dùng Android SDK tại `$HOME/Library/Android/sdk` và ảnh máy ảo Android 14 ARM64. Với bản tự build, đối chiếu và cập nhật SHA-256 của app trong [Test-Android.command](../Test-Android.command) và của Probe trong [features.zsh](features.zsh).

- `./Test-Android.command` kiểm tra cài đặt và khởi động.
- `./Test-Features.command` tạo máy ảo riêng để thử dự báo, nhắc nền, nhận EXP và mở lại. Mỗi lần chạy tạo thêm một máy ảo. Kết quả ở `qa-results/`.

Bản 2.4.0 đã qua kiểm thử trên Android 14 ARM64. Bài thử cấp sẵn quyền thông báo và thao tác biểu mẫu qua WebView. Chưa xác minh trên mọi thiết bị hoặc chế độ tiết kiệm pin. Gói Probe chỉ dùng để kiểm thử.

## Nguồn tham khảo

- [Purrwikimania · EXP nhân vật](https://www.purrwikimania.com/xp) — đã đối chiếu chi phí từng cấp và tổng tích lũy cho 250 dòng cấp thường và 850 dòng cấp mùa.
- [QY Maple](https://qymaple.github.io/sxs-research-global/maple-sxs-timeline.html) và [Purrwikimania](https://www.purrwikimania.com/timeline) — lịch mùa tham khảo.
- [Purrwikimania · EXP giường](https://www.purrwikimania.com/blog/sleep) và [MetaHub](https://metahub.wiki/swordxstaff/en/guides/sxs-m-fd83316465178f254cc37917f10c299a/) — lượt ngủ và giới hạn lưu trữ.

Các nguồn cộng đồng có thể khác phiên bản hoặc máy chủ bạn đang chơi. Ưu tiên số liệu trong game.
