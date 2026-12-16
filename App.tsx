import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentRef,
} from "react";
import {
  ActivityIndicator,
  useColorScheme,
  BackHandler,
  Keyboard,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { GameScreen } from "./src/GameScreen";
import { useFonts } from "expo-font";
import { BlurTargetView } from "expo-blur";
import { BarlowCondensed_700Bold as Barlow } from "@expo-google-fonts/barlow-condensed/700Bold";
import { DMSans_400Regular as DMSans } from "@expo-google-fonts/dm-sans/400Regular";
import { DMSans_700Bold as DMSansBold } from "@expo-google-fonts/dm-sans/700Bold";
import { getLocales } from "expo-localization";
import Storage from "@react-native-async-storage/async-storage";
import { Home } from "./src/Home";
import { Board, boardSeatOrder } from "./src/Board";
import { DiceOverlay } from "./src/DiceOverlay";
import { MatchOptions, type MatchOption } from "./src/MatchOptions";
import { OverlayBackdrop } from "./src/OverlayBackdrop";
import { Icon } from "./src/art";
import { Action, Button, font, ui } from "./src/ui";
import { languages, strings } from "./src/strings";
import {
  appearances,
  diceModes,
  newMatch,
  other,
  outcome,
  record,
  resetLife,
  rollForStart,
  seatColor,
  saved,
  score,
  type Match,
  type Saved,
  type Seat,
  type Result,
  type DiceRoll,
} from "./src/match";

import { Theme, light, dark, playerTextOnLight } from "./src/theme";

type MatchSheet = Exclude<MatchOption, "dice"> | { roll: DiceRoll };
type Sheet =
  | "options"
  | MatchSheet
  | { zero: Seat }
  | { closingOptionsTo: MatchSheet | null }
  | null;
const key = "espurna.duel.v1";
function initial(): Saved {
  const code = getLocales()[0]?.languageCode;
  return {
    settings: { life: 20, bestOf: 1 },
    appearance: "system",
    dice: "d20",
    language: code === "ca" || code === "es" ? code : "en",
    match: null,
  };
}
export default function App() {
  return (
    <SafeAreaProvider>
      <Counter />
    </SafeAreaProvider>
  );
}
function Counter() {
  const [data, setData] = useState(initial);
  const [ready, setReady] = useState(false);
  const [readFailed, setReadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [writeFailed, setWriteFailed] = useState(false);
  const writes = useRef(Promise.resolve());
  const screenBlurTarget = useRef<ComponentRef<typeof BlurTargetView>>(null);
  const [boardRevision, setBoardRevision] = useState(0);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [fontsLoaded, fontError] = useFonts({ Barlow, DMSans, DMSansBold });
  useEffect(() => {
    let active = true;
    async function restore() {
      try {
        const raw = await Storage.getItem(key);
        if (!active) return;
        if (raw) setData(saved.parse(JSON.parse(raw)));
        setReady(true);
      } catch {
        if (active) setReadFailed(true);
      }
    }
    void restore();
    return () => {
      active = false;
    };
  }, [attempt]);
  useEffect(() => {
    if (!ready) return;
    writes.current = writes.current
      .then(() => Storage.setItem(key, JSON.stringify(data)))
      .then(() => setWriteFailed(false))
      .catch(() => setWriteFailed(true));
  }, [data, ready]);

  const { match, language, settings, dice } = data;
  const system = useColorScheme();
  const theme =
    (data.appearance === "system" ? system : data.appearance) === "dark"
      ? dark
      : light;
  const t = strings[language];
  const finish = match ? outcome(match) : undefined;
  const playing = match !== null;
  const dialogOpen = sheet !== null || finish !== undefined;
  const inlineDialog = Platform.OS !== "web";
  const close = useCallback(() => {
    setSheet((current) => {
      if (current === "options") return { closingOptionsTo: null };
      if (current && typeof current === "object" && "closingOptionsTo" in current)
        return current;
      return playing && current === "preferences" ? "options" : null;
    });
  }, [playing]);
  const finishClosingOptions = useCallback(() => {
    setSheet((current) =>
      current && typeof current === "object" && "closingOptionsTo" in current
        ? current.closingOptionsTo
        : current,
    );
  }, []);
  useEffect(() => {
    if (!inlineDialog || !dialogOpen) return;
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        if (finish === undefined) close();
        return true;
      },
    );
    return () => subscription.remove();
  }, [inlineDialog, dialogOpen, finish, close]);
  function adjust(seat: Seat, delta: number) {
    if (!match || finish !== undefined) return;
    if (match.life[seat] > 0 && match.life[seat] + delta <= 0)
      setSheet({ zero: seat });
    setData((prev) => {
      if (!prev.match) return prev;
      const life: [number, number] = [...prev.match.life];
      life[seat] += delta;
      return { ...prev, match: { ...prev.match, life } };
    });
  }
  function report(result: Result) {
    setData((prev) =>
      prev.match ? { ...prev, match: record(prev.match, result) } : prev,
    );
    close();
  }
  function start(roll: DiceRoll | null) {
    Keyboard.dismiss();
    setBoardRevision((n) => n + 1);
    setData({ ...data, match: newMatch(settings) });
    setSheet(roll ? { roll } : null);
  }
  function goHome() {
    setData({ ...data, match: null });
    close();
  }
  const zero =
    sheet && typeof sheet === "object" && "zero" in sheet ? sheet.zero : undefined;
  const roll =
    sheet && typeof sheet === "object" && "roll" in sheet ? sheet.roll : null;
  function playerName(game: Match, seat: Seat, onLight = theme === light) {
    const color = seatColor(game, seat);
    return (
      <Text style={{ color: onLight ? playerTextOnLight[color] : color }}>
        {t.colors[color]}
      </Text>
    );
  }
  function resultLabel(game: Match, result: Result, onLight?: boolean) {
    if (result === "draw") return t.draw;
    return (
      <>
        {playerName(game, result, onLight)} {t.wins}
      </>
    );
  }
  const title =
    finish !== undefined
      ? t.finished
      : zero !== undefined && match ? (
          <>{playerName(match, zero)} {t.zero}</>
        ) : sheet === "preferences"
          ? t.settings
          : sheet === "result"
            ? t.result
            : sheet === "reset"
              ? t.resetAsk
              : sheet === "leave"
                ? t.leaveAsk
                : t.options;

  if (!ready || (!fontsLoaded && !fontError))
    return (
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: theme.background,
          justifyContent: "center",
          padding: 24,
        }}
      >
        {readFailed ? (
          <>
            <Text style={{ color: theme.text }}>{t.loadError}</Text>
            <Action
              label={t.retry}
              onPress={() => {
                setReadFailed(false);
                setAttempt(attempt + 1);
              }}
            />
            <Action
              label={t.goHome}
              onPress={() => {
                setData(initial());
                setReady(true);
              }}
            />
          </>
        ) : (
          <ActivityIndicator color={theme.text} />
        )}
      </SafeAreaView>
    );
  const closingOptions =
    sheet !== null && typeof sheet === "object" && "closingOptionsTo" in sheet;
  const matchOptionsOpen =
    (sheet === "options" || closingOptions) && finish === undefined;
  const sheetDialog = dialogOpen && !matchOptionsOpen && !roll && (
    <SafeAreaView
      pointerEvents="box-none"
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 18,
      }}
    >
      <View
        style={{
          maxHeight: "94%",
          width: "100%",
          maxWidth: 420,
          backgroundColor: theme.background,
          borderRadius: 24,
          padding: 22,
        }}
      >
        <ScrollView
          contentContainerStyle={{ gap: 10 }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={{ ...ui.between, marginBottom: 8 }}>
            <Text
              accessibilityRole="header"
              style={[
                ui.title,
                { color: theme.text, fontSize: 35, lineHeight: 40, flex: 1 },
              ]}
            >
              {title}
            </Text>
            {finish === undefined && (
              <Button
                accessibilityLabel={t.close}
                onPress={close}
                style={{
                  width: 44,
                  height: 44,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon name="close" color={theme.text} />
              </Button>
            )}
          </View>
          {finish !== undefined && match ? (
            <>
              <Text style={[ui.label, { color: theme.text, marginBottom: 12 }]}>
                {resultLabel(match, finish)}
                {settings.bestOf === 3
                  ? "   " + score(match, 0) + " - " + score(match, 1)
                  : ""}
              </Text>
              <Action primary label={t.rematch} onPress={() => start(null)} />
              <Action label={t.goHome} onPress={goHome} />
            </>
          ) : sheet === "preferences" ? (
            <>
              <Text style={[ui.caption, { color: theme.muted }]}>
                {t.startingDice}
              </Text>
              <View style={[ui.row, { alignItems: "stretch" }]}>
                {diceModes.map((mode) => (
                  <View key={mode} style={{ flex: 1 }}>
                    <Action
                      selected={dice === mode}
                      label={mode === "d20" ? "D20" : mode}
                      onPress={() => setData((prev) => ({ ...prev, dice: mode }))}
                    />
                  </View>
                ))}
              </View>
              <Text style={[ui.caption, { color: theme.muted, marginTop: 12 }]}>
                {t.appearance}
              </Text>
              {appearances.map((appearance) => (
                <Action
                  key={appearance}
                  selected={data.appearance === appearance}
                  label={t[appearance]}
                  onPress={() => setData((prev) => ({ ...prev, appearance }))}
                />
              ))}
              <Text style={[ui.caption, { color: theme.muted, marginTop: 12 }]}>
                {t.lang}
              </Text>
              {(["ca", "es", "en"] as const).map((code) => (
                <Action
                  key={code}
                  selected={language === code}
                  label={languages[code]}
                  onPress={() =>
                    setData((prev) => ({ ...prev, language: code }))
                  }
                />
              ))}
              <Text style={[ui.caption, { color: theme.muted, marginTop: 16 }]}>
                {t.privacy}
              </Text>
              <Text selectable style={{ fontFamily: font, color: theme.text }}>
                {t.privacyText}
              </Text>
            </>
          ) : sheet === "result" && match ? (
            ([...boardSeatOrder, "draw"] as const).map((r) => (
              <Action
                key={r}
                label={resultLabel(match, r)}
                onPress={() => report(r)}
              />
            ))
          ) : zero !== undefined && match ? (
            <>
              <Action
                primary
                label={resultLabel(match, other(zero), true)}
                onPress={() => report(other(zero))}
              />
              <Action label={t.result} onPress={() => setSheet("result")} />
              <Action label={t.resume} onPress={close} />
            </>
          ) : (
            <>
              <Action
                primary
                label={sheet === "leave" ? t.goHome : t.confirm}
                onPress={() => {
                  if (sheet === "leave") goHome();
                  else if (match) {
                    setBoardRevision((n) => n + 1);
                    setData({ ...data, match: resetLife(match) });
                    close();
                  }
                }}
              />
              <Action label={t.cancel} onPress={close} />
            </>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
  const dialog = matchOptionsOpen ? (
    <MatchOptions
      language={language}
      closing={closingOptions}
      onSelect={(option) => {
        const next = option === "dice" ? { roll: rollForStart({ dice }) } : option;
        setSheet((current) =>
          current === "options" ? { closingOptionsTo: next } : current,
        );
      }}
      onClose={close}
      onClosed={finishClosingOptions}
    />
  ) : (
    sheetDialog
  );
  const overlay = roll && match ? (
    <DiceOverlay match={match} roll={roll} language={language} close={close} />
  ) : (
    <OverlayBackdrop
      blurTarget={screenBlurTarget}
      onDismiss={finish === undefined ? close : undefined}
    >
      {dialog}
    </OverlayBackdrop>
  );
  return (
    <Theme.Provider value={theme}>
      <GameScreen playing={playing}>
        {writeFailed && (
          <Text
            accessibilityRole="alert"
            style={{ backgroundColor: theme.background, color: theme.text }}
          >
            {t.saveError}
          </Text>
        )}
        <BlurTargetView
          ref={screenBlurTarget}
          style={{ flex: 1 }}
          accessibilityElementsHidden={dialogOpen}
          importantForAccessibility={
            dialogOpen ? "no-hide-descendants" : "auto"
          }
        >
          {match ? (
            <Board
              key={`${boardRevision}-${match.results.length}`}
              match={match}
              language={language}
              adjust={adjust}
              menu={() => setSheet("options")}
            />
          ) : (
            <Home
              language={language}
              settings={settings}
              change={(settings) => setData((prev) => ({ ...prev, settings }))}
              start={() => start(null)}
              startWithDice={() => start(rollForStart({ dice }))}
              openSettings={() => {
                Keyboard.dismiss();
                setSheet("preferences");
              }}
            />
          )}
        </BlurTargetView>
        {dialogOpen &&
          (inlineDialog ? (
            <View style={StyleSheet.absoluteFill} accessibilityViewIsModal>
              {overlay}
            </View>
          ) : (
            <Modal
              transparent
              onRequestClose={finish === undefined ? close : undefined}
            >
              {overlay}
            </Modal>
          ))}
      </GameScreen>
    </Theme.Provider>
  );
}
