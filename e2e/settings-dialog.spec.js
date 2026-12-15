import { test, expect } from '@playwright/test';

test('settings dialog owns locale selection and restores keyboard focus', async ({ page }) => {
  await page.goto('/rStats-Studio/');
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
  await page.goto('/rStats-Studio/');
  await expect(page.locator('#locale-select')).toHaveCount(0);
  await page.getByRole('button', { name: 'Settings' }).click();
  const dialog = page.getByRole('dialog', { name: 'Settings' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByLabel('Language')).toBeVisible();
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBeLessThanOrEqual(360);
  await page.keyboard.press('Escape');
});
