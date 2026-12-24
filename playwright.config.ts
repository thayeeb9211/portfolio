import { defineConfig, devices } from '@playwright/test';
// Tests run against Cloudflare's local server, so the real security headers and 404 handling apply.
// Chrome is used rather than Chromium because the film test needs its H.264 support.
const port = Number(process.env.PORT ?? 8787), channel = process.env.PW_CHANNEL ?? 'chrome';
const launchOptions = { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }; // 3D without a graphics card
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: process.env.CI ? 2 : undefined,
  timeout: 60_000,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: `http://localhost:${port}`, trace: 'on-first-retry', channel, launchOptions },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel, launchOptions } },
    { name: 'mobile', use: { ...devices['Pixel 7'], channel, launchOptions } },
  ],
  webServer: { command: `npx wrangler dev --port ${port}`, url: `http://localhost:${port}`, reuseExistingServer: !process.env.CI, timeout: 60_000 },
});
