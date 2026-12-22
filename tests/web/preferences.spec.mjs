import { expect, test } from "@playwright/test";

test("appearance follows the system until overridden and settings persist across screens", async ({
  page,
}) => {
  const button = (name) => page.getByRole("button", { name, exact: true });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  const settingsLabel = button("Settings").locator("svg");
  await expect(settingsLabel).toBeVisible();
  const color = () =>
    settingsLabel.evaluate((el) => getComputedStyle(el).stroke);
  const darkInk = await color();
  await page.emulateMedia({ colorScheme: "light" });
  await expect.poll(color).not.toBe(darkInk);
  await button("Settings").click();
  await button("Dark").click();
  await button("Català").click();
  await button("Tanca").click();
  await page.reload();
  await expect(button("Configuració").locator("svg")).toHaveCSS(
    "stroke",
    darkInk,
  );
  await button("Comença sense tirar").click();
  await button("Entesos").click();
  await button("Opcions de la partida").click();
  await button("Configuració").click();
  await expect(button("Fosc")).toHaveAttribute("aria-selected", "true");
  await button("Tanca").click();
  await expect(button("Resultat")).toBeVisible();
});
