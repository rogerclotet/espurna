import unittest

from scripts.release_notes import release_notes


class ReleaseNotesTest(unittest.TestCase):
    def test_generated_github_notes(self):
        body = """## What's Changed
* Fix **dice** by @dev in https://github.com/rogerclotet/espurna/pull/42
* Add [themes](https://example.com)

## New Contributors
* @dev made their first contribution
**Full Changelog**: https://github.com/rogerclotet/espurna/compare/v1...v2"""
        self.assertEqual(release_notes(body), {"en-US": "• Fix dice\n• Add themes"})

    def test_translations_isolate_store_copy(self):
        body = ("Developer intro\r\n## ca\r\nDaus nous!\r\n## en-US\r\nNew dice!\r\n"
                "## es-ES\r\n¡Dados nuevos!\r\n## What's Changed\r\nInternal changes")
        self.assertEqual(release_notes(body), {
            "ca": "Daus nous!", "en-US": "New dice!", "es-ES": "¡Dados nuevos!"
        })

    def test_character_limit(self):
        text = "🎲" * 250
        self.assertEqual(release_notes(text), {"en-US": text})
        with self.assertRaises(ValueError):
            release_notes(text + "a")

    def test_invalid_notes(self):
        for body in (None, " ", "## ca\n## en-US\nNew dice", "## ca\na\n## ca\nb"):
            with self.subTest(body=body), self.assertRaises(ValueError):
                release_notes(body)
