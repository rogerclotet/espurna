import { configureCommander } from "./setup.mjs";
import { test, expect } from "@playwright/test";

async function swipe(page, x, y, dx, dy) {
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx, y + dy, { steps: 8 });
  await page.mouse.up();
}

test.use({ viewport: { width: 320, height: 640 } });

test("partner taxes and poison stay with their commander seat", async ({
  page,
}) => {
  const button = (name) => page.getByRole("button", { name, exact: true });
  await page.goto("/");
  await configureCommander(page);
  await button("Start without rolling").click();
  await page.getByRole("button", { name: "Got it" }).click();
  await swipe(page, 265, 160, -65, 0);
  await expect(button("Lime, Commander tax -2")).toBeDisabled();
  await button("Lime, Commander tax +2").click();
  await button("Lime, Partner tax +2").click();
  await button("Lime, Partner tax +2").click();
  await button("Lime, Poison +1").click();
  await button("Lime, Close").click();
  const badge = button(
    "Lime, Player status, Commander tax 2, Partner tax 4, Poison 1",
  );
  await expect(badge).toBeVisible();
  await page.reload();
  await badge.click();
  await button("Lime, Commander tax -2").click();
  await button("Lime, Close").click();
  await expect(
    button("Lime, Player status, Partner tax 4, Poison 1"),
  ).toBeVisible();
  await expect(page.getByText("40", { exact: true })).toHaveCount(4);
});

test("duel poison offers a result at ten and allows correction", async ({
  page,
}) => {
  const button = (name) => page.getByRole("button", { name, exact: true });
  await page.goto("/");
  await button("Start without rolling").click();
  await page.getByRole("button", { name: "Got it" }).click();
  await swipe(page, 145, 480, 0, -70);
  await expect(button(/tax/)).toHaveCount(0);
  for (let i = 0; i < 10; i++) await button(/, Poison \+1$/).click();
  await expect(page.getByText(/has 10 poison counters/)).toBeVisible();
  await button("Keep playing").click();
  await button(/, Poison -1$/).click();
  await button(/, Close$/).click();
  await expect(button(/, Player status, Poison 9$/)).toBeVisible();
  await expect(page.getByText("20", { exact: true })).toHaveCount(2);
});

test("the guide reopens from Help and each Commander swipe follows its tile", async ({
  page,
}) => {
  const button = (name) => page.getByRole("button", { name, exact: true });
  await page.goto("/");
  await configureCommander(page);
  await button("Start without rolling").click();
  await button("Got it").click();
  await button("Match options").click();
  await button("Help").click();
  await button("Got it").click();
  await expect(button(/Player status/)).toHaveCount(0);
  for (const [x, y, dx, name] of [
    [70, 130, 60, "Peach"],
    [70, 470, 60, "Mint"],
    [245, 470, -60, "Lilac"],
    [245, 130, -60, "Lime"],
  ]) {
    await swipe(page, x, y, -dx, 0);
    await expect(button(/Poison/)).toHaveCount(0);
    await swipe(page, x, y, dx, 0);
    await button(name + ", Close").click();
  }
  await expect(page.getByText("40", { exact: true })).toHaveCount(4);
});

test("the panel follows the drag over a stationary tile and slides back down", async ({
  page,
}) => {
  await page.goto("/");
  const button = (name) => page.getByRole("button", { name, exact: true });
  await button("Start without rolling").click();
  await button("Got it").click();
  const life = page.getByText("20", { exact: true }).last();
  const original = await life.boundingBox();
  const poison = page.getByText("Poison", { exact: true });
  await swipe(page, 140, 540, 0, -28);
  await expect(poison).toHaveCount(0);
  await page.mouse.move(140, 540);
  await page.mouse.down();
  await page.mouse.move(140, 460, { steps: 6 });
  const first = await poison.boundingBox();
  await page.mouse.move(140, 400, { steps: 6 });
  await expect
    .poll(async () => Math.round(first.y - (await poison.boundingBox()).y))
    .toBe(60);
  expect(await life.boundingBox()).toEqual(original);
  await page.mouse.up();
  await expect(button(/, Poison \+1$/)).toBeInViewport();
  await swipe(page, 110, 415, 0, 100);
  await expect(poison).toHaveCount(0);
  await expect(page.getByText("20", { exact: true })).toHaveCount(2);
});
