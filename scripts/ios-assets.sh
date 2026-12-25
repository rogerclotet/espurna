#!/usr/bin/env bash
set -euo pipefail

derived="$PWD/ios/build/screenshots"
xcodebuild -workspace ios/Espurna.xcworkspace -scheme Espurna -configuration Release \
  -destination 'generic/platform=iOS Simulator' -derivedDataPath "$derived" \
  ARCHS=arm64 ENTRY_FILE="$PWD/scripts/store-snapshots.tsx" build

app="$derived/Build/Products/Release-iphonesimulator/Espurna.app"
simulator=""
cleanup() {
  if [[ -n "$simulator" ]]; then
    xcrun simctl shutdown "$simulator" || true
    xcrun simctl delete "$simulator"
  fi
}
trap cleanup EXIT
capture() {
  local device=$1 locale scene dir file
  simulator=$(xcrun simctl create "Espurna screenshots" "com.apple.CoreSimulator.SimDeviceType.$2")
  xcrun simctl bootstatus "$simulator" -b
  xcrun simctl install "$simulator" "$app"
  xcrun simctl status_bar "$simulator" override --time 9:41 --batteryState charged --batteryLevel 100
  # Let startup notifications clear before capturing the first screen.
  xcrun simctl launch "$simulator" dev.clotet.espurna -languageCode en -scene duel
  sleep 12
  for locale in en-US ca es-ES; do
    dir="store/apple/$locale/$device"
    mkdir -p "$dir"
    for scene in 01-commander 02-duel 03-history 04-options 05-setup; do
      xcrun simctl launch --terminate-running-process "$simulator" dev.clotet.espurna \
        -languageCode "${locale%%-*}" -scene "${scene#*-}"
      sleep 3
      file="$dir/$scene.png"
      xcrun simctl io "$simulator" screenshot "$file"
      node scripts/opaque-screenshot.mjs "$file"
      test "$(sips -g pixelWidth -g pixelHeight "$file" | awk '/pixel/{print $2}' | paste -sd x -)" = "$3"
    done
  done
  cleanup
  simulator=""
}
capture iphone iPhone-17-Pro-Max 1320x2868
capture iphone-medium iPhone-17-Pro 1206x2622
capture ipad iPad-Pro-13-inch-M5-12GB 2064x2752
