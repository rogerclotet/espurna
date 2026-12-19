import { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon, Spark, boardBlack, ink } from "./art";
import { Button, display, ui } from "./ui";
import { seatColor, score, type Match, type Seat } from "./match";
import { strings, type Language } from "./strings";

export const boardSeatOrder = [1, 0] as const;

type Props = {
  match: Match;
  language: Language;
  adjust: (seat: Seat, delta: number) => void;
  menu: () => void;
};
export function Board({ match, language, adjust, menu }: Props) {
  const t = strings[language];
  const { width, height } = useWindowDimensions();
  const numberSize = Math.min(width * 0.32, height * 0.21, 200);
  return (
    <View style={{ flex: 1, gap: 6, backgroundColor: boardBlack }}>
      {boardSeatOrder.map((seat) => (
        <PlayerZone
          key={seat}
          seat={seat}
          match={match}
          language={language}
          adjust={adjust}
          numberSize={numberSize}
        />
      ))}
      <View
        pointerEvents="box-none"
        style={{
          ...StyleSheet.absoluteFill,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Button
          accessibilityLabel={t.options}
          onPress={menu}
          style={{
            width: 52,
            height: 52,
            backgroundColor: boardBlack,
            borderRadius: 26,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Spark size={34} color="#E0DEDB" />
        </Button>
      </View>
    </View>
  );
}

function PlayerZone({
  seat,
  match,
  language,
  adjust,
  numberSize,
}: Omit<Props, "menu"> & { seat: Seat; numberSize: number }) {
  const t = strings[language];
  const insets = useSafeAreaInsets();
  const color = seatColor(match, seat);
  const wins = score(match, seat);
  const [change, setChange] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const touch = useRef({ x: 0, y: 0, moved: false });
  function changeLife(delta: number) {
    if (touch.current.moved) return;
    adjust(seat, delta);
    clearTimeout(timer.current);
    setChange((previous) => (previous ?? 0) + delta);
    timer.current = setTimeout(() => setChange(null), 5000);
  }

  return (
    <View
      style={[
        styles.zone,
        {
          backgroundColor: color,
          transform: [{ rotate: seat === 1 ? "180deg" : "0deg" }],
        },
      ]}
    >
      {/* Keep both system gesture edges outside the tap and hold targets. */}
      <View
        style={{
          ...StyleSheet.absoluteFill,
          // The top player's zone is rotated, so both outer edges are local bottoms.
          bottom: seat === 1 ? insets.top : insets.bottom,
          left: 28,
          right: 28,
          flexDirection: "row",
        }}
      >
        {([-1, 1] as const).map((step) => (
          <Button
            key={step}
            style={{ flex: 1 }}
            accessibilityLabel={
              t.colors[color] + ", " + (step > 0 ? t.inc : t.dec)
            }
            accessibilityHint={step > 0 ? t.holdAdd : t.holdRemove}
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
                Math.hypot(
                  nativeEvent.pageX - start.x,
                  nativeEvent.pageY - start.y,
                ) > 12
              )
                start.moved = true;
            }}
            onPress={() => changeLife(step)}
            onLongPress={() => changeLife(10 * step)}
          />
        ))}
      </View>
      <View
        pointerEvents="none"
        style={{
          ...ui.between,
          width: "96%",
          maxWidth: 620,
          justifyContent: "center",
          gap: 0,
        }}
      >
        <View style={styles.sign}>
          <Icon name="minus" size={34} />
        </View>
        <Text
          adjustsFontSizeToFit
          numberOfLines={1}
          accessibilityLiveRegion="polite"
          style={{
            width: "48%",
            textAlign: "center",
            fontFamily: display,
            fontSize: numberSize,
            lineHeight: numberSize * 1.25,
            color: ink,
            fontVariant: ["tabular-nums"],
          }}
        >
          {match.life[seat]}
        </Text>
        <View style={styles.sign}>
          <Icon name="plus" size={34} />
        </View>
        {change !== null && (
          <Text style={styles.change}>
            {change > 0 ? "+" : ""}
            {change}
          </Text>
        )}
      </View>
      {match.settings.bestOf === 3 && (
        <Text
          pointerEvents="none"
          accessibilityLabel={`${t.colors[color]}, ${t.gamesWon}: ${wins}`}
          style={[styles.winCount, seat === 1 ? { left: 18 } : { right: 18 }]}
        >
          {wins}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  zone: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: "hidden",
  },
  sign: { width: "23%", alignItems: "center" },
  change: {
    position: "absolute",
    top: "100%",
    width: "100%",
    textAlign: "center",
    fontFamily: display,
    fontSize: 26,
    color: ink,
    fontVariant: ["tabular-nums"],
  },
  winCount: {
    position: "absolute",
    top: 10,
    minWidth: 24,
    textAlign: "center",
    color: ink,
    fontFamily: display,
    fontSize: 26,
    fontVariant: ["tabular-nums"],
  },
});
