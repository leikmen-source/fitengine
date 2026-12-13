#!/usr/bin/env bash
# Buduje debug APK (podpisany automatycznie kluczem debug) do dist-android/.
set -euo pipefail
npm run build
[ -d android ] || npx cap add android
npx cap sync android
(cd android && ./gradlew assembleDebug)
mkdir -p dist-android
cp android/app/build/outputs/apk/debug/app-debug.apk dist-android/fitengine-debug.apk
