import { createContext, useContext } from "react";
import { Platform, PlatformColor } from "react-native";
import type { seatColor } from "./match";

// Android 12 exposes wallpaper-derived tonal palettes. Pick explicit tones
// so Espurna's appearance override works independently of the system mode.
function material(tone: string, fallback: string) {
  return Platform.OS === "android" && Platform.Version >= 31
    ? PlatformColor(`@android:color/system_${tone}`, { fallback })
    : fallback;
}

export const light = {
  background: material("neutral1_10", "#FFFAF6"),
  text: material("neutral1_900", "#251B26"),
  muted: material("neutral2_700", "#675B61"),
  line: material("neutral2_200", "#DCCFCB"),
  panel: material("neutral2_50", "#F5ECE7"),
  selected: material("accent1_100", "#FFDACA"),
  onSelected: material("accent1_900", "#562110"),
  primary: material("accent1_600", "#AE3717"),
  onPrimary: material("accent1_0", "#FFFFFF"),
  error: "#B3261E",
};
export const dark: typeof light = {
  background: material("neutral1_900", "#1D171D"),
  text: material("neutral1_100", "#FFF4EE"),
  muted: material("neutral2_200", "#D8C5C0"),
  line: material("neutral2_600", "#695956"),
  panel: material("neutral2_800", "#342B30"),
  selected: material("accent1_700", "#72361F"),
  onSelected: material("accent1_100", "#FFDFD1"),
  primary: material("accent1_200", "#FFA689"),
  onPrimary: material("accent1_800", "#521A07"),
  error: "#FFB4AB",
};

export const playerTextOnLight = {
  "#CEEB8B": "#4A640B",
  "#B4A3DF": "#624397",
  "#EEB594": "#964327",
  "#8DCFC3": "#176961",
  "#A6C8EF": "#245A92",
  "#F3CB80": "#765000",
  "#E6A7BF": "#922F59",
  "#A8D9A5": "#2A6432",
} satisfies Record<ReturnType<typeof seatColor>, string>;

export const Theme = createContext(light);
export const useTheme = () => useContext(Theme);
