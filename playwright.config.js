import { defineConfig } from '@playwright/test';

// E2E_PORT: another build served elsewhere (several at once).
const origin = `http://127.0.0.1:${process.env.E2E_PORT || 4173}`;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'list',
  timeout: 45_000,
  globalTimeout: 900_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL: origin,
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1',
    url: origin + '/rStats-Studio/',
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
});
