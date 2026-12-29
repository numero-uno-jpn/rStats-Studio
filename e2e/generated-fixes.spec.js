// Forms that failed on the screen although their calls were right: comparing mixed models, words in a field for numbers, a column given by its name.
import { expect, test } from '@playwright/test';
import { foundAnalysis } from './helpers/found-analysis.js';

async function openAnalysis(page, fn) {
  await page.goto('/');
  const button = page.locator('.analysis-picker-button:visible').first();
  if (!(await button.count())) await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  const panel = page.locator('.analysis-picker-panel:visible').first();
  await panel.getByRole('searchbox').fill(fn);
  await (await foundAnalysis(panel, `rs:${fn}`)).click();
}
async function openExample(page, fn, preset = 0, said = 'and the example settings') {
  await openAnalysis(page, fn);
  await page.getByRole('button', { name: 'Load example' }).click();
  await page.locator('[data-preset]').nth(preset).click();
  await expect(page.locator('.app-toast[data-tone="success"]')).toContainText(said);
}
const run = (page) => page.getByRole('button', { name: /Run analysis/ }).click();
// Folded below the tables.
const output = (page) => page.locator('.rstats-formatted-output').first();

for (const fn of ['lmerAnova', 'glmerAnova']) {
  test(`${fn}: models fitted in separate runs are compared`, async ({ page }) => {
    await openExample(page, fn, 1);
    await run(page);
    await expect(output(page)).toContainText(/Chisq/);
    await expect(page.locator('.analysis-error:visible')).toHaveCount(0);
  });
}

test('pivotWider: the chosen columns give the names and the values', async ({ page }) => {
  await openExample(page, 'pivotWider');
  await run(page);
  await expect(output(page)).toContainText(/glucose/);
  await expect(page.locator('.analysis-error:visible')).toHaveCount(0);
});

test('what is typed while a calculation runs is not lost when it ends', async ({ page }) => {
  await openExample(page, 'powerTTest', 0, 'example settings');
  await run(page);
  const field = page.locator('input.generated-number:visible').first();
  await field.fill('7');
  await expect(page.locator('.result-export-button')).toBeVisible({ timeout: 20000 });
  await page.waitForTimeout(500);
  await expect(field).toHaveValue('7');
});

test('coxphResiduals: whether the weights are used is left to the function, or chosen', async ({ page }) => {
  await openAnalysis(page, 'coxphResiduals');
  const more = page.locator('details:visible', { hasText: 'More settings' }).last();
  await more.locator('summary').first().click();
  const field = page.locator('[data-path="options.weighted"] select');
  await expect(field.locator('option')).toHaveText(['Default', 'Multiply by the weights', 'Without weights']);
  await expect(field).toHaveValue('');
  for (const label of ['Without weights', 'Multiply by the weights', 'Default']) {
    await field.selectOption({ label });
    await expect(field.locator('option:checked')).toHaveText(label);
  }
});
