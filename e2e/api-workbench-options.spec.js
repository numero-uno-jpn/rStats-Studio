import { test, expect } from '@playwright/test';

async function openApiLab(page) {
  await page.goto('/rStats-Studio/');
  await page.locator('.sidebar').getByRole('button', { name: /API Lab/ }).click();
  await expect(page.locator('.api-workbench')).toBeVisible();
}

test('API Workbench optional options can be enabled, executed, and omitted again', async ({ page }) => {
  await openApiLab(page);
  await page.locator('.api-area-select select').selectOption('distributions');
  await page.locator('.api-method').filter({ hasText: /^pnorm/ }).click();

  const lowerTail = page.locator('.api-option-field[data-option-key="lowerTail"]');
  const enabled = lowerTail.locator('[data-option-enabled="lowerTail"]');
  await expect(enabled).toBeVisible();
  await expect(enabled).not.toBeChecked();

  await enabled.check();
  await lowerTail.locator('select').selectOption('false');
  const options = page.locator('.api-options textarea');
  await expect(options).toHaveValue(/"lowerTail": false/);

  await page.locator('.api-run').click();
  await expect(page.locator('.api-output').first()).toBeVisible({ timeout: 15000 });
  await expect(page.locator('.api-error')).toHaveCount(0);

  await enabled.uncheck();
  await expect(options).toHaveValue('{}');
  await page.locator('.api-run').click();
  await expect(page.locator('.api-output').first()).toBeVisible({ timeout: 15000 });
  await expect(page.locator('.api-error')).toHaveCount(0);
});

test('API Workbench optional nested objects expose only declared child fields and round-trip', async ({ page }) => {
  await openApiLab(page);
  await page.locator('.api-area-select select').selectOption('smoothing');
  await page.locator('.api-method').filter({ hasText: /^smoothSpline/ }).click();

  const control = page.locator('.api-option-field[data-option-key="controlSpar"]');
  const enabled = control.locator('[data-option-enabled="controlSpar"]');
  await expect(enabled).toBeVisible();
  await enabled.check();
  await expect(control.locator('summary')).toContainText('Nested options');
  await control.locator('summary').click();

  const low = control.locator('.api-option-field[data-option-key="low"]');
  await expect(low).toBeVisible();
  const lowEnabled = low.locator('[data-option-enabled="low"]');
  await expect(lowEnabled).toBeVisible();
  await lowEnabled.check();
  await low.locator('input[type="number"]').fill('0.01');

  const options = page.locator('.api-options textarea');
  await expect(options).toHaveValue(/"controlSpar":\s*\{\s*"low": 0.01\s*\}/);
  await lowEnabled.evaluate((element) => element.click());
  await expect(options).toHaveValue('{}');
});

test('API Workbench rejects malformed raw options JSON without executing the method', async ({ page }) => {
  await openApiLab(page);
  await page.locator('.api-area-select select').selectOption('distributions');
  await page.locator('.api-method').filter({ hasText: /^pnorm/ }).click();

  await page.locator('.api-options textarea').fill('{"lowerTail": }');
  await page.locator('.api-run').click();
  await expect(page.locator('.api-error')).toContainText('Invalid options JSON');
  await expect(page.locator('.api-output')).toHaveCount(0);
});

test('API Workbench exposes alias-backed string arrays and boolean arrays without coercion', async ({ page }) => {
  await openApiLab(page);
  await page.locator('.api-area-select select').selectOption('tests');
  await page.locator('.api-method').filter({ hasText: /^rmaMh/ }).click();

  const correction = page.locator('.api-option-field[data-option-key="to"]');
  await correction.locator('[data-option-enabled="to"]').check();
  await correction.locator('.api-option-union select').selectOption('array');
  await correction.locator('.api-array-add').click();
  await correction.locator('.api-array-item input').last().fill('only0');
  await expect(page.locator('.api-options textarea')).toHaveValue(/"to":\s*\[\s*"only0"\s*\]/);

  const drop00 = page.locator('.api-option-field[data-option-key="drop00"]');
  await drop00.locator('[data-option-enabled="drop00"]').check();
  await drop00.locator('.api-option-union select').first().selectOption('array');
  await drop00.locator('.api-array-add').click();
  await drop00.locator('.api-array-item select').last().selectOption('false');
  await expect(page.locator('.api-options textarea')).toHaveValue(/"drop00":\s*\[\s*false\s*\]/);
});

test('API Workbench preserves number, literal-string, and numeric-vector union values', async ({ page }) => {
  await openApiLab(page);
  await page.locator('.api-area-select select').selectOption('descriptive');
  await page.locator('.api-method').filter({ hasText: /^hist/ }).click();

  const breaks = page.locator('.api-option-field[data-option-key="breaks"]');
  await breaks.locator('[data-option-enabled="breaks"]').check();
  const branch = breaks.locator('.api-option-union select');
  const options = page.locator('.api-options textarea');

  await branch.selectOption('number');
  await breaks.locator('input[type="number"]').fill('12');
  await expect(options).toHaveValue(/"breaks": 12/);

  await branch.selectOption('string');
  await breaks.locator('input[type="text"]').fill('Sturges');
  await expect(options).toHaveValue(/"breaks": "Sturges"/);

  await branch.selectOption('array');
  await breaks.locator('.api-array-add').click();
  await breaks.locator('.api-array-item input').last().fill('8');
  await expect(options).toHaveValue(/"breaks":\s*\[\s*8\s*\]/);
});

test('API Workbench mixed literal selects preserve numeric and boolean values', async ({ page }) => {
  await openApiLab(page);
  await page.locator('.api-area-select select').selectOption('mixed');
  await page.locator('.api-method').filter({ hasText: /^lmerAnova/ }).click();

  const type = page.locator('.api-option-field[data-option-key="type"]');
  await type.locator('[data-option-enabled="type"]').check();
  await type.locator('select').selectOption('2');
  await expect(page.locator('.api-options textarea')).toHaveValue(/"type": 2/);

  await page.locator('.api-area-select select').selectOption('tests');
  await page.locator('.api-method').filter({ hasText: /^glmAnova/ }).click();
  const testOption = page.locator('.api-option-field[data-option-key="test"]');
  await testOption.locator('[data-option-enabled="test"]').check();
  await testOption.locator('select').selectOption('false');
  await expect(page.locator('.api-options textarea')).toHaveValue(/"test": false/);
});
