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
        statusBarStyle={theme === dark ? "light" : "dark"}
        statusBarHidden={playing}
        navigationBarHidden={playing}
        homeIndicatorHidden={playing}
      >
        {content}
      </ScreenStackItem>
    </ScreenStack>
  );
}
