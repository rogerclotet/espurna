import { type ComponentRef, useRef, useState } from "react";
import {
  ScrollView,
  Text,
  View,
  StyleSheet,
  useWindowDimensions,
  Pressable,
} from "react-native";
import Svg, { Line } from "react-native-svg";
import { Token, type Mechanic } from "./Tokens";
import { Button, bold, font, display, ui } from "./ui";
import { Icon, ink } from "./art";
import { CommanderGrid, layout, hubPosition } from "./Table";
import {
  activeJourney,
  type CommanderMatch,
  type CommanderSeat,
} from "./match";
import { strings, type Language } from "./strings";
import { maps, names, dungeonIds, exits, type Dungeon } from "./dungeons";
import { useTheme } from "./theme";

export type AdventureState = { kind: Mechanic; seat?: CommanderSeat };
type Props = {
  state: AdventureState;
  game: CommanderMatch;
  language: Language;
  close: () => void;
  select: (seat: CommanderSeat | null) => void;
  advance: (seat: CommanderSeat, dungeon: Dungeon, id: number | "undo") => void;
};
export function Adventure({
  state: { kind, seat },
  game,
  language,
  close,
  select,
  advance,
}: Props) {
  const t = strings[language],
    theme = useTheme();
  const { width, height } = useWindowDimensions();
  const mapScroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [choice, choose] = useState<Dungeon>();
  const [selected, pick] = useState<number>();
  const count = game.life.length;
  const holder = kind === "dungeon" ? null : game[kind];
  if (seat === undefined)
    return (
      <View
        style={[StyleSheet.absoluteFill, { backgroundColor: "#0009" }]}
        accessibilityViewIsModal
      >
        <CommanderGrid
          count={count}
          render={(id) => (
            <Button
              accessibilityLabel={
                (game.names?.[id] || t.colors[game.colors[id]]) + ", " + t[kind]
              }
              onPress={() => select(id)}
              style={{
                flex: 1,
                borderRadius: 22,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: game.colors[id],
                gap: 7,
                borderWidth: holder === id ? 5 : 0,
                borderColor: "white",
              }}
            >
              <Token kind={kind} size={46} />
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={{
                  fontFamily: display,
                  fontSize: 25,
                  color: ink,
                  maxWidth: "90%",
                }}
              >
                {game.names?.[id] || t.colors[game.colors[id]]}
              </Text>
            </Button>
          )}
        />
        <View
          style={{
            position: "absolute",
            top: count === 6 ? "33.333%" : hubPosition(count),
            alignSelf: "center",
            marginTop: -28,
            backgroundColor: ink,
            borderRadius: 32,
            paddingHorizontal: 7,
            height: 56,
            ...ui.row,
          }}
        >
          <Button
            accessibilityLabel={t.close}
            onPress={close}
            style={styles.center}
          >
            <Icon name="close" color="white" />
          </Button>
          <Text style={{ fontFamily: bold, color: "white", paddingRight: 10 }}>
            {t.choosePlayer}
          </Text>
          {holder !== null && (
            <Button
              accessibilityLabel={t.clear + " " + t[kind]}
              onPress={() => select(null)}
              style={{ padding: 10 }}
            >
              <Text style={{ fontFamily: bold, color: "#FFD05C" }}>
                {t.clear}
              </Text>
            </Button>
          )}
        </View>
      </View>
    );
  const trip = activeJourney(game, seat);
  const last = game.journeys[seat];
  const dungeon =
    trip?.dungeon ?? (kind === "initiative" ? "undercity" : choice);
  const direction = layout(count)[seat].direction;
  const side = direction === "left" || direction === "right";
  const rotate = { up: "0deg", down: "180deg", left: "-90deg", right: "90deg" }[
    direction
  ];
  const W = side ? height : width,
    H = side ? width : height;
  const color = game.colors[seat];
  const showMap = kind !== "monarch" && dungeon;
  const wide = W > 610 && !!showMap;
  const panelWidth = Math.min(W - (side ? 76 : 24), wide ? 850 : 470);
  const rooms = dungeon ? maps[dungeon] : [];
  const next = trip ? exits(trip) : [0];
  const inspected = selected !== undefined && !next.includes(selected);
  const id = inspected
    ? undefined
    : (selected ?? (next.length === 1 ? next[0] : undefined));
  const current = trip?.path.at(-1);
  const preview = selected ?? id ?? current;
  const room = preview === undefined ? undefined : rooms[preview];
  const heading = showMap ? names[showMap][language] : t[kind];
  const mapWidth = wide ? Math.floor(panelWidth * 0.58) - 24 : panelWidth - 32;
  const rows = rooms.at(-1)?.row ?? 0;
  const maxMapHeight = wide
    ? H - (side ? 54 : 112)
    : Math.max(170, H - (kind === "initiative" ? 400 : 345));
  const step = Math.max(
    62,
    Math.min(75, Math.floor((maxMapHeight + 12) / (rows + 1))),
  );
  const cell = step - 12;
  const span = dungeon === "mine" || dungeon === "undercity" ? 3 : 2;
  const x = (i: number) => mapWidth / 2 + (rooms[i].column * mapWidth) / span;
  const y = (i: number) => rooms[i].row * step + cell / 2;
  // Keep the effect and action reachable while scrolling longer routes.
  const mapHeight = rows * step + cell;
  const map = showMap && (
    <ScrollView
      ref={mapScroll}
      key={trip?.path.length ?? 0}
      nestedScrollEnabled
      style={{
        width: mapWidth,
        height: Math.min(mapHeight, maxMapHeight),
        flexGrow: 0,
      }}
      onLayout={({ nativeEvent }) => {
        if (current !== undefined && mapHeight > nativeEvent.layout.height) {
          mapScroll.current?.scrollTo({
            y: Math.max(0, y(current) - cell / 2 - 8),
            animated: false,
          });
        }
      }}
    >
      <View
        style={{
          width: mapWidth,
          height: mapHeight,
          alignSelf: "center",
        }}
      >
        <Svg
          width={mapWidth}
          height={mapHeight}
          style={StyleSheet.absoluteFill}
        >
          {rooms.flatMap((r, i) =>
            r.next.map((j) => (
              <Line
                key={i + "-" + j}
                x1={x(i)}
                y1={y(i)}
                x2={x(j)}
                y2={y(j)}
                stroke={
                  (current === i && (id === undefined || id === j)) ||
                  (trip?.path.includes(i) && trip.path.includes(j))
                    ? theme.primary
                    : theme.line
                }
                strokeWidth={2.5}
              />
            )),
          )}
        </Svg>
        {rooms.map((r, i) => {
          const available = next.includes(i),
            here = current === i,
            visited = trip?.path.includes(i),
            chosen = id === i,
            looking = inspected && selected === i;
          const foreground = here
            ? ink
            : chosen
              ? theme.onPrimary
              : available
                ? theme.primary
                : theme.text;
          const width = Math.min(
            mapWidth - 2,
            r.column === 0 &&
              rooms.filter((other) => other.row === r.row).length === 1
              ? mapWidth * 0.75
              : mapWidth / span - 6,
          );
          return (
            <Pressable
              accessibilityRole="button"

              key={i}
              accessibilityLabel={r.name[language]}
              accessibilityState={{ selected: chosen || looking }}
              accessibilityHint={r.effect[language]}
              onPress={() => pick(i)}
              style={{
                position: "absolute",
                left: x(i) - width / 2,
                top: y(i) - cell / 2,
                width,
                height: cell,
                borderWidth: available || looking ? 2 : 1,
                borderStyle: looking ? "dashed" : "solid",
                borderColor: looking
                  ? theme.text
                  : available
                    ? theme.primary
                    : here
                      ? ink
                      : theme.line,
                backgroundColor: here
                  ? color
                  : chosen
                    ? theme.primary
                    : available
                      ? theme.background
                      : theme.panel,
                borderRadius: 12,
                alignItems: "center",
                justifyContent: "center",
                paddingHorizontal: 3,
              }}
            >
              <Text
                adjustsFontSizeToFit
                numberOfLines={2}
                style={{
                  textAlign: "center",
                  fontFamily: bold,
                  fontSize: width < 105 ? 12 : 13,
                  lineHeight: 15,
                  color: foreground,
                }}
              >
                {visited && !here ? "✓ " : ""}
                {r.name[language]}
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 3,
                  marginTop: 2,
                  maxWidth: "100%",
                }}
              >
                <Icon
                  name={r.reward.icon}
                  size={14}
                  color={here || chosen ? foreground : theme.muted}
                />
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  style={{
                    fontFamily: font,
                    fontSize: width < 105 ? 11 : 12,
                    lineHeight: 15,
                    flexShrink: 1,
                    color: here || chosen ? foreground : theme.muted,
                  }}
                >
                  {width > 185 &&
                  r.effect[language].length <= Math.floor((width - 30) / 7)
                    ? r.effect[language]
                    : r.reward.label[language]}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
  const undo = last && kind !== "monarch" && (
    <Button
      accessibilityLabel={t.undo}
      onPress={() => {
        advance(seat, last.dungeon, "undo");
        pick(undefined);
        choose(undefined);
      }}
      style={[styles.center, { backgroundColor: theme.panel }]}
    >
      <Icon name="history" color={theme.text} />
    </Button>
  );
  return (
    <View
      style={[
        StyleSheet.absoluteFill,
        {
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#000A",
        },
      ]}
      accessibilityViewIsModal
    >
      <Pressable
        accessible={false}
        style={StyleSheet.absoluteFill}
        onPress={close}
      />
      <View
        style={{
          width: W,
          height: H,
          transform: [{ rotate }],
          alignItems: "center",
          justifyContent: "center",
        }}
        pointerEvents="box-none"
      >
        <ScrollView
          style={{
            maxHeight: H - (side ? 22 : 80),
            width: panelWidth,
            flexGrow: 0,
            borderRadius: 25,
            backgroundColor: theme.background,
          }}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingVertical: wide && H < 360 ? 10 : 16,
            gap: 16,
            flexDirection: wide ? "row" : "column",
            alignItems: "center",
          }}
        >
          {wide && map}
          <View
            style={{ flex: 1, gap: wide && H < 360 ? 7 : 13, width: "100%" }}
          >
            <View style={ui.row}>
              <Token kind={kind} />
              <View style={{ flex: 1 }}>
                <View style={{ ...ui.row, gap: 5 }}>
                  <View
                    style={{
                      width: 11,
                      height: 11,
                      borderRadius: 6,
                      backgroundColor: color,
                    }}
                  />
                  <Text
                    style={{
                      fontFamily: bold,
                      color: theme.muted,
                      fontSize: 12,
                    }}
                  >
                    {game.names?.[seat] || t.colors[color]}
                  </Text>
                </View>
                <Text
                  style={{
                    fontFamily: display,
                    fontSize: 25,
                    lineHeight: 27,
                    color: theme.text,
                  }}
                >
                  {heading}
                </Text>
              </View>
              <Button
                accessibilityLabel={t.close}
                onPress={close}
                style={styles.center}
              >
                <Icon name="close" color={theme.text} />
              </Button>
            </View>
            {kind !== "dungeon" && (
              <Text
                style={{ fontFamily: font, fontSize: 15, color: theme.muted }}
              >
                {kind === "monarch" ? t.monarchHint : t.initiativeHint}
              </Text>
            )}
            {!wide && map}
            {kind === "dungeon" &&
              !dungeon &&
              dungeonIds
                .filter((k) => k !== "undercity")
                .map((k) => (
                  <Button
                    key={k}
                    onPress={() => choose(k)}
                    style={[
                      ui.between,
                      {
                        padding: 15,
                        borderRadius: 15,
                        backgroundColor: theme.panel,
                      },
                    ]}
                  >
                    <Text
                      style={{ flex: 1, fontFamily: bold, color: theme.text }}
                    >
                      {names[k][language]}
                    </Text>
                    <Icon name="arrow" color={theme.text} />
                  </Button>
                ))}
            {showMap && room && (
              <View
                style={{
                  backgroundColor: theme.panel,
                  borderRadius: 15,
                  padding: 12,
                  gap: 4,
                }}
              >
                <Text
                  style={{ fontFamily: bold, color: theme.text, fontSize: 16 }}
                >
                  {room.name[language]}
                </Text>
                <Text
                  style={{ fontFamily: font, color: theme.text, fontSize: 14 }}
                >
                  {room.effect[language]}
                </Text>
              </View>
            )}
            {kind !== "monarch" && (
              <View style={ui.row}>
                {undo}
                {showMap && (
                  <Button
                    disabled={id === undefined}
                    onPress={() => {
                      if (id !== undefined) {
                        advance(seat, showMap, id);
                        close();
                      }
                    }}
                    style={[
                      ui.action,
                      { flex: 1, backgroundColor: theme.primary },
                    ]}
                  >
                    <Text style={{ fontFamily: bold, color: theme.onPrimary }}>
                      {inspected
                        ? t.previewOnly
                        : id === undefined
                          ? t.chooseRoom
                          : rooms[id].next.length
                            ? t.advance
                            : t.complete}
                    </Text>
                  </Button>
                )}
                {!showMap && last && (
                  <Text
                    style={{ color: theme.muted, fontFamily: font, flex: 1 }}
                  >
                    {t.undo} · {names[last.dungeon][language]}
                  </Text>
                )}
              </View>
            )}
          </View>
        </ScrollView>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  center: {
    height: 44,
    width: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
});
