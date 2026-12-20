import json
import os
import subprocess
import tempfile
import unittest
from pathlib import Path


class ReleaseVersionTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.config = self.root / "app.json"
        self.original = Path("app.json").read_text()
        self.config.write_text(self.original)
        self.output = self.root / "output"
        # Use a private history so the tests also run on shallow PR checkouts.
        self.git("init", "-q")
        self.git("commit", "--allow-empty", "-qm", "main")
        self.git("update-ref", "refs/remotes/origin/main", "HEAD")

    def git(self, *args):
        subprocess.run(["git", "-c", "user.name=CI", "-c", "user.email=ci@example.org",
                        *args], cwd=self.root, check=True)

    def build(self, ref, event="release", version="", ios_build=""):
        return subprocess.run(
            ["bash", str(Path("scripts/check-store-release.sh").resolve())],
            cwd=self.root, capture_output=True, text=True,
            env=dict(os.environ, GITHUB_REF=ref, GITHUB_EVENT_NAME=event,
                     GITHUB_OUTPUT=str(self.output), BUILD_VERSION=version, IOS_BUILD_NUMBER=ios_build),
        )

    def test_release_and_retry(self):
        for version, code in [("0.1.0", 1), ("0.1.1", 2), ("0.1.1", 2),
                              ("0.1.999", 1000), ("0.2.0", 1001),
                              ("1.0.0", 999001), ("2100.0.999", 2100000000)]:
            with self.subTest(version=version):
                result = self.build("refs/tags/v" + version, version="9.9.9")
                self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
                expected = json.loads(self.original)
                expected["expo"]["version"] = version
                expected["expo"]["android"]["versionCode"] = code
                self.assertEqual(json.loads(self.config.read_text()), expected)
                self.assertEqual(self.output.read_text().splitlines()[-1], "version=" + version)

    def test_ios_run_number_and_retry(self):
        for run in ("18", "18", "19"):
            result = self.build("refs/tags/v0.1.1", ios_build=run)
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertEqual(json.loads(self.config.read_text())["expo"]["ios"]["buildNumber"], run)
        self.assertNotEqual(self.build("refs/tags/v0.1.1", ios_build="0").returncode, 0)

    def test_ios_production_requires_explicit_opt_in_and_full_release(self):
        for track in ("", "internal", "production", "typo"):
            for prerelease in ("true", "false", ""):
                with self.subTest(track=track, prerelease=prerelease):
                    self.output.write_text("")
                    result = subprocess.run(
                        ["bash", "scripts/ios-track.sh"], capture_output=True,
                        env=dict(os.environ, GITHUB_OUTPUT=str(self.output),
                                 IOS_RELEASE_TRACK=track, PRERELEASE=prerelease),
                    )
                    if track == "typo":
                        self.assertNotEqual(result.returncode, 0)
                        self.assertEqual(self.output.read_text(), "")
                    else:
                        self.assertEqual(result.returncode, 0)
                        production = track == "production" and prerelease == "false"
                        self.assertEqual(self.output.read_text().strip(),
                                         "track=production" if production else "track=internal")

    def test_bad_tags_and_unmerged_commits_leave_config_unchanged(self):
        for tag in ["0.1.1", "v0.0.999", "v01.1.1", "v0.1.1-rc", "v0.1000.0",
                    "v0.1.1000", "v2100.1.0", "v99999999999999999999.0.0"]:
            self.assertNotEqual(self.build("refs/tags/" + tag).returncode, 0, tag)
        self.git("commit", "--allow-empty", "-qm", "unmerged")
        self.assertNotEqual(self.build("refs/tags/v0.1.1").returncode, 0)
        self.assertEqual(self.config.read_text(), self.original)
        self.assertFalse(self.output.exists())

    def test_manual_build(self):
        for version, code in [("", 1), ("0.1.1", 2)]:
            result = self.build("refs/heads/main", "workflow_dispatch", version)
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertEqual(json.loads(self.config.read_text())["expo"]["android"]["versionCode"], code)
        self.assertNotEqual(self.build("refs/heads/dev", "workflow_dispatch").returncode, 0)


if __name__ == "__main__":
    unittest.main()
