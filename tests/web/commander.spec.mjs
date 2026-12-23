import { configureCommander } from "./setup.mjs";
import { test, expect } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 } });
test("damage follows its source, both exits work and the match survives reload", async ({
  page,
}) => {
  const button = (name) => page.getByRole("button", { name, exact: true });
  await page.goto("/");
  await configureCommander(page);
  await button("Start without rolling").click();
  await page.getByRole("button", { name: "Got it" }).click();
  const map = button(/^Lime, Commander damage/);
  await map.click();
  await expect(button(/, Add commander damage$/)).toHaveCount(3);
  await button("Mint, Add commander damage").click();
  await button("Mint, Add commander damage").click();
  await button("Mint, Remove commander damage").click();
  await button("Close").click();
  await expect(map).toHaveAccessibleName(/Mint 1/);
  await expect(page.getByText("39", { exact: true })).toBeVisible();
  await page.reload();
  await expect(map).toHaveAccessibleName(/Mint 1/);
  await button("Match options").click();
  await button("Home").click();
  await button("Go home").click();
  await page.getByRole("switch", { name: "Commander" }).click();
  await button("Continue match").click();
  await expect(map).toHaveAccessibleName(/Mint 1/);
  await map.click();
  await button("Lime, Close").click();
  await button("Match options").click();
  await button("Home").click();
  await button("Go home").click();
  await configureCommander(page);
  await button("Start without rolling").click();
  await expect(map).toHaveAccessibleName(/Mint 0/);
  await expect(page.getByText("40", { exact: true })).toHaveCount(4);
});
test("four dice results and four possible winners", async ({ page }) => {
  const button = (name) => page.getByRole("button", { name, exact: true });
  await page.goto("/");
  await configureCommander(page);
  await button("Roll & start").click();
  await button(
    /^(\w+ rolled \d+\. ){4}Starting player: \w+\. Tap anywhere/,
  ).click();
  await page.getByRole("button", { name: "Got it" }).click();
  await button("Match options").click();
  await button("Result").click();
  await expect(button(/ wins$/)).toHaveCount(4);
  await button("Mint wins").click();
  await button("Play again").click();
  await expect(page.getByText("40", { exact: true })).toHaveCount(4);
});

test("life and single-source damage warnings clear when corrected", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/");
  const button = (name) => page.getByRole("button", { name, exact: true });
  await configureCommander(page);
  await button("Start without rolling").click();
  await page.getByRole("button", { name: "Got it" }).click();
  const map = button(/^Mint, Commander damage/);
  await map.click();
  const add = button("Peach, Add commander damage");
  await add.click({ delay: 650 });
  await add.click({ delay: 650 });
  await add.click();
  await button("Close").click();
  const warning = page.getByText("19", { exact: true });
  await expect(warning).toHaveCSS("color", "rgb(136, 30, 34)");

  await map.click();
  await button("Peach, Remove commander damage").click();
  await button("Mint, Close").click();
  const life = page.locator('[aria-live="polite"]');
  await expect(life.filter({ hasText: /^20$/ })).toHaveCSS(
    "color",
    "rgb(32, 39, 31)",
  );
  await button("Mint, Remove life").click({ delay: 650 });
  await button("Mint, Remove life").click({ delay: 650 });
  await expect(life.filter({ hasText: /^0$/ })).toHaveCount(0);
  await expect(map).toHaveCount(0);
  await button("Mint, Add life").click();
  await expect(page.getByText("1", { exact: true })).toHaveCSS(
    "color",
    "rgb(32, 39, 31)",
  );
});

test("life controls reach both ends of a portrait phone", async ({ page }) => {
  await page.goto("/");
  await configureCommander(page);
  await page.getByRole("button", { name: "Start without rolling" }).click();
  await page.getByRole("button", { name: "Got it" }).click();
  const totals = page.getByText("40", { exact: true });
  await expect(totals).toHaveCount(4);
  await page.mouse.click(100, 12);
  await expect(totals).toHaveCount(3);
  await page.mouse.click(100, 832);
  await expect(totals).toHaveCount(2);
});

for (const count of [2, 3, 5, 6]) {
  test(`${count} players keep their preview seats through dice, damage and reload`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/");
    const button = (name) => page.getByRole("button", { name, exact: true });
    await page.getByRole("switch", { name: "Commander" }).click();
    await button(/4 players/).click();
    await button(String(count)).click();
    await button(/Starting life/).click();
    await button("30").click();
    await expect(page.getByText("30", { exact: true })).toHaveCount(count);
    const seat = button(new RegExp("^Seat color " + count + ","));
    await seat.click();
    await button("Gold").click();
    await expect(seat).toHaveAccessibleName(/Gold$/);
    await button("Roll & start").click();
    const dice = button(/Starting player:/);
    await expect(dice).toHaveAccessibleName(
      new RegExp("^(\\w+ rolled \\d+\\. ){" + count + "}Starting player:"),
    );
    await dice.click();
    await button("Got it").click();
    const map = button(/^Gold, Commander damage/);
    const box = await map.boundingBox();
    if (count === 2) expect(box.y).toBeLessThan(320);
    else if (count === 6) expect(box.x).toBeLessThan(80);
    else expect(box.y).toBeGreaterThan(500);
    await map.click();
    const add = button(/, Add commander damage$/);
    await expect(add).toHaveCount(count - 1);
    await add.first().click();
    await button("Close").click();
    await page.reload();
    await expect(map).toHaveAccessibleName(/ 1\b/);
    await expect(page.getByText("29", { exact: true })).toBeVisible();
    await button("Match options").click();
    await button("Result").click();
    await expect(button(/ wins$/)).toHaveCount(count);
    await button("Gold wins").click();
    await button("Play again").click();
    await expect(page.getByText("30", { exact: true })).toHaveCount(count);
  });
}
