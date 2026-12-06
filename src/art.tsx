import Svg, { Circle, G, Path, Rect } from "react-native-svg";

export const boardBlack = "#000000";
export const ink = "#20271F";
export const paper = "#F7F6EE";
export const lime = "#C9EF82";
const spark =
  "M0 -34 L5 -10 L20 -23 L11 -5 L32 0 L10 5 L20 21 L4 11 L0 33 L-5 10 L-22 22 L-11 4 L-32 0 L-10 -5 L-20 -22 L-4 -11 Z";
export function Spark({ size = 30, color = ink }) {
  return (
    <Svg width={size} height={size} viewBox="-35 -35 70 70">
      <Path d={spark} fill={color} />
    </Svg>
  );
}
export function DuelArt() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 220 166">
      <G fill="none" stroke="#BC795E" strokeWidth="1">
        {[42, 53, 65, 78, 92, 107, 123, 140].map((radius) => (
          <Circle key={radius} cx="118" cy="85" r={radius} />
        ))}
      </G>
      <G transform="translate(53 23) rotate(-17 44 60)">
        <Rect
          width="88"
          height="123"
          rx="8"
          fill="#BAACDF"
          stroke={ink}
          strokeWidth="3"
        />
        <Rect
          x="6"
          y="6"
          width="76"
          height="111"
          rx="5"
          fill="none"
          stroke={ink}
        />
        {[31, 25, 19, 13].map((r) => (
          <Circle
            key={r}
            cx="44"
            cy="61"
            r={r}
            stroke={ink}
            strokeWidth="1.6"
            fill="none"
          />
        ))}
        <Path d="M12 15h12 M64 108h12" stroke={ink} strokeWidth="2" />
      </G>
      <G transform="translate(100 19) rotate(15 44 61)">
        <Rect
          width="88"
          height="123"
          rx="8"
          fill={lime}
          stroke={ink}
          strokeWidth="3"
        />
        <Rect
          x="6"
          y="6"
          width="76"
          height="111"
          rx="5"
          fill="none"
          stroke={ink}
        />
        <Circle
          cx="44"
          cy="61"
          r="29"
          stroke={ink}
          strokeDasharray="2 3"
          fill="none"
        />
        <Path d={spark} transform="translate(44 61) scale(.92)" fill={ink} />
        <Path d={spark} transform="translate(15 17) scale(.14)" fill={ink} />
        <Path d={spark} transform="translate(73 106) scale(.14)" fill={ink} />
      </G>
    </Svg>
  );
}
const paths = {
  arrow: "M4 12h15m-7-7 7 7-7 7",
  plus: "M5 12h14M12 5v14",
  minus: "M5 12h14",
  check: "m4 12 5 5L20 6",
  close: "m6 6 12 12M18 6 6 18",
  settings: "M3 7h6m4 0h8M3 17h10m4 0h4M9 4v6m6 4v6",
  trophy: "M8 3h8v6a4 4 0 0 1-8 0V3ZM8 5H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 2v6m-4 2h8",
  reset: "M3.5 10a8.5 8.5 0 1 1 1.8 7.5M3 5v5h5",
  home: "m3 10 9-7 9 7M5 9v11h5v-6h4v6h5V9",
  dice: "M12 2 21 7v10l-9 5-9-5V7l9-5ZM3 7l9 15 9-15H3Z",
  users: "M3 20v-2a5 5 0 0 1 10 0v2m2-7a5 5 0 0 1 6 5v2",
};
export function Icon({
  name,
  size = 22,
  color = ink,
}: {
  name: keyof typeof paths;
  size?: number;
  color?: string;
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
