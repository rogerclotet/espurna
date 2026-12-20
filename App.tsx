import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentRef,
} from "react";
import {
  ActivityIndicator,
  AppState,
  Switch,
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
import { feedback } from "./src/CounterControls";
import { History } from "./src/History";
import { useKeepAwake } from "expo-keep-awake";
import { GameScreen } from "./src/GameScreen";
import { useFonts } from "expo-font";
import { BlurTargetView } from "expo-blur";
import { BarlowCondensed_700Bold as Barlow } from "@expo-google-fonts/barlow-condensed/700Bold";
import { DMSans_400Regular as DMSans } from "@expo-google-fonts/dm-sans/400Regular";
import { DMSans_700Bold as DMSansBold } from "@expo-google-fonts/dm-sans/700Bold";
import { getLocales } from "expo-localization";
import Storage from "@react-native-async-storage/async-storage";
import { Home } from "./src/Home";
import { CommanderBoard } from "./src/CommanderBoard";
import { Board, boardSeatOrder } from "./src/Board";
import { DiceOverlay } from "./src/DiceOverlay";
import { MatchOptions, type MatchOption } from "./src/MatchOptions";
import { OverlayBackdrop } from "./src/OverlayBackdrop";
import { Icon } from "./src/art";
import { Action, Button, Segments, font, ui } from "./src/ui";
import { languages, strings } from "./src/strings";
import {
  canResume,
  adjustCommander,
  adjustDuel,
  undo,
  commanderColors,
  commanderSeats,
  newCommander,
  type CommanderSeat,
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
    haptics: true,
    mode: "duel",
    commanderLife: 40,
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
function Awake() {
  useKeepAwake(undefined, { suppressDeactivateWarnings: true });
  return null;
}
// Browsers release screen wake locks when the page is hidden.
function MatchWakeLock() {
  const [state, setState] = useState(AppState.currentState);
  useEffect(() => {
    const subscription = AppState.addEventListener("change", setState);
    return () => subscription.remove();
  }, []);
  return state === "active" ? <Awake /> : null;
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
        if (raw) {
          const restored = saved.parse(JSON.parse(raw));
          if (restored.match && !canResume(restored.match)) restored.match = null;
          setData(restored);
        }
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

  const { language, settings, dice } = data;
  const commander = data.match && "mode" in data.match ? data.match : null;
  const match = data.match && "results" in data.match ? data.match : null;
  const isCommander = data.mode === "commander";
  const [target, setTarget] = useState<CommanderSeat | null>(null);
  const rollDice = () => rollForStart({ dice, count: isCommander ? 4 : 2 });
  const system = useColorScheme();
  const theme =
    (data.appearance === "system" ? system : data.appearance) === "dark"
      ? dark
      : light;
  const t = strings[language];
  const duelResult = match ? outcome(match) : undefined;
  const finish = duelResult ?? commander?.winner;
  const playing = data.match !== null;
  const dialogOpen = sheet !== null || finish !== undefined;
  const inlineDialog = Platform.OS !== "web";
  const close = useCallback(() => {
    setSheet((current) => {
      if (current === "options") return { closingOptionsTo: null };
      if (
        current &&
        typeof current === "object" &&
        "closingOptionsTo" in current
      )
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
    if (Platform.OS !== "android" || (!playing && !dialogOpen)) return;
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        if (target !== null) setTarget(null);
        else if (!dialogOpen) setSheet("leave");
        else if (finish === undefined) close();
        return true;
      },
    );
    return () => subscription.remove();
  }, [playing, dialogOpen, finish, close, target]);
  function adjust(seat: Seat, delta: number) {
    if (!match || finish !== undefined) return;
    if (match.life[seat] > 0 && match.life[seat] + delta <= 0)
      setSheet({ zero: seat });
    feedback(data.haptics, Math.abs(delta) > 1);
    const at = Date.now();
    setData((prev) =>
      prev.match && "results" in prev.match
        ? { ...prev, match: adjustDuel(prev.match, seat, delta, at) }
        : prev,
    );
  }
  function undoLast() {
    feedback(data.haptics);
    setData((prev) =>
      prev.match ? { ...prev, match: undo(prev.match) } : prev,
    );
  }
  function report(result: Result) {
    setData((prev) =>
      prev.match && "results" in prev.match
        ? { ...prev, match: record(prev.match, result) }
        : prev,
    );
    close();
  }
  function start(roll: DiceRoll | null) {
    Keyboard.dismiss();
    setBoardRevision((n) => n + 1);
    setData({
      ...data,
      paused: undefined,
      match: isCommander
        ? newCommander(data.commanderLife)
        : newMatch(settings),
    });
    setSheet(roll ? { roll } : null);
  }
  function resume() {
    const game = data.paused;
    if (!game) return;
    Keyboard.dismiss();
    setData({
      ...data,
      ...("mode" in game
        ? { mode: game.mode, commanderLife: game.startingLife }
        : { mode: "duel", settings: game.settings }),
      match: game,
      paused: undefined,
    });
  }
  function goHome() {
    setTarget(null);
    setData({
      ...data,
      paused: data.match && canResume(data.match) ? data.match : undefined,
      match: null,
    });
    close();
  }
  const zero =
    sheet && typeof sheet === "object" && "zero" in sheet
      ? sheet.zero
      : undefined;
  const roll =
    sheet && typeof sheet === "object" && "roll" in sheet ? sheet.roll : null;
  function playerName(game: Match, seat: Seat) {
    const color = seatColor(game, seat);
    return (
      <Text
        style={{ color: theme === light ? playerTextOnLight[color] : color }}
      >
        {t.colors[color]}
      </Text>
    );
  }
  function resultLabel(game: Match, result: Result) {
    if (result === "draw") return t.draw;
    return (
      <>
        {playerName(game, result)} {t.wins}
      </>
    );
  }
  function commanderLabel(result: CommanderSeat | "draw") {
    if (result === "draw") return t.draw;
    const color = commanderColors[result];
    return (
      <>
        <Text
          style={{ color: theme === light ? playerTextOnLight[color] : color }}
        >
          {t.colors[color]}
        </Text>{" "}
        {t.wins}
      </>
    );
  }
  const title =
    finish !== undefined ? (
      t.finished
    ) : zero !== undefined && match ? (
      <>
        {playerName(match, zero)} {t.zero}
      </>
    ) : sheet === "preferences" ? (
      t.settings
    ) : sheet === "history" ? (
      t.history
    ) : sheet === "result" ? (
      t.result
    ) : sheet === "reset" ? (
      commander ? (
        t.resetCommander
      ) : (
        t.resetAsk
      )
    ) : sheet === "leave" ? (
      t.leaveAsk
    ) : (
      t.options
    );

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
          borderRadius: 28,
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
              style={[ui.title, { color: theme.text, flex: 1 }]}
            >
              {title}
            </Text>
            {finish === undefined && (
              <Button
                accessibilityLabel={t.close}
                glass="regular"
                onPress={close}
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  backgroundColor: theme.panel,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon name="close" color={theme.text} />
              </Button>
            )}
          </View>
          {finish !== undefined ? (
            <>
              <Text style={[ui.label, { color: theme.text, marginBottom: 12 }]}>
                {match && duelResult !== undefined
                  ? resultLabel(match, duelResult)
                  : commanderLabel(finish)}
                {match && settings.bestOf === 3
                  ? "   " + score(match, 0) + " - " + score(match, 1)
                  : ""}
              </Text>
              <Action primary label={t.rematch} onPress={() => start(null)} />
              <Action label={t.goHome} onPress={goHome} />
            </>
          ) : sheet === "history" && data.match ? (
            <History game={data.match} language={language} />
          ) : sheet === "preferences" ? (
            <>
              <Text style={[ui.caption, { color: theme.muted }]}>
                {t.startingDice}
              </Text>
              <Segments
                options={diceModes}
                selected={dice}
                label={(mode) => (mode === "d20" ? "D20" : mode)}
                onChange={(dice) => setData((prev) => ({ ...prev, dice }))}
              />
              <Text style={[ui.caption, { color: theme.muted, marginTop: 12 }]}>
                {t.appearance}
              </Text>
              <Segments
                options={appearances}
                selected={data.appearance}
                label={(appearance) => t[appearance]}
                onChange={(appearance) =>
                  setData((prev) => ({ ...prev, appearance }))
                }
              />
              <Text style={[ui.caption, { color: theme.muted, marginTop: 12 }]}>
                {t.lang}
              </Text>
              <Segments
                options={["ca", "es", "en"] as const}
                selected={language}
                label={(code) => languages[code]}
                onChange={(language) =>
                  setData((prev) => ({ ...prev, language }))
                }
              />
              <View style={[ui.between, { marginTop: 10 }]}>
                <Text
                  style={[ui.caption, { color: theme.text, flexShrink: 1 }]}
                >
                  {t.haptics}
                </Text>
                <Switch
                  accessibilityLabel={t.haptics}
                  value={data.haptics}
                  onValueChange={(haptics) =>
                    setData((prev) => ({ ...prev, haptics }))
                  }
                />
              </View>
              <Text style={[ui.caption, { color: theme.muted, marginTop: 16 }]}>
                {t.privacy}
              </Text>
              <Text
                selectable
                style={{ fontFamily: font, lineHeight: 21, color: theme.muted }}
              >
                {t.privacyText}
              </Text>
            </>
          ) : sheet === "result" && commander ? (
            [...commanderSeats, "draw" as const].map((winner) => (
              <Action
                key={winner}
                label={commanderLabel(winner)}
                onPress={() => {
                  setData({ ...data, match: { ...commander, winner } });
                  close();
                }}
              />
            ))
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
                label={t.colors[seatColor(match, other(zero))] + " " + t.wins}
                onPress={() => report(other(zero))}
              />
              <Action label={t.result} onPress={() => setSheet("result")} />
              <Action
                label={t.undo}
                onPress={() => {
                  undoLast();
                  close();
                }}
              />
              <Action label={t.resume} onPress={close} />
            </>
          ) : (
            <>
              <Action
                primary
                label={sheet === "leave" ? t.goHome : t.confirm}
                onPress={() => {
                  if (sheet === "leave") goHome();
                  else if (commander) {
                    setData({
                      ...data,
                      match: newCommander(commander.startingLife),
                    });
                    close();
                  } else if (match) {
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
      canUndo={!!data.match?.history.length}
      onSelect={(option) => {
        if (closingOptions) return;
        if (option === "undo") {
          undoLast();
          close();
          return;
        }
        const next = option === "dice" ? { roll: rollDice() } : option;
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
  const overlay =
    roll && data.match ? (
      <DiceOverlay
        match={data.match}
        roll={roll}
        language={language}
        close={close}
      />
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
        {playing && finish === undefined && <MatchWakeLock />}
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
          {commander ? (
            <CommanderBoard
              game={commander}
              language={language}
              target={target}
              select={setTarget}
              menu={() => setSheet("options")}
              adjust={(seat, delta, source) => {
                if (
                  source !== undefined &&
                  delta < 0 &&
                  !commander.damage[seat][source]
                )
                  return;
                feedback(data.haptics, Math.abs(delta) > 1);
                const at = Date.now();
                setData((prev) =>
                  prev.match && "mode" in prev.match
                    ? {
                        ...prev,
                        match: adjustCommander(
                          prev.match,
                          seat,
                          delta,
                          source,
                          at,
                        ),
                      }
                    : prev,
                );
              }}
            />
          ) : match ? (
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
              key={data.mode}
              commander={isCommander}
              selectCommander={(enabled) =>
                setData({ ...data, mode: enabled ? "commander" : "duel" })
              }
              settings={
                isCommander ? { bestOf: 1, life: data.commanderLife } : settings
              }
              change={(settings) =>
                setData((prev) =>
                  isCommander
                    ? { ...prev, commanderLife: settings.life }
                    : { ...prev, settings },
                )
              }
              resume={data.paused && canResume(data.paused) ? resume : undefined}
              start={() => start(null)}
              startWithDice={() => start(rollDice())}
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
