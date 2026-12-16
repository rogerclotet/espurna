import hashlib
import json
import os
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen


HOST = "https://androidpublisher.googleapis.com"
API = "/androidpublisher/v3/applications"


def request(method, path, body=None, content_type="application/json"):
    if isinstance(body, dict):
        body = json.dumps(body).encode()
    headers = {
        "Authorization": f"Bearer {os.environ['PLAY_ACCESS_TOKEN']}",
        "Content-Type": content_type,
    }
    try:
        with urlopen(Request(HOST + path, body, headers, method=method), timeout=600) as response:
            data = response.read()
            return json.loads(data) if data else None
    except HTTPError as error:
        raise RuntimeError(f"Play API {method} {path}: {error.read().decode()}") from None


def release_notes():
    notes = []
    for path in sorted(Path("store/release-notes").glob("*.txt")):
        value = path.read_text(encoding="utf-8").strip()
        if not value or len(value.encode("utf-16-le")) // 2 > 500:
            raise ValueError(f"{path} must contain 1–500 characters for Google Play")
        notes.append({"language": path.stem, "text": value})
    if not notes:
        raise ValueError("Add release notes under store/release-notes")
    return notes


def main():
    target = os.environ["PLAY_TRACK"]
    if target not in ("internal", "production"):
        raise ValueError("Unsupported Play track")
    config = json.loads(Path("app.json").read_text())["expo"]
    package = config["android"]["package"]
    version = os.environ["PLAY_VERSION"]
    code = int(os.environ["PLAY_VERSION_CODE"])
    commit = os.environ["GITHUB_SHA"]
    name = f"v{version} ({commit[:12]})"
    notes = release_notes()
    bundle = Path("espurna-play.aab").read_bytes()

    edits_path = f"{API}/{package}/edits"
    edit_id = request("POST", edits_path)["id"]
    edit = f"{edits_path}/{edit_id}"
    track = f"{edit}/tracks/{target}"
    committed = False
    try:
        releases = request("GET", track).get("releases", [])
        for release in releases:
            codes = [int(value) for value in release.get("versionCodes", [])]
            if code in codes and release.get("name") == name and release["status"] == "completed":
                print(f"Google Play already has {name} (version code {code}) on {target}")
                return
            if release["status"] != "completed" or any(value >= code for value in codes):
                raise ValueError(f"Resolve the current Play {target} release or increase the version code")

        bundles = request("GET", f"{edit}/bundles").get("bundles", [])
        existing = next((item for item in bundles if item["versionCode"] == code), None)
        if existing:
            if existing["sha256"].lower() != hashlib.sha256(bundle).hexdigest():
                raise ValueError(f"Version code {code} already belongs to a different Play bundle")
        else:
            uploaded = request(
                "POST", f"/upload{edit}/bundles?uploadType=media", bundle, "application/octet-stream"
            )
            if uploaded["versionCode"] != code:
                raise ValueError(f"Expected version code {code}, Play received {uploaded['versionCode']}")

        request("PUT", track, {
            "track": target,
            "releases": [{
                "name": name,
                "status": "completed",
                "versionCodes": [str(code)],
                "releaseNotes": notes,
            }],
        })
        request("POST", f"{edit}:commit?changesNotSentForReview=false&changesInReviewBehavior=ERROR_IF_IN_REVIEW")
        committed = True
        print(f"Submitted {name} (version code {code}) to Google Play {target}")
    finally:
        if not committed:
            try:
                request("DELETE", edit)
            except RuntimeError as error:
                print(f"Could not discard Play edit: {error}")


if __name__ == "__main__":
    main()
