import { defineConfig } from '@playwright/test';

// The sign-in and the licence for companies, in a build of their own: the published build does not have them yet (.env).
// Firebase and the server are made up; nothing real is contacted.
const origin = 'http://127.0.0.1:4175';

export default defineConfig({
  testDir: './e2e-account',
  workers: 2,
  reporter: 'list',
  timeout: 30_000,
  expect: { timeout: 10_000 },
  use: { baseURL: origin, trace: 'retain-on-failure' },
  webServer: {
    command: 'npx vite build --outDir node_modules/.account-dist --emptyOutDir --logLevel error && node e2e-account/serve.mjs node_modules/.account-dist 4175',
    env: { VITE_ACCOUNT: '1' },
    url: origin + '/',
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
});
