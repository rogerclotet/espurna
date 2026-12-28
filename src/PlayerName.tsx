import { useState } from "react";
import { Text, View } from "react-native";
import { bold } from "./ui";

export function PlayerName({
  name,
  edge = "left",
  inset = 0,
  availableWidth,
  preview = false,
}: {
  name?: string;
  edge?: "left" | "right";
  inset?: number;
  availableWidth?: number;
  preview?: boolean;
}) {
  const [width, setWidth] = useState(0);
  if (!name) return null;

  // Commander reserves the space from the seat edge to the damage map.
  const commander = availableWidth !== undefined;
  const maximum = preview ? 16 : commander ? 24 : 36;
  const minimum = preview ? 11 : commander ? 12 : 18;
  const size = Math.min(
    maximum,
    Math.max(minimum, width / (name.length * 0.6)),
  );
  return (
    <View
      pointerEvents="none"
      aria-hidden
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={{
        position: "absolute",
        ...(commander
          ? { bottom: 5, [edge]: 10, width: availableWidth - 16 }
          : {
              bottom: inset + (preview ? 4 : 12),
              [edge]: preview ? 12 : 20,
              width: preview ? "80%" : "60%",
            }),
      }}
    >
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={minimum / size}
        allowFontScaling={false}
        style={{
          textAlign: edge,
          fontFamily: bold,
          fontSize: size,
          letterSpacing: -0.035 * size,
          color: preview ? "#FFFFFFA6" : "#FFFFFF70",
        }}
      >
        {name}
      </Text>
    </View>
  );
}
