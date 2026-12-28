# SXS Tracker cho Android

[APK 0.0.3](https://github.com/appletheprod/sxs-tracker/releases/download/v0.0.3/Sword-Staff-0.0.3.apk) · [Ghi chú phát hành](https://github.com/appletheprod/sxs-tracker/releases/tag/v0.0.3) · [Tổng quan](../README.md)

Gói `vn.sx.bed` · bản nguồn 0.0.3 · versionCode 12 · Android 8.0 trở lên (API 26) · target API 34.

## Đọc ảnh Character và Bed

Ở bước **Nhân vật và giường**, chọn **Đọc ảnh Character hoặc Bed**. Nếu đã có hồ sơ, vào **Chỉnh sửa → Chỉnh sửa toàn bộ → Tiếp tục**. Chọn lần lượt hai ảnh dọc nguyên màn hình, chụp gần nhau sau khi nhận EXP. Kiểm tra số rồi lưu. Lưu toàn bộ sẽ đặt lại tiến trình theo dữ liệu mới.

- **Character** điền cấp và EXP hiện tại sau khi đối chiếu mốc lên cấp với bảng EXP của mùa đã chọn. Số K/M là ước tính. Tracker giữ giá trị chi tiết nếu cùng cấp và nằm trong khoảng hiển thị.
- **Bed** điền EXP/giờ và EXP chưa nhận tại thời điểm chụp. Tracker đối chiếu hai số sức chứa để ước tính số giờ. Kiểm tra lại giới hạn trong game.
- Ảnh được xử lý trên máy. Bản thử nghiệm hỗ trợ giao diện tiếng Anh như ảnh mẫu. Ảnh cắt, bố cục khác hoặc ký tự khó đọc có thể gây sai số. Chưa có đồng bộ trực tiếp khi bấm nhận, Speed Up hay Temporal Crystal.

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

Mặc định chỉ tính EXP giường. Mỗi lượt ngủ miễn phí hoặc Temporal Crystal dự kiến tương đương 2 giờ. Đánh dấu nếu hôm nay đã ngủ và chỉ nhập số viên còn định dùng. Các giả định này chỉ thay đổi dự báo. Sau khi dùng trong game, bấm **Speedup 2h miễn phí** hoặc **Temporal Crystal** một lần để ghi vào giường. Thanh nhân vật chỉ thay đổi khi nhận EXP. Lượt miễn phí được khóa đến giờ reset và mỗi viên giảm một lượt dự kiến nếu còn. Dự báo giới hạn 100 viên/ngày. Nếu không đủ chỗ cho hai giờ, nhận EXP trước.

## Primostar

Chọn S1–S7 và nhập tổng sao đã có. Chọn mục tiêu tổng sao hoặc hạng C–SSS. Bảng trên cùng cập nhật ngay trong lúc nhập.

| Cột | Ý nghĩa |
| --- | --- |
| Hiện tại | Tổng sao nếu quy đổi điểm hiện có |
| Cuối mùa | Ước tính theo thời gian, EXP và vật liệu đủ để nâng các ô được phép |
| Theo đích | Tổng sao nếu nâng đủ cấp đích. Dấu * báo cấp chưa mở ở SL dự kiến |

**Theo lịch EXP** dùng ngày và giờ reset của hồ sơ đang theo dõi. Nhập ngày, giờ, phút để thử một khoảng thời gian cố định. Tự tính SL dùng tốc độ giường, EXP chưa nhận và các lượt tăng tốc dự kiến. Sửa SL hoặc % để thử cấp nhân vật thủ công. S7 và các mùa khác hồ sơ cần nhập thời gian và SL. S7 chưa xác minh được trần SL.

**Túi đồ và thu nhập** tính số vật liệu đang có cộng thu nhập theo giờ, kể cả phút lẻ, và thu nhập ngày nhân số khoảng 24 giờ trọn vẹn. Nhập số trong túi ở thời điểm xem và cập nhật lại sau khi nhận vật liệu trong game. Để 0 với nguồn chưa biết. Phần thưởng ngẫu nhiên và cửa hàng chỉ được tính nếu bạn nhập vào thu nhập. Cát ghép một chiều 5:1. Fantomon dùng chung cấp thường, tách từng ô trên trần. Treats làm tròn lên riêng cho giai đoạn chung và từng ô.

**Đặt mốc tiếp theo** chọn thêm một sao so với dự báo. Đề xuất ưu tiên ô thấp có thể nâng, so các cách chia Rolla giữa trang bị và di vật để lấy nhiều điểm nhất theo thứ tự này. Đây là một cách phân bổ, có thể tồn tại phương án tốt hơn. Nếu chưa đủ mốc, app đề xuất thêm cấp và tính lượng nguyên liệu cần bù. Chỉnh một ô đích để trở về thủ công. Mặc định mọi món đã đạt trần thường. Kỹ năng cao hơn cấp nhân vật có cảnh báo do hai trang tham khảo khác nhau.

Hệ số quy đổi cố định theo mùa. Ví dụ S1 có 272 điểm và chưa có sao từ trước thì nhận 10 sao cố định cộng 2 sao quy đổi. Cần thêm 28 điểm để đạt 13 sao. Thời gian còn lại làm thay đổi mức điểm có thể đạt và số điểm cần kiếm mỗi ngày.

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
node scan-test.cjs
node planner-test.cjs
node probe-test.cjs
python3 package.py Sword-Staff-0.0.3.apk
python3 verify.py Sword-Staff-0.0.3.apk
python3 receiver_test.py Sword-Staff-0.0.3.apk
```

Nếu tệp khóa chưa tồn tại, trình đóng gói sẽ tạo khóa mới. Giữ khóa ngoài repo và sao lưu riêng. Muốn cập nhật bản đã phát hành, cần dùng đúng khóa ký cũ. Bản tự build bằng khóa khác chỉ nên cài trên máy thử riêng.

## Kiểm thử trên emulator

Chạy tiếp trong cùng môi trường và thư mục để ký gói kiểm thử bằng cùng khóa.

```sh
python3 build_probe.py
python3 verify.py SXS-Probe.apk --probe
cd ..
shasum -a 256 android/Sword-Staff-0.0.3.apk android/SXS-Probe.apk
```

Hai script macOS dùng Android SDK tại `$HOME/Library/Android/sdk` và ảnh máy ảo Android 14 ARM64. Với bản tự build, đối chiếu và cập nhật SHA-256 của app trong [Test-Android.command](../Test-Android.command) và của Probe trong [features.zsh](features.zsh).

- `./Test-Android.command` kiểm tra cài đặt và khởi động.
- `./Test-Features.command` tạo máy ảo riêng để thử dự báo, nhắc nền, nhận EXP và mở lại. Mỗi lần chạy tạo thêm một máy ảo. Kết quả ở `qa-results/`.

Đã kiểm tra bản 2.6.0 trên Android 14 ARM64 trước khi đổi tên thành 0.0.2. Trong bài thử S1, dự báo tăng từ 11 lên 12 sao ngay khi thời gian còn lại tăng từ 23 giờ 59 phút lên 24 giờ. Mốc 13 sao còn thiếu 28 điểm. Đã đối chiếu APK sau khi đổi phiên bản, chỉ AndroidManifest.xml thay đổi trong nội dung gói. Bài thử cấp sẵn quyền thông báo và thao tác biểu mẫu qua WebView. Chưa xác minh trên mọi thiết bị hoặc chế độ tiết kiệm pin. Gói Probe chỉ dùng để kiểm thử.

## Nguồn tham khảo

- [Primostar](https://www.purrwikimania.com/primostars) và [chi phí nâng cấp](https://www.purrwikimania.com/level-costs) của Purrwikimania — bảng điểm, điều kiện mở cấp và giá từng cấp.

- [Purrwikimania · EXP nhân vật](https://www.purrwikimania.com/xp) — đã đối chiếu chi phí từng cấp và tổng tích lũy cho 250 dòng cấp thường và 850 dòng cấp mùa.
- [QY Maple](https://qymaple.github.io/sxs-research-global/maple-sxs-timeline.html) và [Purrwikimania](https://www.purrwikimania.com/timeline) — lịch mùa tham khảo.
- [Purrwikimania · EXP giường](https://www.purrwikimania.com/blog/sleep) và [MetaHub](https://metahub.wiki/swordxstaff/en/guides/sxs-m-fd83316465178f254cc37917f10c299a/) — lượt ngủ và giới hạn lưu trữ.

Các nguồn cộng đồng có thể khác phiên bản hoặc máy chủ bạn đang chơi. Ưu tiên số liệu trong game.
