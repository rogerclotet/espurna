import { readFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { brand } from "../src/brand.ts";

const subtitles = {
  ca: "Comptador de vides MTG",
  "en-US": "MTG life counter",
  "es-ES": "Contador de vidas MTG",
};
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

const browser = await chromium.launch();
try {
  for (const locale of Object.keys(subtitles)) {
    await feature(browser, locale);
  }
} finally {
  await browser.close();
}
