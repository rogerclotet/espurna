import { PlayerName } from "./PlayerName";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { Icon, Spark, ink, boardBlack } from "./art";
import { Button, Wordmark, display, font, ui } from "./ui";
import { strings, type Language } from "./strings";
import {
  counts,
  palette,
  type Settings,
  type Count,
  type Color,
} from "./match";
import { CommanderGrid, hubPosition } from "./Table";
import { useTheme } from "./theme";

const previewGap = 4;

type Props = {
  language: Language;
  commander: boolean;
  selectCommander: (enabled: boolean) => void;
  settings: Settings;
  change: (s: Settings) => void;
  count: Count;
  setCount: (n: Count) => void;
  names: string[];
  setName: (seat: number, name: string) => void;
  colors: Color[];
  setColors: (colors: Color[]) => void;
  resume?: () => void;
  start: () => void;
  startWithDice: () => void;
  openSettings: () => void;
};

type Picker = "life" | "players" | "length" | number;

export function Home({
  language,
  settings,
  commander,
  selectCommander,
  change,
  count,
  setCount,
  colors,
  setColors,
  names,
  setName,
  resume,
  start,
  startWithDice,
  openSettings,
}: Props) {
  const theme = useTheme(),
    t = strings[language];
  const [picker, setPicker] = useState<Picker | null>(null);
  const [draft, setDraft] = useState("");
  const valid = /^\d{1,3}$/.test(draft) && Number(draft) > 0;
  const close = () => setPicker(null);
  const label = { ...ui.caption, color: theme.text };
  const panel = { ...ui.action, backgroundColor: theme.panel };
  const length = (n: number) => (n === 1 ? t.bo1 : t.bo3);
  const players = (n: number) => n + " " + t.players;
  function applyName(seat: number) {
    setName(seat, draft.trim());
    close();
  }
  function tile(seat: number, size: number, edge?: "left" | "right") {
    return (
      <Button
        accessibilityLabel={
          t.color +
          " " +
          (seat + 1) +
          ", " +
          t.colors[colors[seat]] +
          (names[seat] ? ", " + names[seat] : "")
        }
        onPress={() => {
          setDraft(names[seat] ?? "");
          setPicker(seat);
        }}
        style={{
          flex: 1,
          borderRadius: 17,
          backgroundColor: colors[seat],
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <PlayerName name={names[seat]} edge={edge} preview />
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          style={{
            fontFamily: display,
            fontSize: size,
            lineHeight: size * 1.1,
            color: ink,
          }}
        >
          {settings.life}
        </Text>
      </Button>
    );
  }
  function selector(key: "length" | "players" | "life", value: string) {
    return (
      <Button
        accessibilityLabel={key === "players" ? value : t[key] + ", " + value}
        onPress={() => {
          setDraft("");
          setPicker(key);
        }}
        style={{ ...panel, flex: 1, gap: 6, paddingHorizontal: 6 }}
      >
        <Icon
          name={
            key === "life" ? "heart" : key === "players" ? "users" : "trophy"
          }
          color={theme.text}
          size={19}
        />
        <Text style={[label, { flexShrink: 1, textAlign: "center" }]}>
          {value}
        </Text>
        <Icon name="down" color={theme.muted} size={15} />
      </Button>
    );
  }
  function chooseLife(life: number) {
    change({ ...settings, life });
    close();
  }
  function choice(
    value: string,
    selected: boolean,
    press: () => void,
    color?: Color,
  ) {
    return (
      <Button
        key={value}
        accessibilityLabel={value}
        aria-selected={selected}
        onPress={() => {
          press();
          close();
        }}
        style={{
          ...panel,
          flex: 1,
          paddingHorizontal: 3,
          backgroundColor: color ?? (selected ? theme.primary : theme.panel),
        }}
      >
        {color ? (
          selected ? (
            <Icon name="check" color={ink} />
          ) : null
        ) : (
          <Text
            style={[label, { color: selected ? theme.onPrimary : theme.text }]}
          >
            {value}
          </Text>
        )}
      </Button>
    );
  }
  return (
    <>
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          alignItems: "center",
          paddingHorizontal: 18,
          paddingVertical: 12,
        }}
      >
        <View
          style={{
            width: "100%",
            maxWidth: 480,
            maxHeight: 940,
            flexGrow: 1,
            marginVertical: "auto",
            gap: 14,
          }}
        >
          <View style={ui.between}>
            <Wordmark label={t.home} />
            <Button
              accessibilityLabel={t.settings}
              onPress={openSettings}
              style={{
                ...panel,
                width: 44,
                minHeight: 44,
                paddingHorizontal: 0,
              }}
            >
              <Icon name="settings" color={theme.text} size={21} />
            </Button>
          </View>
          <Button
            accessibilityRole="switch"
            accessibilityLabel="Commander"
            aria-checked={commander}
            onPress={() => selectCommander(!commander)}
            style={{ ...panel, paddingHorizontal: 16 }}
          >
            <Icon name="crown" color={theme.text} size={19} />
            <Text style={[ui.label, { flex: 1, color: theme.text }]}>
              Commander
            </Text>
            <View
              style={[
                styles.track,
                {
                  backgroundColor: commander ? theme.primary : theme.muted,
                  alignItems: commander ? "flex-end" : "flex-start",
                },
              ]}
            >
              <View
                style={[styles.thumb, { backgroundColor: theme.background }]}
              />
            </View>
          </Button>
          <View style={styles.preview}>
            {commander ? (
              <CommanderGrid
                count={count}
                gap={previewGap}
                render={(seat, w, h, _direction, edge) =>
                  tile(seat, Math.min(78, w * 0.47, h * 0.65), edge)
                }
              />
            ) : (
              <>
                <View style={{ flex: 1, transform: [{ rotate: "180deg" }] }}>
                  {tile(1, 80)}
                </View>
                {tile(0, 80)}
              </>
            )}
            <View pointerEvents="none" style={styles.hubLayer}>
              <View
                style={[
                  styles.hub,
                  { top: hubPosition(commander ? count : 2) },
                ]}
              >
                <Spark size={30} color="#FFF3D6" />
              </View>
            </View>
          </View>
          <View style={ui.row}>
            {commander
              ? selector("players", players(count))
              : selector("length", length(settings.bestOf))}
            {selector("life", settings.life + " " + t.unit)}
          </View>
          <View>
            {resume && (
              <Button onPress={resume} style={{ ...panel, marginBottom: 10 }}>
                <Text style={label}>{t.continueMatch}</Text>
              </Button>
            )}
            <Button
              onPress={startWithDice}
              style={{
                ...ui.action,
                backgroundColor: theme.primary,
                minHeight: 56,
              }}
            >
              <Icon name="dice" color={theme.onPrimary} />
              <Text style={[ui.label, { color: theme.onPrimary }]}>
                {t.startWithDice}
              </Text>
            </Button>
            <Button onPress={start} style={ui.action}>
              <Text style={[label, { color: theme.primary }]}>{t.start}</Text>
            </Button>
          </View>
        </View>
      </ScrollView>
      {picker !== null && (
        <Modal transparent animationType="fade" onRequestClose={close}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.overlay}
          >
            <Pressable
              accessible={false}
              onPress={close}
              style={StyleSheet.absoluteFill}
            />
            <SafeAreaView
              edges={["bottom"]}
              style={[styles.sheet, { backgroundColor: theme.background }]}
            >
              <View style={ui.between}>
                <Text style={[ui.title, { color: theme.text, flexShrink: 1 }]}>
                  {typeof picker === "number"
                    ? t.player + " " + (picker + 1)
                    : picker === "players"
                      ? t.playerCount
                      : t[picker]}
                </Text>
                <Button
                  accessibilityLabel={t.close}
                  onPress={close}
                  style={{ ...panel, minHeight: 44 }}
                >
                  <Icon name="close" color={theme.text} size={20} />
                </Button>
              </View>
              {typeof picker === "number" ? (
                <>
                  <View style={ui.row}>
                    <TextInput
                      accessibilityLabel={t.playerName}
                      placeholder={t.playerName}
                      placeholderTextColor={theme.muted}
                      value={draft}
                      onChangeText={setDraft}
                      onSubmitEditing={() => applyName(picker)}
                      returnKeyType="done"
                      autoCorrect={false}
                      style={[
                        styles.input,
                        { borderColor: theme.line, color: theme.text },
                      ]}
                    />
                    <Button
                      style={{ ...panel, backgroundColor: theme.primary }}
                      onPress={() => applyName(picker)}
                    >
                      <Text style={[label, { color: theme.onPrimary }]}>
                        {t.apply}
                      </Text>
                    </Button>
                  </View>
                  <Text style={label}>{t.color}</Text>
                  {[0, 4].map((offset) => (
                    <View key={offset} style={ui.row}>
                      {palette.slice(offset, offset + 4).map((color) =>
                        choice(
                          t.colors[color],
                          colors[picker] === color,
                          () => {
                            const next = [...colors],
                              other = colors.indexOf(color);
                            next[other] = colors[picker];
                            next[picker] = color;
                            setName(picker, draft.trim());
                            setColors(next);
                          },
                          color,
                        ),
                      )}
                    </View>
                  ))}
                </>
              ) : (
                <View style={ui.row}>
                  {picker === "players"
                    ? counts.map((n) =>
                        choice(String(n), count === n, () => setCount(n)),
                      )
                    : picker === "length"
                      ? ([1, 3] as const).map((bestOf) =>
                          choice(
                            length(bestOf),
                            settings.bestOf === bestOf,
                            () => change({ ...settings, bestOf }),
                          ),
                        )
                      : [20, 25, 30, 40].map((n) =>
                          choice(String(n), settings.life === n, () =>
                            change({ ...settings, life: n }),
                          ),
                        )}
                </View>
              )}
              {picker === "life" && (
                <>
                  <View style={ui.row}>
                    <TextInput
                      accessibilityLabel={t.life}
                      placeholder={t.custom}
                      placeholderTextColor={theme.muted}
                      keyboardType="number-pad"
                      maxLength={3}
                      value={draft}
                      onChangeText={setDraft}
                      onSubmitEditing={() => valid && chooseLife(Number(draft))}
                      style={[
                        styles.input,
                        { borderColor: theme.line, color: theme.text },
                      ]}
                    />
                    <Button
                      disabled={!valid}
                      style={{ ...panel, backgroundColor: theme.primary }}
                      onPress={() => chooseLife(Number(draft))}
                    >
                      <Text style={[label, { color: theme.onPrimary }]}>
                        {t.apply}
                      </Text>
                    </Button>
                  </View>
                  {!!draft && !valid && (
                    <Text
                      accessibilityRole="alert"
                      style={{ color: theme.error }}
                    >
                      {t.invalid}
                    </Text>
                  )}
                </>
              )}
            </SafeAreaView>
          </KeyboardAvoidingView>
        </Modal>
      )}
    </>
  );
}
const styles = StyleSheet.create({
  input: {
    fontFamily: font,
    fontSize: 17,
    flex: 1,
    minWidth: 0,
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    minHeight: 50,
  },
  track: { width: 46, padding: 3, borderRadius: 14 },
  thumb: { width: 21, height: 21, borderRadius: 11 },
  preview: {
    flexGrow: 1,
    minHeight: 255,
    backgroundColor: boardBlack,
    borderRadius: 21,
    padding: previewGap,
    gap: previewGap,
    marginHorizontal: 4,
  },
  // CommanderGrid measures seat fractions from the midpoint of each gutter.
  hubLayer: {
    position: "absolute",
    inset: previewGap / 2,
  },
  hub: {
    position: "absolute",
    left: "50%",
    marginLeft: -20,
    marginTop: -20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: boardBlack,
    alignItems: "center",
    justifyContent: "center",
  },
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "center",
    backgroundColor: "#190F1D66",
  },
  sheet: {
    width: "100%",
    maxWidth: 520,
    padding: 20,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    gap: 16,
  },
});
