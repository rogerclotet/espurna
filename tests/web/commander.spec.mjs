import { test, expect } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 } });
test("damage follows its source, both exits work and the match survives reload", async ({
  page,
}) => {
  const button = (name) => page.getByRole("button", { name, exact: true });
  await page.goto("/");
  await page.getByRole("radio", { name: /Commander/ }).click();
  await button("Start match").click();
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
  await page.getByRole("radio", { name: /Duel/ }).click();
  await button("Continue match").click();
  await expect(map).toHaveAccessibleName(/Mint 1/);
  await map.click();
  await button("Lime, Close").click();
  await button("Match options").click();
  await button("Home").click();
  await button("Go home").click();
  await button("Start match").click();
  await expect(map).toHaveAccessibleName(/Mint 0/);
  await expect(page.getByText("40", { exact: true })).toHaveCount(4);
});
test("four dice results and four possible winners", async ({ page }) => {
  const button = (name) => page.getByRole("button", { name, exact: true });
  await page.goto("/");
  await page.getByRole("radio", { name: /Commander/ }).click();
  await button("Start with a dice roll").click();
  await button(/^(\w+ rolled \d+\. ){4}Starting player: \w+\. Tap anywhere/).click();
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
  await page.getByRole("radio", { name: /Commander/ }).click();
  await button("Start match").click();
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
  await page.getByRole("radio", { name: /Commander/ }).click();
  await page.getByRole("button", { name: "Start match" }).click();
  await page.getByRole("button", { name: "Got it" }).click();
  const totals = page.getByText("40", { exact: true });
  await expect(totals).toHaveCount(4);
  await page.mouse.click(100, 12);
  await expect(totals).toHaveCount(3);
  await page.mouse.click(100, 832);
  await expect(totals).toHaveCount(2);
});
