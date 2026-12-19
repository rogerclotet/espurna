import json
import os
import tempfile
import runpy
import unittest
from pathlib import Path
from unittest.mock import patch


submit = runpy.run_path("scripts/submit-play-release.py")["main"]


class PlayReleaseTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.notes = {"ca": "Daus nous", "en-US": "New dice", "es-ES": "Dados nuevos"}
        (Path(temp.name) / "release-notes.json").write_text(json.dumps(self.notes))
        env = patch.dict(os.environ, RUNNER_TEMP=temp.name, PLAY_VERSION="0.1.1", PLAY_VERSION_CODE="2",
                         GITHUB_SHA="abcdef1234567890")
        env.start()
        self.addCleanup(env.stop)

    def test_selected_track_only(self):
        for target in ("internal", "production"):
            with self.subTest(target=target), patch.dict(os.environ, PLAY_TRACK=target), \
                    patch.object(Path, "read_bytes", return_value=b"bundle"), \
                    patch.dict(submit.__globals__) as module:
                calls = []

                def request(method, path, body=None, *args):
                    calls.append((method, path, body))
                    return {"id": "test", "versionCode": 2}

                module["request"] = request
                submit()
                self.assertEqual([method for method, *_ in calls],
                                 ["POST", "GET", "GET", "POST", "PUT", "POST"])
                self.assertTrue(calls[1][1].endswith("/tracks/" + target))
                self.assertEqual(calls[4][1], calls[1][1])
                self.assertEqual(calls[4][2]["track"], target)
                self.assertEqual(calls[4][2]["releases"][0]["status"], "completed")
                self.assertEqual(calls[4][2]["releases"][0]["releaseNotes"], [
                    {"language": language, "text": text} for language, text in self.notes.items()
                ])
                self.assertIn(":commit?", calls[5][1])

    def test_unknown_track_fails_before_network(self):
        with patch.dict(os.environ, PLAY_TRACK="prod"), self.assertRaises(ValueError):
            submit()


if __name__ == "__main__":
    unittest.main()
