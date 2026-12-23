import { expect, test } from "@playwright/test";

const translations = [
  {
    locale: "en-US",
    home: "Home",
    players: "4 players",
    goHome: "Go home",
    start: "Start without rolling",
    options: "Match options",
    result: "Result",
    draw: "Draw",
  },
  {
    locale: "ca-ES",
    home: "Inici",
    players: "4 jugadors",
    goHome: "Ves a l'inici",
    start: "Comença sense tirar",
    options: "Opcions de la partida",
    result: "Resultat",
    draw: "Empat",
  },
  {
    locale: "es-ES",
    home: "Inicio",
    players: "4 jugadores",
    goHome: "Ir al inicio",
    start: "Empezar sin tirar",
    options: "Opciones del encuentro",
    result: "Resultado",
    draw: "Empate",
  },
];

for (const {
  locale,
  home,
  players,
  goHome,
  start,
  options,
  result,
  draw,
} of translations) {
  test.describe(locale, () => {
    test.use({ locale });

    test("Commander starts a four-player match", async ({ page }) => {
      await page.goto("/");
      const commander = page.getByRole("switch", { name: "Commander" });
      await expect(commander).not.toBeChecked();
      await commander.click();
      await expect(commander).toBeChecked();
      await expect(page.getByRole("button", { name: players })).toBeVisible();
      await page.getByRole("button", { name: start, exact: true }).click();
      await expect(page.getByText("40", { exact: true })).toHaveCount(4);
    });

    test("the home heading and return actions use the same terminology", async ({
      page,
    }) => {
      const button = (name) => page.getByRole("button", { name, exact: true });
      const heading = page.getByRole("heading", { name: home, exact: true });

      await page.goto("/");
      await expect(heading).toBeVisible();
      await button(start).click();
      await button(
        { "en-US": "Got it", "ca-ES": "Entesos", "es-ES": "Entendido" }[locale],
      ).click();
      await button(options).click();
      await button(home).click();
      await button(goHome).click();
      await expect(heading).toBeVisible();

      await button(start).click();
      await button(options).click();
      await button(result).click();
      await button(draw).click();
      await button(goHome).click();
      await expect(heading).toBeVisible();
    });
  });
}

test("setup remembers the format and separate rules, and swaps occupied colors", async ({
  page,
}) => {
  const button = (name) => page.getByRole("button", { name, exact: true });
  await page.goto("/");
  await button(/Starting life/).click();
  await button("25").click();
  await page.getByRole("switch", { name: "Commander" }).click();
  await button("4 players").click();
  await button("6").click();
  await page.reload();
  await expect(button("6 players")).toBeVisible();
  await expect(page.getByText("40", { exact: true })).toHaveCount(6);
  await page.getByRole("switch", { name: "Commander" }).click();
  await expect(page.getByText("25", { exact: true })).toHaveCount(2);
  const a = button(/^Seat color 1,/),
    b = button(/^Seat color 2,/);
  const color = async (seat) =>
    (await seat.getAttribute("aria-label")).split(", ")[1];
  const first = await color(a),
    second = await color(b);
  await a.click();
  await button(second).click();
  expect(await color(b)).toBe(first);
  expect(await color(a)).toBe(second);
  await button("Start without rolling").click();
  await button("Got it").click();
  await expect(button(/, Add life$/).first()).toHaveAccessibleName(
    first + ", Add life",
  );
});

test("Commander remembers custom life separately for each table size", async ({ page }) => {
  const button = (name) => page.getByRole("button", { name, exact: true });
  await page.goto("/");
  await page.getByRole("switch", { name: "Commander" }).click();
  await button("4 players").click();
  await button("2").click();
  await expect(page.getByText("40", { exact: true })).toHaveCount(2);
  await button(/Starting life/).click();
  await button("30").click();
  await button("2 players").click();
  await button("3").click();
  await expect(page.getByText("40", { exact: true })).toHaveCount(3);
  await page.reload();
  await button("3 players").click();
  await button("2").click();
  await expect(page.getByText("30", { exact: true })).toHaveCount(2);
});
