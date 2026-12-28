import type { Language } from "./strings";

export const dungeonIds = ["undercity", "mine", "mage", "tomb"] as const;
export type Dungeon = (typeof dungeonIds)[number];
export type Journey = { dungeon: Dungeon; path: number[] };
function words(en: string, es: string, ca: string): Record<Language, string> {
  return { en, es, ca };
}
function summary(
  icon:
    | "land"
    | "counter"
    | "eye"
    | "heart"
    | "swords"
    | "gem"
    | "cards"
    | "skull"
    | "users",
  en: string,
  es = en,
  ca = en,
) {
  return { icon, label: words(en, es, ca) };
}
function room(
  row: number,
  column: number,
  next: number[],
  reward: ReturnType<typeof summary>,
  name: ReturnType<typeof words>,
  effect: ReturnType<typeof words>,
) {
  return { row, column, next, reward, name, effect };
}
const treasure = words(
  "Create a Treasure token.",
  "Crea una ficha de Tesoro.",
  "Crea una fitxa de Tresor.",
);
const draw = words("Draw a card.", "Roba una carta.", "Roba una carta.");
const scry = (n: number) =>
  words("Scry " + n + ".", "Adivina " + n + ".", "Escruta " + n + ".");
export const names = {
  undercity: words("Undercity", "Ciudad Subterránea", "Ciutat Subterrània"),
  mine: words(
    "Lost Mine of Phandelver",
    "Mina perdida de Phandelver",
    "Mina perduda de Phandelver",
  ),
  mage: words(
    "Dungeon of the Mad Mage",
    "Mazmorra del Mago Loco",
    "Masmorra del Mag Boig",
  ),
  tomb: words(
    "Tomb of Annihilation",
    "Tumba de la Aniquilación",
    "Tomba de l’Aniquilació",
  ),
};
// Columns are centered on 0. Next indices also define the arrows on the map.
export const maps: Record<Dungeon, ReturnType<typeof room>[]> = {
  undercity: [
    room(
      0,
      0,
      [1, 2],
      summary("land", "Basic land", "Tierra básica", "Terra bàsica"),
      words("Secret Entrance", "Entrada secreta", "Entrada secreta"),
      words(
        "Find a basic land in your library, reveal it, put it in your hand and shuffle.",
        "Busca una tierra básica en tu biblioteca, muéstrala, ponla en tu mano y baraja.",
        "Busca una terra bàsica a la biblioteca, mostra-la, posa-la a la mà i remena.",
      ),
    ),
    room(
      1,
      -0.5,
      [3, 4],
      summary("counter", "2 × +1/+1"),
      words("Forge", "Forja", "Forja"),
      words(
        "Give target creature two +1/+1 counters.",
        "Pon dos contadores +1/+1 sobre la criatura objetivo.",
        "Posa dos comptadors +1/+1 sobre la criatura objectiu.",
      ),
    ),
    room(
      1,
      0.5,
      [4, 5],
      summary("eye", "Scry 2", "Adivina 2", "Escruta 2"),
      words("Lost Well", "Pozo perdido", "Pou perdut"),
      scry(2),
    ),
    room(
      2,
      -1,
      [6],
      summary("heart", "−5"),
      words("Trap!", "¡Trampa!", "Trampa!"),
      words(
        "Target player loses 5 life.",
        "El jugador objetivo pierde 5 vidas.",
        "El jugador objectiu perd 5 vides.",
      ),
    ),
    room(
      2,
      0,
      [6, 7],
      summary("swords", "Goad", "Incita", "Incita"),
      words("Arena", "Arena", "Arena"),
      words(
        "Goad target creature.",
        "Incita a la criatura objetivo.",
        "Incita la criatura objectiu.",
      ),
    ),
    room(
      2,
      1,
      [7],
      summary("gem", "Treasure", "Tesoro", "Tresor"),
      words("Stash", "Alijo", "Amagatall"),
      treasure,
    ),
    room(
      3,
      -0.5,
      [8],
      summary("cards", "Draw 1", "Roba 1", "Roba 1"),
      words("Archives", "Archivos", "Arxius"),
      draw,
    ),
    room(
      3,
      0.5,
      [8],
      summary("skull", "4/1"),
      words("Catacombs", "Catacumbas", "Catacumbes"),
      words(
        "Create a black 4/1 Skeleton token with menace.",
        "Crea una ficha de Esqueleto negra 4/1 con amenaza.",
        "Crea una fitxa d’Esquelet negra 4/1 amb amenaça.",
      ),
    ),
    room(
      4,
      0,
      [],
      summary("cards", "Top 10 → creature", "10 → criatura", "10 → criatura"),
      words(
        "Throne of the Dead Three",
        "Trono de los Tres Muertos",
        "Tron dels Tres Morts",
      ),
      words(
        "Reveal your top 10 cards. Put a creature from them onto the battlefield with three +1/+1 counters. It has hexproof until your next turn. Shuffle.",
        "Muestra las 10 primeras cartas. Pon una criatura de ellas en el campo con tres contadores +1/+1. Gana antimaleficio hasta tu próximo turno. Baraja.",
        "Mostra les 10 primeres cartes. Posa una criatura d’entre elles al camp amb tres comptadors +1/+1. Té antiembruix fins al teu proper torn. Remena.",
      ),
    ),
  ],
  mine: [
    room(
      0,
      0,
      [1, 2],
      summary("eye", "Scry 1", "Adivina 1", "Escruta 1"),
      words("Cave Entrance", "Entrada de la cueva", "Entrada de la cova"),
      scry(1),
    ),
    room(
      1,
      -0.5,
      [3, 4],
      summary("users", "1/1 Goblin", "1/1 Trasgo", "1/1 Goblin"),
      words("Goblin Lair", "Guarida trasga", "Cau de goblins"),
      words(
        "Create a red 1/1 Goblin token.",
        "Crea una ficha de Trasgo roja 1/1.",
        "Crea una fitxa de Goblin vermella 1/1.",
      ),
    ),
    room(
      1,
      0.5,
      [4, 5],
      summary("gem", "Treasure", "Tesoro", "Tresor"),
      words("Mine Tunnels", "Túneles", "Túnels"),
      treasure,
    ),
    room(
      2,
      -1,
      [6],
      summary("counter", "+1/+1"),
      words("Storeroom", "Almacén", "Magatzem"),
      words(
        "Give target creature a +1/+1 counter.",
        "Pon un contador +1/+1 sobre la criatura objetivo.",
        "Posa un comptador +1/+1 sobre la criatura objectiu.",
      ),
    ),
    room(
      2,
      0,
      [6],
      summary("heart", "−1 / +1"),
      words("Dark Pool", "Poza oscura", "Gorg fosc"),
      words(
        "Each opponent loses 1 life. You gain 1 life.",
        "Cada oponente pierde 1 vida. Ganas 1 vida.",
        "Cada oponent perd 1 vida. Guanyes 1 vida.",
      ),
    ),
    room(
      2,
      1,
      [6],
      summary("swords", "−4/−0"),
      words("Fungi Cavern", "Cueva de hongos", "Cova de fongs"),
      words(
        "Target creature gets −4/−0 until your next turn.",
        "La criatura objetivo obtiene −4/−0 hasta tu próximo turno.",
        "La criatura objectiu rep −4/−0 fins al teu proper torn.",
      ),
    ),
    room(
      3,
      0,
      [],
      summary("cards", "Draw 1", "Roba 1", "Roba 1"),
      words(
        "Temple of Dumathoin",
        "Templo de Dumathoin",
        "Temple de Dumathoin",
      ),
      draw,
    ),
  ],
  mage: [
    room(
      0,
      0,
      [1],
      summary("heart", "+1"),
      words("Yawning Portal", "Portal Bostezante", "Portal Badallant"),
      words("Gain 1 life.", "Ganas 1 vida.", "Guanyes 1 vida."),
    ),
    room(
      1,
      0,
      [2, 3],
      summary("eye", "Scry 1", "Adivina 1", "Escruta 1"),
      words("Dungeon Level", "Nivel de mazmorra", "Nivell de masmorra"),
      scry(1),
    ),
    room(
      2,
      -0.5,
      [4],
      summary("gem", "Treasure", "Tesoro", "Tresor"),
      words("Goblin Bazaar", "Bazar trasgo", "Basar de goblins"),
      treasure,
    ),
    room(
      2,
      0.5,
      [4],
      summary("swords", "No attack", "No ataca", "No ataca"),
      words("Twisted Caverns", "Cavernas tortuosas", "Coves sinuoses"),
      words(
        "Target creature can’t attack until your next turn.",
        "La criatura objetivo no puede atacar hasta tu próximo turno.",
        "La criatura objectiu no pot atacar fins al teu proper torn.",
      ),
    ),
    room(
      3,
      0,
      [5, 6],
      summary("eye", "Scry 2", "Adivina 2", "Escruta 2"),
      words("Lost Level", "Nivel perdido", "Nivell perdut"),
      scry(2),
    ),
    room(
      4,
      -0.5,
      [7],
      summary(
        "cards",
        "Exile 2 to play",
        "Exilia 2 y juega",
        "Exilia 2 i juga",
      ),
      words("Runestone Caverns", "Cuevas rúnicas", "Coves rúniques"),
      words(
        "Exile your top 2 cards. You may play them.",
        "Exilia las 2 primeras cartas de tu biblioteca. Puedes jugarlas.",
        "Exilia les 2 primeres cartes de la biblioteca. Pots jugar-les.",
      ),
    ),
    room(
      4,
      0.5,
      [7],
      summary("skull", "2 × 1/1"),
      words(
        "Muiral’s Graveyard",
        "Cementerio de Muiral",
        "Cementiri de Muiral",
      ),
      words(
        "Create two black 1/1 Skeleton tokens.",
        "Crea dos fichas de Esqueleto negras 1/1.",
        "Crea dues fitxes d’Esquelet negres 1/1.",
      ),
    ),
    room(
      5,
      0,
      [8],
      summary("eye", "Scry 3", "Adivina 3", "Escruta 3"),
      words("Deep Mines", "Minas profundas", "Mines profundes"),
      scry(3),
    ),
    room(
      6,
      0,
      [],
      summary(
        "cards",
        "Draw 3, cast 1 free",
        "Roba 3, lanza 1 gratis",
        "Roba 3, llança’n 1 gratis",
      ),
      words("Mad Wizard’s Lair", "Guarida del Mago Loco", "Cau del Mag Boig"),
      words(
        "Draw 3 cards and reveal them. You may cast one for free.",
        "Roba 3 cartas y muéstralas. Puedes lanzar una sin pagar su coste de maná.",
        "Roba 3 cartes i mostra-les. Pots llançar-ne una sense pagar el cost de manà.",
      ),
    ),
  ],
  tomb: [
    room(
      0,
      0,
      [1, 3],
      summary("heart", "All −1", "Todos −1", "Tothom −1"),
      words("Trapped Entry", "Entrada con trampas", "Entrada amb trampes"),
      words(
        "Everyone loses 1 life.",
        "Cada jugador pierde 1 vida.",
        "Cada jugador perd 1 vida.",
      ),
    ),
    room(
      1,
      -0.5,
      [2],
      summary("cards", "Discard or −2", "Descarta o −2", "Descarta o −2"),
      words("Veils of Fear", "Velos del miedo", "Vels de por"),
      words(
        "Each player discards a card or loses 2 life.",
        "Cada jugador descarta una carta o pierde 2 vidas.",
        "Cada jugador descarta una carta o perd 2 vides.",
      ),
    ),
    room(
      2,
      -0.5,
      [4],
      summary("skull", "Sacrifice or −2", "Sacrifica o −2", "Sacrifica o −2"),
      words("Sandfall Cell", "Celda de arena", "Cel·la de sorra"),
      words(
        "Each player sacrifices a creature, artifact or land or loses 2 life.",
        "Cada jugador sacrifica una criatura, artefacto o tierra o pierde 2 vidas.",
        "Cada jugador sacrifica una criatura, artefacte o terra o perd 2 vides.",
      ),
    ),
    room(
      1.5,
      0.5,
      [4],
      summary(
        "skull",
        "Discard + sac 3",
        "Descarta + sac. 3",
        "Descarta + sac. 3",
      ),
      words("Oubliette", "Mazmorra", "Calabós"),
      words(
        "Discard a card. Sacrifice a creature, an artifact and a land.",
        "Descarta una carta. Sacrifica una criatura, un artefacto y una tierra.",
        "Descarta una carta. Sacrifica una criatura, un artefacte i una terra.",
      ),
    ),
    room(
      3,
      0,
      [],
      summary("skull", "4/4 Deathtouch", "4/4 Toque mortal", "4/4 Toc mortal"),
      words(
        "Cradle of the Death God",
        "Cuna del dios de la muerte",
        "Bressol del déu de la mort",
      ),
      words(
        "Create The Atropal, a legendary black 4/4 God Horror token with deathtouch.",
        "Crea El Atropal, una ficha legendaria de Dios Horror negra 4/4 con toque mortal.",
        "Crea l’Atropal, una fitxa llegendària de Déu Horror negra 4/4 amb toc mortal.",
      ),
    ),
  ],
};
export function exits({ dungeon, path }: Journey) {
  const last = path.at(-1);
  return last === undefined ? [0] : maps[dungeon][last].next;
}
export function validPath({ dungeon, path }: Journey) {
  return (
    path.length > 0 &&
    path.every((id, i) =>
      i === 0 ? id === 0 : maps[dungeon][path[i - 1]].next.includes(id),
    )
  );
}
