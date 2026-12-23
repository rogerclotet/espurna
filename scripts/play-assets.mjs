import { readFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { brand } from "../src/brand.ts";
import { strings } from "../src/strings.ts";

const subtitles = {
  ca: "Comptador de vides MTG",
  "en-US": "MTG life counter",
  "es-ES": "Contador de vidas MTG",
};
const devices = [
  ["phone", 360, 720, 3],
  ["tablet-7", 600, 960, 2],
  ["tablet-10", 800, 1280, 2],
];

async function feature(browser, locale) {
  const font = readFileSync("node_modules/@expo-google-fonts/dm-sans/700Bold/DMSans_700Bold.ttf").toString("base64");
  const banner = await browser.newPage({ viewport: { width: 1024, height: 500 } });
  await banner.setContent(`<style>
    @font-face { font-family: DM; src: url(data:font/ttf;base64,${font}) }
    body { margin: 0; background: ${brand.ground}; color: ${brand.spark}; font: 118px/1 DM; letter-spacing: -7px }
    main { position: absolute; top: 50%; transform: translateY(-50%); left: 66px }
    small { display: block; font: 38px/1.1 DM; letter-spacing: -1px; margin: 30px 0 0 6px }
    aside { position: absolute; width: 396px; right: 70px; top: 52px }
    svg { overflow: visible }
  </style><aside>
    <svg viewBox="${brand.viewBox}">
      <circle r="${brand.radius}" fill="${brand.disc}"/>
      <path d="${brand.path}" stroke="${brand.ground}" stroke-width="${brand.gap}" stroke-linejoin="round"/>
      <path d="${brand.path}" fill="${brand.spark}"/>
    </svg>
  </aside><main>espurna<small>${subtitles[locale]}</small></main>`);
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
  await page.getByText(t.bo1,{exact:true}).click();
  await page.getByText(t.bo3, { exact: true }).click();
  await page.evaluate(() => document.fonts.ready);
  if (device === "phone") await feature(browser, locale);
  await snap("05-setup");
  // Keep the palette consistent across translations.
  await page.evaluate(() => {
    let seed = 12;
    Math.random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  });
  await button(t.start).click();
  await button(t.gotIt).click();
  const remove = page.getByRole("button", { name: new RegExp(t.dec + "$") }).first();
  for (let i = 0; i < 3; i++) await remove.click();
  await page.getByText("17", { exact: true }).waitFor();
  await snap("02-duel");
  await button(t.options).click();
  await button(t.help).waitFor();
  await snap("04-options");
  await button(t.home).click();
  await button(t.goHome).click();
  await page.getByRole("switch", { name: "Commander" }).click();
  const colors = Object.values(t.colors);
  for(const [index,color] of colors.slice(0,4).entries()){
    await page.getByRole("button",{name:new RegExp("^"+t.color+" "+(index+1)+",")}).click();
    await button(color).click();
  }
  await button(t.start).click();
  await button(t.gotIt).click();
  // Space turns apart so the history shows separate five-second windows.
  for (const [target, source, amount] of [[0, 2, 6], [1, 0, 3], [3, 1, 8]]) {
    await page.getByRole("button", { name: new RegExp("^" + colors[target] + ", " + t.damage) }).click();
    const add = button(colors[source] + ", " + t.addDamage);
    for (let i = 0; i < amount; i++) await add.click();
    await button(t.close).click();
    await page.waitForTimeout(5100);
  }
  await page.reload();
  await button(t.options).waitFor();
  await snap("01-commander");
  await button(t.options).click();
  await button(t.history).click();
  await page.getByRole("dialog").getByText("34", { exact: true }).waitFor();
  await snap("03-history");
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
