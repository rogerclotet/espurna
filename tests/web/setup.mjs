export async function configureCommander(page) {
  const toggle = page.getByRole("switch", { name: "Commander" });
  if (!(await toggle.isChecked())) await toggle.click();
  // Give the interaction tests a known seating order regardless of the shuffle.
  for (const [index, color] of ["Lime", "Lilac", "Peach", "Mint"].entries()) {
    await page
      .getByRole("button", {
        name: new RegExp("^Seat color " + (index + 1) + ","),
      })
      .click();
    await page.getByRole("button", { name: color, exact: true }).click();
  }
}
