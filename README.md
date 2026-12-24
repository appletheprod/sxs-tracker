# SXS Tracker

Theo dõi EXP nhân vật và EXP giường trong Sword × Staff. Người chơi nhập dữ liệu thủ công và tự nhận EXP trong game.

- [Android 2.4.0](android/README.md) chạy ngoại tuyến, dự báo cấp cuối mùa và nhắc khi giường đủ EXP.
- [Web](web/README.md) chạy bằng Node.js 22. Đây là phiên bản riêng với giao diện và cơ chế nhắc khác Android.

## Kiểm thử

Chạy từ thư mục gốc với Node.js 22.

```sh
(cd android && node test.cjs)
(cd web && node test.cjs)
```

## Đóng gói Android

Dùng Python 3 có thư viện cryptography và chạy trong thư mục android.

```sh
cd android
python3 -m pip install cryptography
export SXS_SIGNING_KEY="$HOME/sxs-tracker-signing.pem"
python3 package.py Sword-Staff-2.4.0.apk
python3 verify.py Sword-Staff-2.4.0.apk
python3 receiver_test.py Sword-Staff-2.4.0.apk
python3 build_probe.py
python3 verify.py SXS-Probe.apk --probe
```

Nếu đường dẫn chưa tồn tại, trình đóng gói tạo khóa mới. Giữ khóa ngoài repo. Chỉ bản ký bằng đúng khóa cũ mới cài đè được lên ứng dụng đã phát hành.

Hai script kiểm thử macOS dùng Android 14 ARM64. Sau khi tự build, kiểm tra SHA-256 bằng `shasum -a 256 android/*.apk` rồi cập nhật mã kiểm tra trong `Test-Android.command` và `android/features.zsh` theo đúng từng APK. Chạy `./Test-Features.command` để kiểm thử trên máy ảo riêng. Gói Probe chỉ dành cho môi trường thử nghiệm.
