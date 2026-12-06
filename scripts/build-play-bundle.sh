#!/usr/bin/env bash
set -euo pipefail
export LC_ALL=C

: "${PLAY_UPLOAD_KEYSTORE_BASE64:?Set PLAY_UPLOAD_KEYSTORE_BASE64 in play-signing}"
: "${PLAY_UPLOAD_STORE_PASSWORD:?Set PLAY_UPLOAD_STORE_PASSWORD in play-signing}"
: "${PLAY_UPLOAD_KEY_ALIAS:?Set PLAY_UPLOAD_KEY_ALIAS in play-signing}"
: "${PLAY_UPLOAD_CERT_SHA256:?Set PLAY_UPLOAD_CERT_SHA256 in play-signing}"

keystore=$(mktemp "$RUNNER_TEMP/play-upload.XXXXXX")
trap 'rm -f "$keystore"' EXIT
printf '%s' "$PLAY_UPLOAD_KEYSTORE_BASE64" | base64 --decode > "$keystore"

package=$(jq -er '.expo.android.package' app.json)
version=$(jq -er '.expo.version' app.json)
version_code=$(jq -er '.expo.android.versionCode | select(type == "number" and . == floor and . > 0 and . <= 2100000000)' app.json)
bundle="$PWD/espurna-play.aab"
(
  cd android
  # Ubuntu's /bin/sh drops the dotted environment variable names Gradle expects.
  env \
    "ORG_GRADLE_PROJECT_android.injected.signing.store.file=$keystore" \
    "ORG_GRADLE_PROJECT_android.injected.signing.store.password=$PLAY_UPLOAD_STORE_PASSWORD" \
    "ORG_GRADLE_PROJECT_android.injected.signing.key.alias=$PLAY_UPLOAD_KEY_ALIAS" \
    "ORG_GRADLE_PROJECT_android.injected.signing.key.password=${PLAY_UPLOAD_KEY_PASSWORD:-$PLAY_UPLOAD_STORE_PASSWORD}" \
    bash ./gradlew --no-daemon :app:bundleRelease
  cp app/build/outputs/bundle/release/app-release.aab "$bundle"
)

jarsigner -verify "$bundle"
fingerprint=$(keytool -printcert -jarfile "$bundle" | awk '/SHA256:/{print $2; exit}')
if [[ -z "$fingerprint" || "${fingerprint//:/}" != "$(printf '%s' "$PLAY_UPLOAD_CERT_SHA256" | tr -d ':' | tr '[:lower:]' '[:upper:]')" ]]; then
  echo "::error::Bundle signer differs from the Play upload certificate."
  exit 1
fi

bundletool=(java -jar "$RUNNER_TEMP/bundletool.jar")
"${bundletool[@]}" validate --bundle="$bundle"
manifest() {
  "${bundletool[@]}" dump manifest --bundle="$bundle" --xpath="$1"
}
target_sdk=$(manifest '/manifest/uses-sdk/@android:targetSdkVersion')
if [[ "$(manifest '/manifest/@package')" != "$package" ||
      "$(manifest '/manifest/@android:versionName')" != "$version" ||
      "$(manifest '/manifest/@android:versionCode')" != "$version_code" ||
      ! "$target_sdk" =~ ^[0-9]+$ ]] || (( target_sdk < 36 )); then
  echo "::error::Check the bundle package, version and target Android API."
  exit 1
fi
config=$("${bundletool[@]}" dump config --bundle="$bundle")
if [[ "$config" != *PAGE_ALIGNMENT_16K* ]]; then
  echo "::error::Bundle does not request 16 KB alignment for native libraries."
  exit 1
fi

printf 'version-code=%s\n' "$version_code" >> "$GITHUB_OUTPUT"
printf 'Signed Play bundle for %s, version code %s, target API %s\n' "$package" "$version_code" "$target_sdk"
