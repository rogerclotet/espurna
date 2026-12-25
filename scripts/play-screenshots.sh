#!/usr/bin/env bash
# Capture one running Android emulator. See store/play/listing.md.
set -euo pipefail
cd "$(dirname "$0")/.."
serial=${1:?Pass an emulator serial and phone, tablet-7 or tablet-10}
device=${2:?Missing screenshot folder}
case "$device" in
  phone) size=1080x1920 ;;
  tablet-7) size=1224x2176 ;;
  tablet-10) size=1620x2880 ;;
  *) echo "Unknown device size: $device" >&2; exit 1 ;;
esac
[[ "$serial" == emulator-* ]] || { echo "Use an emulator" >&2; exit 1; }
emulator_adb() { "${ANDROID_HOME:?}/platform-tools/adb" -s "$serial" "$@"; }
package=dev.clotet.espurna.snapshots
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
for locale in ca en-US es-ES; do
  for scene in 01-commander 02-duel 03-history 04-options 05-setup; do
    echo "$locale/$device/$scene"
    emulator_adb shell am start -W -S -n "$package/dev.clotet.espurna.MainActivity" \
      --es languageCode "${locale%%-*}" --es scene "${scene#*-}" >/dev/null
    sleep 3
    file="$tmp/$locale-$scene.png"
    emulator_adb exec-out screencap -p > "$file"
    node scripts/opaque-screenshot.mjs "$file"
    node -e '
      const image = require("node:fs").readFileSync(process.argv[1]);
      const size = image.readUInt32BE(16) + "x" + image.readUInt32BE(20);
      if (size !== process.argv[2]) throw Error("Unexpected screenshot size " + size);
    ' "$file" "$size"
  done
done
for locale in ca en-US es-ES; do
  for file in "$tmp/$locale-"*.png; do
    mv "$file" "store/play/$locale/$device/${file##*/$locale-}"
  done
done
