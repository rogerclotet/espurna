import { expect, test } from "@playwright/test";

test.use({ hasTouch: true, viewport: { width: 390, height: 700 } });

test("tapping the blurred backdrop cancels menus without changing the match", async ({
  page,
}) => {
  await page.goto("/");
  const button = (name) => page.getByRole("button", { name, exact: true });
  const tapBackdrop = () => page.touchscreen.tap(10, 10);
  const settings = page.getByRole("heading", { name: "Settings" });

  await button("Settings").tap();
  await expect(settings).toBeVisible();
  await tapBackdrop();
  await expect(settings).toBeHidden();

  await button("Start without rolling").tap();
  await page.getByRole("button", { name: "Got it" }).click();
  await page.getByRole("button", { name: /, Remove life$/ }).first().tap();
  const life = page.getByText("19", { exact: true });
  const options = button("Match options");
  const close = button("Close");

  await options.tap();
  await expect(close).toBeVisible();
  // The wheel's square layout extends into the visible backdrop at its corners.
  await page.touchscreen.tap(10, 170);
  await expect(close).toBeHidden();
  await expect(life).toBeVisible();

  await options.tap();
  await button("Settings").tap();
  await expect(settings).toBeVisible();
  await tapBackdrop();
  await expect(settings).toBeHidden();
  await expect(button("Reset life")).toHaveCount(0);

  await button("Home").tap();
  const confirm = button("Go home");
  await expect(confirm).toBeVisible();
  await tapBackdrop();
  await expect(confirm).toBeHidden();
  await expect(life).toBeVisible();
});
