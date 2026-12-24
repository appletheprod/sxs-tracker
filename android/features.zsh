#!/bin/zsh
set -eu
device=$1
name=$2
out=$3
adb="$ANDROID_HOME/platform-tools/adb"
bridge() { "$adb" -s "$device" "$@"; }
[[ "$device" == emulator-* && "$name" == SXS_QA_* && $(bridge emu avd name | tr -d '\r' | head -1) == "$name" ]] || exit 2
echo "45df8ba42d2b064881dae0216e24e3fb7fc7ab83cd907a9a8c083c457ea3ffb2  android/SXS-Probe.apk" | shasum -a 256 -c -
bridge install android/SXS-Probe.apk
bridge shell pm grant vn.sx.bed android.permission.POST_NOTIFICATIONS
probe() {
 local phase=$1 line=''
 echo "Kiểm tra $phase"
 bridge shell am instrument vn.sx.bed.test/.Probe
 for i in {1..25}; do
   sleep 1
   line=$(bridge logcat -d -s SXSProbe:I -v raw | grep -E 'PASS_|FAIL ' | tail -1)
   if [[ "$line" == *FAIL* || "$line" == *PASS_$phase* ]]; then break; fi
 done
 echo "$line" | tee "$out/$phase.txt"
 bridge exec-out screencap -p > "$out/$phase.png"
 bridge logcat -d -t 1200 > "$out/$phase.log"
 if [[ "$line" != *PASS_$phase* ]]; then
   echo "Không xác nhận được $phase. Xem $phase.log"
   return 1
 fi
}
probe SETUP
bridge shell dumpsys alarm | grep -F 'vn.sx.bed' > "$out/alarm.txt" || true
bridge shell input keyevent KEYCODE_HOME
sleep 2
# Kill only background processes on the isolated QA device. Force-stop would cancel alarms.
app_pid() { bridge shell pidof vn.sx.bed | tr -d '\r' || true; }
before=$(app_pid)
bridge shell am kill --user current vn.sx.bed || echo "Không thể yêu cầu kết thúc tiến trình nền."
sleep 2
after=$(app_pid)
if [[ -n "$after" ]]; then
 bridge shell am stop-app --user current vn.sx.bed || true
 sleep 2
 after=$(app_pid)
fi
echo "PID trước và sau am kill: ${before:-trống} → ${after:-trống}" | tee "$out/process.txt"
bridge shell dumpsys alarm | grep -F 'vn.sx.bed' > "$out/alarm-background.txt" || true
echo "Đang chờ nhắc lên cấp khi ứng dụng chạy nền…"
found=0
for i in {1..36}; do
 sleep 5
 bridge shell cmd notification list > "$out/notifications.txt"
 if grep -Fq '|vn.sx.bed|19|' "$out/notifications.txt"; then
   echo "PASS — Android đã đăng thông báo sau khoảng $((i*5)) giây chờ."
   found=1
   echo "PID khi phát hiện thông báo: $(app_pid)" >> "$out/process.txt"
   bridge logcat -b events -d | grep -F 'vn.sx.bed' > "$out/process-events.txt" || true
   bridge shell cmd statusbar expand-notifications
   sleep 1
   bridge exec-out screencap -p > "$out/notification.png"
   bridge shell cmd statusbar collapse
   break
 fi
 if (( i % 3 == 0 )); then echo "Đã chờ $((i*5)) giây"; fi
done
if (( !found )); then echo "Chưa thấy thông báo sau 180 giây."; fi
bridge shell am force-stop vn.sx.bed
probe CLAIM
bridge shell am force-stop vn.sx.bed
probe REOPEN
expected=$(sed -nE 's/.*remaining ([0-9]+).*/\1/p' "$out/CLAIM.txt")
actual=$(sed -nE 's/.*PASS_REOPEN ([0-9]+).*/\1/p' "$out/REOPEN.txt")
[[ -n "$expected" && "$expected" == "$actual" ]] || { echo "EXP sau khởi động lại không khớp."; exit 1; }
bridge logcat -d -b crash > "$out/crash.log"
bridge shell am force-stop vn.sx.bed
bridge shell am start -W -n vn.sx.bed/.Main > "$out/restart.txt"
sleep 4
bridge exec-out screencap -p > "$out/restart.png"
grep -q 'Status: ok' "$out/restart.txt"
if grep -q 'Process: vn.sx.bed' "$out/crash.log"; then echo "Phát hiện crash."; exit 1; fi
(( found )) || exit 1
[[ -n "$before" && -z "$after" ]] || { echo "Thông báo có, chưa xác minh app đã thoát."; exit 1; }
echo "PASS — Nhập liệu, thông báo nền, nhận EXP, chỉnh sửa và lưu sau khi mở lại."
