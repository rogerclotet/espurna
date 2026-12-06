import { createContext, useContext } from "react";
import { ink, paper } from "./art";
import type { seatColor } from "./match";

export const light = {
  ticket: "#DED1F0",
  background: paper,
  text: ink,
  muted: "#4B5348",
  line: "#B9BDB1",
  selected: "#EDF3DF",
  panel: "#EAECE1",
  error: "#833426",
};
export const dark: typeof light = {
  ticket: "#B7A7CD",
  background: "#18201C",
  text: "#F4F2E5",
  muted: "#BCC9BB",
  line: "#66776B",
  selected: "#334738",
  panel: "#26352C",
  error: "#FFAA91",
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
