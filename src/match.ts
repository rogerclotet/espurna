import { dungeonIds, validPath, exits, type Dungeon } from "./dungeons.ts";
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
export const commanderSeats = [0, 1, 2, 3, 4, 5] as const;
export type CommanderSeat = (typeof commanderSeats)[number];
export const counts = [2, 3, 4, 5, 6] as const;
export type Count = (typeof counts)[number];
export const palette = pairs.flat();
export type Color = (typeof palette)[number];
const colors = z
  .array(z.literal(palette))
  .refine((values) => new Set(values).size === values.length);
export function randomColors() {
  const values = [...palette];
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}
const commanderColors = [
  pairs[0][0],
  pairs[0][1],
  pairs[1][0],
  pairs[1][1],
  pairs[2][1],
  pairs[3][0],
] as const;
const commanderResult = z.union([
  ...commanderSeats.map((seat) => z.literal(seat)),
  z.literal("draw"),
]);
const role = z.enum(["monarch", "initiative"]);
export type Role = z.infer<typeof role>;
const holder = z.literal(commanderSeats).nullable().default(null);
const journey = z
  .object({
    dungeon: z.enum(dungeonIds),
    path: z.array(z.int().nonnegative()).max(7),
  })
  .refine(validPath);
const change = z.object({
  target: z.literal(commanderSeats),
  source: z.literal(commanderSeats).optional(),
  role: role.optional(),
  cleared: z.boolean().optional(),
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

const names = z.array(z.string().trim()).max(6).optional();

const match = z.object({
  names,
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
  colors: colors.length(2).optional(),
});
const commanderMatch = z
  .object({
    history,
    names,
    monarch: holder,
    initiative: holder,
    journeys: z.array(journey.nullable()).default([]),
    mode: z.literal("commander"),
    status: z.array(playerStatus).default(() => emptyStatus(4)),
    startingLife: settings.shape.life,
    life: z.array(z.int()).min(2).max(6),
    colors: colors.default(() => commanderColors.slice(0, 4)),
    damage: z.array(z.array(z.int().nonnegative())),
    winner: commanderResult.optional(),
  })
  .refine((game) => {
    const n = game.life.length;
    return (
      (game.monarch === null || game.monarch < n) &&
      (game.initiative === null || game.initiative < n) &&
      game.journeys.length <= n &&
      game.status.length === n &&
      game.colors.length === n &&
      game.damage.length === n &&
      game.damage.every((row) => row.length === n) &&
      (typeof game.winner !== "number" || game.winner < n) &&
      game.history.every(
        (c) => c.target < n && (c.source === undefined || c.source < n),
      )
    );
  });
export type CommanderMatch = z.infer<typeof commanderMatch>;
export function newCommander(
  startingLife: number,
  count: Count = 4,
  palette: readonly Color[] = commanderColors,
  names?: string[],
): CommanderMatch {
  const seats = commanderSeats.slice(0, count);
  return {
    history: [],
    mode: "commander",
    monarch: null,
    initiative: null,
    journeys: [],
    startingLife,
    colors: palette.slice(0, count),
    names: names?.slice(0, count),
    status: emptyStatus(count),
    life: seats.map(() => startingLife),
    damage: seats.map(() => seats.map(() => 0)),
  };
}

export function assignRole(
  game: CommanderMatch,
  key: Role,
  seat: CommanderSeat | null,
  at: number,
): CommanderMatch {
  const target = seat ?? game[key];
  if (target === null || target >= game.life.length || game[key] === seat)
    return game;
  return {
    ...game,
    [key]: seat,
    history: [
      ...game.history,
      {
        target,
        role: key,
        cleared: seat === null,
        life: game.life[target],
        delta: 0,
        at,
      },
    ],
  };
}
export function activeJourney(game: CommanderMatch, seat: CommanderSeat) {
  const trip = game.journeys[seat];
  return trip && exits(trip).length ? trip : null;
}
export function venture(
  game: CommanderMatch,
  seat: CommanderSeat,
  dungeon: Dungeon,
  id: number | "undo",
): CommanderMatch {
  if (seat >= game.life.length) return game;
  const journeys = game.life.map((_, i) => game.journeys[i] ?? null);
  if (id === "undo") {
    const trip = journeys[seat];
    if (!trip) return game;
    journeys[seat] =
      trip.path.length > 1 ? { ...trip, path: trip.path.slice(0, -1) } : null;
  } else {
    const trip = activeJourney(game, seat) ?? { dungeon, path: [] };
    if (
      trip.dungeon !== dungeon ||
      !exits(trip).includes(id) ||
      (!trip.path.length && dungeon === "undercity" && game.initiative !== seat)
    )
      return game;
    journeys[seat] = { dungeon, path: [...trip.path, id] };
  }
  return { ...game, journeys };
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
    commanderSeats
      .slice(0, game.life.length)
      .filter((seat) => commanderAlive(game, seat)).length > 1
  );
}

export const saved = z
  .object({
    settings,
    names,
    helpSeen: z.array(z.enum(["duel", "commander"])).default([]),
    haptics: z.boolean().default(true),
    appearance: z.enum(appearances).default("system"),
    dice: z.enum(diceModes).default("d20"),
    language: z.enum(["ca", "es", "en"]),
    mode: z.enum(["duel", "commander"]).default("duel"),
    count: z.literal(counts).default(4),
    commanderLife: settings.shape.life.optional(),
    lifeByCount: z.record(z.string(), settings.shape.life).optional(),
    match: game.nullable(),
    paused: game.optional(),
  })
  .transform(({ commanderLife, lifeByCount, ...data }) => ({
    ...data,
    // Earlier saves stored one life total for the selected Commander table.
    lifeByCount:
      lifeByCount ?? (commanderLife ? { [data.count]: commanderLife } : {}),
  }));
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
  count?: Count;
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
  return (
    match.colors?.[seat] ?? pairs[match.pair][match.swap ? other(seat) : seat]
  );
}

export function newMatch(
  settings: Settings,
  colors?: Color[],
  names?: string[],
): Match {
  return {
    settings,
    names: names?.slice(0, 2),
    ...(colors && { colors: colors.slice(0, 2) }),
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
  if (
    game.winner !== undefined ||
    source === target ||
    target >= game.life.length ||
    (source !== undefined && source >= game.life.length)
  )
    return game;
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
    event?: Change;
    changes: Partial<Record<CommanderSeat, { life: number; delta: number }>>;
  }[] = [];
  for (const change of history) {
    let row = rows.at(-1);
    if (change.role) {
      rows.push({ at: change.at, event: change, changes: {} });
      continue;
    }
    if (!row || row.event || change.at - row.at >= changeWindowMs) {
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
