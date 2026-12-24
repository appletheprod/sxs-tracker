# Sword x Staff EXP 2.4.0 · Android 8 trở lên

Ứng dụng cá nhân ngoại tuyến, không cần máy chủ hay tài khoản. Không kết nối với game. Đã kiểm thử bản 2.4.0 trên máy ảo Android 14. Cài file Sword-Staff-2.4.0.apk trên điện thoại, mở app và làm hai bước thiết lập. Không cần bật quyền nào ngoài thông báo nếu muốn được nhắc.

1. Chọn mùa. Điền ngày thứ mấy, tổng số ngày và giờ reset quy đổi sang giờ Việt Nam (UTC+7). Ngày mở là ngày 1. Lịch mặc định để tham khảo, cần chỉnh theo máy chủ. Mùa không tự chuyển để tránh mất dữ liệu.
2. Nhập tổng cấp hiển thị, EXP trong thanh nhân vật, tốc độ EXP giường mỗi giờ, lượng đã tích chưa nhận và giới hạn lưu trữ. Ví dụ S2 cấp 130+3 thì nhập 133. Nhập 0 nếu vừa thu giường. Dấu chấm phân cách nghìn, dấu phẩy cho phần lẻ. Bật nhắc và cho phép Android hiển thị thông báo.
3. App tính số EXP giường theo đồng hồ thiết bị cả khi đóng. Thanh chính chỉ thay đổi khi bấm Nhận EXP giường. Nhận trong game đồng thời. Nếu thay tốc độ, dùng vật phẩm, đổi máy chủ hoặc lệch số liệu, dùng Chỉnh sửa. Tại trần cấp thường, app ghi phần dư để đối chiếu và tạm dừng nhận tới khi nhập lại số liệu mùa.
4. App nhắc một lần khi giường đủ EXP cho mục tiêu đã chọn. Nếu cần nhiều lần nhận, hãy thu giường trước khi đầy. Android có thể trì hoãn lịch, đặc biệt khi tiết kiệm pin. Nếu buộc dừng app, mở lại để app khôi phục lịch nhắc còn hiệu lực. Dữ liệu lưu cục bộ, mất khi xóa dữ liệu hoặc gỡ app.
5. Thử nhanh S1, cấp 100, 886.000 EXP hiện tại, 3.600 EXP/giờ, đã tích 26. Sau 60 giây sẽ đủ 86 EXP. Nhận ở đúng giây 60 sẽ được cấp 100+1 và thanh mới bắt đầu từ 0.

## Bản 2.2.0

Cài đè 2.1.1 để giữ hồ sơ. Chọn cấp mục tiêu khi nhập hoặc trên màn hình chính. Thanh nhân vật theo cấp kế tiếp. Số còn thiếu đến mục tiêu bằng tổng EXP các cấp trừ EXP trên thanh. Phần giường cần tích thêm đã trừ cả EXP chưa nhận. Khi vượt mục tiêu, app chọn cấp tiếp theo trong cùng nhóm EXP. Nếu vượt sức chứa một giường, cần nhận nhiều lần và app đặt nhắc khi có thể đạt mục tiêu trong lần tích cuối.

Chỉ đổi EXP/giờ giữ cả phần lẻ đến lúc lưu. Nếu sức chứa mới quá nhỏ, nhận EXP trước. Chỉnh sửa toàn bộ lấy đúng số liệu trong biểu mẫu khi lưu, đặt lại mốc thời gian, phần lẻ và lịch sử nhận. Hủy để giữ hồ sơ cũ.

## Dữ liệu và kiểm thử

Bảng nhân vật https://www.purrwikimania.com/xp và https://www.purrwikimania.com/vi/xp cùng nguồn. Đã đối chiếu 250 dòng cấp thường (gồm cấp 1 có chi phí 0) và 850 dòng cấp mùa, cả chi phí lẫn tổng tích lũy. Không phải xác nhận độc lập từ nhà phát hành. Tổng EXP mùa S1–6 lần lượt 116507521, 1925200752, 15891806242, 229321808778, 1867112736708, 5356814158087.
Lịch tham khảo https://www.purrwikimania.com/timeline và giới hạn 36 giờ https://metahub.wiki/swordxstaff/en/guides/sxs-m-fd83316465178f254cc37917f10c299a/ . Giới hạn được tính bằng tốc độ nhân số giờ. Không dự báo sự kiện, khóa đột phá hoặc đợt ngừng nhận EXP trước khi mùa kết thúc.

## Mã nguồn

Chạy node test.cjs để kiểm tra logic bằng đồng hồ giả. Cần Python 3 và cryptography để chạy python3 package.py rồi python3 verify.py Sword-Staff.apk. Trình đóng gói Python tạo manifest nhị phân, mã DEX Android và ký APK v2. App dùng WebView tài nguyên nội bộ, SharedPreferences, AlarmManager và BroadcastReceiver. Khóa ký riêng không nằm trong gói này. Bản tự build dùng khóa riêng mới tại ../tracker-signing.pem, không cài đè được APK đã giao. Giữ khóa riêng nếu muốn cập nhật bản tự build. Kiểm tra tĩnh không thay thế cài thử trên thiết bị.

## Kết quả bản 2.1

APK được ký cùng chứng chỉ phiên bản 2.0, versionCode 3. Khi cài cập nhật hãy giữ bản cũ trên thiết bị. Không gỡ app nếu cần giữ dữ liệu. File khóa ký riêng không được chia sẻ.

Đã sửa phần lẻ EXP mất sau nhiều lần nhận, tính lại thời điểm đủ EXP theo phần dư, đặt lại lịch khi khởi động app, giữ lịch chưa gửi nếu quyền bị từ chối và bỏ qua lịch trễ qua cuối mùa. Phiên bản trước không lưu phần lẻ nên không thể phục hồi những phần đã mất.

Đã kiểm tra dữ liệu và mã trích từ APK. Chạy node test.cjs để kiểm tra giao diện mô phỏng, 25.000 lần nhận/lưu/nạp, giới hạn giường và ngày mùa. Chạy python3 receiver_test.py đường_dẫn_apk để kiểm tra chữ ký và chạy thử các nhánh DEX với dịch vụ hệ thống giả lập. Android CLI đã đọc được thông tin gói và quyền. Chưa chạy trên Android do kho tải SDK không kết nối được và ADB bị chặn mở cổng.

## Kiểm tra còn lại trên Android

Dùng thiết bị thử hoặc AVD mới để tránh ghi đè hồ sơ thật. Cho phép thông báo. Nhập ví dụ 60 giây ở trên. Vuốt app khỏi đa nhiệm và tắt màn hình. Không buộc dừng. Quan sát thông báo, mở lại và đối chiếu số tích bằng 26 cộng số giây đã qua, đến khi đầy. Chưa nhận thì thanh nhân vật vẫn là 886.000. Nhận một lần rồi kiểm tra EXP dư và giường. Thử tắt nhắc, đổi tốc độ và khởi động lại thiết bị trước mốc. Kiểm tra mỗi mốc chỉ báo một lần. Android có thể hoãn báo do dùng setAndAllowWhileIdle. Buộc dừng là trường hợp riêng, cần mở lại app trước khi mong đợi thông báo.

## Bản 2.3.0 · 23/12/2026

Chọn Season Level ở bước nhân vật hoặc nhập tổng cấp. Mục tiêu vượt trần được tách thành EXP thường và EXP mùa. Khi chạm trần, đối chiếu cấp bậc và nhập EXP mùa sau khi game mở khóa. Không tự chuyển EXP dư. Đã đối chiếu 250 dòng cấp thường và 850 dòng cấp mùa với https://www.purrwikimania.com/xp theo chi phí từng cấp và tổng tích lũy. Đã thử bằng mô phỏng, chưa chạy bản này trên Android.

## Bản 2.3.1 · Dự báo cuối mùa

Lịch theo https://qymaple.github.io/sxs-research-global/maple-sxs-timeline.html và https://www.purrwikimania.com/timeline . S1 lấy 45 ngày trong khoảng 44–46 từ lúc mở máy chủ, gồm 11 ngày trước Aqualis. S2–S6 lần lượt khoảng 67, 112, 109, 109, 115 ngày. Ưu tiên ngày thực tế của máy chủ. Hồ sơ cũ giữ lịch hiện tại. Trong Dự báo cuối mùa, mở Lịch mùa và EXP bổ sung để đổi lịch mà không đặt lại EXP. Nút Dùng lịch tham khảo cộng 11 vào cả hai ô nếu S1 đang dùng lịch Aqualis 33–35 ngày.

Mặc định chỉ tính EXP giường. Có thể bật ngủ miễn phí, đánh dấu lượt đã dùng trong ngày và nhập số Temporal Crystal còn dự kiến dùng. Mỗi lượt hoặc viên tính 2 giờ theo https://www.purrwikimania.com/blog/sleep . Dự báo giả định nhận giường trước khi đầy, tốc độ không đổi và mở cấp mùa ngay tại trần. Tốc độ cần đạt được làm tròn lên theo EXP/giờ để kịp trước reset. Lượt dự kiến không tự cộng vào giường hoặc lịch nhắc. Sau khi dùng, cập nhật số liệu theo game.

## Bản 2.4.0

Giao diện pixel fantasy với mèo phù thủy, thời gian tới mục tiêu, thanh giường và nút nhận EXP. Chạm Dự báo cuối mùa để mở phần chỉnh lịch và số lượt ngủ.
