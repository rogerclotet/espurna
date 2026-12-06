#!/usr/bin/env bash
set -euo pipefail

version=$(jq -er '.expo.version | select(test("^[0-9]+\\.[0-9]+\\.[0-9]+$"))' app.json)
if [[ "$GITHUB_EVENT_NAME" == release ]]; then
  if [[ "$GITHUB_REF" != "refs/tags/v$version" ]]; then
    echo "::error::Release tag must be v$version to match app.json."
    exit 1
  fi
  if ! git merge-base --is-ancestor HEAD origin/main; then
    echo "::error::Release tag must point to a commit on main."
    exit 1
  fi
elif [[ "$GITHUB_EVENT_NAME" != workflow_dispatch || "$GITHUB_REF" != refs/heads/main ]]; then
  echo "::error::Run the bootstrap build from main."
  exit 1
fi

printf 'version=%s\n' "$version" >> "$GITHUB_OUTPUT"
