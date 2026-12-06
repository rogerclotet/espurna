import { expect, test } from "@playwright/test";

test("appearance follows the system until overridden and settings persist across screens", async ({
  page,
}) => {
  const button = (name) => page.getByRole("button", { name, exact: true });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  const heading = page.getByRole("heading", { name: "Match setup" });
  await expect(heading).toBeVisible();
  const color = () => heading.evaluate((el) => getComputedStyle(el).color);
  const darkInk = await color();
  await page.emulateMedia({ colorScheme: "light" });
  await expect.poll(color).not.toBe(darkInk);
  await button("Settings").click();
  await button("Dark").click();
  await button("Català").click();
  await button("Tanca").click();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Configura la partida" }),
  ).toHaveCSS("color", darkInk);
  await button("Comença el matx").click();
  await button("Opcions del matx").click();
  await button("Configuració").click();
  await expect(button("Fosc")).toHaveAttribute("aria-selected", "true");
  await button("Tanca").click();
  await expect(button("Registra el resultat")).toBeVisible();
});
