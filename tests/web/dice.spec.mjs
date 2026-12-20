import { expect, test } from "@playwright/test";

test("the highest roll starts and dice are absent from match options", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/");

  const button = (name) => page.getByRole("button", { name, exact: true });
  const diceOverlay = page.getByRole("button", { name: /Tap anywhere to continue/ });
  const life = page.getByText("20", { exact: true });
  await button("Settings").click();
  await expect(button("D20")).toHaveAttribute("aria-selected", "true");
  await button("Close").click();
  await button("Start with a dice roll").click();
  await expect(diceOverlay).toBeVisible();
  await expect(diceOverlay).toHaveAccessibleName(
    /^\w+ rolled \d+\. \w+ rolled \d+\. Starting player: \w+\. Tap anywhere to continue$/,
  );
  const label = await diceOverlay.getAttribute("aria-label");
  const rolls = [...label.matchAll(/(\w+) rolled (\d+)/g)];
  const highest = rolls.sort((a, b) => Number(b[2]) - Number(a[2]))[0];
  expect(label).toContain(`Starting player: ${highest[1]}.`);
  await expect(diceOverlay.getByText("Starting player")).toBeVisible();
  const hints = diceOverlay.getByText("Tap anywhere to continue", { exact: true });
  await expect(hints).toHaveCount(2);
  expect((await hints.nth(0).boundingBox()).y).toBeLessThan(30);
  expect((await hints.nth(1).boundingBox()).y).toBeGreaterThan(600);
  await page.mouse.click(310, 630);
  await expect(diceOverlay).toBeHidden();
  await page.getByRole("button", { name: "Got it" }).click();
  await expect(life).toHaveCount(2);

  await button("Match options").click();
  await button("Settings").click();
  await button("2d6").click();
  await button("Close").click();
  await expect(button("Roll dice")).toHaveCount(0);
  await expect(life).toHaveCount(2);

  await page.reload();
  await button("Match options").click();
  await button("Settings").click();
  await expect(button("2d6")).toHaveAttribute("aria-selected", "true");
});
