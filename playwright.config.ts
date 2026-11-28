import { defineConfig, devices } from "@playwright/test";

// 정적 빌드한 Storybook을 띄워 테스트한다(개발 서버보다 CI에서 결정적).
export default defineConfig({
  testDir: "e2e",
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL: "http://localhost:6006/" },
  webServer: {
    command: "pnpm build-storybook --quiet && pnpm exec http-server storybook-static -p 6006 -s -c-1 --silent",
    url: "http://localhost:6006/iframe.html",
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
});
