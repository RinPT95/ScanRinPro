#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
export ANDROID_HOME="${ANDROID_HOME:-/opt/android-sdk}"
export ANDROID_SDK_ROOT="$ANDROID_HOME"

echo "=== [1/4] Syncing version.json & Generating High-DPI Icons, Splash & iOS .mobileconfig ==="
node "$ROOT_DIR/scripts/sync_version_manifest.js"
python3 "$ROOT_DIR/scripts/generate_mobile_assets.py"

echo "=== [2/4] Syncing Web Assets & Plugins to Capacitor Android & iOS ==="
rm -f "$ROOT_DIR/public/downloads/ScannerRin.apk" "$ROOT_DIR/public/downloads/ScanRinPro.apk"
(cd "$ROOT_DIR" && npx cap copy android && npx cap copy ios)
rm -rf "$ROOT_DIR/android/app/src/main/assets/public/downloads"

echo "=== [3/4] Compiling Release Android APK via Gradle (SDK 35) ==="
chmod +x "$ROOT_DIR/android/gradlew"
(cd "$ROOT_DIR/android" && ./gradlew assembleRelease --no-daemon)

echo "=== [4/4] Aligning & Cryptographically Signing APK (v1 + v2 + v3) ==="
KEYSTORE_DIR="${HOME}/.android"
mkdir -p "$KEYSTORE_DIR"
KEYSTORE_FILE="${SCANRINPRO_KEYSTORE_PATH:-${KEYSTORE_DIR}/scanrinpro-release.jks}"
KS_PASS="${SCANRINPRO_KEYSTORE_PASS:-ScanRinProReleaseKey2026}"
KEY_ALIAS="scanrinpro"

if [[ ! -f "$KEYSTORE_FILE" ]]; then
    keytool -genkeypair -v \
        -keystore "$KEYSTORE_FILE" \
        -alias "$KEY_ALIAS" \
        -keyalg RSA -keysize 2048 -validity 10000 \
        -storepass "$KS_PASS" -keypass "$KS_PASS" \
        -dname "CN=ScannerRin, OU=MobileStudio, O=RinPham, L=DongNai, ST=DongNai, C=VN"
fi

BUILD_TOOLS_DIR="$(ls -d "$ANDROID_HOME/build-tools/"* | sort -V | tail -n 1)"
UNSIGNED_APK="$(find "$ROOT_DIR/android/app/build/outputs/apk/release" -name "*-unsigned.apk" | head -n 1)"
ALIGNED_TMP="/tmp/ScannerRin-aligned.apk"
OUT_APK="$ROOT_DIR/public/downloads/ScannerRin.apk"
COMPAT_APK="$ROOT_DIR/public/downloads/ScanRinPro.apk"

rm -f "$ALIGNED_TMP" "$OUT_APK" "$OUT_APK.idsig" "$COMPAT_APK"
"$BUILD_TOOLS_DIR/zipalign" -p 4 "$UNSIGNED_APK" "$ALIGNED_TMP"
"$BUILD_TOOLS_DIR/apksigner" sign \
    --ks "$KEYSTORE_FILE" \
    --ks-key-alias "$KEY_ALIAS" \
    --ks-pass "pass:${KS_PASS}" \
    --key-pass "pass:${KS_PASS}" \
    --v1-signing-enabled true \
    --v2-signing-enabled true \
    --v3-signing-enabled true \
    --v4-signing-enabled false \
    --out "$OUT_APK" \
    "$ALIGNED_TMP"
rm -f "$ALIGNED_TMP" "$OUT_APK.idsig"
cp "$OUT_APK" "$COMPAT_APK"

"$BUILD_TOOLS_DIR/apksigner" verify --verbose "$OUT_APK"
ls -lh "$OUT_APK"
echo "[APK BUILD SUCCESS] Signed release APK ready at: $OUT_APK"
