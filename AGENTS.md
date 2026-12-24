# SXS Tracker

## Đồng bộ GitHub

- Sau mỗi lần cập nhật, kiểm tra thay đổi, chạy các bài kiểm thử liên quan, commit các tệp thuộc lần cập nhật và push lên GitHub của dự án. Dùng `./sxs-git` nếu bản làm việc dùng thư mục `.sxs-repo`.
- Với mỗi bản build ứng dụng Android mới, cập nhật phiên bản, README và mã kiểm tra APK trong script kiểm thử. Xác minh chữ ký và nội dung APK trước khi phát hành.
- Đẩy tag `vX.Y.Z` trỏ đúng commit của bản build, tạo GitHub Release kèm ghi chú thay đổi và đính kèm `Sword-Staff-X.Y.Z.apk`. Kiểm tra commit, tag và SHA-256 của tệp trên GitHub. Không ghi đè bản đã phát hành hoặc đẩy khóa ký, hồ sơ người dùng và tệp thử nghiệm riêng tư.
- Báo lại liên kết commit và bản phát hành nếu có. Nếu đồng bộ bị lỗi, nêu rõ phần chưa hoàn tất.
