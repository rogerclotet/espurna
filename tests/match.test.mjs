import test from "node:test";
import assert from "node:assert/strict";
import { newMatch, record, outcome, rollForStart, saved } from "../src/match.ts";

test("start rolls reroll both players when their 2d6 totals tie", () => {
  const faces = [6, 1, 3, 4, 1, 2, 5, 6];
  const random = () => (faces.shift() - 0.5) / 6;

  assert.deepEqual(rollForStart({ dice: "2d6", random }), {
    dice: "2d6",
    players: [[1, 2], [5, 6]],
  });
  assert.equal(faces.length, 0);
});

test("start rolls use the selected die for each player", () => {
  for (const [dice, sides] of [["d20", 20], ["1d6", 6]]) {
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
