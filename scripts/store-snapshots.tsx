// Alternate capture entry point. Android passes launch props and iOS uses
// simulator defaults. Production builds use index.ts.
import { registerRootComponent } from "expo";
import { Settings } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Counter } from "../App";
import {
  adjustCommander,
  adjustDuel,
  newCommander,
  newMatch,
  saved,
} from "../src/match";

function Snapshot({
  scene = Settings.get("scene"),
  languageCode = Settings.get("languageCode"),
}: { scene?: string; languageCode?: string }) {
  const data = saved.parse({
    language: languageCode,
    settings: { bestOf: 3, life: 20 },
    match: null,
  });
  const now = Date.now() - 15000;
  if (scene === "commander" || scene === "history") {
    data.mode = "commander";
    const table = newCommander(40, 4, ["#CEEB8B", "#B4A3DF", "#F3CB80", "#8DCFC3"]);
    let game = adjustCommander(table, 0, 6, 2, now - 40000);
    game = adjustCommander(game, 1, 3, 0, now - 30000);
    game = adjustCommander(game, 2, 4, undefined, now - 20000);
    data.match = adjustCommander(game, 3, 8, 1, now);
  } else if (scene !== "setup") {
    const game = { ...newMatch(data.settings), pair: 1, swap: false };
    data.match = adjustDuel(adjustDuel(game, 0, -3, now - 20000), 1, -6, now);
  }
  return (
    <SafeAreaProvider>
      <Counter
        snapshot={{
          data,
          sheet: scene === "options" || scene === "history" ? scene : null,
        }}
      />
    </SafeAreaProvider>
  );
}
registerRootComponent(Snapshot);
