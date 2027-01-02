import { test, expect } from '@playwright/test';

test('settings dialog owns locale selection and restores keyboard focus', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#locale-select')).toHaveCount(0);
  const opener = page.getByRole('button', { name: 'Settings' });
  await expect(opener).toBeVisible();
  await opener.click();

  const dialog = page.locator('.settings-dialog');
  await expect(dialog).toBeVisible();
  const language = dialog.locator('#settings-locale');
  await expect(language).toHaveValue('en');
  await expect(page.locator('#main-content')).toHaveAttribute('inert', '');
  await expect(page.locator('#primary-navigation')).toHaveAttribute('inert', '');

  await language.selectOption('ja');
  await expect(dialog.getByRole('heading', { name: '設定' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
  await expect(language).toHaveValue('ja');

  const closeButtons = dialog.getByRole('button', { name: '設定を閉じる' });
  await closeButtons.last().focus();
  await page.keyboard.press('Tab');
  await expect(closeButtons.first()).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(closeButtons.last()).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(closeButtons.first()).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(dialog.locator('#settings-locale')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('button', { name: '設定', exact: true })).toBeFocused();

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
  await page.getByRole('button', { name: '設定', exact: true }).click();
  await expect(page.getByRole('dialog', { name: '設定' }).getByLabel('言語')).toHaveValue('ja');
});

test('settings dialog remains usable on a narrow viewport', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  await expect(page.locator('#locale-select')).toHaveCount(0);
  await page.getByRole('button', { name: 'Settings' }).click();
  const dialog = page.getByRole('dialog', { name: 'Settings' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByLabel('Language')).toBeVisible();
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBeLessThanOrEqual(360);
  await page.keyboard.press('Escape');
});

test('settings dialog switches the colour theme and remembers it', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'standard');
  await page.getByRole('button', { name: 'Settings' }).click();
  const theme = page.getByRole('dialog', { name: 'Settings' }).getByLabel('Colour theme');
  await expect(theme.locator('option')).toHaveText(['Match the system', 'Standard', 'Chic', 'High contrast', 'Dark']);
  await theme.selectOption('dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  // Surfaces follow the theme (dark: --theme-bg-primary #0f172a).
  await expect(page.locator('.settings-dialog')).toHaveCSS('background-color', 'rgb(15, 23, 42)');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('the system theme follows the operating system colour scheme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.addInitScript(() => localStorage.setItem('rStatsStudioTheme', 'system'));
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'standard');
});

test('Settings > About shows the versions and links to the rStats.js demo and the source', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Settings' }).click();
  const about = page.locator('.settings-about');
  await expect(about).toContainText('About this app');
  await expect(about).toContainText('rStats.js 1.52.3');
  await expect(about.locator('dd').first()).toHaveText('1.0.2');
  await expect(page.locator('.topbar .app-version')).toHaveText('1.0.2'); // also next to the app's name
  await expect(about).toContainText('PolyForm Noncommercial');
  await expect(about).toContainText('emuyn.llc@emuyn.net');
  await expect(about.getByRole('link', { name: /rStats\.js demo/ })).toHaveAttribute('href', 'https://numero-uno-jpn.github.io/rStats.js/demo/');
  await expect(about.getByRole('link', { name: /Source code/ })).toHaveAttribute('href', 'https://github.com/numero-uno-jpn/rStats-Studio');
  const licenses = about.getByRole('link', { name: /Licenses of the software used/ });
  await expect(licenses).toHaveAttribute('href', '/third-party-licenses.txt');
  const response = await page.request.get(await licenses.getAttribute('href'));
  expect(response.status()).toBe(200);
  expect(await response.text()).toContain('Permission is hereby granted, free of charge');
});

test.describe('a browser in Japanese', () => {
  test.use({ locale: 'ja-JP' });
  test('the app opens in the language of the browser until another is chosen', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
    await page.getByRole('button', { name: '設定', exact: true }).click();
    await page.locator('#settings-locale').selectOption('en');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });
});
