import { useRef, useState } from "react";
import { Platform, StyleSheet, View, type ViewProps } from "react-native";
import { Icon, ink } from "./art";
import { layout, seatFrame, damageLayout } from "./Table";
import {
  activeJourney,
  type CommanderMatch,
  type CommanderSeat,
  type Role,
} from "./match";
import { strings, type Language } from "./strings";

export type Mechanic = Role | "dungeon";
export const symbols = {
  monarch: "crown",
  initiative: "initiative",
  dungeon: "dungeon",
} as const;
export const fills = {
  monarch: "#FFD05C",
  initiative: "#5C32A4",
  dungeon: "#20271F",
};
export function Token({ kind, size = 38 }: { kind: Mechanic; size?: number }) {
  return (
    <View
      pointerEvents="none"
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: fills[kind],
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1.5,
        borderColor: kind === "monarch" ? "#79510D" : "#FFFFFF66",
        boxShadow: "0 2px 3px #0002",
      }}
    >
      <Icon
        name={symbols[kind]}
        size={size * 0.59}
        color={kind === "monarch" ? ink : "white"}
      />
    </View>
  );
}
type Point = { x: number; y: number };
type Drag = Point & { kind: Role; from: CommanderSeat };
type Props = {
  game: CommanderMatch;
  language: Language;
  open: (kind: Mechanic, seat: CommanderSeat) => void;
  transfer: (kind: Role, seat: CommanderSeat) => void;
};
function Handle({
  label,
  hint,
  kind,
  size,
  tap,
  move,
  release,
  cancel,
}: {
  label: string;
  hint: string;
  kind: Mechanic;
  size: number;
  tap: () => void;
  move: (p: Point) => void;
  release: (p: Point) => void;
  cancel: () => void;
}) {
  const start = useRef<Point | null>(null);
  const dragging = useRef(false);
  function begin(x: number, y: number) {
    start.current = { x, y };
    dragging.current = false;
  }
  function track(x: number, y: number) {
    const p = start.current;
    if (!p) return;
    if (Math.hypot(x - p.x, y - p.y) > 7) dragging.current = true;
    if (dragging.current && kind !== "dungeon") move({ x, y });
  }
  function end(x: number, y: number) {
    if (!start.current) return;
    track(x, y);
    start.current = null;
    if (dragging.current) release({ x, y });
    else tap();
  }
  function abort() {
    start.current = null;
    cancel();
  }
  const handlers: ViewProps =
    Platform.OS === "web"
      ? {
          onPointerDown: ({ currentTarget, nativeEvent: e }) => {
            if (!e.isPrimary) return;
            if (currentTarget instanceof HTMLElement)
              currentTarget.setPointerCapture(e.pointerId);
            begin(e.pageX, e.pageY);
          },
          onPointerMove: ({ nativeEvent: e }) => {
            if (e.isPrimary) track(e.pageX, e.pageY);
          },
          onPointerUp: ({ nativeEvent: e }) => {
            if (e.isPrimary) end(e.pageX, e.pageY);
          },
          onPointerCancel: abort,
          onClick: (e) => {
            if (
              e.nativeEvent instanceof MouseEvent &&
              e.nativeEvent.detail === 0
            )
              tap();
          },
        }
      : {
          onStartShouldSetResponder: () => true,
          onResponderGrant: ({ nativeEvent: e }) => begin(e.pageX, e.pageY),
          onResponderMove: ({ nativeEvent: e }) => track(e.pageX, e.pageY),
          onResponderRelease: ({ nativeEvent: e }) => end(e.pageX, e.pageY),
          onResponderTerminate: abort,
          onResponderTerminationRequest: () => false,
        };
  return (
    <View
      {...handlers}
      accessible
      accessibilityRole="button"
      tabIndex={0}
      accessibilityLabel={label}
      accessibilityHint={hint}
      onAccessibilityTap={tap}
      style={{
        width: size,
        height: size,
        alignItems: "center",
        justifyContent: "center",
        ...Platform.select({
          web: { touchAction: "none" as const, cursor: "pointer" as const },
        }),
      }}
    >
      <Token size={size - 5} kind={kind} />
    </View>
  );
}
export function Tokens({ game, language, open, transfer }: Props) {
  const t = strings[language];
  const [drag, setDrag] = useState<Drag | null>(null);
  const [size, resize] = useState({ width: 0, height: 0 });
  const W = size.width + 6,
    H = size.height + 6,
    tiles = layout(game.life.length);
  function hit({ x, y }: Point) {
    return tiles.find(
      (tile) =>
        x >= tile.x * W &&
        x < (tile.x + tile.w) * W - 6 &&
        y >= tile.y * H &&
        y < (tile.y + tile.h) * H - 6,
    );
  }
  const hover = drag && hit(drag);
  return (
    <View
      style={StyleSheet.absoluteFill}
      pointerEvents={drag ? "auto" : "box-none"}
      onLayout={(e) => resize(e.nativeEvent.layout)}
    >
      {drag && hover && hover.seat !== drag.from && (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: hover.x * W,
            top: hover.y * H,
            width: hover.w * W - 6,
            height: hover.h * H - 6,
            borderRadius: 22,
            borderWidth: 5,
            borderColor: fills[drag.kind],
            backgroundColor: "#ffffff40",
          }}
        />
      )}
      {size.width > 0 &&
        tiles.map((tile) => {
          const { seat, direction } = tile;
          const kinds: Mechanic[] = [];
          if (game.monarch === seat) kinds.push("monarch");
          if (game.initiative === seat) kinds.push("initiative");
          else if (activeJourney(game, seat)) kinds.push("dungeon");
          if (!kinds.length) return null;
          const side = direction === "left" || direction === "right";
          const frame = seatFrame(tile, size);
          const { width, height } = frame;
          const { mapWidth: map } = damageLayout(
            width,
            height,
            !side,
            game.life.length,
          );
          const space = (width - map) / 2;
          const split =
            space < 84 &&
            kinds.length === 2 &&
            !Object.values(game.status[seat]).some(Boolean);
          const d = Math.min(48, (space - 4) / (split ? 1 : kinds.length));
          return (
            <View key={seat} pointerEvents="box-none" style={frame}>
              <View
                pointerEvents="box-none"
                style={{
                  position: "absolute",
                  left: 0,
                  width: split ? width : space,
                  paddingHorizontal: split ? (space - d) / 2 : 0,
                  // Leave the bottom edge free for the seat name.
                  bottom: Math.max(
                    game.names?.[seat] ? 36 : 4,
                    height * 0.17 - d / 2,
                  ),
                  justifyContent: split ? "space-between" : "center",
                  flexDirection: "row",
                }}
              >
                {kinds.map((kind) => (
                  <View
                    key={kind}
                    style={{
                      opacity:
                        drag?.kind === kind && drag?.from === seat ? 0.22 : 1,
                    }}
                  >
                    <Handle
                      kind={kind}
                      size={d}
                      label={
                        (game.names?.[seat] || t.colors[game.colors[seat]]) +
                        ", " +
                        t[kind]
                      }
                      hint={kind === "dungeon" ? "" : t.transfer}
                      tap={() => open(kind, seat)}
                      move={(p) => {
                        if (kind !== "dungeon")
                          setDrag({ ...p, from: seat, kind });
                      }}
                      cancel={() => setDrag(null)}
                      release={(p) => {
                        setDrag(null);
                        const dest = hit(p);
                        if (kind !== "dungeon" && dest && dest.seat !== seat)
                          transfer(kind, dest.seat);
                      }}
                    />
                  </View>
                ))}
              </View>
            </View>
          );
        })}
      {drag && (
        <View
          pointerEvents="none"
          style={{ position: "absolute", left: drag.x - 27, top: drag.y - 27 }}
        >
          <Token kind={drag.kind} size={54} />
        </View>
      )}
    </View>
  );
}
