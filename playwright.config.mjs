import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4173";

export default defineConfig({
  testDir: "./tests/web",
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL, locale: "en-US" },
  webServer: {
    command: "expo export --platform web && expo serve --port 4173",
    url: baseURL,
    timeout: 120_000,
  },
});
