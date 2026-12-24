#!/bin/zsh
set -u
unsetopt BG_NICE
cd "${0:A:h}" || exit 1
export ANDROID_HOME="$HOME/Library/Android/sdk"
export ANDROID_AVD_HOME="$HOME/.android/avd"
name=SXS_Tracker_API34
features=0
if [[ ${1:-} == --features ]]; then
 features=1
 name=SXS_QA_$(date +%Y%m%d_%H%M%S)
fi
avd="$ANDROID_AVD_HOME/$name.avd"
cli="$HOME/.android/bin/android-cli"
adb="$ANDROID_HOME/platform-tools/adb"
emu="$ANDROID_HOME/emulator/emulator"
img=system-images/android-34/google_apis/arm64-v8a
apk="$PWD/android/Sword-Staff-0.0.2.apk"
out="$PWD/qa-results/$(date +%Y%m%d-%H%M%S)"
mkdir -p "$out"
exec > >(tee "$out/run.log") 2>&1
finish() {
 local rc=$1
 set +e
 echo "Kết quả tại $out"
 if (( rc )); then
   echo "Kiểm tra chưa hoàn tất (mã $rc). Xem thông báo phía trên."
   if [[ -t 0 ]]; then read -r "?Nhấn Enter để đóng cửa sổ… "; fi
 fi
 return $rc
}
(
set -e
monitor_sdk() {
 local elapsed=0 prev=-1 idle=0 bytes
 while true; do
   sleep 10
   elapsed=$((elapsed+10))
   bytes=$(find "$ANDROID_HOME/.sdk/arch" -name '*.part' -type f -exec stat -f %z {} + 2>/dev/null | awk '{n+=$1}END{print n+0}')
   if [[ "$bytes" == "$prev" ]]; then idle=$((idle+10)); else idle=0; fi
   prev=$bytes
   if (( bytes )); then
     echo "[$elapsed giây] Đang tải $1 · $((bytes/1048576)) MiB trong tệp tải dở."
   else
     echo "[$elapsed giây] Đang chờ Android CLI hoàn tất $1…"
   fi
   if (( idle >= 60 && idle % 60 == 0 )); then echo "Dung lượng chưa thay đổi trong $idle giây. Kiểm tra mạng hoặc yêu cầu xác nhận trong Terminal."; fi
 done
}
install_sdk() {
 local watcher rc=0
 echo "Đang cài $1. Lần đầu cần tải dữ liệu, hãy giữ cửa sổ này mở."
 monitor_sdk "$1" &
 watcher=$!
 "$cli" --sdk="$ANDROID_HOME" sdk install "$1" || rc=$?
 kill "$watcher" 2>/dev/null || true
 wait "$watcher" 2>/dev/null || true
 if (( rc )); then echo "Không cài được $1."; return $rc; fi
 echo "Đã cài $1."
}
echo "Kiểm tra APK Sword x Staff 0.0.2"
echo "78c6fd929ac26ee7548f7d6d03194e618aa4e4156e7fb8c21c3adaafbb15c54e  $apk" | shasum -a 256 -c -
echo "Chuẩn bị Android 14 ARM64..."
[[ -x "$adb" ]] || install_sdk platform-tools
[[ -x "$emu" ]] || install_sdk emulator
[[ -f "$ANDROID_HOME/$img/system.img" ]] || install_sdk 'system-images;android-34;google_apis;arm64-v8a'
[[ -f "$ANDROID_HOME/$img/system.img" && -x "$emu" ]]
mkdir -p "$ANDROID_AVD_HOME"
if [[ ! -e "$avd" && ! -e "$ANDROID_AVD_HOME/$name.ini" ]]; then
 mkdir "$avd"
 print -r -- "avd.ini.encoding=UTF-8
path=$avd
target=android-34" > "$ANDROID_AVD_HOME/$name.ini"
 print -r -- "AvdId=$name
avd.ini.displayname=$name
image.sysdir.1=$img/
abi.type=arm64-v8a
hw.cpu.arch=arm64
hw.cpu.ncore=4
hw.ramSize=3072
hw.lcd.width=1080
hw.lcd.height=2160
hw.lcd.density=420
hw.keyboard=yes
hw.gpu.enabled=yes
hw.gpu.mode=auto
disk.dataPartition.size=4G
tag.id=google_apis
tag.display=Google APIs
PlayStore.enabled=false" > "$avd/config.ini"
 touch "$avd/.sxs-test"
fi
[[ -f "$avd/.sxs-test" ]] || { echo "Tên AVD đã được sử dụng."; exit 1; }
"$adb" start-server
find_device() {
 local serial
 for serial in $("$adb" devices | awk '/^emulator-[0-9]+[[:space:]]+device/{print $1}'); do
   if [[ $("$adb" -s "$serial" emu avd name 2>/dev/null | tr -d '\r' | head -1) == "$name" ]]; then
     echo "$serial"; return 0
   fi
 done
 return 0
}
device=$(find_device)
if [[ -z "$device" ]]; then
 echo "Khởi động máy ảo..."
 nohup "$emu" -avd "$name" -no-snapshot -no-boot-anim > "$out/emulator.log" 2>&1 </dev/null &!
fi
for i in {1..150}; do
 device=$(find_device)
 if [[ -n "$device" && $("$adb" -s "$device" shell getprop sys.boot_completed | tr -d '\r') == 1 ]]; then break; fi
 if (( i % 5 == 0 )); then echo "Đang chờ Android khởi động · $((2*i)) giây"; fi
 sleep 2
done
[[ -n "$device" ]] || { tail "$out/emulator.log"; exit 1; }
bridge() { "$adb" -s "$device" "$@"; }
[[ $(bridge shell getprop sys.boot_completed | tr -d '\r') == 1 ]]
bridge shell input keyevent KEYCODE_WAKEUP
bridge shell wm dismiss-keyguard
echo "Đang cài APK trên $device…"
bridge install -r "$apk"
if (( features )); then
 zsh "$PWD/android/features.zsh" "$device" "$name" "$out"
 exit $?
fi
bridge shell am start -W -S -n vn.sx.bed/.Main | tee "$out/start.txt"
sleep 5
bridge exec-out screencap -p > "$out/screen.png"
bridge logcat -d -b crash > "$out/crash.log"
bridge logcat -d -t 1500 > "$out/logcat.txt"
bridge shell dumpsys activity activities > "$out/activity.txt"
bridge exec-out uiautomator dump /dev/tty > "$out/ui.xml"
zsh "$PWD/android/check-launch.zsh" "$out"
)
finish $?
