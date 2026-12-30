#!/usr/bin/env bash
# بناء مع الحباب — يحتاج JDK 17 وAndroid build-tools 34 في $TOOLCHAIN
# مفتاح التوقيع خارج المستودع: KEYSTORE وKEYPASS_FILE يشيران لملفين عند صاحب المشروع
set -euo pipefail
cd "$(dirname "$0")"
TOOLCHAIN="${TOOLCHAIN:?حدد TOOLCHAIN لمجلد فيه jdk17 وbuild-tools-34 وandroid-34}"
export JAVA_HOME="$TOOLCHAIN/jdk17"
export PATH="$JAVA_HOME/bin:$PATH"
BT="$TOOLCHAIN/build-tools-34"
AJAR="$TOOLCHAIN/android-34/android.jar"
OUT="$PWD/build"
rm -rf "$OUT"; mkdir -p "$OUT/classes" "$OUT/compiled" "$OUT/gen"
"$BT/aapt2" compile --dir app/res -o "$OUT/compiled/res.zip"
"$BT/aapt2" link -o "$OUT/app-unsigned.apk" -I "$AJAR" \
  --manifest app/AndroidManifest.xml -A app/assets --java "$OUT/gen" \
  --min-sdk-version 26 --target-sdk-version 34 \
  "$OUT/compiled/res.zip"
javac -encoding UTF-8 -source 8 -target 8 -bootclasspath "$AJAR" -d "$OUT/classes" \
  $(find app/src "$OUT/gen" -name "*.java")
find "$OUT/classes" -name '*.class' > "$OUT/classes.txt"
"$BT/d8" --lib "$AJAR" --min-api 26 --output "$OUT" @"$OUT/classes.txt"
cd "$OUT" && zip -q app-unsigned.apk classes.dex && cd ..
"$BT/zipalign" -f 4 "$OUT/app-unsigned.apk" "$OUT/app-aligned.apk"
KEYSTORE="${KEYSTORE:?حدد KEYSTORE لمسار release.keystore خارج المستودع}"
KEYPASS_FILE="${KEYPASS_FILE:?حدد KEYPASS_FILE لملف كلمة سر المفتاح خارج المستودع}"
mkdir -p release
"$BT/apksigner" sign --ks "$KEYSTORE" --ks-pass "file:$KEYPASS_FILE" --key-pass "file:$KEYPASS_FILE" \
  --out "release/MAA-ALHBAB-v${VERSION:-2.2}.apk" "$OUT/app-aligned.apk"
echo BUILD_OK
