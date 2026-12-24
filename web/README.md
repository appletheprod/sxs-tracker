# Sword × Staff · Theo dõi EXP

## Dùng trên Mac

Cần Node.js 22. Mở Start.command hoặc chạy `node server.cjs` trong thư mục này, rồi mở http://127.0.0.1:4786. Không cần npm install cho nhắc trên Mac. Cho phép thông báo từ Trình sửa tập lệnh nếu macOS hỏi. Giữ Terminal đang chạy và máy thức. Có thể đóng tab. Nếu máy ngủ, lịch quá giờ sẽ được xử lý khi máy hoạt động lại.

## Nhập số

1. Chọn mùa. Dữ liệu mẫu chỉ minh họa. Mỗi mùa lưu một bộ số liệu trong trình duyệt. Khi đổi mùa, lịch được chuyển sang mùa đang chọn.
2. Nhập cấp hiển thị dưới dạng tổng. Ví dụ Season 2 cấp 130 + 3 thì nhập 133. Điền số EXP trên thanh hiện tại, tốc độ giường mỗi giờ và lượng trong giường chưa nhận. Nếu vừa nhận hết, nhập 0 ở ô cuối. Ví dụ 12.345,6 là mười hai nghìn ba trăm bốn mươi lăm phẩy sáu.
3. Nhấn Cập nhật để bắt đầu tính từ bây giờ rồi Bật thông báo. Mỗi lần cập nhật sẽ thay thế lịch nhắc cũ cho cấp kế tiếp. Muốn thử trong một phút, chọn S1, cấp 100, EXP 886.000, tốc độ 3.600, chưa nhận 26.
4. Khi nhận EXP, dùng tăng tốc hoặc thay đổi tốc độ, nhập lại cả bộ thông số theo game. Các ô giữ số ban đầu, thanh và bảng tự tính theo thời gian. App không truy cập tài khoản. Giả định tốc độ cố định, nhận trước khi đầy, đủ điều kiện đột phá. Bảng hiện tối đa 5 mốc và dừng tại ranh giới EXP thường / mùa. Hết mùa hãy chuyển mùa và nhập lại.

Dữ liệu nhân vật từ https://www.purrwikimania.com/xp (nguồn cộng đồng, trước mùa và S1–S6). Kiểm tra máy chủ game của bạn nếu có cập nhật.

## Web Push tùy chọn

Trên máy chủ Node có mạng chạy npm install rồi chạy VAPID_CONTACT=mailto:you@example.com node server.cjs với email quản trị thật. Dùng HTTPS qua reverse proxy đến 127.0.0.1:4786 ở đường dẫn gốc, giữ nguyên Host, giới hạn truy cập cho người dùng cá nhân và đặt giới hạn tần suất. Giữ tiến trình chạy liên tục. Bảo vệ tệp .reminders.json chứa khóa và đăng ký thông báo, lưu trên ổ đĩa bền vững. Tránh chạy nhiều bản máy chủ chung tệp. Bật thông báo từ trình duyệt hỗ trợ Push. Trên iPhone hãy thêm trang HTTPS vào màn hình chính rồi mở từ đó. Nếu chỉ chạy file HTML thì thông báo phụ thuộc trình duyệt và tab đang hoạt động.

## Kiểm tra

Từ thư mục chứa server.cjs chạy node test.cjs và node schedule.cjs. Bài kiểm tra lịch dùng dịch vụ mô phỏng. Kiểm tra lại quyền và khả năng gửi thật trước khi dựa vào thông báo.
