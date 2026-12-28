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
  await selectAnalysis(page, 'groups');
  await page.locator('.run-button').click();
  await expect(page.locator('.rstats-formatted-output')).toBeAttached();
  const button = page.locator('.result-export-button');
  await button.click();
  await expect(page.locator('.result-export-menu [role="menuitem"]')).toHaveCount(7);
  await page.keyboard.press('Escape');
  await expect(button).toBeFocused();

  await button.click();
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('[data-export="save-report"]').click()]);
  expect(download.suggestedFilename()).toBe('rstats-studio-groups-report.html');
  const html = await readFile(await download.path(), 'utf8');
  expect(html.match(/<section class="report-section">/g)).toHaveLength(1);
  expect(html).toContain('<table>');
  expect(html).toContain('<svg');
  // The code of the calculation (§82).
  expect(html).toContain('const result1 = tTest(');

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

// "Check the code" (docs/UI_SPECIFICATION.ja.md §82.2).
test('the code of a result is shown in JavaScript and in R, with the values of the app and the data', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await selectAnalysis(page, 'groups');
  await page.locator('.run-button').click();
  await expect(page.locator('.rstats-formatted-output')).toBeAttached();
  await page.locator('.check-code-button').click();
  const dialog = page.locator('.code-dialog');
  await expect(dialog).toBeVisible();
  const r = dialog.locator('[data-code="r"]');
  await expect(r.locator('pre')).toContainText('# App: t = ');
  expect(await r.locator('pre').textContent()).toContain('data <- data.frame(\n');
  await expect(dialog.locator('[data-code="js"] pre')).toContainText('tTest(');
  await r.getByRole('button').click();
  const copied = (await page.evaluate(() => navigator.clipboard.readText())).replaceAll('\r\n', '\n');
  expect(copied).toBe(await r.locator('pre').textContent());

  // Without the data the code reads the file, which is saved here.
  await dialog.getByRole('checkbox').uncheck();
  await expect(r.locator('pre')).toContainText('jsonlite::fromJSON(file)');
  expect(await r.locator('pre').textContent()).not.toContain('data <- data.frame(\n');
  const [download] = await Promise.all([page.waitForEvent('download'), dialog.locator('.code-dialog-save').click()]);
  expect(download.suggestedFilename()).toBe('rstats-studio-code-data.json');
  expect(Object.values(JSON.parse(await readFile(await download.path(), 'utf8')).columns)[0].length).toBeGreaterThan(0);

  // One at a time on a narrow screen, without a second place to scroll.
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(r).toBeVisible();
  await expect(dialog.locator('[data-code="js"]')).toBeHidden();
  await dialog.locator('.code-dialog-sides button').nth(1).click();
  await expect(dialog.locator('[data-code="js"] pre')).toBeVisible();
  expect(await dialog.locator('.code-dialog-body').evaluate((element) => element.scrollHeight - element.clientHeight)).toBe(0);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});
