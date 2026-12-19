import { expect, test } from "@playwright/test";

const translations = [
  {
    locale: "en-US",
    home: "Home",
    soon: "Coming soon",
    goHome: "Go home",
    start: "Start match",
    options: "Match options",
    result: "Result",
    draw: "Draw",
  },
  {
    locale: "ca-ES",
    home: "Inici",
    soon: "Pròximament",
    goHome: "Ves a l'inici",
    start: "Comença la partida",
    options: "Opcions de la partida",
    result: "Resultat",
    draw: "Empat",
  },
  {
    locale: "es-ES",
    home: "Inicio",
    soon: "Próximamente",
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
  soon,
  goHome,
  start,
  options,
  result,
  draw,
} of translations) {
  test.describe(locale, () => {
    test.use({ locale });

    test("Commander is marked as coming soon and cannot start a match", async ({
      page,
    }) => {
      await page.goto("/");
      const commander = page.getByLabel(`Commander, ${soon}`, { exact: true });
      await expect(commander).toBeVisible();
      await expect(commander).toHaveAttribute("aria-disabled", "true");
      await expect(commander.getByText(soon)).toBeVisible();
      await expect(
        page.getByRole("button", { name: start, exact: true }),
      ).toBeEnabled();
    });

    test("the home heading and return actions use the same terminology", async ({
      page,
    }) => {
      const button = (name) => page.getByRole("button", { name, exact: true });
      const heading = page.getByRole("heading", { name: home, exact: true });

      await page.goto("/");
      await expect(heading).toBeVisible();
      await button(start).click();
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
