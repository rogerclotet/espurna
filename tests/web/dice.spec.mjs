import { expect, test } from "@playwright/test";

test("start and radial rolls can be dismissed without changing life totals", async ({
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
    /^\w+ rolled \d+\. \w+ rolled \d+\. Tap anywhere to continue$/,
  );
  await expect(diceOverlay.getByText(/You start|You go second/)).toHaveCount(0);
  const hints = diceOverlay.getByText("Tap anywhere to continue", { exact: true });
  await expect(hints).toHaveCount(2);
  expect((await hints.nth(0).boundingBox()).y).toBeLessThan(30);
  expect((await hints.nth(1).boundingBox()).y).toBeGreaterThan(600);
  await page.mouse.click(310, 630);
  await expect(diceOverlay).toBeHidden();
  await expect(life).toHaveCount(2);

  await button("Match options").click();
  await button("Settings").click();
  await button("2d6").click();
  await button("Close").click();
  await button("Roll dice").click();
  await expect(diceOverlay).toBeVisible();
  await page.mouse.click(10, 10);
  await expect(diceOverlay).toBeHidden();
  await expect(life).toHaveCount(2);

  await page.reload();
  await button("Match options").click();
  await button("Settings").click();
  await expect(button("2d6")).toHaveAttribute("aria-selected", "true");
});
