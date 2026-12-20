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
export const commanderSeats = [0, 1, 2, 3] as const;
export type CommanderSeat = (typeof commanderSeats)[number];
export const commanderColors = [
  pairs[0][0],
  pairs[0][1],
  pairs[1][0],
  pairs[1][1],
] as const;
const commanderResult = z.union([
  ...commanderSeats.map((seat) => z.literal(seat)),
  z.literal("draw"),
]);
const change = z.object({
  target: z.literal(commanderSeats),
  source: z.literal(commanderSeats).optional(),
  delta: z.int(),
  life: z.int(),
  at: z.int(),
});
export type Change = z.infer<typeof change>;
const history = z.array(change).default([]);
export const poisonLimit = 10;
const tax = z.int().nonnegative().multipleOf(2);
const playerStatus = z.object({
  poison: z.int().nonnegative(),
  tax,
  partnerTax: tax,
});
export type PlayerStatus = z.infer<typeof playerStatus>;
export type Counter = keyof PlayerStatus;
const emptyStatus = (count: number) =>
  Array.from({ length: count }, () => ({ poison: 0, tax: 0, partnerTax: 0 }));
const statuses = (count: number) =>
  z
    .array(playerStatus)
    .length(count)
    .default(() => emptyStatus(count));

const match = z.object({
  history: z
    .array(
      change.extend({
        target: z.literal([0, 1]),
        source: z.undefined().optional(),
      }),
    )
    .default([]),
  settings,
  status: statuses(2),
  life: z.tuple([z.int(), z.int()]),
  results: z.array(result),
  pair: z
    .int()
    .min(0)
    .max(pairs.length - 1),
  swap: z.boolean(),
});
const commanderMatch = z.object({
  history,
  mode: z.literal("commander"),
  status: statuses(commanderSeats.length),
  startingLife: settings.shape.life,
  life: z.array(z.int()).length(commanderSeats.length),
  damage: z
    .array(z.array(z.int().nonnegative()).length(commanderSeats.length))
    .length(commanderSeats.length),
  winner: commanderResult.optional(),
});
export type CommanderMatch = z.infer<typeof commanderMatch>;
export function newCommander(startingLife: number): CommanderMatch {
  return {
    history: [],
    mode: "commander",
    startingLife,
    status: emptyStatus(commanderSeats.length),
    life: commanderSeats.map(() => startingLife),
    damage: commanderSeats.map(() => commanderSeats.map(() => 0)),
  };
}

export const appearances = ["system", "light", "dark"] as const;
export const diceModes = ["d20", "1d6", "2d6"] as const;
const game = z.union([commanderMatch, match]);

export function commanderAlive(game: CommanderMatch, seat: CommanderSeat) {
  return (
    game.life[seat] > 0 &&
    game.status[seat].poison < poisonLimit &&
    game.damage[seat].every((d) => d < 21)
  );
}

export function canResume(game: Match | CommanderMatch) {
  if ("results" in game)
    return (
      outcome(game) === undefined &&
      game.life.every(
        (life, i) => life > 0 && game.status[i].poison < poisonLimit,
      )
    );
  return (
    game.winner === undefined &&
    commanderSeats.filter((seat) => commanderAlive(game, seat)).length > 1
  );
}

export const saved = z.object({
  settings,
  helpSeen: z.array(z.enum(["duel", "commander"])).default([]),
  haptics: z.boolean().default(true),
  appearance: z.enum(appearances).default("system"),
  dice: z.enum(diceModes).default("d20"),
  language: z.enum(["ca", "es", "en"]),
  mode: z.enum(["duel", "commander"]).default("duel"),
  commanderLife: settings.shape.life.default(40),
  match: game.nullable(),
  paused: game.optional(),
});
export type Saved = z.infer<typeof saved>;
export type Settings = Saved["settings"];
export type Match = z.infer<typeof match>;
export type Result = z.infer<typeof result>;
export type DiceMode = Saved["dice"];
export type DiceFaces = [number] | [number, number];
export type DiceRoll = {
  dice: DiceMode;
  players: DiceFaces[];
};

export function diceTotal(faces: DiceFaces) {
  return faces[0] + (faces[1] ?? 0);
}

export function rollForStart({
  dice,
  count = 2,
  random = Math.random,
}: {
  dice: DiceMode;
  count?: 2 | 4;
  random?: () => number;
}): DiceRoll {
  const sides = dice === "d20" ? 20 : 6;
  const face = () => Math.floor(random() * sides) + 1;
  const roll = (): DiceFaces => (dice === "2d6" ? [face(), face()] : [face()]);
  while (true) {
    const players = Array.from({ length: count }, roll);
    const totals = players.map(diceTotal);
    const highest = Math.max(...totals);
    if (totals.indexOf(highest) === totals.lastIndexOf(highest))
      return { dice, players };
  }
}

export function seatColor(match: Match, seat: Seat) {
  return pairs[match.pair][match.swap ? other(seat) : seat];
}

export function newMatch(settings: Settings): Match {
  return {
    settings,
    status: emptyStatus(2),
    life: [settings.life, settings.life],
    history: [],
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
  return {
    ...match,
    history: [],
    status: emptyStatus(2),
    life: [match.settings.life, match.settings.life],
  };
}

export function adjustStatus(
  game: Match | CommanderMatch,
  seat: CommanderSeat,
  counter: Counter,
  direction: -1 | 1,
) {
  if ("results" in game) {
    if (counter !== "poison" || outcome(game) !== undefined) return game;
  } else if (game.winner !== undefined) return game;
  const player = game.status[seat];
  if (!player || (direction < 0 && !player[counter])) return game;
  const status = [...game.status];
  const step = counter === "poison" ? 1 : 2;
  status[seat] = { ...player, [counter]: player[counter] + direction * step };
  return { ...game, status };
}

export function adjustCommander(
  game: CommanderMatch,
  target: CommanderSeat,
  delta: number,
  source?: CommanderSeat,
  at = Date.now(),
): CommanderMatch {
  if (game.winner !== undefined || source === target) return game;
  const life = [...game.life];
  const damage = [...game.damage];
  if (source !== undefined) {
    delta = Math.max(delta, -damage[target][source]);
    damage[target] = [...damage[target]];
    damage[target][source] += delta;
  }
  if (!delta) return game;
  life[target] += source === undefined ? delta : -delta;
  return {
    ...game,
    life,
    damage,
    history: [
      ...game.history,
      { target, source, delta, life: life[target], at },
    ],
  };
}

export function adjustDuel(
  game: Match,
  target: Seat,
  delta: number,
  at = Date.now(),
): Match {
  if (outcome(game) !== undefined || !delta) return game;
  const life: Match["life"] = [...game.life];
  life[target] += delta;
  return {
    ...game,
    life,
    history: [...game.history, { target, delta, life: life[target], at }],
  };
}

export const changeWindowMs = 5000;

export function lifeDelta(change: Change) {
  return change.source === undefined ? change.delta : -change.delta;
}

export function historyRows(history: Change[]) {
  const rows: {
    at: number;
    changes: Partial<Record<CommanderSeat, { life: number; delta: number }>>;
  }[] = [];
  for (const change of history) {
    let row = rows.at(-1);
    if (!row || change.at - row.at >= changeWindowMs) {
      row = { at: change.at, changes: {} };
      rows.push(row);
    }
    row.at = change.at;
    const previous = row.changes[change.target];
    row.changes[change.target] = {
      life: change.life,
      delta: (previous?.delta ?? 0) + lifeDelta(change),
    };
  }
  return rows.reverse();
}
