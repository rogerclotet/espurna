import { useEffect, useRef, useState } from "react";
import { Platform, Text } from "react-native";
import * as Haptics from "expo-haptics";
import { Button, display } from "./ui";
import { Icon, ink } from "./art";
import {
  changeWindowMs,
  lifeDelta,
  type Change,
  type CommanderSeat,
} from "./match";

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
    if (previous - item.at >= changeWindowMs) break;
    if (
      source !== undefined &&
      (item.target !== target || source !== item.source)
    )
      continue;
    latest ||= item.at;
    previous = item.at;
    if (item.target === target)
      total += source === undefined ? lifeDelta(item) : item.delta;
  }
  useEffect(() => {
    if (!latest) return;
    const timer = setTimeout(
      () => refresh((n) => n + 1),
      Math.max(0, latest + changeWindowMs + 1 - Date.now()),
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
          ? { right: "4%", fontSize: 20 }
          : { top: "100%", width: "100%", fontSize: 26 },
      ]}
    >
      {signed(total)}
    </Text>
  );
}

export function Skull({
  label,
  size,
  restore,
  close,
}: {
  label: string;
  size: number;
  restore: (amount: number) => void;
  close?: () => void;
}) {
  return (
    <Button
      accessibilityLabel={label}
      onPress={close ?? (() => restore(1))}
      onLongPress={close ? undefined : () => restore(10)}
      style={{ padding: 8 }}
    >
      <Icon name="skull" size={size} />
    </Button>
  );
}
