import { test, expect } from "@playwright/test";
import { configureCommander } from "./setup.mjs";
test.use({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
test("tokens transfer independently without touching life, and personal paths resume", async ({
  page,
}) => {
  const button = (name) => page.getByRole("button", { name, exact: true });
  const click = (name) => button(name).click();
  const menu = async (kind) => {
    await click("Match options");
    await click(kind);
  };
  await page.goto("/");
  await configureCommander(page);
  await click("Start without rolling");
  await click("Got it");
  await menu("Monarch");
  await click("Lime, Monarch");
  await menu("Initiative");
  await click("Lime, Initiative");
  await click("Advance");
  await click("Lime, Initiative");
  await click("Forge");
  await click("Advance");
  const box = await button("Lime, Initiative").boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(80, 600, { steps: 10 });
  await page.mouse.up();
  await expect(button("Secret Entrance")).toBeVisible();
  await click("Advance");
  await page.reload();
  await expect(button("Mint, Initiative")).toBeVisible();
  await expect(button("Lime, Monarch")).toBeVisible();
  await expect(page.getByText("40", { exact: true })).toHaveCount(4);
  await click("Lime, Dungeon");
  await expect(button("Stash")).toContainText("Treasure");
  await click("Stash");
  await expect(
    page.getByText("Create a Treasure token.", { exact: true }),
  ).toBeVisible();
  await expect(button("Preview only")).toBeDisabled();
  await click("Secret Entrance");
  await expect(button("Preview only")).toBeDisabled();
  await click("Arena");
  await click("Advance");
  await click("Lime, Dungeon");
  await click("Undo");
  await expect(button("Trap!")).toBeEnabled();
  await click("Close");
  await menu("Initiative");
  await click("Clear Initiative");
  await expect(button("Mint, Dungeon")).toBeVisible();
  await menu("Dungeon");
  await click("Peach, Dungeon");
  await click("Tomb of Annihilation");
  await click("Advance");
  await click("Peach, Dungeon");
  await click("Oubliette");
  await click("Advance");
  await click("Peach, Dungeon");
  await click("Complete");
  await expect(button("Peach, Dungeon")).toHaveCount(0);
  await menu("Dungeon");
  await click("Peach, Dungeon");
  await click("Undo");
  await expect(button("Complete")).toBeVisible();
});
test("duel menu omits Commander mechanics", async ({ page }) => {
  await page.goto("/");
  for (const name of ["Start without rolling", "Got it", "Match options"])
    await page.getByRole("button", { name, exact: true }).click();
  await expect(page.getByRole("button", { name: "History" })).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Initiative|Monarch|Dungeon/ }),
  ).toHaveCount(0);
});

for (const count of [2, 3, 5, 6])
  test(
    "small phone supports both badges with " + count + " players",
    async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto("/");
      const button = (name) => page.getByRole("button", { name, exact: true });
      await page.getByRole("switch", { name: "Commander" }).click();
      await button(/4 players/).click();
      await button(String(count)).click();
      await button(/^Seat color 2,/).click();
      await button("Lime").click();
      await button("Start without rolling").click();
      await button("Got it").click();
      for (const kind of ["Monarch", "Initiative"]) {
        await button("Match options").click();
        await button(kind).click();
        await button("Lime, " + kind).click();
      }
      await button("Advance").click();
      await button("Lime, Monarch").click();
      await button("Close").click();
      await button("Lime, Initiative").click();
      await button("Forge").click();
      await button("Advance").click();
      await expect(page.getByText("40", { exact: true })).toHaveCount(count);
    },
  );
