#!/usr/bin/env bash
# Builds the Google Play bundle (.aab) signed with the upload key.
#   npm run aab
set -euo pipefail
cd "$(dirname "$0")/.."
[ -f keystore.properties ] || { echo "Falta keystore.properties. Crea la llave de subida con: npm run play:keystore"; exit 1; }
export ANDROID_HOME="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
VITE_BUNDLE_VERSION="$(git rev-parse HEAD)" npm run build
npx cap sync android
node scripts/setup-android.mjs
node scripts/bump-version.mjs
# Play's automatic protection needs minSdk 24+; sideloaded APKs keep 23.
(cd android && ./gradlew bundlePlay -q -PplayMinSdk=24)
AAB=android/app/build/outputs/bundle/play/app-play.aab
MAP=android/app/build/outputs/mapping/play/mapping.txt
echo
echo "AAB para Google Play: $AAB"
[ -f "$MAP" ] && echo "Archivo de desofuscación (súbelo junto al AAB en Play Console): $MAP"
