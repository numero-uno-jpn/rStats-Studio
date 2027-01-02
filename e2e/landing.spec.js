// The page that presents the app (scripts/landing-pages.js, docs/UI_SPECIFICATION.ja.md §107).
import { test, expect } from '@playwright/test';
import { DEMOS } from '../src/data/demos.js';

test('the name of the app opens the page in the language of the app, in a tab of its own', async ({ page, context }) => {
  await page.addInitScript(() => { localStorage.setItem('rStatsStudioLocale', 'de'); });
  await page.goto('/');
  const name = page.locator('.topbar-home');
  await expect(name).toContainText(/rStats Studio\s*\d+\.\d+\.\d+/);
  await expect(name).toHaveAccessibleName(/öffnet in einem neuen Tab/);
  const [opened] = await Promise.all([context.waitForEvent('page'), name.click()]);
  await expect(opened).toHaveURL(/\/de\/$/);
  await expect(opened.locator('h1')).toHaveText('Von den Daten bis zum Bericht, im Browser');
  await expect(page.locator('.topbar')).toBeVisible();
});

test.describe('the language', () => {
  for (const [browser, chosen, expected] of [['fr-CA', null, 'fr'], ['pt-PT', null, 'pt-BR'], ['it-IT', null, 'en'], ['fr-FR', 'ko', 'ko']]) {
    test(`is ${expected} for a browser in ${browser}${chosen ? ` after ${chosen} was chosen` : ''}`, async ({ browser: engine, baseURL }) => {
      const context = await engine.newContext({ locale: browser, baseURL });
      const page = await context.newPage();
      if (chosen) await page.addInitScript((code) => { localStorage.setItem('rStatsStudioLocale', code); }, chosen);
      await page.goto('/welcome/');
      await expect(page).toHaveURL(new RegExp(`/${expected}/$`));
      await expect(page.locator('html')).toHaveAttribute('lang', expected);
      await context.close();
    });
  }

  test('chosen on the page is also that of the app', async ({ page }) => {
    await page.goto('/en/');
    await page.locator('#language').selectOption('ja');
    await expect(page).toHaveURL(/\/ja\/$/);
    await expect(page.locator('#language')).toHaveValue('ja');
    await page.getByRole('link', { name: 'アプリを開く' }).first().click();
    await expect(page.locator('.topbar')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
  });
});

test('a card starts its demo', async ({ page }) => {
  await page.goto('/en/');
  await expect(page.locator('.card')).toHaveCount(DEMOS.length);
  await page.locator('.card[data-demo="meta"]').click();
  await expect(page.locator('.demo-player')).toBeVisible();
  await expect(page.locator('[data-demo-action="pause"]')).toBeEnabled({ timeout: 30_000 });
});

test('nothing is fetched from elsewhere, all pictures are there, and no width makes the page scroll sideways', async ({ page, baseURL }) => {
  const elsewhere = [];
  page.on('request', (request) => { if (!request.url().startsWith(baseURL)) elsewhere.push(request.url()); });
  for (const code of ['de', 'ja']) {
    await page.goto(`/${code}/`);
    for (const width of [375, 768, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${code} ${width}`).toBeLessThanOrEqual(0);
      await expect(page.locator('.narrow')).toBeVisible({ visible: width <= 720 });
    }
    const missing = await page.evaluate(() => Promise.all([...document.images].map(async (image) => { image.loading = 'eager'; await image.decode().catch(() => {}); return image.naturalWidth ? '' : image.src; })));
    expect(missing.filter(Boolean)).toEqual([]);
  }
  expect(elsewhere).toEqual([]);
});
