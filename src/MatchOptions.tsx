import { useEffect, useState, type ComponentProps } from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon, boardBlack } from "./art";
import { strings, type Language } from "./strings";
import { useTheme } from "./theme";
import { Button, bold } from "./ui";

import { Token, type Mechanic } from "./Tokens";
const actions = [
  { sheet: "result", label: "gameResult", icon: "trophy" },
  { sheet: "history", label: "history", icon: "history" },
  { sheet: "leave", label: "home", icon: "home" },
  { sheet: "help", label: "help", icon: "help" },
  { sheet: "preferences", label: "settings", icon: "settings" },
] as const satisfies readonly {
  sheet: string;
  label: keyof (typeof strings)[Language];
  icon: ComponentProps<typeof Icon>["name"];
}[];

export type MatchOption = (typeof actions)[number]["sheet"];

export function MatchOptions({
  language,
  mechanic,
  closing,
  onSelect,
  onClose,
  onClosed,
}: {
  language: Language;
  mechanic?: (kind: Mechanic) => void;
  closing: boolean;
  onSelect: (option: MatchOption) => void;
  onClose: () => void;
  onClosed: () => void;
}) {
  const t = strings[language];
  const theme = useTheme();
  const [reveal] = useState(() => new Animated.Value(0));
  useEffect(() => {
    let active = true;
    const target = closing ? 0 : 1;
    const finishImmediately = () => {
      reveal.setValue(target);
      if (closing) onClosed();
    };
    void AccessibilityInfo.isReduceMotionEnabled().then(
      (reduceMotion) => {
        if (!active) return;
        if (reduceMotion) {
          finishImmediately();
          return;
        }
        Animated.timing(reveal, {
          toValue: target,
          duration: closing ? 170 : 220,
          easing: closing ? Easing.in(Easing.quad) : Easing.out(Easing.cubic),
          useNativeDriver: Platform.OS !== "web",
        }).start(({ finished }) => {
          if (active && finished && closing) onClosed();
        });
      },
      () => {
        if (active) finishImmediately();
      },
    );
    return () => {
      active = false;
      reveal.stopAnimation();
    };
  }, [closing, onClosed, reveal]);
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const horizontalInset = Math.max(insets.left, insets.right);
  const verticalInset = Math.max(insets.top, insets.bottom);
  const diameter = Math.min(
    388,
    width - horizontalInset * 2 - 16,
    Math.max(248, height - verticalInset * 2 - 16),
  );
  const buttonSize = Math.max(44, Math.min(64, diameter * 0.17));
  const orbitRadius = Math.min(
    diameter * 0.345,
    diameter / 2 - buttonSize / 2 - 22,
  );
  const circle = {
    width: buttonSize,
    height: buttonSize,
    borderRadius: buttonSize / 2,
  };

  return (
    <View
      pointerEvents="box-none"
      style={[styles.container, { paddingVertical: verticalInset + 6 }]}
    >
      <ScrollView
        style={[styles.scroll, { width: diameter }]}
        contentInsetAdjustmentBehavior="never"
      >
        <Pressable
          accessible={false}
          tabIndex={-1}
          style={StyleSheet.absoluteFill}
          onPress={({ nativeEvent }) => {
            const [x, y] =
              Platform.OS === "web" && nativeEvent instanceof MouseEvent
                ? [nativeEvent.offsetX, nativeEvent.offsetY]
                : [nativeEvent.locationX, nativeEvent.locationY];
            const radius = diameter / 2;
            if (Math.hypot(x - radius, y - radius) > radius) {
              onClose();
            }
          }}
        />
        <Animated.View
          pointerEvents="box-none"
          style={[
            styles.wheel,
            {
              width: diameter,
              height: diameter,
              borderRadius: diameter / 2,
              backgroundColor: theme.background,
              opacity: reveal,
              transform: [
                {
                  scale: reveal.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.86, 1],
                  }),
                },
              ],
            },
          ]}
        >
          {actions.map(({ sheet, label, icon }, index) => {
            const primary = sheet === "result";
            const radians = (index * 2 * Math.PI) / actions.length;
            const x = diameter / 2 + Math.sin(radians) * orbitRadius;
            const y = diameter / 2 - Math.cos(radians) * orbitRadius;
            const actionWidth = diameter * 0.28;
            return (
              <Button
                key={sheet}
                accessibilityLabel={t[label]}
                onPress={() => onSelect(sheet)}
                style={[
                  styles.action,
                  {
                    left: x - actionWidth / 2,
                    top: y - buttonSize / 2,
                    width: actionWidth,
                  },
                ]}
              >
                <View
                  style={[
                    styles.icon,
                    circle,
                    {
                      backgroundColor: primary ? theme.primary : theme.panel,
                      borderColor: primary ? theme.primary : theme.line,
                    },
                  ]}
                >
                  <Icon
                    name={icon}
                    size={diameter < 290 ? 20 : 26}
                    color={primary ? theme.onPrimary : theme.text}
                  />
                </View>
                <Text
                  style={[styles.label, { color: theme.text }]}
                  maxFontSizeMultiplier={1.2}
                >
                  {t[label]}
                </Text>
              </Button>
            );
          })}
          <Button
            accessibilityLabel={t.close}
            onPress={onClose}
            style={[styles.close, circle]}
          >
            <Icon name="close" color="#E0DEDB" size={26} />
          </Button>
        </Animated.View>
        {mechanic && (
          <Animated.View
            style={{
              flexDirection: "row",
              backgroundColor: theme.background,
              borderRadius: 24,
              marginTop: 12,
              paddingVertical: 10,
              opacity: reveal,
            }}
          >
            {(["monarch", "initiative", "dungeon"] as const).map((kind) => (
              <Button
                key={kind}
                accessibilityLabel={t[kind]}
                onPress={() => mechanic(kind)}
                style={{ flex: 1, gap: 5, alignItems: "center" }}
              >
                <Token kind={kind} />
                <Text style={[styles.label, { color: theme.text }]}>
                  {t[kind]}
                </Text>
              </Button>
            ))}
          </Animated.View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  scroll: { flexGrow: 0 },
  wheel: { justifyContent: "center", alignItems: "center" },
  action: {
    position: "absolute",
    alignItems: "center",
    gap: 5,
  },
  icon: {
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
  },
  label: {
    fontFamily: bold,
    fontSize: 12,
    lineHeight: 14,
    textAlign: "center",
  },
  close: {
    backgroundColor: boardBlack,
    alignItems: "center",
    justifyContent: "center",
  },
});
