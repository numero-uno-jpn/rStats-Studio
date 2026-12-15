import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'list',
  timeout: 45_000,
  globalTimeout: 900_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL: 'http://127.0.0.1:4173',
    trace: 'retain-on-failure',
    // Most tests work with the Research Notebook; it starts open (the app's default is the rail).
    storageState: 'e2e/notebook-open.storage.json',
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1',
    url: 'http://127.0.0.1:4173/rStats-Studio/',
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
});
