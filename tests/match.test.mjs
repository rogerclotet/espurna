import { maps, dungeonIds } from "../src/dungeons.ts";
import test from "node:test";
import assert from "node:assert/strict";
import {
  assignRole,
  venture,
  activeJourney,
  canResume,
  newCommander,
  adjustDuel,
  adjustStatus,
  commanderAlive,
  historyRows,
  resetLife,
  adjustCommander,
  newMatch,
  record,
  outcome,
  rollForStart,
  saved,
} from "../src/match.ts";

test("start rolls reroll both players when their 2d6 totals tie", () => {
  const faces = [6, 1, 3, 4, 1, 2, 5, 6];
  const random = () => (faces.shift() - 0.5) / 6;

  assert.deepEqual(rollForStart({ dice: "2d6", random }), {
    dice: "2d6",
    players: [
      [1, 2],
      [5, 6],
    ],
  });
  assert.equal(faces.length, 0);
});

test("start rolls use the selected die for each player", () => {
  for (const [dice, sides] of [
    ["d20", 20],
    ["1d6", 6],
  ]) {
    const samples = [0.99, 0];
    assert.deepEqual(rollForStart({ dice, random: () => samples.shift() }), {
      dice,
      players: [[sides], [1]],
    });
  }
});

test("a save without a dice preference defaults to d20", () => {
  const settings = { bestOf: 3, life: 37 };
  const match = newMatch(settings);
  const restored = saved.parse({ settings, language: "en", match });
  assert.equal(restored.dice, "d20");
  assert.deepEqual(restored.match, match);
});

test("a drawn game and a split score keep the duel alive with its original colors and starting life", () => {
  const match = newMatch({ bestOf: 3, life: 37 });
  let current = match;
  for (const result of [0, "draw", 1]) {
    current = record({ ...current, life: [0, -2] }, result);
    assert.equal(outcome(current), undefined);
    assert.deepEqual(current.life, [37, 37]);
    assert.deepEqual([current.pair, current.swap], [match.pair, match.swap]);
  }
  current = record(current, 1);
  assert.equal(outcome(current), 1);
  assert.equal(record(current, 0), current);
});
test("single games can end in a draw or a win", () => {
  for (const result of ["draw", 0, 1]) {
    assert.equal(
      outcome(record(newMatch({ bestOf: 1, life: 20 }), result)),
      result,
    );
  }
});
test("a saved match with an unknown palette is rejected", () => {
  const settings = { bestOf: 1, life: 20 };
  assert.equal(
    saved.safeParse({
      settings,
      language: "ca",
      match: { ...newMatch(settings), pair: 200 },
    }).success,
    false,
  );
});

test("commander damage is directional and corrections are capped at applied damage", () => {
  const start = newCommander(40);
  const hit = adjustCommander(start, 0, 21, 2);
  const second = adjustCommander(hit, 0, 4, 3);
  assert.deepEqual(second.life, [15, 40, 40, 40]);
  assert.deepEqual(second.damage[0], [0, 0, 21, 4]);
  assert.deepEqual(second.damage[2], [0, 0, 0, 0]);
  const corrected = adjustCommander(second, 0, -10, 3);
  assert.deepEqual(corrected.life, hit.life);
  assert.deepEqual(corrected.damage, hit.damage);
  assert.equal(corrected.history.at(-1).delta, -4);
  assert.deepEqual(historyRows(corrected.history)[0].changes[0], {
    life: 19,
    delta: -21,
  });
  assert.equal(adjustCommander(start, 0, -1, 2), start);
  assert.equal(adjustCommander(start, 1, 7, 1), start);
  assert.deepEqual(adjustCommander(start, 0, -40).damage, start.damage);
});

test("four-player dice reroll tied leaders but allow ties below first", () => {
  const faces = [6, 6, 2, 1, 3, 3, 4, 5];
  const roll = rollForStart({
    dice: "1d6",
    count: 4,
    random: () => (faces.shift() - 0.5) / 6,
  });
  assert.deepEqual(roll.players, [[3], [3], [4], [5]]);
});

test("rapid taps and holds group together and game boundaries clear history", () => {
  const settings = { life: 20, bestOf: 3 };
  const start = newMatch(settings);
  const tap = adjustDuel(start, 0, -1, 100);
  const hold = adjustDuel(tap, 0, 10, 100);
  assert.deepEqual(historyRows(hold.history)[0].changes[0], {
    life: 29,
    delta: 9,
  });
  assert.deepEqual(resetLife(hold), start);
  assert.deepEqual(record(hold, 0).history, []);
  const { history, ...legacy } = hold;
  const restored = saved.parse({ language: "en", match: legacy, settings });
  assert.deepEqual(restored.match.history, []);
  assert.equal(restored.haptics, true);
});

test("only unfinished games with multiple survivors can resume", () => {
  const duel = newMatch({ life: 20, bestOf: 1 });
  assert.equal(canResume(duel), true);
  assert.equal(canResume(record(duel, 0)), false);
  assert.equal(canResume({ ...duel, life: [20, 0] }), false);

  const game = newCommander(40);
  game.life = [0, -1, 19, 40];
  game.damage[2][3] = 20;
  assert.equal(canResume(game), true);
  assert.equal(canResume({ ...game, winner: 0 }), false);
  assert.equal(canResume({ ...game, winner: "draw" }), false);
  game.damage[2][3] = 21;
  assert.equal(canResume(game), false);
});

test("history groups across players until five seconds of inactivity", () => {
  let game = adjustCommander(newCommander(40), 0, -10, undefined, 100);
  game = adjustCommander(game, 1, 3, undefined, 4099);
  game = adjustCommander(game, 2, 4, 1, 8099);
  game = adjustCommander(game, 0, 1, undefined, 13099);
  assert.deepEqual(historyRows(game.history), [
    { at: 13099, changes: { 0: { life: 31, delta: 1 } } },
    {
      at: 8099,
      changes: {
        0: { life: 30, delta: -10 },
        1: { life: 43, delta: 3 },
        2: { life: 36, delta: -4 },
      },
    },
  ]);
});

test("poison changes survival without changing life, damage or history", () => {
  let game = newCommander(40);
  game.life = [40, 0, 40, 0];
  const start = game;
  for (let i = 0; i < 10; i++) game = adjustStatus(game, 2, "poison", 1);
  assert.equal(commanderAlive(game, 2), false);
  assert.equal(canResume(game), false);
  assert.equal(game.life, start.life);
  assert.equal(game.history, start.history);
  assert.equal(game.damage, start.damage);
  assert.equal(start.status[2].poison, 0);
  assert.equal(canResume(adjustStatus(game, 2, "poison", -1)), true);
});

test("legacy saves initialize counters and duel games clear poison", () => {
  const settings = { bestOf: 3, life: 20 };
  const { status, ...legacy } = newMatch(settings);
  const { status: commanderStatus, ...paused } = newCommander(40);
  const restored = saved.parse({
    settings,
    language: "en",
    match: legacy,
    paused,
  });
  assert.deepEqual(restored.match.status, status);
  assert.deepEqual(restored.paused.status, commanderStatus);
  let game = restored.match;
  assert.equal(adjustStatus(game, 0, "tax", 1), game);
  assert.equal(adjustStatus(game, 1, "poison", -1), game);
  for (let i = 0; i < 10; i++) game = adjustStatus(game, 1, "poison", 1);
  assert.equal(canResume(game), false);
  assert.deepEqual(record(game, 0).status, status);
});

test("Commander keeps each table's seats, counters, colors and history together", () => {
  for (const count of [2, 3, 4, 5, 6]) {
    const last = count - 1;
    const game = adjustCommander(newCommander(40, count), 0, 3, last);
    const match = adjustStatus(game, last, "tax", 1);
    const data = {
      settings: { life: 20, bestOf: 1 },
      language: "en",
      mode: "commander",
      count,
      match,
    };
    assert.deepEqual(saved.parse(data).match, match);
    assert.equal(match.status[last].tax, 2);
    assert.equal(match.damage[0][last], 3);
    assert.equal(canResume(match), true);
    for (const invalid of [
      { winner: count },
      { colors: match.colors.slice(1) },
      { damage: match.damage.slice(1) },
      { history: [{ ...match.history[0], source: count }] },
    ]) {
      assert.equal(
        saved.safeParse({ ...data, match: { ...match, ...invalid } }).success,
        false,
      );
    }
  }
});

test("legacy Commander tables restore their original colors and player count", () => {
  const { colors, ...match } = newCommander(40);
  const restored = saved.parse({
    language: "en",
    settings: { life: 20, bestOf: 1 },
    match,
  });
  assert.equal(restored.count, 4);
  assert.deepEqual(restored.match.colors, colors);
});

test("legacy Commander life applies to the saved table size", () => {
  const restored = saved.parse({
    language: "en",
    settings: { life: 20, bestOf: 1 },
    count: 5,
    commanderLife: 35,
    match: null,
  });
  assert.deepEqual(restored.lifeByCount, { 5: 35 });
  assert.deepEqual(saved.parse(restored), restored);
});

test("ownership is independent, persists through elimination and splits history", () => {
  let game = newCommander(40);
  game = assignRole(game, "monarch", 0, 10);
  game = assignRole(game, "initiative", 0, 11);
  game = adjustCommander(game, 0, -40, undefined, 12);
  assert.equal(game.initiative, 0);
  game = assignRole(game, "initiative", 1, 13);
  assert.equal(game.monarch, 0);
  assert.equal(game.initiative, 1);
  assert.equal(assignRole(game, "initiative", 1, 14), game);
  assert.equal(historyRows(game.history).length, 4);
  assert.equal(assignRole(game, "monarch", null, 15).monarch, null);
});

test("ventures respect existing progress, legal branches and saved seats", () => {
  let game = newCommander(40);
  assert.equal(venture(game, 0, "undercity", 0), game);
  game = venture(game, 0, "mine", 0);
  game = assignRole(game, "initiative", 0, 0);
  assert.equal(venture(game, 0, "undercity", 0), game);
  assert.equal(venture(game, 0, "mine", 5), game);
  game = venture(game, 0, "mine", 2);
  game = assignRole(game, "initiative", 1, 2);
  game = venture(game, 1, "undercity", 0);
  const restore = (match) =>
    saved.safeParse({
      mode: "commander",
      settings: { life: 20, bestOf: 1 },
      language: "en",
      match,
    });
  assert.deepEqual(restore(game).data.match, game);
  assert.equal(
    restore({ ...game, journeys: [{ dungeon: "mine", path: [0, 5] }] }).success,
    false,
  );
  assert.equal(restore({ ...game, initiative: 4 }).success, false);
  assert.deepEqual(activeJourney(game, 0).path, [0, 2]);
  assert.deepEqual(activeJourney(game, 1).path, [0]);
  const { initiative, monarch, journeys, ...old } = game;
  assert.equal(restore(old).data.match.monarch, null);
  assert.deepEqual(restore(old).data.match.journeys, []);
});

for (const dungeon of dungeonIds)
  test(
    dungeon +
      " — every route completes, can be undone and allows a new dungeon",
    () => {
      const seen = new Set();
      function explore(game, id) {
        const entered = venture(game, 0, dungeon, id);
        assert.notEqual(game, entered);
        seen.add(id);
        const room = maps[dungeon][id];
        if (room.next.length) {
          for (const next of room.next) {
            assert.ok(maps[dungeon][next].row > room.row);
            explore(entered, next);
          }
        } else {
          assert.equal(activeJourney(entered, 0), null);
          assert.deepEqual(venture(entered, 0, dungeon, "undo"), game);
          assert.deepEqual(
            activeJourney(venture(entered, 0, "mine", 0), 0).path,
            [0],
          );
        }
      }
      explore(assignRole(newCommander(40), "initiative", 0, 0), 0);
      assert.equal(seen.size, maps[dungeon].length);
    },
  );
