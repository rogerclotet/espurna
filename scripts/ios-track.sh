#!/usr/bin/env bash
set -euo pipefail

case "${IOS_RELEASE_TRACK:-}" in
  ""|internal) track=internal ;;
  production) track=production ;;
  *) echo "::error::IOS_RELEASE_TRACK must be internal or production"; exit 1 ;;
esac
# Only a full release can request production. Fail closed on missing event data.
if [[ "${PRERELEASE:-}" != false ]]; then track=internal; fi
echo "track=$track" >> "$GITHUB_OUTPUT"
