import { test, expect } from '@playwright/test';

async function openApiWorkbench(page) {
  await page.goto('/rStats-Studio/');
  await page.locator('.nav-item').filter({ hasText: 'API Lab' }).click();
  await expect(page.getByRole('heading', { name: 'rStats.js API workbench' })).toBeVisible();
}

test('API workbench runs a direct formula against the current worksheet', async ({ page }) => {
  await openApiWorkbench(page);
  await page.getByRole('tab', { name: 'Formula / API call' }).click();
  await page.locator('.api-formula-editor textarea').fill('mean(Score)');
  await page.getByRole('button', { name: 'Run function' }).click();
  await expect(page.locator('.api-output').first()).toBeVisible();
  await expect(page.locator('.api-output').first()).not.toBeEmpty();
});

test('GUI and Formula modes preserve the selected function and arguments', async ({ page }) => {
  await openApiWorkbench(page);
  await page.getByRole('tab', { name: 'Formula / API call' }).click();
  const formula = page.locator('.api-formula-editor textarea');
  await expect(formula).toHaveValue('mean(Age)');
  await formula.fill('mean(Score)');
  await page.getByRole('tab', { name: 'Guided GUI' }).click();
  await expect(page.locator('.api-method-heading h3')).toHaveText('mean');
  await expect(page.locator('.api-argument-row select').last()).toHaveValue('Score');
  await page.getByRole('tab', { name: 'Formula / API call' }).click();
  await expect(page.locator('.api-formula-editor textarea')).toHaveValue('mean(Score)');
});

test('GUI preserves omitted optional positional arguments when switching to Formula mode', async ({ page }) => {
  await openApiWorkbench(page);
  await page.locator('.api-area-select select').selectOption('descriptive');
  await page.locator('.api-search input').fill('quantile');
  await page.locator('.api-method').filter({ hasText: /^quantile/ }).click();
  const optional = page.locator('.api-argument-row input[type="checkbox"]');
  await expect(optional.first()).toBeVisible();
  await expect(optional.first()).not.toBeChecked();
  await page.getByRole('tab', { name: 'Formula / API call' }).click();
  await expect(page.locator('.api-formula-editor textarea')).toHaveValue(/undefined/);
  await page.getByRole('tab', { name: 'Guided GUI' }).click();
  await expect(optional.first()).not.toBeChecked();
});

test('Formula mode supports safe callbacks for numerical integration', async ({ page }) => {
  await openApiWorkbench(page);
  await page.getByRole('tab', { name: 'Formula / API call' }).click();
  await page.locator('.api-formula-editor textarea').fill('integrate(x => Math.exp(-x*x), 0, 1)');
  await page.getByRole('button', { name: 'Run function' }).click();
  await expect(page.locator('.api-output').first()).toBeVisible();
  await expect(page.locator('.api-output').first()).toContainText('0.746');
});
