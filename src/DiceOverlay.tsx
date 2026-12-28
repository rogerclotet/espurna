import { useEffect, useMemo, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ink, paper } from "./art";
import { CommanderGrid } from "./Table";
import {
  type Count,
  commanderSeats,
  type CommanderMatch,
  diceTotal,
  rollForStart,
  seatColor,
  type DiceRoll,
  type Match,
} from "./match";
import { strings, type Language } from "./strings";
import { display, font } from "./ui";

const pips = [
  [48, 48, (face: number) => face % 2 === 1],
  [26, 26, (face: number) => face >= 2],
  [70, 70, (face: number) => face >= 2],
  [70, 26, (face: number) => face >= 4],
  [26, 70, (face: number) => face >= 4],
  [26, 48, (face: number) => face === 6],
  [70, 48, (face: number) => face === 6],
] as const;

const rollDuration = 680;
const faceChangeTimes = [85, 175, 280, 410, 535];
const tumbleKeyframes = [0, 0.24, 0.46, 0.66, 0.84, 1];

type RollAnimation =
  | { phase: "waiting" }
  | { phase: "rolling"; players: DiceRoll["players"] }
  | { phase: "settled" };

function Die({
  d20,
  face,
  color,
  size,
}: {
  d20: boolean;
  face: number;
  color: string;
  size: number;
}) {
  return (
    <View style={[styles.die, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        {d20 ? (
          <>
            <Path d="M50 3 92 27v46L50 97 8 73V27Z" fill={color} />
            <Path
              d="M50 3v18L8 27l11 45-11 1m84-46-42-6 31 51 11-45M19 72h62L50 97 19 72l31-51m31 51 11 1"
              fill="none"
              stroke={ink}
              strokeOpacity={0.45}
              strokeWidth={2}
            />
          </>
        ) : (
          <>
            <Rect x={9} y={9} width={84} height={84} rx={18} fill={color} />
            <Rect
              x={9}
              y={9}
              width={84}
              height={84}
              rx={18}
              fill={ink}
              opacity={0.38}
            />
            <Rect x={6} y={6} width={84} height={84} rx={18} fill={color} />
            {pips.map(([x, y, show]) =>
              show(face) ? (
                <Circle key={`${x}-${y}`} cx={x} cy={y} r={6} fill={ink} />
              ) : null,
            )}
          </>
        )}
      </Svg>
      {d20 && (
        <View style={styles.face}>
          <Text
            allowFontScaling={false}
            style={{
              fontFamily: display,
              fontSize: size * 0.29,
              lineHeight: size * 0.32,
              includeFontPadding: false,
              color: ink,
            }}
          >
            {face}
          </Text>
        </View>
      )}
    </View>
  );
}

export function DiceOverlay({
  match,
  roll,
  language,
  close,
}: {
  match: Match | CommanderMatch;
  roll: DiceRoll;
  language: Language;
  close: () => void;
}) {
  const t = strings[language];
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const commander = "mode" in match;
  const size = commander
    ? Math.min(92, width * 0.125, height / (match.life.length === 5 ? 16 : 9))
    : Math.min(112, width * 0.28, height * 0.21);
  const [progress] = useState(() => new Animated.Value(0));
  const [animation, setAnimation] = useState<RollAnimation>({
    phase: "waiting",
  });
  const tumble = useMemo(
    () =>
      [-1, 1].map((direction) => ({
        transform: [
          {
            translateX: progress.interpolate({
              inputRange: tumbleKeyframes,
              outputRange: [0.58, 0.34, 0.16, 0.05, -0.03, 0].map(
                (offset) => offset * size * direction,
              ),
            }),
          },
          {
            translateY: progress.interpolate({
              inputRange: tumbleKeyframes,
              outputRange: [-0.18, 0.06, -0.12, 0.025, -0.025, 0].map(
                (offset) => offset * size,
              ),
            }),
          },
          {
            rotate: progress.interpolate({
              inputRange: tumbleKeyframes,
              outputRange: [265, 158, 78, 28, -8, 0].map(
                (angle) => `${angle * direction}deg`,
              ),
            }),
          },
        ],
      })),
    [progress, size],
  );
  useEffect(() => {
    let active = true;
    let timers: ReturnType<typeof setTimeout>[] = [];
    const showPreview = () => {
      setAnimation({
        phase: "rolling",
        players: rollForStart({
          dice: roll.dice,
          count: roll.players.length as Count,
        }).players,
      });
    };
    const settle = () => {
      if (active) setAnimation({ phase: "settled" });
    };
    void AccessibilityInfo.isReduceMotionEnabled().then((reduceMotion) => {
      if (!active) return;
      if (reduceMotion) {
        settle();
        return;
      }
      progress.setValue(0);
      showPreview();
      timers = faceChangeTimes.map((delay) => setTimeout(showPreview, delay));
      Animated.timing(progress, {
        toValue: 1,
        duration: rollDuration,
        easing: Easing.linear,
        useNativeDriver: Platform.OS !== "web",
      }).start(({ finished }) => {
        timers.forEach(clearTimeout);
        if (finished) settle();
      });
    }, settle);
    return () => {
      active = false;
      timers.forEach(clearTimeout);
      progress.stopAnimation();
    };
  }, [progress, roll]);

  const seats = commander
    ? commanderSeats.slice(0, match.life.length).map((seat) => ({
        seat,
        color: match.colors[seat],
        faces: roll.players[seat],
      }))
    : ([1, 0] as const).map((seat) => ({
        seat,
        color: seatColor(match, seat),
        faces: roll.players[seat],
      }));
  const starter =
    animation.phase === "settled"
      ? seats.reduce((best, current) =>
          diceTotal(current.faces) > diceTotal(best.faces) ? current : best,
        )
      : null;
  const summary =
    animation.phase === "settled"
      ? seats
          .map(
            ({ seat, color, faces }) =>
              `${match.names?.[seat] || t.colors[color]} ${t.rolled} ${diceTotal(faces)}.`,
          )
          .join(" ")
      : `${t.rollingDice}.`;

  const announcement = starter
    ? ` ${t.startingPlayer}: ${match.names?.[starter.seat] || t.colors[starter.color]}.`
    : "";

  function zone({ seat, color, faces }: (typeof seats)[number]) {
    return (
      <View
        pointerEvents="none"
        key={seat}
        style={[
          styles.zone,
          starter?.seat === seat && styles.highlight,
          !commander && seat === 1 && styles.opposite,
        ]}
      >
        {animation.phase !== "waiting" && (
          <View style={styles.result}>
            {starter?.seat === seat && (
              <Text style={styles.badge} maxFontSizeMultiplier={1.3}>
                {t.startingPlayer}
              </Text>
            )}
            <View style={styles.dice}>
              {(animation.phase === "rolling"
                ? animation.players[seat]
                : faces
              ).map((face, index) => (
                <Animated.View
                  key={index}
                  style={
                    animation.phase === "rolling" ? tumble[index] : undefined
                  }
                >
                  <Die
                    d20={roll.dice === "d20"}
                    face={face}
                    color={color}
                    size={size}
                  />
                </Animated.View>
              ))}
            </View>
            {faces.length === 2 && (
              <Text style={styles.total} maxFontSizeMultiplier={1.4}>
                {animation.phase === "settled" ? diceTotal(faces) : "\u00a0"}
              </Text>
            )}
          </View>
        )}
        <Text
          style={[
            styles.hint,
            {
              bottom: commander
                ? 6
                : Math.max(12, (seat === 1 ? insets.top : insets.bottom) + 6),
            },
          ]}
          maxFontSizeMultiplier={1.4}
        >
          {t.tapToContinue}
        </Text>
      </View>
    );
  }

  return (
    <Pressable
      style={styles.overlay}
      accessibilityRole="button"
      accessibilityLabel={`${summary}${announcement} ${t.tapToContinue}`}
      onPress={close}
    >
      {commander ? (
        <CommanderGrid
          count={match.life.length}
          render={(seat) => zone(seats[seat])}
        />
      ) : (
        seats.map(zone)
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, gap: 6, backgroundColor: "#111912F7" },
  zone: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
  },
  highlight: { backgroundColor: "#FFD56820" },
  badge: {
    position: "absolute",
    bottom: "100%",
    marginBottom: 6,
    backgroundColor: "#FFD568",
    color: ink,
    fontFamily: display,
    fontSize: 16,
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 12,
    overflow: "hidden",
  },
  opposite: { transform: [{ rotate: "180deg" }] },
  result: { width: "100%", alignItems: "center", gap: 4 },
  dice: { flexDirection: "row", alignItems: "center", gap: 8 },
  die: { alignItems: "center" },
  face: {
    position: "absolute",
    top: "38%",
    bottom: "29%",
    left: 0,
    right: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  total: { fontFamily: display, fontSize: 24, lineHeight: 26, color: paper },
  hint: {
    position: "absolute",
    left: 12,
    right: 12,
    fontFamily: font,
    fontSize: 13,
    textAlign: "center",
    color: paper,
  },
});
