#!/bin/zsh
set -eu
out=$1
fail() { echo "LỖI — $1"; exit 1; }
grep -q 'Status: ok' "$out/start.txt" || fail "Android không mở được app. Xem start.txt."
grep -Eq '(mResumedActivity|topResumedActivity|ResumedActivity).*vn\.sx\.bed/\.Main' "$out/activity.txt" || fail "Ứng dụng không ở phía trước. Xem activity.txt và crash.log."
echo "PASS — Android đã mở Sword x Staff."
if grep -Eq 'Mùa của bạn|EXP giường|Tiếp tục|Chỉnh sửa' "$out/ui.xml"; then
 echo "PASS — Đọc được nội dung ứng dụng qua Android."
elif grep -q 'class="android.webkit.WebView" package="vn.sx.bed"' "$out/ui.xml"; then
 echo "WebView không cung cấp chữ. Đang kiểm tra ảnh màn hình bằng macOS…"
 if [[ -s "$out/screen.png" ]] && swift "${0:A:h}/screen-text.swift" "$out/screen.png" > "$out/ocr.txt" 2>&1 && grep -Eiq 'mua cua ban|exp giuong|tiep tuc|chinh sua' "$out/ocr.txt"; then
   echo "PASS — Đọc được nội dung ứng dụng trên ảnh chụp."
 else
   echo "CẦN XEM ẢNH — Chưa xác minh được nội dung trong WebView. Mở $out/screen.png"
 fi
else
 fail "Không tìm thấy WebView của ứng dụng. Kiểm tra screen.png và ui.xml."
fi
