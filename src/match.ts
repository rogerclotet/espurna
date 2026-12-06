import { z } from "zod";

export const pairs = [
  ["#CEEB8B", "#B4A3DF"],
  ["#EEB594", "#8DCFC3"],
  ["#A6C8EF", "#F3CB80"],
  ["#E6A7BF", "#A8D9A5"],
] as const;
export type Seat = 0 | 1;
export const other = (seat: Seat): Seat => (seat === 0 ? 1 : 0);
const settings = z.object({
  bestOf: z.union([z.literal(1), z.literal(3)]),
  life: z.int().min(1).max(999),
});
const result = z.union([z.literal(0), z.literal(1), z.literal("draw")]);
const match = z.object({
  settings,
  life: z.tuple([z.int(), z.int()]),
  results: z.array(result),
  pair: z
    .int()
    .min(0)
    .max(pairs.length - 1),
  swap: z.boolean(),
});
export const appearances = ["system", "light", "dark"] as const;
export const diceModes = ["d20", "1d6", "2d6"] as const;
export const saved = z.object({
  settings,
  appearance: z.enum(appearances).default("system"),
  dice: z.enum(diceModes).default("d20"),
  language: z.enum(["ca", "es", "en"]),
  match: match.nullable(),
});
export type Saved = z.infer<typeof saved>;
export type Settings = Saved["settings"];
export type Match = z.infer<typeof match>;
export type Result = z.infer<typeof result>;
export type DiceMode = Saved["dice"];
export type DiceFaces = [number] | [number, number];
export type DiceRoll = {
  dice: DiceMode;
  players: [DiceFaces, DiceFaces];
};

export function diceTotal(faces: DiceFaces) {
  return faces[0] + (faces[1] ?? 0);
}

export function rollForStart({
  dice,
  random = Math.random,
}: {
  dice: DiceMode;
  random?: () => number;
}): DiceRoll {
  const sides = dice === "d20" ? 20 : 6;
  const face = () => Math.floor(random() * sides) + 1;
  const roll = (): DiceFaces => (dice === "2d6" ? [face(), face()] : [face()]);
  while (true) {
    const first = roll();
    const second = roll();
    if (diceTotal(first) !== diceTotal(second))
      return { dice, players: [first, second] };
  }
}

export function seatColor(match: Match, seat: Seat) {
  return pairs[match.pair][match.swap ? other(seat) : seat];
}

export function newMatch(settings: Settings): Match {
  return {
    settings,
    life: [settings.life, settings.life],
    results: [],
    pair: Math.floor(Math.random() * pairs.length),
    swap: Math.random() < 0.5,
  };
}
export function score(match: Match, seat: Seat) {
  return match.results.filter((result) => result === seat).length;
}
export function outcome(match: Match): Result | undefined {
  if (match.settings.bestOf === 1) return match.results[0];
  if (score(match, 0) >= 2) return 0;
  if (score(match, 1) >= 2) return 1;
}
export function record(match: Match, result: Result): Match {
  if (outcome(match) !== undefined) return match;
  const next = { ...match, results: [...match.results, result] };
  return outcome(next) === undefined ? resetLife(next) : next;
}
export function resetLife(match: Match): Match {
  return { ...match, life: [match.settings.life, match.settings.life] };
}
