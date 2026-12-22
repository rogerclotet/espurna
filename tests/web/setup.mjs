export async function configureCommander(page) {
  await page.getByRole("radio", { name: /Commander/ }).click();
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
