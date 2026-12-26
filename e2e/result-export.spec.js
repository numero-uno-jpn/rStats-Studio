import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

async function selectAnalysis(page, section) {
  if (!(await page.locator('.analysis-picker-button:visible').count())) await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  const button = page.locator('.analysis-picker-button:visible').first();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  await page.locator('.analysis-picker-panel:visible').first().locator('[data-section="' + section + '"]').click();
}

// The "Save / copy" menu of a result (docs/UI_SPECIFICATION.ja.md §69).
test('one menu copies and saves a result and the report of this analysis alone', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await selectAnalysis(page, 'ttests');
  await page.locator('.run-button').click();
  await expect(page.locator('.rstats-formatted-output')).toBeAttached();
  const button = page.locator('.result-export-button');
  await button.click();
  await expect(page.locator('.result-export-menu [role="menuitem"]')).toHaveCount(8);
  await page.keyboard.press('Escape');
  await expect(button).toBeFocused();

  await button.click();
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('[data-export="save-report"]').click()]);
  expect(download.suggestedFilename()).toBe('rstats-studio-ttests-report.html');
  const html = await readFile(await download.path(), 'utf8');
  expect(html.match(/<section class="report-section">/g)).toHaveLength(1);
  expect(html).toContain('<table>');
  expect(html).toContain('<svg');
  // The code of the calculation, and the same in R (§82).
  expect(html).toContain('const result1 = tTest(');
  expect(html).toContain('result1 &lt;- t.test(');

  await expect(button).toBeEnabled();
  await button.click();
  const [rmd] = await Promise.all([page.waitForEvent('download'), page.locator('[data-export="save-rmd"]').click()]);
  expect(rmd.suggestedFilename()).toBe('rstats-studio-ttests-report.Rmd');
  const text = await readFile(await rmd.path(), 'utf8');
  expect(text).toContain('data <- read.csv(text = r"---(');
  expect(text).toContain('result1 <- t.test(');

  await expect(button).toBeEnabled();
  await button.click();
  await page.locator('[data-export="copy-report"]').click();
  await expect(page.locator('.app-toast', { hasText: 'Copied the report.' })).toBeVisible();
  const copied = await page.evaluate(async () => {
    const [item] = await navigator.clipboard.read();
    return { html: await (await item.getType('text/html')).text(), plain: await (await item.getType('text/plain')).text() };
  });
  expect(copied.html).toContain('<table');
  expect(copied.html).toContain('src="data:image/png');
  expect(copied.plain).toMatch(/t =/);
});
