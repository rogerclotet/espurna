import type { ComponentProps, PropsWithChildren } from "react";
import { BlurView } from "expo-blur";
import { Platform, Pressable, StyleSheet, View } from "react-native";

export function OverlayBackdrop({
  blurTarget,
  children,
  onDismiss,
}: PropsWithChildren<
  Pick<ComponentProps<typeof BlurView>, "blurTarget"> & { onDismiss?: () => void }
>) {
  const blurAvailable = Platform.OS !== "android" || Platform.Version >= 31;
  return (
    <View style={styles.container}>
      {blurAvailable && (
        <BlurView
          pointerEvents="none"
          style={StyleSheet.absoluteFill}
          blurTarget={blurTarget}
          blurMethod="dimezisBlurViewSdk31Plus"
          intensity={28}
          tint="default"
        />
      )}
      <View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, blurAvailable ? styles.tint : styles.dim]}
      />
      {onDismiss && (
        <Pressable
          accessible={false}
          tabIndex={-1}
          style={StyleSheet.absoluteFill}
          onPress={onDismiss}
        />
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  tint: { backgroundColor: "#11191288" },
  dim: { backgroundColor: "#111912D9" },
});
