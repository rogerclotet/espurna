import { StatusButton, SwipeZone, type StatusControls } from "./PlayerStatus";
import { CounterButton, RecentChange, Skull } from "./CounterControls";
import { useState, type ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Icon, Spark, boardBlack, ink } from "./art";
import {
  commanderAlive,
  commanderColors,
  type CommanderMatch,
  type CommanderSeat,
} from "./match";
import { strings, type Language } from "./strings";
import { Button, display } from "./ui";

// Coordinates in landscape table space. The same rows drive the board, dice and maps.
const rows: readonly (readonly CommanderSeat[])[] = [
  [0, 1],
  [2, 3],
] as const;
export function CommanderGrid({
  render,
}: {
  render: (seat: CommanderSeat, width: number, height: number) => ReactNode;
}) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const width = (size.height - 6) / 2;
  const height = (size.width - 6) / 2;
  return (
    <View style={styles.center} onLayout={(e) => setSize(e.nativeEvent.layout)}>
      {width > 0 && height > 0 && (
        <View
          style={{
            width: size.height,
            height: size.width,
            transform: [{ rotate: "90deg" }],
            gap: 6,
          }}
        >
          {rows.map((row, index) => (
            <View key={index} style={{ flexDirection: "row", gap: 6 }}>
              {row.map((seat) => (
                <View
                  key={seat}
                  style={{
                    width,
                    height,
                    transform: [{ rotate: index === 0 ? "180deg" : "0deg" }],
                  }}
                >
                  {render(seat, width, height)}
                </View>
              ))}
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

type Props = {
  status: StatusControls;
  game: CommanderMatch;
  language: Language;
  target: CommanderSeat | null;
  select: (seat: CommanderSeat | null) => void;
  adjust: (seat: CommanderSeat, delta: number, source?: CommanderSeat) => void;
  menu: () => void;
};

export function CommanderBoard({
  game,
  status,
  language,
  target,
  select,
  adjust,
  menu,
}: Props) {
  const t = strings[language];
  const close = () => select(null);
  return (
    <View style={{ flex: 1, backgroundColor: boardBlack }}>
      <CommanderGrid
        render={(seat, width, height) => {
          const color = commanderColors[seat];
          const name = t.colors[color];
          const props = {
            controls: status,
            seat,
            name,
            language,
            player: game.status[seat],
            commander: true,
          };
          const selected = seat === target;
          const editing = target !== null && !selected;
          const value = editing ? game.damage[target][seat] : game.life[seat];
          const lethal = editing ? value >= 21 : !commanderAlive(game, seat);
          const size = Math.min(
            150,
            width * 0.32,
            height * 0.48,
            (width * 1.05) / Math.max(3, String(value).length),
          );
          if (!editing && value <= 0) {
            return (
              <SwipeZone
                editor={props}
                color={color}
                direction={rows[0].includes(seat) ? "left" : "right"}
                disabled={target !== null}
                style={[
                  styles.center,
                  styles.zone,
                  { backgroundColor: "#B8B8B4" },
                ]}
              >
                <Skull
                  label={name + ", " + (selected ? t.close : t.inc)}
                  size={size * 0.78}
                  restore={(amount) => adjust(seat, amount)}
                  close={selected ? close : undefined}
                />
                {!selected && (
                  <View style={{ position: "absolute", bottom: 6, right: 12 }}>
                    <StatusButton {...props} />
                  </View>
                )}
              </SwipeZone>
            );
          }
          const map = rows[0].includes(seat)
            ? [...rows].reverse().map((row) => [...row].reverse())
            : rows;
          const cell = Math.min(36, Math.max(21, height * 0.135));
          return (
            <SwipeZone
              editor={props}
              color={color}
              direction={rows[0].includes(seat) ? "left" : "right"}
              disabled={target !== null}
              style={[
                styles.center,
                styles.zone,
                { backgroundColor: color },
                lethal && styles.flag,
              ]}
            >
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
                {!selected && <Icon name="minus" size={26} />}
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
                <RecentChange
                  compact
                  history={game.history}
                  target={target ?? seat}
                  source={editing ? seat : undefined}
                />
                {!selected && <Icon name="plus" size={26} />}
              </View>
              {target === null ? (
                <View
                  pointerEvents="box-none"
                  style={{
                    width: "100%",
                    minHeight: 57,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Button
                    style={styles.map}
                    onPress={() => select(seat)}
                    accessibilityLabel={[
                      name,
                      t.damage,
                      ...map
                        .flat()
                        .filter((id) => id !== seat)
                        .map(
                          (id) =>
                            t.colors[commanderColors[id]] +
                            " " +
                            game.damage[seat][id],
                        ),
                    ].join(", ")}
                  >
                    {map.map((row) => (
                      <View
                        key={row[0]}
                        style={{ flexDirection: "row", gap: 2 }}
                      >
                        {row.map((id) => (
                          <View
                            key={id}
                            style={{
                              backgroundColor:
                                id === seat ? boardBlack : commanderColors[id],
                              width: cell * 1.6,
                              height: cell,
                              borderRadius: 5,
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            {id === seat ? (
                              <Icon
                                name="crown"
                                size={cell * 0.72}
                                color={color}
                              />
                            ) : (
                              <Text
                                numberOfLines={1}
                                adjustsFontSizeToFit
                                style={{
                                  fontFamily: display,
                                  fontSize: cell * 0.82,
                                  lineHeight: cell,
                                  color:
                                    game.damage[seat][id] >= 21
                                      ? "#881E22"
                                      : ink,
                                }}
                              >
                                {game.damage[seat][id]}
                              </Text>
                            )}
                          </View>
                        ))}
                      </View>
                    ))}
                  </Button>
                  <View
                    style={{
                      position: "absolute",
                      left: "50%",
                      marginLeft: cell * 1.6 + 11,
                    }}
                  >
                    <StatusButton {...props} />
                  </View>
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
            </SwipeZone>
          );
        }}
      />
      <View
        pointerEvents="box-none"
        style={[StyleSheet.absoluteFill, styles.center]}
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
    gap: 8,
    width: "94%",
  },
  number: {
    fontFamily: display,
    textAlign: "center",
    width: "40%",
    fontVariant: ["tabular-nums"],
  },
  map: { backgroundColor: boardBlack, borderRadius: 8, padding: 2, gap: 2 },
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
