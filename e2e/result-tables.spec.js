import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

// The results as tables for an article (docs/UI_SPECIFICATION.ja.md §34).
async function run(page, section) {
  await page.goto('/');
  // A tab opened again is where it was: at the analysis before.
  await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().waitFor();
  await page.waitForTimeout(300);
  const picker = page.locator('.analysis-picker-button:visible').first();
  if (await picker.count()) await picker.click();
  else await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  await page.locator(`.analysis-picker-panel [data-section="${section}"]`).first().click();
  await page.locator('.run-button').click();
  await expect(page.locator('.result-figure-table').first()).toBeVisible({ timeout: 15000 });
}

test('a t-test: its tables are copied and saved, its output is folded, a column can be made wider', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await run(page, 'ttests');
  const table = page.locator('[data-table="test"]');
  await expect(table.locator('thead th').first()).toContainText('Mean difference (Control − Treatment)');
  await expect(table.locator('tbody [data-column="p"]')).toHaveText('< 0.001');
  await expect(page.locator('.rstats-formatted-output')).toBeHidden();
  await page.locator('.rstats-output > summary').click();
  await expect(page.locator('.rstats-formatted-output')).toContainText('t = -8.423');

  // Programs get a plain minus sign.
  await table.locator('.table-one-export').click();
  await page.locator('[data-format="tsv"] [data-action="copy"]').click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('-10.33\t[-12.88, -7.79]\t-8.42\t21.7\t< 0.001');
  for (const [format, extension] of [['csv', 'csv'], ['png', 'png'], ['svg', 'svg']]) {
    await table.locator('.table-one-export').click();
    const [download] = await Promise.all([page.waitForEvent('download'), page.locator(`[data-format="${format}"] [data-action="save"]`).click()]);
    expect(download.suggestedFilename()).toBe(`rstats-studio-ttests-test.${extension}`);
    const bytes = await readFile(await download.path());
    if (format === 'png') expect(bytes.subarray(1, 4).toString()).toBe('PNG');
    else expect(bytes.toString('utf8')).toContain('Welch’s t-test');
  }

  const heading = table.locator('thead th').first();
  const before = (await heading.boundingBox()).width;
  await heading.locator('.column-resizer').focus();
  for (let i = 0; i < 4; i += 1) await page.keyboard.press('ArrowRight');
  await expect.poll(async () => (await heading.boundingBox()).width).toBeGreaterThan(before + 10);
  await table.getByRole('button', { name: 'Reset the column widths' }).click();
  await expect.poll(async () => Math.abs((await heading.boundingBox()).width - before)).toBeLessThan(2);
});

test('the tables fit a phone: only their own frame scrolls sideways', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const section of ['ttests', 'anova', 'regression', 'nonparametric', 'glm', 'coxph']) {
    await run(page, section);
    expect(await page.locator('.results-card').evaluate((card) => card.scrollWidth - card.clientWidth), section).toBeLessThanOrEqual(1);
  }
});

test('a report has the tables in the language of the result, then the output', async ({ page }) => {
  await run(page, 'regression');
  await page.locator('.notebook-report-button').click();
  const preview = page.frameLocator('.report-preview-frame');
  await expect(preview.locator('.paper table')).toHaveCount(2);
  await expect(preview.locator('.paper tbody th').nth(1)).toHaveText('Age (years)');
  await expect(preview.locator('pre.result')).toContainText('Score ~ Age');
});

test('a contingency table: counts, test and expected counts, also on a phone', async ({ page }) => {
  const rows = Array.from({ length: 48 }, (_, i) => [i % 2 ? 'drug' : 'placebo', (i * 7) % 5 < (i % 2 ? 3 : 1) ? 'yes' : 'no'].join(','));
  await page.goto('/');
  await page.locator('input[data-kind="data"]').setInputFiles({ name: 'cured.csv', mimeType: 'text/csv', buffer: Buffer.from(['arm,cured', ...rows].join('\n')) });
  await page.getByRole('button', { name: 'Import data' }).click();
  await expect(page.locator('.data-overview')).toBeVisible();
  await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  await page.locator('.analysis-picker-panel [data-section="contingency"]').first().click();
  await page.locator('.run-button').click();
  await expect(page.locator('[data-table="counts"] tbody tr')).toHaveCount(2, { timeout: 15000 });
  await expect(page.locator('[data-table="test"]')).toContainText('Chosen automatically');
  await expect(page.locator('[data-table="expected"] tbody tr')).toHaveCount(2);
  await expect(page.locator('.contingency-results-panel')).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(() => page.locator('.results-card').evaluate((card) => card.scrollWidth - card.clientWidth)).toBeLessThanOrEqual(1);
});
