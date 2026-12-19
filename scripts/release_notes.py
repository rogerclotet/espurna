"""Convert a published GitHub Release description to localized store text."""
import json
import os
import re
import sys
from pathlib import Path


def plain_text(body):
    lines = []
    for line in body.splitlines():
        line = line.strip()
        if line.startswith(("## New Contributors", "**Full Changelog**:")):
            break
        if line in ("## What's Changed", "## What’s Changed"):
            continue
        line = re.sub(r" by @\S+ in https://github\.com/\S+/pull/\d+$", "", line)
        line = re.sub(r"^#{1,6}\s+", "", line)
        line = re.sub(r"^[-*+]\s+", "• ", line)
        line = re.sub(r"\[([^]]+)\]\(https?://[^)]+\)", r"\1", line)
        line = line.replace("**", "").replace("`", "")
        lines.append(line)
    return "\n".join(lines).strip()


def release_notes(body):
    # Explicit locale sections take precedence over a longer GitHub changelog.
    body = (body or "").replace("\r\n", "\n")
    sections = re.findall(
        r"^## (ca|en-US|es-ES)[ \t]*$(.*?)(?=^## |\Z)", body, flags=re.M | re.S
    )
    notes = {}
    for locale, section in sections or [("en-US", body)]:
        if locale in notes:
            raise ValueError(f"Duplicate release notes for {locale}")
        text = plain_text(section)
        if not text:
            raise ValueError(f"Add a release description for {locale} on GitHub")
        # Count UTF-16 code units as in the Play submission check.
        if len(text.encode("utf-16-le")) > 1000:
            raise ValueError(f"Shorten {locale} to 500 characters or add a concise ## {locale} section")
        notes[locale] = text
    return notes


if __name__ == "__main__":
    notes = release_notes(json.load(sys.stdin)["body"])
    output = Path(os.environ["RUNNER_TEMP"]) / "release-notes.json"
    output.write_text(json.dumps(notes), encoding="utf-8")
