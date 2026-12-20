import { Text, View } from "react-native";
import { commanderColors, seatColor, type Saved } from "./match";
import { strings, type Language } from "./strings";
import { font, display, ui } from "./ui";
import { signed } from "./CounterControls";
import { useTheme } from "./theme";

export function History({
  game,
  language,
}: {
  game: NonNullable<Saved["match"]>;
  language: Language;
}) {
  const t = strings[language];
  const theme = useTheme();
  if (!game.history.length)
    return (
      <Text style={{ fontFamily: font, color: theme.muted }}>
        {t.emptyHistory}
      </Text>
    );
  return [...game.history]
    .reverse()
    .map(({ target, source, life, delta, at }, index) => {
      const color =
        "mode" in game
          ? commanderColors[target]
          : seatColor(game, target === 0 ? 0 : 1);
      const amount = source === undefined ? delta : -delta;
      return (
        <View
          key={game.history.length - index}
          style={[
            ui.between,
            {
              paddingVertical: 6,
              borderBottomWidth: 1,
              borderColor: theme.line,
            },
          ]}
        >
          <View
            style={{
              backgroundColor: color,
              height: 30,
              width: 7,
              borderRadius: 4,
            }}
          />
          <View style={{ flex: 1 }}>
            <Text style={[ui.label, { color: theme.text }]}>
              {t.colors[color]}
            </Text>
            <Text
              style={{ fontFamily: font, color: theme.muted, fontSize: 13 }}
            >
              {new Date(at).toLocaleTimeString(language, {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
              })}
            </Text>
            {source !== undefined && (
              <Text
                style={{ fontFamily: font, color: theme.muted, fontSize: 13 }}
              >
                {t.damage} · {t.colors[commanderColors[source]]} {signed(delta)}
              </Text>
            )}
          </View>
          <Text
            style={{ fontFamily: display, fontSize: 22, color: theme.muted }}
          >
            {signed(amount)}
          </Text>
          <Text
            style={{ fontFamily: display, fontSize: 26, color: theme.text }}
          >
            {life - amount} → {life}
          </Text>
        </View>
      );
    });
}
