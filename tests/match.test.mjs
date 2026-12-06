import test from "node:test";
import assert from "node:assert/strict";
import { newMatch, record, outcome, saved } from "../src/match.ts";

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
