import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { commanderSeats, historyRows, seatColor, type Saved } from "./match";
import { strings, type Language } from "./strings";
import { bold, font, display } from "./ui";
import { Icon, ink } from "./art";
import { dark, useTheme } from "./theme";

export function History({
  game,
  language,
}: {
  game: NonNullable<Saved["match"]>;
  language: Language;
}) {
  const t = strings[language];
  const theme = useTheme();
  const colors =
    "mode" in game ? game.colors : [seatColor(game, 0), seatColor(game, 1)];
  const [width, setWidth] = useState(0);
  const gain = theme === dark ? "#75E6A3" : "#126738";
  const rows = historyRows(game.history);
  return (
    <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      <View style={styles.row}>
        {colors.map((color, seat) => (
          <View
            key={color}
            accessibilityRole="header"
            accessible
            accessibilityLabel={game.names?.[seat] || t.colors[color]}
            style={[styles.header, { backgroundColor: color }]}
          >
            {(game.names?.[seat] ||
              width / colors.length >= t.colors[color].length * 7 + 8) && (
              <Text numberOfLines={1} adjustsFontSizeToFit style={styles.name}>
                {game.names?.[seat] || t.colors[color]}
              </Text>
            )}
          </View>
        ))}
      </View>
      {!rows.length && (
        <Text
          style={{ fontFamily: font, color: theme.muted, paddingVertical: 16 }}
        >
          {t.emptyHistory}
        </Text>
      )}
      {rows.map(({ changes, event }, index) => (
        <View
          key={index}
          style={[styles.row, styles.entry, { borderColor: theme.line }]}
        >
          {colors.map((color, seat) => {
            const change = changes[commanderSeats[seat]];
            return (
              <View key={color} style={styles.cell}>
                {event?.target === seat && event.role && (
                  <View
                    accessible
                    accessibilityLabel={
                      t[event.role] + (event.cleared ? ", " + t.clear : "")
                    }
                    style={{ flexDirection: "row" }}
                  >
                    <Icon
                      name={event.role === "monarch" ? "crown" : "initiative"}
                      color={theme.text}
                    />
                    {event.cleared && (
                      <Icon name="close" size={14} color={theme.text} />
                    )}
                  </View>
                )}
                {change && (
                  <Text
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    style={[styles.total, { color: theme.text }]}
                  >
                    {change.life}
                  </Text>
                )}
                {change && change.delta !== 0 && (
                  <Text
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    style={[
                      styles.delta,
                      { color: change.delta > 0 ? gain : theme.error },
                    ]}
                  >
                    {change.delta > 0 ? "↑" : "↓"}
                    {Math.abs(change.delta)}
                  </Text>
                )}
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 4 },
  header: {
    flex: 1,
    borderRadius: 8,
    paddingVertical: 7,
    alignItems: "center",
  },
  name: { fontFamily: bold, fontSize: 13, color: ink, maxWidth: "100%" },
  entry: { borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 8 },
  cell: { flex: 1, alignItems: "center" },
  total: { fontFamily: display, fontSize: 26, fontVariant: ["tabular-nums"] },
  delta: { fontFamily: bold, fontSize: 15 },
});
