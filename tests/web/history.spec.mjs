import { configureCommander } from "./setup.mjs";
import { test, expect } from "@playwright/test";
test.use({ viewport: { width: 320, height: 640 } });
test("Duel groups taps and holds and clears history in a new match", async ({
  page,
}) => {
  const button = (name) => page.getByRole("button", { name, exact: true });
  await page.goto("/");
  await button("Start without rolling").click();
  await page.getByRole("button", { name: "Got it" }).click();
  const remove = button(/, Remove life$/).first();
  await remove.click();
  await remove.click({ delay: 650 });
  await expect(page.getByText("-11", { exact: true })).toBeVisible();
  await page.reload();
  await button("Match options").click();
  await button("History").click();
  await expect(page.getByText("↓11")).toBeVisible();
  await expect(
    page.getByRole("dialog").getByText("9", { exact: true }),
  ).toBeVisible();
  await button("Close").click();
  await button("Match options").click();
  await button("Home").click();
  await button("Go home").click();
  await button("Start without rolling").click();
  await button("Match options").click();
  await expect(button("Undo")).toHaveCount(0);
  await button("History").click();
  await expect(page.getByText("No changes yet")).toBeVisible();
});
test("Commander ignores drags and groups linked damage with other players", async ({
  page,
}) => {
  const button = (name) => page.getByRole("button", { name, exact: true });
  await page.goto("/");
  await configureCommander(page);
  await button("Start without rolling").click();
  await page.getByRole("button", { name: "Got it" }).click();
  const { x, y, width, height } = await button("Lime, Add life").boundingBox();
  await page.mouse.move(x + width / 2, y + height / 2);
  await page.mouse.down();
  await page.mouse.move(x + width / 2, y + height / 2 + 30, { steps: 5 });
  await page.mouse.up();
  await expect(page.getByText("40", { exact: true })).toHaveCount(4);
  const map = button(/^Lime, Commander damage/);
  await map.click();
  await button("Mint, Add commander damage").click();
  await expect(page.getByText("+1", { exact: true })).toBeVisible();
  await button("Close").click();
  await expect(page.getByText("-1", { exact: true })).toBeVisible();
  await button("Mint, Add life").click();
  await button("Match options").click();
  await button("History").click();
  await expect(page.getByText("↓1")).toBeVisible();
  await expect(page.getByText("↑1")).toBeVisible();
  await expect(
    page.getByRole("dialog").getByText("39", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("dialog").getByText("41", { exact: true }),
  ).toBeVisible();
});

test("match controls keep the screen awake and respect the saved haptics toggle", async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.pulses = [];
    Object.defineProperty(navigator, "vibrate", {
      value: (pattern) => window.pulses.push(pattern),
    });
    Object.defineProperty(navigator, "wakeLock", {
      value: {
        request: async () => {
          window.awake = true;
          return {
            release() {
              window.awake = false;
            },
          };
        },
      },
    });
  });
  await page.goto("/");
  const button = (name) => page.getByRole("button", { name, exact: true });
  await button("Start without rolling").click();
  await page.getByRole("button", { name: "Got it" }).click();
  await expect.poll(() => page.evaluate(() => window.awake)).toBe(true);
  for (const state of ["hidden", "visible"]) {
    await page.evaluate((state) => {
      Object.defineProperty(document, "visibilityState", {
        configurable: true,
        value: state,
      });
      document.dispatchEvent(new Event("visibilitychange"));
    }, state);
    await expect
      .poll(() => page.evaluate(() => window.awake))
      .toBe(state === "visible");
  }
  const add = button(/, Add life$/).first();
  await add.click();
  await add.click({ delay: 650 });
  const pulses = await page.evaluate(() => window.pulses);
  expect(pulses).toHaveLength(2);
  expect(pulses[1][0]).toBeGreaterThan(pulses[0][0]);
  await button("Match options").click();
  await button("Settings").click();
  await page.getByLabel("Haptic feedback", { exact: true }).click();
  await button("Close").click();
  await button("Close").click();
  await page.reload();
  await add.click();
  await expect(page.getByText("32", { exact: true })).toBeVisible();
  expect(await page.evaluate(() => window.pulses)).toHaveLength(0);
  await button("Match options").click();
  await button("Home").click();
  await button("Go home").click();
  await expect.poll(() => page.evaluate(() => window.awake)).toBe(false);
});

test("a negative Duel portrait can be restored from its skull", async ({
  page,
}) => {
  const button = (name) => page.getByRole("button", { name, exact: true });
  await page.goto("/");
  await page.getByRole("button", { name: /Starting life/ }).click();
  await page.getByRole("textbox", { name: "Starting life" }).fill("9");
  await page.getByRole("button", { name: "Apply" }).click();
  await button("Start without rolling").click();
  await page.getByRole("button", { name: "Got it" }).click();
  const remove = button(/, Remove life$/).first();
  const name = (await remove.getAttribute("aria-label")).split(",")[0];
  await remove.click({ delay: 650 });
  await expect(button("Undo")).toHaveCount(0);
  await button("Keep playing").click();
  await expect(page.getByText("-1", { exact: true })).toHaveCount(0);
  await expect(button(name + ", Remove life")).toHaveCount(0);
  await button(name + ", Add life").click({ delay: 650 });
  await expect(button(name + ", Remove life")).toBeVisible();
  await expect(page.getByText("9", { exact: true })).toHaveCount(2);
});
