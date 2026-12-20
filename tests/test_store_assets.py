import struct
import unittest
from pathlib import Path


class StoreAssetsTest(unittest.TestCase):
    def test_localized_screenshot_sets(self):
        sizes = {
            ("apple", "iphone"): (1320, 2868),
            ("apple", "ipad"): (2064, 2752),
            ("play", "phone"): (1080, 2160),
            ("play", "tablet-7"): (1200, 1920),
            ("play", "tablet-10"): (1600, 2560),
        }
        scenes = ("duel", "setup", "dice", "options", "commander", "history")
        for (store, device), size in sizes.items():
            for locale in ("en-US", "ca", "es-ES"):
                for index, scene in enumerate(scenes, 1):
                    path = Path("store", store, locale, device, f"{index:02}-{scene}.png")
                    with self.subTest(path=path):
                        with path.open("rb") as image:
                            header = image.read(26)
                        self.assertEqual(header[:8], b"\x89PNG\r\n\x1a\n")
                        # 8 bits per channel, RGB without alpha.
                        self.assertEqual(struct.unpack(">IIBB", header[16:]), (*size, 8, 2))
