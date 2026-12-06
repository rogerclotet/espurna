import { expect, test } from "@playwright/test";

test("reopening the app restores the score and life totals of an active match", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Best of 3/ }).click();
  await page.getByRole("textbox", { name: "Starting life" }).fill("37");
  await page.getByRole("button", { name: "Start match" }).click();

  const lifeControls = page.getByRole("button", { name: /, Remove life$/ });
  const removeLife = lifeControls.first();
  const color = (await removeLife.getAttribute("aria-label")).split(", ")[0];
  const bottomColor = (
    await lifeControls.last().getAttribute("aria-label")
  ).split(", ")[0];
  await page.getByRole("button", { name: "Match options" }).click();
  await page.getByRole("button", { name: "Result", exact: true }).click();
  const results = page.getByRole("button", { name: / wins$|^Draw$/ });
  await expect(results).toHaveText([`${color} wins`, `${bottomColor} wins`, "Draw"]);
  await page.getByRole("button", { name: `${color} wins` }).click();
  await removeLife.click();

  const gameWin = page.getByLabel(`${color}, Games won: 1`);
  const changedLife = page.getByText("36", { exact: true });
  await expect(gameWin).toBeVisible();
  await expect(changedLife).toBeVisible();

  await page.reload();

  await expect(gameWin).toBeVisible();
  await expect(changedLife).toBeVisible();
  await expect(page.getByText("37", { exact: true })).toBeVisible();
});
