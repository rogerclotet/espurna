import struct
import unittest
from pathlib import Path


class StoreAssetsTest(unittest.TestCase):
    def test_localized_screenshot_sets(self):
        sizes = {
            ("apple", "iphone"): (1320, 2868),
            ("apple", "iphone-medium"): (1206, 2622),
            ("apple", "ipad"): (2064, 2752),
            ("play", "phone"): (1080, 1920),
            ("play", "tablet-7"): (1224, 2176),
            ("play", "tablet-10"): (1620, 2880),
        }
        scenes = ("commander", "duel", "history", "options", "setup")
        for (store, device), size in sizes.items():
            for locale in ("en-US", "ca", "es-ES"):
                folder = Path("store", store, locale, device)
                self.assertEqual(len(list(folder.glob("*.png"))), len(scenes), str(folder))
                for index, scene in enumerate(scenes, 1):
                    path = folder / f"{index:02}-{scene}.png"
                    with self.subTest(path=path):
                        if store == "play":
                            self.assertLessEqual(path.stat().st_size, 8_000_000)
                            self.assertEqual(size[0] * 16, size[1] * 9)
                        with path.open("rb") as image:
                            header = image.read(26)
                        self.assertEqual(header[:8], b"\x89PNG\r\n\x1a\n")
                        # 8 bits per channel, RGB without alpha.
                        self.assertEqual(struct.unpack(">IIBB", header[16:]), (*size, 8, 2))
