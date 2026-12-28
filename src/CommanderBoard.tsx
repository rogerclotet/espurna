import { PlayerName } from "./PlayerName";
import { Tokens, type Mechanic } from "./Tokens";
import { activeJourney, type Role } from "./match";
import { StatusButton, SwipeZone, type StatusControls } from "./PlayerStatus";
import { CounterButton, RecentChange, Skull } from "./CounterControls";
import { CommanderGrid, layout, hubPosition, damageLayout } from "./Table";
import { StyleSheet, Text, View } from "react-native";
import { Icon, Spark, boardBlack, ink } from "./art";
import {
  commanderAlive,
  type CommanderMatch,
  type CommanderSeat,
} from "./match";
import { strings, type Language } from "./strings";
import { Button, display } from "./ui";

type Props = {
  status: StatusControls;
  game: CommanderMatch;
  language: Language;
  target: CommanderSeat | null;
  select: (seat: CommanderSeat | null) => void;
  adjust: (seat: CommanderSeat, delta: number, source?: CommanderSeat) => void;
  menu: () => void;
  open: (kind: Mechanic, seat: CommanderSeat) => void;
  transfer: (kind: Role, seat: CommanderSeat) => void;
};

export function CommanderBoard({
  game,
  status,
  language,
  target,
  select,
  adjust,
  menu,
  open,
  transfer,
}: Props) {
  const t = strings[language];
  const count = game.life.length;
  const tiles = layout(count);
  const close = () => select(null);
  return (
    <View style={{ flex: 1, backgroundColor: boardBlack }}>
      <CommanderGrid
        count={count}
        render={(seat, width, height, direction, nameEdge) => {
          const end = direction === "up" || direction === "down";
          const color = game.colors[seat];
          const name = game.names?.[seat] || t.colors[color];
          const { scale, mapWidth } = damageLayout(width, height, end, count);
          const nameOnRight = nameEdge === "right" && !!game.names?.[seat];
          const watermark = (
            <PlayerName
              name={game.names?.[seat]}
              edge={nameEdge}
              availableWidth={(width - mapWidth) / 2}
            />
          );
          const props = {
            controls: status,
            seat,
            name,
            language,
            player: game.status[seat],
            commander: true,
            dungeon: activeJourney(game, seat)
              ? () => open("dungeon", seat)
              : undefined,
            area: { width, height },
          };
          const selected = seat === target;
          const editing = target !== null && !selected;
          const value = editing ? game.damage[target][seat] : game.life[seat];
          const lethal = editing ? value >= 21 : !commanderAlive(game, seat);
          const size = Math.min(
            150,
            width * 0.32,
            height * (end ? 0.41 : 0.48),
            (width * 1.05) / Math.max(3, String(value).length),
          );
          if (!editing && value <= 0) {
            return (
              <SwipeZone
                editor={props}
                color={color}
                direction={direction}
                disabled={target !== null}
                style={[
                  styles.center,
                  styles.zone,
                  { backgroundColor: "#B8B8B4" },
                ]}
              >
                {watermark}
                <Skull
                  label={name + ", " + (selected ? t.close : t.inc)}
                  size={size * 0.78}
                  restore={(amount) => adjust(seat, amount)}
                  close={selected ? close : undefined}
                />
                {!selected && (
                  <View
                    style={{
                      position: "absolute",
                      bottom: nameOnRight ? 36 : 6,
                      right: 12,
                    }}
                  >
                    <StatusButton {...props} />
                  </View>
                )}
              </SwipeZone>
            );
          }

          const signSize = Math.min(42, 26 * scale);
          const mapHeight = Math.min(
            height * (end ? 0.45 : 0.38),
            (end ? 72 : 54) * scale,
          );
          const tileRadius = 4 * scale;
          // The leading inset and each tile's trailing gap use the same stroke.
          const stroke = scale;
          const gridWidth = mapWidth - stroke;
          const gridHeight = mapHeight - stroke;
          return (
            <SwipeZone
              editor={props}
              color={color}
              direction={direction}
              disabled={target !== null}
              style={[
                styles.center,
                styles.zone,
                { backgroundColor: color },
                lethal && styles.flag,
              ]}
            >
              {watermark}
              {selected ? (
                <Button
                  style={styles.returnZone}
                  accessibilityLabel={name + ", " + t.close}
                  onPress={close}
                />
              ) : (
                <View
                  style={{
                    ...StyleSheet.absoluteFill,
                    flexDirection: "row",
                    bottom: 28,
                  }}
                >
                  {[-1, 1].map((step) => {
                    const label = editing
                      ? step > 0
                        ? t.addDamage
                        : t.removeDamage
                      : step > 0
                        ? t.inc
                        : t.dec;
                    const change = (amount: number) =>
                      editing
                        ? adjust(target, amount, seat)
                        : adjust(seat, amount);
                    return (
                      <CounterButton
                        key={step}
                        step={step}
                        label={name + ", " + label}
                        hint={
                          editing
                            ? undefined
                            : step > 0
                              ? t.holdAdd
                              : t.holdRemove
                        }
                        adjust={change}
                      />
                    );
                  })}
                </View>
              )}
              <View
                pointerEvents="none"
                style={[styles.counter, selected && { opacity: 0.55 }]}
              >
                <View style={styles.sign}>
                  {!selected && <Icon name="minus" size={signSize} />}
                </View>
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  accessibilityLiveRegion="polite"
                  style={[
                    styles.number,
                    {
                      fontSize: size,
                      lineHeight: size * 1.1,
                      color: lethal ? "#881E22" : ink,
                    },
                  ]}
                >
                  {value}
                </Text>
                <View style={styles.sign}>
                  {!selected && <Icon name="plus" size={signSize} />}
                  <RecentChange
                    compact
                    history={game.history}
                    target={target ?? seat}
                    source={editing ? seat : undefined}
                  />
                </View>
              </View>
              {target === null ? (
                <View
                  pointerEvents="box-none"
                  style={{
                    width: "100%",
                    minHeight: mapHeight + 4,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Button
                    style={{
                      backgroundColor: boardBlack,
                      width: mapWidth,
                      height: mapHeight,
                      borderRadius: tileRadius + stroke,
                    }}
                    onPress={() => select(seat)}
                    accessibilityLabel={[
                      name,
                      t.damage,
                      ...tiles
                        .map((tile) => tile.seat)
                        .filter((id) => id !== seat)
                        .map(
                          (id) =>
                            (game.names?.[id] || t.colors[game.colors[id]]) +
                            " " +
                            game.damage[seat][id],
                        ),
                    ].join(", ")}
                  >
                    {tiles.map(({ seat: id, x, y, w, h }) => {
                      // Rotate the table into the reader's perspective, keeping labels upright.
                      const left = end
                        ? x
                        : direction === "left"
                          ? 1 - y - h
                          : y;
                      const top = end
                        ? direction === "down"
                          ? 1 - y - h
                          : y
                        : direction === "left"
                          ? x
                          : 1 - x - w;
                      const cellHeight = (end ? h : w) * gridHeight - stroke;
                      const fontSize = Math.min(cellHeight * 0.84, 18 * scale);
                      return (
                        <View
                          key={id}
                          style={{
                            position: "absolute",
                            left: left * gridWidth + stroke,
                            top: top * gridHeight + stroke,
                            width: (end ? w : h) * gridWidth - stroke,
                            height: cellHeight,
                            borderRadius: tileRadius,
                            alignItems: "center",
                            justifyContent: "center",
                            backgroundColor:
                              id === seat ? boardBlack : game.colors[id],
                          }}
                        >
                          {id === seat ? (
                            <Icon name="crown" size={fontSize} color={color} />
                          ) : (
                            <Text
                              numberOfLines={1}
                              adjustsFontSizeToFit
                              style={{
                                fontFamily: display,
                                fontSize,
                                lineHeight: cellHeight,
                                color:
                                  game.damage[seat][id] >= 21 ? "#881E22" : ink,
                              }}
                            >
                              {game.damage[seat][id]}
                            </Text>
                          )}
                        </View>
                      );
                    })}
                  </Button>
                  {!nameOnRight && (
                    <View
                      style={{
                        position: "absolute",
                        left: "50%",
                        marginLeft: mapWidth / 2 + 4,
                      }}
                    >
                      <StatusButton {...props} />
                    </View>
                  )}
                </View>
              ) : (
                <View pointerEvents="none" style={styles.caption}>
                  <Icon
                    name={selected ? "close" : "crown"}
                    size={18}
                    color={ink}
                  />
                  <Text
                    style={{ fontFamily: display, fontSize: 18, color: ink }}
                  >
                    {selected ? t.close : t.damage}
                  </Text>
                </View>
              )}
              {nameOnRight && target === null && (
                <View
                  style={{
                    position: "absolute",
                    left: "50%",
                    marginLeft: mapWidth / 2 + 4,
                    bottom: 36,
                  }}
                >
                  <StatusButton {...props} />
                </View>
              )}
            </SwipeZone>
          );
        }}
      />
      {status.editing === null && target === null && (
        <Tokens
          game={game}
          language={language}
          open={open}
          transfer={transfer}
        />
      )}
      {status.editing === null && (
        <View
          pointerEvents="box-none"
          style={{
            position: "absolute",
            top: hubPosition(count),
            left: "50%",
            marginLeft: -26,
            marginTop: -26,
          }}
        >
          <Button
            accessibilityLabel={target === null ? t.options : t.close}
            onPress={target === null ? menu : close}
            style={styles.hub}
          >
            {target === null ? (
              <Spark size={34} color="#E0DEDB" />
            ) : (
              <Icon name="close" size={28} color="#A09F9B" />
            )}
          </Button>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  zone: { borderRadius: 22, overflow: "hidden" },
  flag: { borderWidth: 4, borderColor: "#881E22" },
  returnZone: { ...StyleSheet.absoluteFill, backgroundColor: "#0002" },
  counter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  sign: { flex: 1, alignItems: "center" },
  number: {
    fontFamily: display,
    textAlign: "center",
    maxWidth: "48%",
    fontVariant: ["tabular-nums"],
  },
  caption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    opacity: 0.75,
  },
  hub: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: boardBlack,
    alignItems: "center",
    justifyContent: "center",
  },
});
