import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  use: { baseURL: "http://localhost:5187", channel: "chrome", headless: true },
  webServer: {
    command: "npm run dev -- --port 5187 --strictPort",
    url: "http://localhost:5187",
    reuseExistingServer: false,
  },
});
