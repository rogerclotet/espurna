import { createContext, useContext } from "react";
import { ink, paper } from "./art";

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
export const Theme = createContext(light);
export const useTheme = () => useContext(Theme);
