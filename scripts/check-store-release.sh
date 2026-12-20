#!/usr/bin/env bash
set -euo pipefail

if [[ "$GITHUB_EVENT_NAME" == release ]]; then
  if [[ "$GITHUB_REF" != refs/tags/v* ]]; then
    echo "::error::Publish a release tagged vMAJOR.MINOR.PATCH."
    exit 1
  fi
  if ! git merge-base --is-ancestor HEAD origin/main; then
    echo "::error::Release tag must point to a commit on main."
    exit 1
  fi
  version=${GITHUB_REF#refs/tags/v}
elif [[ "$GITHUB_EVENT_NAME" == workflow_dispatch && "$GITHUB_REF" == refs/heads/main ]]; then
  version=${BUILD_VERSION:-$(jq -er '.expo.version' app.json)}
else
  echo "::error::Run the bootstrap build from main."
  exit 1
fi

# Reserve three digits each for minor and patch. Anchor 0.1.0 at the
# already uploaded code 1, so independent APK and AAB jobs agree on retries.
pattern='^(0|[1-9][0-9]{0,3})\.(0|[1-9][0-9]{0,2})\.(0|[1-9][0-9]{0,2})$'
if [[ ! "$version" =~ $pattern ]]; then
  echo "::error::Expected MAJOR.MINOR.PATCH without leading zeros (minor and patch up to 999)."
  exit 1
fi
code=$((BASH_REMATCH[1] * 1000000 + BASH_REMATCH[2] * 1000 + BASH_REMATCH[3] - 999))
if (( code < 1 || code > 2100000000 )); then
  echo "::error::Version must be at least 0.1.0 and fit Android's version code limit."
  exit 1
fi

# Only the runner checkout changes. Expo reads this before native prebuild.
config=$(jq -e --arg version "$version" --argjson code "$code" \
  '.expo.version = $version | .expo.android.versionCode = $code' app.json)
if [[ -n "${IOS_BUILD_NUMBER:-}" ]]; then
  if [[ ! "$IOS_BUILD_NUMBER" =~ ^[1-9][0-9]*$ ]]; then
    echo "::error::Expected a positive iOS build number."
    exit 1
  fi
  echo "iOS build $IOS_BUILD_NUMBER"
  config=$(jq -e --arg build "$IOS_BUILD_NUMBER" '.expo.ios.buildNumber = $build' <<< "$config")
fi
printf '%s\n' "$config" > app.json
printf 'version=%s\n' "$version" >> "$GITHUB_OUTPUT"
echo "Building $version (Android version code $code)"
