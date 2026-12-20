import { StatusBar } from "expo-status-bar";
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
  const barStyle = playing || theme === dark ? "light" : "dark";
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
        statusBarStyle={Platform.OS === "android" ? barStyle : undefined}
        statusBarHidden={Platform.OS === "android" ? playing : undefined}
        homeIndicatorHidden={playing}
      >
        {/* Expo on iOS uses application-level status bar management. */}
        {Platform.OS === "ios" && (
          <StatusBar style={barStyle} hidden={playing} />
        )}
        {content}
      </ScreenStackItem>
    </ScreenStack>
  );
}
