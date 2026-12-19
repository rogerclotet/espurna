import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type ViewStyle,
} from "react-native";
import {
  GlassView,
  isGlassEffectAPIAvailable,
  isLiquidGlassAvailable,
} from "expo-glass-effect";
import type { PropsWithChildren, ReactNode } from "react";
import { Icon, Spark, ink } from "./art";
import { dark, useTheme } from "./theme";

export const font = "DMSans";
export const bold = "DMSansBold";
export const display = "Barlow";
export const ui = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  between: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  label: { fontFamily: bold, fontSize: 17, color: ink },
  title: { fontFamily: bold, fontSize: 26, letterSpacing: -0.8 },
  caption: { fontFamily: bold, fontSize: 15 },
  action: {
    flexDirection: "row",
    gap: 10,
    minHeight: 50,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
});

const glassAvailable = isGlassEffectAPIAvailable() && isLiquidGlassAvailable();

export function Button({
  children,
  style,
  glass,
  ...props
}: PropsWithChildren<
  Omit<PressableProps, "style"> & {
    style?: ViewStyle | ViewStyle[];
    glass?: "regular" | "tinted";
  }
>) {
  const theme = useTheme();
  const showGlass = glassAvailable && glass !== undefined;
  return (
    <Pressable
      accessibilityRole="button"
      {...props}
      style={({ pressed }) => [
        style,
        showGlass && { backgroundColor: "transparent" },
        { opacity: props.disabled ? 0.45 : pressed && !showGlass ? 0.68 : 1 },
      ]}
    >
      {showGlass && (
        <GlassView
          glassEffectStyle="regular"
          isInteractive
          colorScheme={theme === dark ? "dark" : "light"}
          tintColor={glass === "tinted" ? theme.primary : undefined}
          style={[
            StyleSheet.absoluteFill,
            { borderRadius: StyleSheet.flatten(style)?.borderRadius },
          ]}
        />
      )}
      {children}
    </Pressable>
  );
}

export function Segments<T extends string | number>({
  options,
  selected,
  label,
  onChange,
}: {
  options: readonly T[];
  selected: T;
  label: (option: T) => string;
  onChange: (option: T) => void;
}) {
  const theme = useTheme();
  const compact = options.length > 2;
  return (
    <View
      style={{
        flexDirection: "row",
        backgroundColor: theme.panel,
        borderRadius: 32,
        padding: 4,
      }}
    >
      {options.map((option) => {
        const active = selected === option;
        const color = active ? theme.onSelected : theme.muted;
        return (
          <Button
            key={option}
            aria-selected={active}
            onPress={() => onChange(option)}
            glass={active ? "regular" : undefined}
            style={{
              ...ui.action,
              flex: 1,
              minHeight: 48,
              gap: 6,
              paddingHorizontal: compact ? 3 : 6,
              backgroundColor: active ? theme.selected : "transparent",
            }}
          >
            {active && !compact && (
              <Icon name="check" size={18} color={color} />
            )}
            <Text
              style={{
                fontFamily: bold,
                color,
                fontSize: compact ? 14 : 16,
                flexShrink: 1,
                textAlign: "center",
              }}
            >
              {label(option)}
            </Text>
          </Button>
        );
      })}
    </View>
  );
}

export function Action({
  label,
  onPress,
  primary = false,
}: {
  label: ReactNode;
  onPress: () => void;
  primary?: boolean;
}) {
  const theme = useTheme();
  return (
    <Button
      style={[
        ui.action,
        { backgroundColor: primary ? theme.primary : theme.panel },
      ]}
      onPress={onPress}
    >
      <Text
        style={[
          ui.label,
          { color: primary ? theme.onPrimary : theme.text, flexShrink: 1 },
        ]}
      >
        {label}
      </Text>
    </Button>
  );
}

export function Wordmark({ label }: { label: string }) {
  const theme = useTheme();
  return (
    <View style={[ui.row, { gap: 6 }]}>
      <Spark
        size={34}
        color={theme.text}
        disc={theme.primary}
        background={theme.background}
      />
      <Text
        accessibilityRole="header"
        accessibilityLabel={label}
        style={{
          fontFamily: bold,
          color: theme.text,
          fontSize: 25,
          letterSpacing: -1.6,
        }}
      >
        espurna
      </Text>
    </View>
  );
}

export function Step({
  name,
  label,
  onPress,
}: {
  name: "minus" | "plus";
  label: string;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Button
      accessibilityLabel={label}
      onPress={onPress}
      glass="regular"
      style={{
        width: 56,
        height: 56,
        backgroundColor: theme.selected,
        borderRadius: 28,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Icon name={name} color={theme.onSelected} size={26} />
    </Button>
  );
}
