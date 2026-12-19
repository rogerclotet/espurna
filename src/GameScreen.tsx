import type { PropsWithChildren } from "react";
import { Platform, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScreenStack, ScreenStackItem } from "react-native-screens";
import { boardBlack } from "./art";

import { dark, useTheme } from "./theme";

export function GameScreen({
  playing,
  children,
}: PropsWithChildren<{ playing: boolean }>) {
  const theme = useTheme();
  // Draw behind Android navigation without hiding it. Immersive mode
  // otherwise uses the first Back swipe to reveal the system bars.
  const content = (
    <SafeAreaView
      edges={playing ? [] : undefined}
      style={{
        flex: 1,
        backgroundColor: playing ? boardBlack : theme.background,
      }}
    >
      {children}
    </SafeAreaView>
  );
  if (Platform.OS === "web") return content;
  return (
    <ScreenStack style={{ flex: 1 }}>
      <ScreenStackItem
        screenId="table"
        activityState={2}
        style={StyleSheet.absoluteFill}
        headerConfig={{ hidden: true }}
        statusBarStyle={playing || theme === dark ? "light" : "dark"}
        statusBarHidden={playing}
        homeIndicatorHidden={playing}
      >
        {content}
      </ScreenStackItem>
    </ScreenStack>
  );
}
