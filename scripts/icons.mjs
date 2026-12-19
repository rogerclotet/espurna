import { chromium } from "@playwright/test";
import { brand } from "../src/brand.ts";

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  for (const [file, size, scale, transparent] of [
    ["assets/icon.png", 1024, 0.81, false],
    ["store/play/icon.png", 512, 0.81, false],
    ["assets/android-icon-foreground.png", 1024, 0.6, true],
    ["assets/android-icon-monochrome.png", 1024, 0.6, true],
  ]) {
    const mono = file.includes("monochrome");
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(`<body style="margin:0;background:${transparent ? "transparent" : brand.ground}">
      <svg width="${size}" height="${size}" viewBox="${brand.viewBox}">
        <defs><mask id="cut">
          <circle r="${brand.radius}" fill="white"/>
          <path d="${brand.path}" stroke="black" stroke-width="${brand.gap}"/>
        </mask></defs>
        <g transform="scale(${scale})">
          <circle r="${brand.radius}" fill="${mono ? "white" : brand.disc}" mask="url(#cut)"/>
          <path d="${brand.path}" fill="${mono ? "white" : brand.spark}"/>
        </g>
      </svg>`);
    await page.screenshot({ path: file, omitBackground: transparent });
  }
} finally {
  await browser.close();
}
