import type { ColorValue } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { brand } from "./brand";

export const boardBlack = "#000000";
export const ink = "#20271F";
export const paper = "#F7F6EE";

export function Spark({
  size,
  color,
  disc,
  background,
}: {
  size: number;
  color: ColorValue;
  disc?: ColorValue;
  background?: ColorValue;
}) {
  return (
    <Svg width={size} height={size} viewBox={brand.viewBox}>
      {disc && (
        <>
          <Circle r={brand.radius} fill={disc} />
          <Path
            d={brand.path}
            stroke={background}
            strokeWidth={brand.gap}
            strokeLinejoin="round"
          />
        </>
      )}
      <Path d={brand.path} fill={color} />
    </Svg>
  );
}

const paths = {
  down:"m6 9 6 6 6-6",
  heart:"M12 21 3 12C-3 4 7 0 12 6 17 0 27 4 21 12Z",
  poison: "M9 3h6M10 3v6L4 18q-1 3 2 3h12q3 0 2-3l-6-9V3M7 14h10",
  help: "M9 8a3 3 0 1 1 5 2.2Q12 11.5 12 14m0 3v.1M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0",
  swipe: "M12 20V4m-6 6 6-6 6 6",
  arrow: "M4 12h15m-7-7 7 7-7 7",
  plus: "M5 12h14M12 5v14",
  minus: "M5 12h14",
  check: "m4 12 5 5L20 6",
  close: "m6 6 12 12M18 6 6 18",
  settings: "M3 7h6m4 0h8M3 17h10m4 0h4M9 4v6m6 4v6",
  trophy:
    "M8 3h8v6a4 4 0 0 1-8 0V3ZM8 5H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 2v6m-4 2h8",
  skull: "M7 17a8.5 8.5 0 1 1 10 0v3a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1ZM10 21v-3m4 3v-3M10 11a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0Zm7 0a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0Zm-5 3v1",
  history:"M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l4 2",
  home: "m3 10 9-7 9 7M5 9v11h5v-6h4v6h5V9",
  dice: "M12 2 21 7v10l-9 5-9-5V7l9-5ZM3 7l9 15 9-15H3Z",
  crown: "M5 17 2 6l6 5 4-8 4 8 6-5-3 11H5Zm1 4h12",
  users: "M3 20v-2a5 5 0 0 1 10 0v2m2-7a5 5 0 0 1 6 5v2",
};
export function Icon({
  name,
  size = 22,
  color = ink,
}: {
  name: keyof typeof paths;
  size?: number;
  color?: ColorValue;
}) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {name === "users" && (
        <>
          <Circle cx="8" cy="7" r="3.3" />
          <Circle cx="17" cy="8" r="2.6" />
        </>
      )}
      <Path d={paths[name]} />
    </Svg>
  );
}
