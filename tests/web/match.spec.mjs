import { expect, test } from "@playwright/test";

test("a duel saved by Async Storage 2 can be resumed and updated", async ({
  browser,
  baseURL,
}) => {
  const settings = { bestOf: 3, life: 20 };
  const save = {
    settings,
    language: "en",
    helpSeen: ["duel"],
    match: { settings, life: [17, 20], results: [0], pair: 0, swap: false },
  };
  const page = await browser.newPage({
    storageState: {
      cookies: [],
      origins: [{
        origin: baseURL,
        localStorage: [{ name: "espurna.duel.v1", value: JSON.stringify(save) }],
      }],
    },
  });
  await page.goto("/");
  await expect(page.getByText("17", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: /, Remove life$/ }).last().click();
  await expect(page.getByText("16", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText("16", { exact: true })).toBeVisible();
  await expect(page.getByLabel(/, Games won: 1$/)).toBeVisible();
  await page.close();
});

test("reopening the app restores the score and life totals of an active match", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Match length/ }).click();
  await page.getByRole("button", { name: /Best of 3/ }).click();
  await page.getByRole("button", { name: /Starting life/ }).click();
  await page.getByRole("textbox", { name: "Starting life" }).fill("37");
  await page.getByRole("button", { name: "Apply" }).click();
  await page.getByRole("button", { name: "Start without rolling" }).click();
  await page.getByRole("button", { name: "Got it" }).click();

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

test("the board ignores edge touches and drags but keeps taps and holds", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/");
  await page.getByRole("button", { name: "Start without rolling" }).click();
  await page.getByRole("button", { name: "Got it" }).click();
  const life = page.getByText("20", { exact: true });
  await expect(life).toHaveCount(2);
  for (const y of [200, 600]) {
    await page.mouse.click(10, y);
    await page.mouse.click(380, y);
    await page.mouse.move(42, y);
    await page.mouse.down();
    await page.mouse.move(128, y, { steps: 6 });
    await page.mouse.up();
    await expect(life).toHaveCount(2);
  }
  await page.mouse.click(65, 600);
  await expect(page.getByText("19", { exact: true })).toBeVisible();
  await page.mouse.click(65, 200, { delay: 650 });
  await expect(page.getByText("30", { exact: true })).toBeVisible();
});

test("returning home preserves a duel until it finishes", async ({ page }) => {
  const button = (name) => page.getByRole("button", { name, exact: true });
  await page.goto("/");
  await button("Start without rolling").click();
  await page.getByRole("button", { name: "Got it" }).click();
  await button(/, Remove life$/).first().click();
  await button("Match options").click();
  await button("Home").click();
  await button("Go home").click();
  await expect(button("Continue match")).toBeVisible();
  await page.reload();
  await button("Continue match").click();
  await expect(page.getByText("19", { exact: true })).toBeVisible();
  await button("Match options").click();
  await button("Result").click();
  await button("Draw").click();
  await button("Go home").click();
  await expect(button("Start without rolling")).toBeVisible();
  await expect(button("Continue match")).toHaveCount(0);
});
