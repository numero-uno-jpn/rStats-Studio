import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

// A name of an axis that is longer than its axis goes into two lines and stays in the image (charts/axis-names.js).
test.use({ locale: 'de-DE' });

const outside = (svg) => {
  const box = svg.getBoundingClientRect();
  return [...svg.querySelectorAll('text')].filter((text) => {
    const { top, right, bottom, left, width } = text.getBoundingClientRect();
    return width && (top < box.top - 1.5 || left < box.left - 1.5 || right > box.right + 1.5 || bottom > box.bottom + 1.5);
  }).map((text) => text.textContent);
};

test('on a phone the long name of the y axis takes two lines, also in the editor and the saved figure', async ({ page }) => {
  await page.goto('/');
  await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  const picker = page.locator('.analysis-picker-button:visible').first();
  if ((await picker.getAttribute('aria-expanded')) !== 'true') await picker.click();
  await page.locator('.analysis-picker-panel:visible').first().locator('[data-section="ttests"]').click();
  await page.locator('.run-button').click();
  const figure = page.locator('.result-figures svg[role="img"]').first();
  await expect(figure).toBeVisible({ timeout: 20_000 });
  await page.setViewportSize({ width: 390, height: 900 });
  const lines = figure.locator('[aria-label="y-axis label"] tspan');
  await expect(lines).toHaveCount(2);
  await expect(lines.first()).toHaveText(/^Mittelwert/);
  expect(await figure.evaluate(outside)).toEqual([]);

  await page.setViewportSize({ width: 1920, height: 900 });
  await expect(lines).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 900 });
  await expect(lines).toHaveCount(2);
  await page.locator('.plot-chart-menu-button').first().click();
  await page.getByRole('menuitem', { name: 'Bearbeiten' }).click();
  const title = page.locator('.figure-editor-svg text[data-edit]').filter({ hasText: 'Mittelwert' }).first();
  await expect(title.locator('tspan')).toHaveCount(2);
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('[data-editor-save="svg"]').click()]);
  expect(await readFile(await download.path(), 'utf8')).toMatch(/<tspan[^>]*>Mittelwert[^<]*<\/tspan><tspan[^>]*>[^<]+<\/tspan>/);
});
