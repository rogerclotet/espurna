import { test, expect } from "@playwright/test";

test.use({ viewport: { width: 320, height: 640 } });

test("names stay with seats, persist, and are saved separately for paused games", async ({
  page,
}) => {
  const button = (name) => page.getByRole("button", { name, exact: true });
  const first = button(/^Seat color 1,/);
  const second = button(/^Seat color 2,/);
  const field = page.getByRole("textbox", { name: "Name (optional)" });
  await page.goto("/");
  const color = (await second.getAttribute("aria-label")).split(", ")[1];
  await first.click();
  await field.fill("  Núria  ");
  await button(color).click();
  await expect(first).toHaveAccessibleName(
    "Seat color 1, " + color + ", Núria",
  );
  await page.reload();
  await expect(first).toHaveAccessibleName(/, Núria$/);
  await button("Start without rolling").click();
  await button("Got it").click();
  await button("Núria, Add life").click();
  await button("Match options").click();
  await button("History").click();
  await expect(page.getByRole("heading", { name: "Núria" })).toBeVisible();
  await button("Close").click();
  await button("Match options").click();
  await button("Home").click();
  await button("Go home").click();
  await first.click();
  await expect(field).toHaveValue("Núria");
  await field.fill(" ");
  await button("Apply").click();
  await expect(first).not.toHaveAccessibleName(/Núria/);
  await button("Continue match").click();
  await page.reload();
  await button("Match options").click();
  await button("Result").click();
  await expect(button("Núria wins")).toBeVisible();
});

test("long Commander names stay clear of the map and hub at six seats", async ({
  page,
}) => {
  const button = (name) => page.getByRole("button", { name, exact: true });
  await page.goto("/");
  await page.getByRole("switch", { name: "Commander" }).click();
  await button("4 players").click();
  await button("6").click();
  const name = "Alexandra the Extraordinary";
  await button(/^Seat color 2,/).click();
  await page.getByRole("textbox").fill(name);
  await button("Apply").click();
  await button("Start without rolling").click();
  await button("Got it").click();
  const map = button(new RegExp("^" + name + ", Commander damage"));
  const label = await page.getByText(name, { exact: true }).boundingBox();
  // Seat 2 faces left, so its local bottom is the right edge of the screen.
  expect(label.x + label.width).toBeGreaterThan(310);
  await button("Match options").click();
  await button("Monarch").click();
  await button(name + ", Monarch").click();
  for (const control of [
    map,
    button("Match options"),
    button(name + ", Monarch"),
  ]) {
    const box = await control.boundingBox();
    expect(
      label.x + label.width <= box.x ||
        box.x + box.width <= label.x ||
        label.y + label.height <= box.y ||
        box.y + box.height <= label.y,
    ).toBe(true);
  }
  await map.click();
  await button(name + ", Close").click();
});

test("switching modes clears all setup names in both directions", async ({
  page,
}) => {
  await page.goto("/");
  const toggle = page.getByRole("switch", { name: "Commander" });
  const button = (name) => page.getByRole("button", { name, exact: true });
  const field = page.getByRole("textbox");
  for (const name of ["Mar", "Nil"]) {
    await button(/^Seat color 1,/).click();
    await expect(field).toHaveValue("");
    await field.fill(name);
    await button("Apply").click();
    await toggle.click();
    await page.reload();
    await expect(button(/^Seat color 1,/)).toHaveAccessibleName(
      /^Seat color 1, [^,]+$/,
    );
  }
});

test("four Commander names occupy the four outside corners in setup and play", async ({
  page,
}) => {
  const button = (name) => page.getByRole("button", { name, exact: true });
  await page.goto("/");
  await page.getByRole("switch", { name: "Commander" }).click();
  const names = ["Mar", "Nil", "Laia", "Pau"];
  for (const [index, name] of names.entries()) {
    await button(new RegExp("^Seat color " + (index + 1) + ",")).click();
    await page.getByRole("textbox").fill(name);
    await button("Apply").click();
  }
  for (const setup of [true, false]) {
    if (!setup) {
      await button("Start without rolling").click();
      await button("Got it").click();
    }
    for (const [index, name] of names.entries()) {
      const label = await page.getByText(name, { exact: true }).boundingBox();
      const seat = setup
        ? await button(new RegExp(", " + name + "$")).boundingBox()
        : { x: 0, y: 0, width: 320, height: 640 };
      const dx =
        index < 2
          ? seat.x + seat.width - label.x - label.width
          : label.x - seat.x;
      const dy =
        index % 2
          ? seat.y + seat.height - label.y - label.height
          : label.y - seat.y;
      expect(Math.abs(dx)).toBeLessThan(16);
      expect(Math.abs(dy)).toBeLessThan(16);
    }
  }
  // The upper-right player's name shares the right edge with their status.
  await page.mouse.move(265, 160);
  await page.mouse.down();
  await page.mouse.move(200, 160, { steps: 8 });
  await page.mouse.up();
  await button("Mar, Poison +1").click();
  await button("Mar, Close").click();
  await button("Mar, Player status, Poison 1").click();
  await expect(button("Mar, Poison -1")).toBeEnabled();
});
