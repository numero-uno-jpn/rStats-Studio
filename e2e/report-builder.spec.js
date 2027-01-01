import { expect, test } from '@playwright/test';
import { foundAnalysis } from './helpers/found-analysis.js';

// The left side of the report dialog (docs/UI_SPECIFICATION.ja.md §22.3).
async function open(page, section, name) {
  if (!(await page.locator('.analysis-picker-button:visible').count())) await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  const button = page.locator('.analysis-picker-button:visible').first();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  const panel = page.locator('.analysis-picker-panel:visible').first();
  await panel.getByRole('searchbox').fill(name);
  await (await foundAnalysis(panel, section)).click();
}
async function run(page) {
  const cards = page.locator('#research-notebook .notebook-block');
  const before = await cards.count();
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(cards).toHaveCount(before + 1, { timeout: 20000 });
}
/** Records, from the oldest: a model, its Cook distances, descriptives. */
async function threeCards(page) {
  await page.goto('/');
  await open(page, 'glm', 'Generalized linear model');
  await run(page);
  await page.locator('.result-uses button').click();
  await page.locator('.analysis-picker-panel:visible [data-section="rs:glmCooksDistance"]').click();
  await expect(page.locator('#generated-given option:checked')).toHaveText('Generalized linear model');
  await run(page);
  await open(page, 'descriptives', 'Descriptive');
  await run(page);
  await page.locator('.notebook-report-button').click();
}
const dialogOf = (page) => page.locator('.report-builder-dialog');
const rows = (page) => dialogOf(page).locator('.report-section-row').evaluateAll((all) => all.map((row) => row.querySelector('.report-section-number').textContent + ' ' + row.querySelector('strong').textContent));
const headings = (page) => page.frameLocator('.report-preview-frame').locator('.report-section > :first-child').allTextContents();

test('chapters are closed, one opens at a time, and what they show is chosen once for all', async ({ page }) => {
  await threeCards(page);
  const dialog = dialogOf(page);
  await expect.poll(() => rows(page)).toEqual(['1 Descriptives', '2 Generalized linear model', expect.stringMatching(/^2\.1 .*Cook/)]);
  await expect(dialog.locator('.report-section-row').nth(1)).toContainText('Outcome score');
  await expect(dialog.locator('.report-section-panel')).toHaveCount(0);
  const toggles = dialog.locator('.report-section-toggle');
  await toggles.nth(0).click();
  await toggles.nth(1).click();
  await expect(dialog.locator('.report-section-panel')).toHaveCount(1);
  await expect(toggles.nth(1)).toHaveAttribute('aria-expanded', 'true');

  const all = dialog.locator('.report-common [data-part="includeOptions"]');
  const preview = page.frameLocator('.report-preview-frame');
  await expect(preview.getByText('Analysis settings')).toHaveCount(3);
  await dialog.locator('.report-section-panel [data-part="includeOptions"]').uncheck();
  await expect(preview.getByText('Analysis settings')).toHaveCount(2);
  expect(await all.evaluate((box) => box.indeterminate)).toBe(true);
  await all.check();
  await expect(preview.getByText('Analysis settings')).toHaveCount(3);
  await all.uncheck();
  await expect(preview.getByText('Analysis settings')).toHaveCount(0);
  await expect(dialog.locator('.report-section-panel [data-part="includeOptions"]')).not.toBeChecked();
});

test('an analysis that goes on from another is a part of its chapter, also in the page', async ({ page }) => {
  await threeCards(page);
  const dialog = dialogOf(page);
  await expect.poll(() => headings(page)).toEqual(['1. Descriptives', '2. Generalized linear model', expect.stringMatching(/^2\.1\. .*Cook/)]);
  // The chapter moves with its part; the focus stays on its handle.
  const handle = dialog.locator('.report-section-row', { hasText: /Generalized linear model.*Outcome/ }).locator('.report-section-handle');
  await handle.focus();
  await page.keyboard.press('Alt+ArrowUp');
  await expect.poll(() => rows(page)).toEqual(['1 Generalized linear model', expect.stringMatching(/^1\.1 .*Cook/), '2 Descriptives']);
  await expect(handle).toBeFocused();
  await expect(dialog.locator('.report-order select')).toHaveValue('own');
  // Out of the chapter, and back.
  await dialog.locator('.report-section-toggle').nth(1).click();
  await dialog.locator('.report-section-apart').click();
  await expect.poll(() => rows(page)).toEqual(['1 Generalized linear model', expect.stringMatching(/^2 .*Cook/), '3 Descriptives']);
  await dialog.locator('.report-section-apart').click();
  await expect.poll(() => rows(page)).toEqual(['1 Generalized linear model', expect.stringMatching(/^1\.1 .*Cook/), '2 Descriptives']);
  // Left out with its part.
  await dialog.locator('.report-include input').first().uncheck();
  await expect.poll(() => headings(page)).toEqual(['1. Descriptives']);
});

test('the order, how far back to go, and hiding what is left out; kept with the report', async ({ page }) => {
  await threeCards(page);
  const dialog = dialogOf(page);
  await dialog.locator('.report-order select').selectOption('old');
  await expect.poll(() => rows(page)).toEqual(['1 Generalized linear model', expect.stringMatching(/^1\.1 .*Cook/), '2 Descriptives']);
  const slider = dialog.locator('.report-reach input');
  await expect(slider).toHaveAttribute('max', '2');
  await slider.focus();
  await page.keyboard.press('ArrowLeft');
  // The older chapter goes out, wherever it stands in the list.
  await expect.poll(() => rows(page)).toEqual(['– Generalized linear model', expect.stringMatching(/^– .*Cook/), '1 Descriptives']);
  await expect(dialog.locator('.report-count')).toHaveText('1 of 3 sections are in the report');
  await dialog.locator('.report-hide-out input').check();
  await expect.poll(() => rows(page)).toEqual(['1 Descriptives']);
  await dialog.getByRole('button', { name: 'Save report' }).click();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await page.locator('.notebook-report-button').click();
  await expect(dialog.locator('.report-order select')).toHaveValue('old');
  await expect(slider).toHaveValue('1');
  await dialog.locator('[data-include="all"]').click();
  await expect(slider).toHaveValue('2');
});

test('a result from before the data changed says so in the report, until it is calculated again', async ({ page }) => {
  await page.goto('/');
  await open(page, 'descriptives', 'Descriptive');
  await run(page);
  await page.getByRole('button', { name: 'Data menu' }).click();
  await page.getByRole('menu', { name: 'Data menu' }).getByRole('menuitem', { name: 'Add row', exact: true }).click();
  await expect(page.locator('#research-notebook .notebook-stale')).toHaveCount(1);
  await page.locator('.notebook-report-button').click();
  const note = page.frameLocator('.report-preview-frame').locator('.state-note');
  await expect(note).toContainText('were changed after this result');
  await dialogOf(page).getByRole('button', { name: 'Close' }).first().click();
  await page.locator('#research-notebook .notebook-block-open').first().click();
  await page.locator('.card-status-rerun').click();
  await expect(page.locator('#research-notebook .notebook-stale')).toHaveCount(0);
  // While it is calculated the card is not stale either, and the report says that it is still being calculated.
  await expect(page.locator('#research-notebook .notebook-latest')).toHaveCount(1);
  await page.locator('.notebook-report-button').click();
  await expect(page.frameLocator('.report-preview-frame').locator('.report-section')).toHaveCount(1);
  await expect(note).toHaveCount(0);
});

test('data that are put back leave no note about them: the chapter can be updated', async ({ page }) => {
  await page.goto('/');
  await open(page, 'descriptives', 'Descriptive');
  await run(page);
  await page.getByRole('button', { name: 'Data menu' }).click();
  await page.getByRole('menu', { name: 'Data menu' }).getByRole('menuitem', { name: 'Add row', exact: true }).click();
  await expect(page.locator('#research-notebook .notebook-stale')).toHaveCount(1);
  await page.locator('.notebook-report-button').click();
  const dialog = dialogOf(page);
  const note = page.frameLocator('.report-preview-frame').locator('.state-note');
  await expect(note).toHaveCount(1);
  await dialog.getByRole('button', { name: 'Save report' }).click();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await page.keyboard.press('Control+z');
  await expect(page.locator('#research-notebook .notebook-stale')).toHaveCount(0);
  await page.locator('.notebook-report-button').click();
  await expect(note).toHaveCount(1);
  await expect(dialog.locator('.report-section-changed')).toHaveCount(1);
  await dialog.locator('.report-section-row').first().click();
  await dialog.locator('.report-source-changed button').click();
  await expect(note).toHaveCount(0);
});
