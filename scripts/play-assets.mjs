import { readFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { strings } from "../src/strings.ts";

const subtitles = {
  ca: "Comptador de vides<br>per a dos jugadors",
  "en-US": "Life counter<br>for two players",
  "es-ES": "Contador de vidas<br>para dos jugadores",
};
const devices = [
  ["phone", 360, 720, 3],
  ["tablet-7", 600, 960, 2],
  ["tablet-10", 800, 1280, 2],
];

async function feature(page, locale) {
  const art = await page.locator('svg[viewBox="0 0 220 166"]').evaluate(el => el.outerHTML);
  const font = readFileSync("node_modules/@expo-google-fonts/dm-sans/700Bold/DMSans_700Bold.ttf").toString("base64");
  const banner = await page.context().browser().newPage({ viewport: { width: 1024, height: 500 } });
  await banner.setContent(`<style>
    @font-face { font-family: DM; src: url(data:font/ttf;base64,${font}) }
    body { margin: 0; background: #edaf90; color: #20271f; font: 118px/1 DM; letter-spacing: -7px }
    main { position: absolute; top: 120px; left: 66px }
    small { display: block; font: 38px/1.1 DM; letter-spacing: -1px; margin: 30px 0 0 6px }
    aside { position: absolute; width: 465px; height: 400px; right: 12px; top: 50px }
    svg { overflow: visible }
  </style><aside>${art}</aside><main>espurna<small>${subtitles[locale]}</small></main>`);
  await banner.evaluate(() => document.fonts.ready);
  await banner.screenshot({path: `store/play/${locale}/feature.png`});
  await banner.close();
}

async function capture(browser, locale, [device, width, height, deviceScaleFactor]) {
  const t = strings[locale.split("-")[0]];
  const page = await browser.newPage({
    locale, viewport: { width, height }, deviceScaleFactor, colorScheme: "light",
  });
  page.setDefaultTimeout(10000);
  await page.route("http://localhost/**", route => {
    const path = new URL(route.request().url()).pathname.slice(1);
    return route.fulfill({ path: "dist/" + (path || "index.html") });
  });
  await page.goto("http://localhost/");
  const button = name => page.getByRole("button", { name, exact: true });
  const snap = async name => {
    await page.mouse.move(0, 0);
    // Let the app finish its animated transitions before capturing.
    await page.waitForTimeout(900);
    await page.screenshot({ path: `store/play/${locale}/${device}/${name}.png` });
  };
  await page.getByText(t.bo3, { exact: true }).click();
  await page.evaluate(() => document.fonts.ready);
  if (device === "phone") await feature(page, locale);
  await snap("02-setup");
  // Keep the palette and roll consistent across translations.
  await page.evaluate(() => {
    let seed = 12;
    Math.random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  });
  await button(t.startWithDice).click();
  await page.getByText(t.tapToContinue, { exact: true }).first().waitFor();
  await snap("03-dice");
  await page.mouse.click(10, 10);
  const remove = page.getByRole("button", { name: new RegExp(t.dec + "$") }).first();
  for (let i = 0; i < 3; i++) await remove.click();
  await page.getByText("17", { exact: true }).waitFor();
  await snap("01-duel");
  await button(t.options).click();
  await button(t.rollDice).waitFor();
  await snap("04-options");
  await page.close();
}

const browser = await chromium.launch();
try {
  for (const locale of Object.keys(subtitles)) {
    await Promise.all(devices.map(device => capture(browser, locale, device)));
  }
} finally {
  await browser.close();
}
