import { expect, test } from "@playwright/test";

const translations = [
  {
    locale: "en-US",
    home: "Home",
    players: "4 players",
    goHome: "Go home",
    start: "Start match",
    options: "Match options",
    result: "Result",
    draw: "Draw",
  },
  {
    locale: "ca-ES",
    home: "Inici",
    players: "4 jugadors",
    goHome: "Ves a l'inici",
    start: "Comença la partida",
    options: "Opcions de la partida",
    result: "Resultat",
    draw: "Empat",
  },
  {
    locale: "es-ES",
    home: "Inicio",
    players: "4 jugadores",
    goHome: "Ir al inicio",
    start: "Iniciar encuentro",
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
      const commander = page.getByLabel(`Commander, ${players}`, {
        exact: true,
      });
      await expect(commander).toBeVisible();
      await commander.click();
      await expect(commander).toHaveAttribute("aria-checked", "true");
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
      await button({ "en-US": "Got it", "ca-ES": "Entesos", "es-ES": "Entendido" }[locale]).click();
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
