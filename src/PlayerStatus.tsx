import {
  useCallback,
  useEffect,
  useState,
  useRef,
  type ReactNode,
} from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  StyleSheet,
  Text,
  View,
  type ViewProps,
} from "react-native";
import { Icon, ink, paper } from "./art";
import {
  poisonLimit,
  type CommanderSeat,
  type Counter,
  type PlayerStatus,
} from "./match";
import { strings, type Language } from "./strings";
import { Button, display } from "./ui";

export type StatusControls = {
  editing: CommanderSeat | null;
  select: (seat: CommanderSeat | null) => void;
  adjust: (seat: CommanderSeat, counter: Counter, direction: -1 | 1) => void;
};

type Props = {
  controls: StatusControls;
  seat: CommanderSeat;
  name: string;
  language: Language;
  player: PlayerStatus;
  dungeon?: () => void;
  commander?: boolean;
  area?: { width: number; height: number };
};

const icons = { poison: "poison", tax: "tax", partnerTax: "users" } as const;

const commanderCounters: Counter[] = ["tax", "partnerTax", "poison"];
const duelCounters: Counter[] = ["poison"];

// Gesture coordinates are screen-relative, even inside rotated player areas.
export function SwipeZone({
  direction,
  editor,
  color,
  children,
  style,
  disabled,
}: {
  editor: Props;
  color: string;
  direction: "up" | "down" | "left" | "right";
  children: ReactNode;
  style: ViewProps["style"];
  disabled?: boolean;
}) {
  const { seat, controls } = editor;
  const open = controls.editing === seat;
  const [height, setHeight] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [progress] = useState(() => new Animated.Value(0));
  const reduced = useRef(false);
  const start = useRef({ x: 0, y: 0 });
  const pointer = useRef<number | null>(null);
  const tracking = useRef(false);

  useEffect(() => {
    const update = (enabled: boolean) => {
      reduced.current = enabled;
    };
    void AccessibilityInfo.isReduceMotionEnabled().then(update, () => {});
    const subscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      update,
    );
    return () => subscription.remove();
  }, []);

  const settle = useCallback(
    (visible: boolean) => {
      if (visible) setMounted(true);
      Animated.timing(progress, {
        toValue: visible ? 1 : 0,
        duration: reduced.current ? 0 : 190,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: Platform.OS !== "web",
      }).start(({ finished }) => {
        if (finished && !visible) setMounted(false);
      });
    },
    [progress],
  );

  useEffect(() => {
    if (open || (mounted && !tracking.current)) settle(open);
    return () => progress.stopAnimation();
  }, [open, progress, settle]);

  function begin(x: number, y: number) {
    start.current = { x, y };
    return false;
  }
  function dragged(x: number, y: number) {
    return (
      !disabled && Math.hypot(x - start.current.x, y - start.current.y) > 12
    );
  }
  function distance(x: number, y: number) {
    const dx = x - start.current.x;
    const dy = y - start.current.y;
    const horizontal = direction === "left" || direction === "right";
    const sign = direction === "left" || direction === "up" ? -1 : 1;
    const forward = sign * (horizontal ? dx : dy);
    const across = Math.abs(horizontal ? dy : dx);
    const travel = open ? -forward : forward;
    return travel > across * 1.4 ? travel : 0;
  }
  function move(x: number, y: number) {
    const travel = distance(x, y);
    if (!height || reduced.current || (!tracking.current && !travel)) return;
    if (!tracking.current) {
      tracking.current = true;
      setMounted(true);
    }
    const fraction = Math.min(1, travel / height);
    progress.setValue(open ? 1 - fraction : fraction);
  }
  function cancel() {
    pointer.current = null;
    if (tracking.current) settle(open);
    tracking.current = false;
  }
  function release(x: number, y: number) {
    if (!disabled && distance(x, y) >= 40) {
      tracking.current = false;
      controls.select(open ? null : seat);
    } else cancel();
  }
  const handlers: ViewProps =
    Platform.OS === "web"
      ? {
          onPointerDown: ({ nativeEvent: e }) => {
            pointer.current = e.pointerId;
            begin(e.pageX, e.pageY);
          },
          onPointerCancel: cancel,
          onPointerLeave: cancel,
          onPointerMove: ({ nativeEvent: e, currentTarget }) => {
            // Capture drags so the browser won't click the underlying life or map button.
            if (
              pointer.current === e.pointerId &&
              e.buttons &&
              dragged(e.pageX, e.pageY) &&
              currentTarget instanceof HTMLElement
            ) {
              currentTarget.setPointerCapture(e.pointerId);
              move(e.pageX, e.pageY);
            }
          },
          onPointerUp: ({ nativeEvent: e }) => {
            if (pointer.current === e.pointerId) release(e.pageX, e.pageY);
            pointer.current = null;
          },
        }
      : {
          onStartShouldSetResponderCapture: ({ nativeEvent: e }) =>
            begin(e.pageX, e.pageY),
          onMoveShouldSetResponderCapture: ({ nativeEvent: e }) =>
            dragged(e.pageX, e.pageY),
          onResponderGrant: ({ nativeEvent: e }) => move(e.pageX, e.pageY),
          onResponderMove: ({ nativeEvent: e }) => move(e.pageX, e.pageY),
          onResponderTerminate: cancel,
          onResponderRelease: ({ nativeEvent: e }) => release(e.pageX, e.pageY),
        };
  return (
    <View
      style={[style, Platform.OS === "web" && styles.touch]}
      {...handlers}
      onLayout={({ nativeEvent }) => setHeight(nativeEvent.layout.height)}
    >
      <View
        style={styles.layer}
        pointerEvents={open ? "none" : "box-none"}
        accessibilityElementsHidden={open}
        importantForAccessibility={open ? "no-hide-descendants" : "auto"}
        aria-hidden={open}
      >
        {children}
      </View>
      {mounted && (
        <Animated.View
          pointerEvents={open ? "auto" : "none"}
          accessibilityElementsHidden={!open}
          importantForAccessibility={open ? "auto" : "no-hide-descendants"}
          aria-hidden={!open}
          style={[
            styles.layer,
            styles.sheet,
            {
              backgroundColor: color,
              transform: [
                {
                  translateY: progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [height, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <StatusEditor {...editor} />
        </Animated.View>
      )}
    </View>
  );
}

export function StatusButton({
  controls,
  seat,
  name,
  language,
  player,
  commander,
}: Props) {
  const t = strings[language];
  const counters = commander ? commanderCounters : duelCounters;
  const active = counters.filter((key) => player[key] > 0);
  if (!active.length) return null;
  return (
    <Button
      accessibilityLabel={[
        name,
        t.status,
        ...active.map((key) => t[key] + " " + player[key]),
      ].join(", ")}
      onPress={() => controls.select(seat)}
      style={styles.trigger}
    >
      {active.map((key) => (
        <View key={key} style={styles.badge}>
          <Icon name={icons[key]} size={17} />
          <Text style={styles.count}>{player[key]}</Text>
        </View>
      ))}
    </Button>
  );
}

function StatusEditor({
  controls,
  seat,
  name,
  language,
  player,
  commander,
  area,
  dungeon,
}: Props) {
  const narrow = area && area.width < 310;
  const controlSize = area
    ? Math.min(
        44,
        Math.floor((area.height - 12) / 3),
        Math.floor((area.width - 100) / 2),
      )
    : 44;
  const t = strings[language];
  const counters = commander ? commanderCounters : duelCounters;
  return (
    <View style={[styles.panel, narrow && { width: "98%", gap: 2 }]}>
      <View style={{ flex: 1, gap: 3 }}>
        {counters.map((key) => {
          const value = player[key];
          const step = key === "poison" ? 1 : 2;
          const control = (direction: -1 | 1) => (
            <Button
              style={[
                styles.control,
                { height: controlSize, width: controlSize },
              ]}
              disabled={direction < 0 && value === 0}
              accessibilityLabel={
                name + ", " + t[key] + (direction > 0 ? " +" : " -") + step
              }
              onPress={() => controls.adjust(seat, key, direction)}
            >
              <Icon name={direction > 0 ? "plus" : "minus"} size={20} />
            </Button>
          );
          return (
            <View
              key={key}
              style={[
                styles.row,
                narrow && { paddingLeft: 2, gap: 1, justifyContent: "center" },
              ]}
            >
              <Icon name={icons[key]} size={18} />
              {!narrow && (
                <Text
                  adjustsFontSizeToFit
                  numberOfLines={2}
                  style={styles.label}
                >
                  {t[key]}
                </Text>
              )}
              {control(-1)}
              <Text
                accessibilityLiveRegion="polite"
                numberOfLines={1}
                adjustsFontSizeToFit
                style={[
                  styles.value,
                  narrow && { width: 26, fontSize: 21 },
                  key === "poison" &&
                    value >= poisonLimit && { color: "#881E22" },
                ]}
              >
                {value}
              </Text>
              {control(1)}
            </View>
          );
        })}
      </View>
      <View style={{ gap: 6 }}>
        {dungeon && (
          <Button
            accessibilityLabel={name + ", " + t.dungeon}
            style={styles.done}
            onPress={dungeon}
          >
            <Icon name="dungeon" color={paper} />
          </Button>
        )}
        <Button
          style={styles.done}
          accessibilityLabel={name + ", " + t.close}
          onPress={() => controls.select(null)}
        >
          <Icon name="check" color={paper} />
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  layer: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
  },
  sheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    boxShadow: "0 -4px 14px #00000024",
  },
  touch: { ...{ touchAction: "none" }, flex: 1 },
  trigger: {
    minWidth: 44,
    minHeight: 44,
    paddingHorizontal: 8,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    backgroundColor: "#00000013",
  },
  badge: { flexDirection: "row", alignItems: "center", gap: 3 },
  count: { fontFamily: display, color: ink, fontSize: 18, lineHeight: 19 },
  panel: {
    width: "90%",
    maxWidth: 430,
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 8,
    gap: 4,
    backgroundColor: "#ffffff40",
    borderRadius: 12,
  },
  label: {
    flex: 1,
    fontFamily: display,
    fontSize: 17,
    lineHeight: 18,
    color: ink,
  },
  control: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: "#0000000d",
  },
  value: {
    width: 32,
    textAlign: "center",
    fontFamily: display,
    fontSize: 26,
    color: ink,
  },
  done: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: ink,
  },
});
