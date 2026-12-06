import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type ViewStyle,
} from "react-native";
import type { PropsWithChildren } from "react";
import { Icon, Spark, ink, lime, paper } from "./art";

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
  title: { fontFamily: display, fontSize: 49, lineHeight: 54, color: ink },
  caption: {
    fontFamily: bold,
    fontSize: 12,
    letterSpacing: 1.6,
    color: ink,
    textTransform: "uppercase",
  },
  primary: {
    backgroundColor: lime,
    minHeight: 58,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
  },
  outline: {
    borderWidth: 1,
    borderColor: "#D6D8CB",
    borderRadius: 14,
    minHeight: 50,
    alignItems: "center",
    justifyContent: "center",
    padding: 10,
  },
});
export function Button({
  children,
  style,
  ...props
}: PropsWithChildren<
  Omit<PressableProps, "style"> & { style?: ViewStyle | ViewStyle[] }
>) {
  return (
    <Pressable
      accessibilityRole="button"
      {...props}
      style={({ pressed }) => [
        style,
        { opacity: props.disabled ? 0.45 : pressed ? 0.68 : 1 },
      ]}
    >
      {children}
    </Pressable>
  );
}
export function Action({
  label,
  onPress,
  primary = false,
}: {
  label: string;
  onPress: () => void;
  primary?: boolean;
}) {
  return (
    <Button style={primary ? ui.primary : ui.outline} onPress={onPress}>
      <Text style={ui.label}>{label}</Text>
    </Button>
  );
}
export function Wordmark() {
  return (
    <View style={ui.row}>
      <View style={{ backgroundColor: ink, borderRadius: 10, padding: 7 }}>
        <Spark size={22} color={lime} />
      </View>
      <Text
        style={{
          fontFamily: bold,
          color: ink,
          fontSize: 26,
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
  return (
    <Button
      accessibilityLabel={label}
      onPress={onPress}
      style={{
        width: 44,
        height: 44,
        backgroundColor: paper,
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Icon name={name} />
    </Button>
  );
}
