import { PlayerName } from "./PlayerName";
import { StatusButton, SwipeZone, type StatusControls } from "./PlayerStatus";
import { CounterButton, RecentChange, Skull } from "./CounterControls";
import { StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon, Spark, boardBlack, ink } from "./art";
import { Button, display, ui } from "./ui";
import { poisonLimit, seatColor, score, type Match, type Seat } from "./match";
import { strings, type Language } from "./strings";

export const boardSeatOrder = [1, 0] as const;

type Props = {
  status: StatusControls;
  match: Match;
  language: Language;
  adjust: (seat: Seat, delta: number) => void;
  menu: () => void;
};
export function Board({ match, language, adjust, menu, status }: Props) {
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
          status={status}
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
  status,
  numberSize,
}: Omit<Props, "menu"> & { seat: Seat; numberSize: number }) {
  const t = strings[language];
  const insets = useSafeAreaInsets();
  const color = seatColor(match, seat);
  const name = match.names?.[seat] || t.colors[color];
  const out = match.life[seat] <= 0;
  const player = match.status[seat];
  const poisoned = player.poison >= poisonLimit;
  const props = {
    controls: status,
    seat,
    name,
    language,
    player,
  };
  const wins = score(match, seat);
  return (
    <SwipeZone
      editor={props}
      color={color}
      direction={seat === 1 ? "down" : "up"}
      style={[
        styles.zone,
        poisoned && { borderWidth: 4, borderColor: "#881E22" },
        {
          backgroundColor: out ? "#B8B8B4" : color,
          transform: [{ rotate: seat === 1 ? "180deg" : "0deg" }],
        },
      ]}
    >
      <PlayerName
        name={match.names?.[seat]}
        inset={seat === 1 ? insets.top : insets.bottom}
      />
      {out ? (
        <Skull
          label={name + ", " + t.inc}
          size={numberSize * 0.72}
          restore={(amount) => adjust(seat, amount)}
        />
      ) : (
        <>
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
              <CounterButton
                key={step}
                step={step}
                label={name + ", " + (step > 0 ? t.inc : t.dec)}
                hint={step > 0 ? t.holdAdd : t.holdRemove}
                adjust={(delta) => adjust(seat, delta)}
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
            <RecentChange history={match.history} target={seat} />
          </View>
        </>
      )}
      <View
        style={{
          position: "absolute",
          bottom: 12 + (seat === 1 ? insets.top : insets.bottom),
          right: 24,
        }}
      >
        <StatusButton {...props} />
      </View>
      {match.settings.bestOf === 3 && (
        <Text
          pointerEvents="none"
          accessibilityLabel={`${name}, ${t.gamesWon}: ${wins}`}
          style={[styles.winCount, seat === 1 ? { left: 18 } : { right: 18 }]}
        >
          {wins}
        </Text>
      )}
    </SwipeZone>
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
