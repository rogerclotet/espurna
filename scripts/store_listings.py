"""Prepare Fastlane files or update a Google Play listing from the store folders."""
import argparse
import hashlib
import json
import os
import re
import shutil
from pathlib import Path

from play_api import API, request


LOCALES = {"ca": "Català", "en-US": "English (US)", "es-ES": "Español (España)"}
PLAY_IMAGES = {"phone": "phoneScreenshots", "tablet-7": "sevenInchScreenshots",
               "tablet-10": "tenInchScreenshots"}


def listing(store):
    source = Path("store", store, "listing.md").read_text(encoding="utf-8")
    sections = re.split(r"^## (.+)$", source, flags=re.M)
    headings = sections[1::2]
    if len(set(headings)) != len(headings):
        raise ValueError("Duplicate listing heading")
    content = dict(zip(headings, sections[2::2]))
    result = {}
    for locale, heading in LOCALES.items():
        if store == "play" and locale == "en-US":
            heading = "English (United States)"
        paragraphs = content[heading].strip().split("\n\n")
        if store == "apple":
            fields = ["name", "subtitle", "keywords", "description"]
            limits = [30, 30, 100, 4000]
            values = [re.sub(r"^\*\*[^*]+\*\* ", "", line) for line in paragraphs[:3]]
            values.append("\n\n".join(paragraphs[3:]))
        else:
            fields = ["title", "shortDescription", "fullDescription"]
            limits = [30, 80, 4000]
            values = paragraphs[:2] + ["\n\n".join(paragraphs[2:])]
        if len(values) != len(fields):
            raise ValueError(f"Incomplete {store} listing for {locale}")
        for key, value, limit in zip(fields, values, limits):
            length = len(value.encode()) if key == "keywords" else len(value.encode("utf-16-le")) // 2
            if not value.strip() or length > limit or "**" in value:
                raise ValueError(f"Invalid {store} {locale} {key}")
        result[locale] = dict(zip(fields, values))
    return result


def prepare_apple(output, scope):
    metadata = output / "metadata"
    screenshots = output / "screenshots"
    metadata.mkdir(parents=True)
    screenshots.mkdir()
    if scope != "screenshots":
        for locale, fields in listing("apple").items():
            (metadata / locale).mkdir()
            for field, value in fields.items():
                (metadata / locale / f"{field}.txt").write_text(value, encoding="utf-8")
        source = Path("store/apple/listing.md").read_text(encoding="utf-8")
        notes = source.split("## Review notes\n", 1)[1].strip().split("\n\n")[0]
        if not notes or len(notes) > 4000:
            raise ValueError("Invalid App Review notes")
        (output / "notes.txt").write_text(notes, encoding="utf-8")
    if scope != "metadata":
        for locale in LOCALES:
            (screenshots / locale).mkdir()
            for device in ("iphone", "iphone-medium", "ipad"):
                files = sorted(Path("store/apple", locale, device).glob("*.png"))
                if len(files) != 5:
                    raise ValueError(f"Incomplete screenshots for {locale} {device}")
                for file in files:
                    shutil.copyfile(file, screenshots / locale / f"{device}-{file.name}")


def update_play_listing(edit, scope):
    """Stage listing changes in the caller's edit. Only the caller commits."""
    fields = listing("play") if scope != "screenshots" else {}
    changed = False
    current = {}
    if fields:
        listings = request("GET", edit + "/listings").get("listings", [])
        current = {item["language"]: item for item in listings}
    for locale in LOCALES:
        path = f"{edit}/listings/{locale}"
        if fields:
            previous = current.get(locale, {})
            if any(previous.get(k) != v for k, v in fields[locale].items()):
                request("PATCH" if previous else "PUT", path, fields[locale])
                changed = True
                print(f"Updated {locale} copy")
        if scope == "metadata":
            continue
        for device, kind in PLAY_IMAGES.items():
            url = f"{path}/{kind}"
            files = sorted(Path("store/play", locale, device).glob("*.png"))
            if len(files) != 5:
                raise ValueError(f"Incomplete screenshots for {locale} {device}")
            hashes = [hashlib.sha256(file.read_bytes()).hexdigest() for file in files]
            existing = request("GET", url).get("images", [])
            if hashes == [image.get("sha256") for image in existing]:
                continue
            if existing:
                request("DELETE", url)
            for file in files:
                request("POST", "/upload" + url + "?uploadType=media", file.read_bytes(), "image/png")
            changed = True
            print(f"Replaced {locale} {device} screenshots")
    return changed


def sync_play(scope):
    package = json.loads(Path("app.json").read_text())["expo"]["android"]["package"]
    edits = f"{API}/{package}/edits"
    edit = edits + "/" + request("POST", edits)["id"]
    committed = False
    try:
        if update_play_listing(edit, scope):
            request("POST", edit + ":validate")
            request("POST", edit + ":commit?changesNotSentForReview=true&changesInReviewBehavior=ERROR_IF_IN_REVIEW")
            committed = True
            print("Committed listing changes. Check Play Console Publishing overview.")
        else:
            print("Play listing already matches")
    finally:
        if not committed:
            try:
                request("DELETE", edit)
            except RuntimeError as error:
                print(f"Could not discard Play edit: {error}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("action", choices=["validate", "prepare-apple", "sync-play"])
    parser.add_argument("scope", choices=["metadata", "screenshots", "both"])
    args = parser.parse_args()
    if args.action == "prepare-apple":
        prepare_apple(Path(os.environ["RUNNER_TEMP"]) / "apple-listing", args.scope)
    elif args.action == "sync-play":
        sync_play(args.scope)
    else:
        for store in ("apple", "play"):
            print(json.dumps(listing(store), ensure_ascii=False, indent=2))
