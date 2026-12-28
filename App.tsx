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
import type { StatusControls } from "./src/PlayerStatus";
import { Adventure, type AdventureState } from "./src/Adventure";
import {
  assignRole,
  venture,
  type Role,
  type CommanderMatch,
} from "./src/match";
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
  adjustStatus,
  poisonLimit,
  adjustDuel,
  randomColors,
  commanderSeats,
  newCommander,
  type CommanderSeat,
  appearances,
  diceModes,
  newMatch,
  other,
  outcome,
  record,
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

type MatchSheet = MatchOption | { roll: DiceRoll; showHelp: boolean };
type Sheet =
  | "options"
  | MatchSheet
  | { loser: Seat; reason: "zero" | "poisoned" }
  | { closingOptionsTo: MatchSheet | null }
  | null;
const key = "espurna.duel.v1";
function initial(): Saved {
  const code = getLocales()[0]?.languageCode;
  return {
    helpSeen: [],
    haptics: true,
    mode: "duel",
    lifeByCount: {},
    count: 4,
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
export function Counter({
  snapshot,
}: {
  snapshot?: { data: Saved; sheet: Sheet };
}) {
  const [data, setData] = useState(snapshot?.data ?? initial);
  const [ready, setReady] = useState(!!snapshot);
  const [readFailed, setReadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [writeFailed, setWriteFailed] = useState(false);
  const writes = useRef(Promise.resolve());
  const screenBlurTarget = useRef<ComponentRef<typeof BlurTargetView>>(null);
  const [boardRevision, setBoardRevision] = useState(0);
  const [sheet, setSheet] = useState<Sheet>(snapshot?.sheet ?? null);
  const [fontsLoaded, fontError] = useFonts({ Barlow, DMSans, DMSansBold });
  useEffect(() => {
    if (snapshot) return;
    let active = true;
    async function restore() {
      try {
        const raw = await Storage.getItem(key);
        if (!active) return;
        if (raw) {
          const restored = saved.parse(JSON.parse(raw));
          if (restored.match && !canResume(restored.match))
            restored.match = null;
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
  }, [attempt, snapshot]);
  useEffect(() => {
    if (!ready || snapshot) return;
    writes.current = writes.current
      .then(() => Storage.setItem(key, JSON.stringify(data)))
      .then(() => setWriteFailed(false))
      .catch(() => setWriteFailed(true));
  }, [data, ready, snapshot]);

  const { language, settings, dice } = data;
  const commander = data.match && "mode" in data.match ? data.match : null;
  const match = data.match && "results" in data.match ? data.match : null;
  const commanderLife = data.lifeByCount[data.count] ?? 40;
  const isCommander = data.mode === "commander";
  const [adventure, setAdventure] = useState<AdventureState | null>(null);
  function updateCommander(change: (game: CommanderMatch) => CommanderMatch) {
    feedback(data.haptics, false);
    setData((prev) =>
      prev.match && "mode" in prev.match
        ? { ...prev, match: change(prev.match) }
        : prev,
    );
  }
  function transfer(kind: Role, seat: CommanderSeat | null) {
    const at = Date.now();
    updateCommander((game) => assignRole(game, kind, seat, at));
    setAdventure(
      kind === "initiative" && seat !== null ? { kind, seat } : null,
    );
  }
  const [target, setTarget] = useState<CommanderSeat | null>(null);
  const [statusSeat, setStatusSeat] = useState<CommanderSeat | null>(null);
  const [colors, setColors] = useState(randomColors);
  const rollDice = () =>
    rollForStart({ dice, count: isCommander ? data.count : 2 });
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
      if (
        current &&
        typeof current === "object" &&
        "roll" in current &&
        current.showHelp
      )
        return "help";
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
        if (adventure) setAdventure(null);
        else if (statusSeat !== null && !dialogOpen) setStatusSeat(null);
        else if (target !== null) setTarget(null);
        else if (!dialogOpen) setSheet("leave");
        else if (finish === undefined) close();
        return true;
      },
    );
    return () => subscription.remove();
  }, [playing, dialogOpen, finish, close, target, statusSeat, adventure]);
  const statusControls: StatusControls = {
    editing: statusSeat,
    select: setStatusSeat,
    adjust(seat, counter, direction) {
      if (!data.match || finish !== undefined) return;
      if (
        match &&
        (seat === 0 || seat === 1) &&
        counter === "poison" &&
        direction === 1 &&
        match.status[seat].poison === poisonLimit - 1
      ) {
        setSheet({ loser: seat, reason: "poisoned" });
      }
      feedback(data.haptics, false);
      setData((prev) =>
        prev.match
          ? {
              ...prev,
              match: adjustStatus(prev.match, seat, counter, direction),
            }
          : prev,
      );
    },
  };
  function openOptions() {
    setStatusSeat(null);
    setSheet("options");
  }
  function adjust(seat: Seat, delta: number) {
    if (!match || finish !== undefined) return;
    if (match.life[seat] > 0 && match.life[seat] + delta <= 0)
      setSheet({ loser: seat, reason: "zero" });
    feedback(data.haptics, Math.abs(delta) > 1);
    const at = Date.now();
    setData((prev) =>
      prev.match && "results" in prev.match
        ? { ...prev, match: adjustDuel(prev.match, seat, delta, at) }
        : prev,
    );
  }
  function report(result: Result) {
    setStatusSeat(null);
    setData((prev) =>
      prev.match && "results" in prev.match
        ? { ...prev, match: record(prev.match, result) }
        : prev,
    );
    close();
  }
  function start(roll: DiceRoll | null) {
    Keyboard.dismiss();
    setStatusSeat(null);
    const names = data.match ? data.match.names : data.names;
    const showHelp = !data.helpSeen.includes(data.mode);
    setBoardRevision((n) => n + 1);
    setData({
      ...data,
      helpSeen: showHelp ? [...data.helpSeen, data.mode] : data.helpSeen,
      paused: undefined,
      match: isCommander
        ? newCommander(
            commanderLife,
            data.count,
            commander?.colors ?? colors,
            names,
          )
        : newMatch(
            settings,
            match ? [seatColor(match, 0), seatColor(match, 1)] : colors,
            names,
          ),
    });
    setSheet(roll ? { roll, showHelp } : showHelp ? "help" : null);
  }
  function resume() {
    const game = data.paused;
    if (!game) return;
    Keyboard.dismiss();
    setData({
      ...data,
      names: "mode" in game === isCommander ? data.names : undefined,
      ...("mode" in game
        ? {
            mode: game.mode,
            lifeByCount: {
              ...data.lifeByCount,
              [game.life.length]: game.startingLife,
            },
            count: game.life.length as Saved["count"],
          }
        : { mode: "duel", settings: game.settings }),
      match: game,
      paused: undefined,
    });
  }
  function goHome() {
    setColors(randomColors());
    setTarget(null);
    setData({
      ...data,
      paused: data.match && canResume(data.match) ? data.match : undefined,
      match: null,
    });
    close();
  }
  const loss =
    sheet && typeof sheet === "object" && "loser" in sheet ? sheet : undefined;
  const roll =
    sheet && typeof sheet === "object" && "roll" in sheet ? sheet.roll : null;
  function playerName(game: Match, seat: Seat) {
    const color = seatColor(game, seat);
    return (
      <Text
        style={{ color: theme === light ? playerTextOnLight[color] : color }}
      >
        {game.names?.[seat] || t.colors[color]}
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
    const color = commander!.colors[result];
    return (
      <>
        <Text
          style={{ color: theme === light ? playerTextOnLight[color] : color }}
        >
          {commander!.names?.[result] || t.colors[color]}
        </Text>{" "}
        {t.wins}
      </>
    );
  }
  const title =
    finish !== undefined ? (
      t.finished
    ) : loss && match ? (
      <>
        {playerName(match, loss.loser)} {t[loss.reason]}
      </>
    ) : sheet === "preferences" ? (
      t.settings
    ) : sheet === "help" ? (
      t.guide
    ) : sheet === "history" ? (
      t.history
    ) : sheet === "result" ? (
      t.result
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
          ) : sheet === "help" ? (
            <>
              {(
                [
                  "swipe",
                  "life",
                  ...(commander ? ["damage" as const] : []),
                  "menu",
                ] as const
              ).map((item) => (
                <View
                  key={item}
                  style={{
                    ...ui.row,
                    alignItems: "flex-start",
                    gap: 14,
                    paddingBottom: 8,
                  }}
                >
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 20,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor:
                        item === "swipe" ? theme.selected : theme.panel,
                    }}
                  >
                    <Icon
                      name={
                        (
                          {
                            swipe: "swipe",
                            life: "plus",
                            damage: "crown",
                            menu: "help",
                          } as const
                        )[item]
                      }
                      color={theme.text}
                    />
                  </View>
                  <View style={{ flex: 1, gap: 3 }}>
                    <Text style={[ui.label, { color: theme.text }]}>
                      {t.tips[item].title}
                    </Text>
                    <Text
                      style={{
                        fontFamily: font,
                        fontSize: 15,
                        lineHeight: 21,
                        color: theme.muted,
                      }}
                    >
                      {t.tips[item].body}
                      {item === "swipe" && commander ? " " + t.taxes : ""}
                    </Text>
                  </View>
                </View>
              ))}
              <Action primary label={t.gotIt} onPress={close} />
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
            [
              ...commanderSeats.slice(0, commander.life.length),
              "draw" as const,
            ].map((winner) => (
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
          ) : loss && match ? (
            <>
              <Action
                primary
                label={
                  (match.names?.[other(loss.loser)] ||
                    t.colors[seatColor(match, other(loss.loser))]) +
                  " " +
                  t.wins
                }
                onPress={() => report(other(loss.loser))}
              />
              <Action label={t.result} onPress={() => setSheet("result")} />
              <Action label={t.resume} onPress={close} />
            </>
          ) : (
            <>
              <Action primary label={t.goHome} onPress={goHome} />
              <Action label={t.cancel} onPress={close} />
            </>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
  const dialog = matchOptionsOpen ? (
    <MatchOptions
      mechanic={
        commander
          ? (kind) => {
              setSheet(null);
              setTarget(null);
              setAdventure({ kind });
            }
          : undefined
      }
      language={language}
      closing={closingOptions}
      onSelect={(option) => {
        if (closingOptions) return;
        setSheet((current) =>
          current === "options" ? { closingOptionsTo: option } : current,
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
          accessibilityElementsHidden={dialogOpen || !!adventure}
          aria-hidden={!!adventure}
          importantForAccessibility={
            dialogOpen || adventure ? "no-hide-descendants" : "auto"
          }
        >
          {commander ? (
            <CommanderBoard
              open={(kind, seat) => {
                setStatusSeat(null);
                setAdventure({ kind, seat });
              }}
              transfer={transfer}
              game={commander}
              language={language}
              target={target}
              select={(seat) => {
                setStatusSeat(null);
                setTarget(seat);
              }}
              status={statusControls}
              menu={openOptions}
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
              status={statusControls}
              menu={openOptions}
            />
          ) : (
            <Home
              language={language}
              count={data.count}
              setCount={(count) => setData({ ...data, count })}
              colors={colors}
              setColors={setColors}
              names={data.names ?? []}
              setName={(seat, name) =>
                setData((prev) => {
                  const names = commanderSeats.map((id) =>
                    id === seat ? name : (prev.names?.[id] ?? ""),
                  );
                  return { ...prev, names };
                })
              }
              commander={isCommander}
              selectCommander={(enabled) =>
                setData({
                  ...data,
                  mode: enabled ? "commander" : "duel",
                  names: undefined,
                })
              }
              settings={
                isCommander ? { bestOf: 1, life: commanderLife } : settings
              }
              change={(settings) =>
                setData((prev) =>
                  isCommander
                    ? {
                        ...prev,
                        lifeByCount: {
                          ...prev.lifeByCount,
                          [prev.count]: settings.life,
                        },
                      }
                    : { ...prev, settings },
                )
              }
              resume={
                data.paused && canResume(data.paused) ? resume : undefined
              }
              start={() => start(null)}
              startWithDice={() => start(rollDice())}
              openSettings={() => {
                Keyboard.dismiss();
                setSheet("preferences");
              }}
            />
          )}
        </BlurTargetView>
        {commander && adventure && (
          <Adventure
            game={commander}
            language={language}
            state={adventure}
            close={() => setAdventure(null)}
            select={(seat) => {
              if (adventure.kind === "dungeon") {
                if (seat !== null) setAdventure({ kind: "dungeon", seat });
              } else transfer(adventure.kind, seat);
            }}
            advance={(seat, dungeon, id) =>
              updateCommander((game) => venture(game, seat, dungeon, id))
            }
          />
        )}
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
