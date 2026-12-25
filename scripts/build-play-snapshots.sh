#!/usr/bin/env bash
# Build a local, debug-signed screenshot APK from an Expo prebuild.
set -euo pipefail
cd "$(dirname "$0")/.."
gradle=android/app/build.gradle
activity=android/app/src/main/java/dev/clotet/espurna/MainActivity.kt
backup=$(mktemp -d)
cp "$gradle" "$activity" "$backup/"
restore() {
  cp "$backup/build.gradle" "$gradle"
  cp "$backup/MainActivity.kt" "$activity"
  rm -r "$backup"
}
trap restore EXIT
python3 - "$gradle" "$activity" <<'PY'
from pathlib import Path
import sys
gradle, activity = map(Path, sys.argv[1:])
def replace(path, marker, replacement):
    text = path.read_text()
    if text.count(marker) != 1:
        raise SystemExit(f"Unexpected Expo prebuild in {path}")
    path.write_text(text.replace(marker, replacement))
replace(gradle, "    reactNativeDir =", '    entryFile = file("$projectRoot/scripts/store-snapshots.tsx")\n    reactNativeDir =')
replace(gradle, "applicationId 'dev.clotet.espurna'", "applicationId 'dev.clotet.espurna.snapshots'")
replace(activity, "          ){})", """          ) {
            override fun getLaunchOptions() = Bundle().apply {
              putString("scene", intent.getStringExtra("scene") ?: "setup")
              putString("languageCode", intent.getStringExtra("languageCode") ?: "en")
            }
          })""")
PY
export NODE_ENV=production
(cd android && ./gradlew :app:assembleRelease -PreactNativeArchitectures=arm64-v8a --max-workers=4)
mv android/app/build/outputs/apk/release/app-release.apk android/espurna-snapshots.apk
