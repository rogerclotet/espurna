import hashlib
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

with patch.object(sys, "path", ["scripts", *sys.path]):
    import store_listings as sync


class StoreListingsTest(unittest.TestCase):
    def test_apple_package(self):
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory)
            sync.prepare_apple(output, "both")
            self.assertEqual(len(list(output.glob("screenshots/*/*.png"))), 45)
            self.assertEqual(len(list(output.glob("metadata/*/*.txt"))), 12)
            self.assertEqual((output / "metadata/ca/name.txt").read_text(), "Espurna: Comptador de vides")
            self.assertNotIn("checklist", (output / "notes.txt").read_text())
            for locale in sync.LOCALES:
                description = (output / f"metadata/{locale}/description.txt").read_text()
                self.assertIn("Wizards of the Coast", description)
                self.assertNotIn("##", description)

    def test_apple_separate_scopes(self):
        for scope in ("screenshots", "metadata"):
            with tempfile.TemporaryDirectory() as directory:
                output = Path(directory)
                sync.prepare_apple(output, scope)
                self.assertEqual((output / "notes.txt").exists(), scope == "metadata")
                self.assertEqual(any((output / "screenshots").iterdir()), scope == "screenshots")

    def test_play_metadata_preserves_unmanaged_fields_and_skips_unchanged(self):
        fields = sync.listing("play")
        existing = [{"language": "ca", **fields["ca"]}, {"language": "es-ES", "video": "trailer"}]
        with patch.object(sync, "request", return_value={"id": "test", "listings": existing}) as request:
            sync.sync_play("metadata")
        calls = [call.args for call in request.call_args_list]
        self.assertEqual([call[0] for call in calls], ["POST", "GET", "PUT", "PATCH", "POST", "POST"])
        self.assertEqual(calls[2][2]["title"], "Espurna: Life Counter")
        self.assertNotIn("video", calls[3][2])
        self.assertTrue(calls[4][1].endswith(":validate"))
        self.assertIn("changesNotSentForReview=true&changesInReviewBehavior=ERROR_IF_IN_REVIEW", calls[5][1])

    def test_play_screenshots_only_replace_changed_set_in_order(self):
        calls = []

        def request(method, path, body=None, *args):
            calls.append((method, path, body))
            if method == "GET":
                locale, kind = path.split("/")[-2:]
                device = next(k for k, v in sync.PLAY_IMAGES.items() if v == kind)
                files = sorted(Path("store/play", locale, device).glob("*.png"))
                if (locale, device) == ("ca", "phone"):
                    files.reverse()
                return {"images": [{"sha256": hashlib.sha256(f.read_bytes()).hexdigest()} for f in files]}
            return {"id": "test"}

        with patch.object(sync, "request", request):
            sync.sync_play("screenshots")
        deletes = [path for method, path, _ in calls if method == "DELETE"]
        self.assertEqual(len(deletes), 1)
        self.assertTrue(deletes[0].endswith("/ca/phoneScreenshots"))
        self.assertEqual([body for _, path, body in calls if path.startswith("/upload/")],
                         [f.read_bytes() for f in sorted(Path("store/play/ca/phone").glob("*.png"))])

    def test_play_discards_failed_edit(self):
        with patch.object(sync, "request", side_effect=[{"id": "test"}, {}, RuntimeError("denied"), {}]) as request:
            with self.assertRaisesRegex(RuntimeError, "denied"):
                sync.sync_play("metadata")
            self.assertEqual(request.call_args.args[0], "DELETE")
            self.assertTrue(request.call_args.args[1].endswith("/edits/test"))
