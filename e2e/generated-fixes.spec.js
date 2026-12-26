// Forms that failed on the screen although their calls were right: comparing mixed models, words in a field for numbers, a column given by its name.
import { expect, test } from '@playwright/test';

async function openExample(page, fn, preset = 0) {
  await page.goto('/');
  const button = page.locator('.analysis-picker-button:visible').first();
  if (!(await button.count())) await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  const panel = page.locator('.analysis-picker-panel:visible').first();
  await panel.getByRole('searchbox').fill(fn);
  await panel.locator(`[data-section="rs:${fn}"]`).first().click();
  await page.getByRole('button', { name: 'Load example' }).click();
  await page.locator('[data-preset]').nth(preset).click();
  await expect(page.locator('.app-toast[data-tone="success"]')).toContainText('and the example settings');
}
const run = (page) => page.getByRole('button', { name: /Run analysis/ }).click();
const output = (page) => page.locator('.r-output, pre').filter({ visible: true }).first();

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
