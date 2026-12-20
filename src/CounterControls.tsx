import { useEffect, useRef, useState } from "react";
import { Platform, Text } from "react-native";
import * as Haptics from "expo-haptics";
import { Button, display } from "./ui";
import { ink } from "./art";
import type { Change, CommanderSeat } from "./match";

export function feedback(enabled: boolean, strong = false) {
  if (!enabled) return;
  const impact =
    Platform.OS === "android"
      ? Haptics.performAndroidHapticsAsync(
          strong
            ? Haptics.AndroidHaptics.Long_Press
            : Haptics.AndroidHaptics.Clock_Tick,
        )
      : Haptics.impactAsync(
          strong
            ? Haptics.ImpactFeedbackStyle.Medium
            : Haptics.ImpactFeedbackStyle.Light,
        );
  void impact.catch(() => {}); // Unsupported hardware must never block a counter change.
}

export function CounterButton({
  label,
  hint,
  step,
  adjust,
}: {
  label: string;
  hint?: string;
  step: number;
  adjust: (delta: number) => void;
}) {
  const touch = useRef({ x: 0, y: 0, moved: false });
  function apply(multiplier: number) {
    if (!touch.current.moved) adjust(step * multiplier);
  }
  return (
    <Button
      style={{ flex: 1 }}
      accessibilityLabel={label}
      accessibilityHint={hint}
      onPressIn={({ nativeEvent }) => {
        touch.current = {
          x: nativeEvent.pageX,
          y: nativeEvent.pageY,
          moved: false,
        };
      }}
      onPressMove={({ nativeEvent }) => {
        const start = touch.current;
        if (
          Math.hypot(nativeEvent.pageX - start.x, nativeEvent.pageY - start.y) >
          12
        )
          start.moved = true;
      }}
      onPress={() => apply(1)}
      onLongPress={() => apply(10)}
    />
  );
}

export const signed = (n: number) => (n > 0 ? "+" + n : String(n));

export function RecentChange({
  history,
  target,
  source,
  compact = false,
}: {
  history: Change[];
  target: CommanderSeat;
  source?: CommanderSeat;
  compact?: boolean;
}) {
  const [, refresh] = useState(0);
  let total = 0;
  let latest = 0;
  let previous = Date.now();
  for (let i = history.length - 1; i >= 0; i--) {
    const item = history[i];
    if (previous - item.at >= 5000) break;
    if (
      item.target !== target ||
      (source !== undefined && source !== item.source)
    )
      continue;
    latest ||= item.at;
    previous = item.at;
    total +=
      source === undefined && item.source !== undefined
        ? -item.delta
        : item.delta;
  }
  useEffect(() => {
    if (!latest) return;
    const timer = setTimeout(
      () => refresh((n) => n + 1),
      Math.max(0, latest + 5001 - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [latest]);
  if (!total) return null;
  return (
    <Text
      pointerEvents="none"
      style={[
        {
          position: "absolute",
          textAlign: "center",
          fontFamily: display,
          color: ink,
          fontVariant: ["tabular-nums"],
        },
        compact
          ? { right: "21%", fontSize: 20 }
          : { top: "100%", width: "100%", fontSize: 26 },
      ]}
    >
      {signed(total)}
    </Text>
  );
}
