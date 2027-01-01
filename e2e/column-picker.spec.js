import { test, expect } from '@playwright/test';
import { foundAnalysis } from './helpers/found-analysis.js';

// The picker of several columns (components/ColumnListPicker.vue) in the generated forms.
const CSV = ['id,q1,q2,q3,sex,crp'].concat(Array.from({ length: 30 }, (_, i) => {
  const base = 1 + ((i * 7) % 4);
  return [`P${i + 1}`, base, base + (i % 2), Math.min(5, base + (i % 3)), i % 2 ? 'F' : 'M', i % 6 ? 0.1 * (1 + (i % 9)) : '<0.01'].join(',');
})).join('\n');

async function open(page, fn) {
  await page.goto('/');
  await page.locator('input[data-kind="data"]').setInputFiles({ name: 'items.csv', mimeType: 'text/csv', buffer: Buffer.from(CSV) });
  await page.getByRole('button', { name: 'Import data' }).last().click();
  await expect(page.locator('.data-overview')).toBeVisible();
  await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  const button = page.locator('.analysis-picker-button:visible').first();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  const panel = page.locator('.analysis-picker-panel:visible').first();
  await panel.getByRole('searchbox').fill(fn);
  await (await foundAnalysis(panel, `rs:${fn}`)).click();
  await expect(page.locator('.column-list-picker')).toBeVisible();
  return page.locator('.column-list-picker');
}
const run = (page) => page.getByRole('button', { name: /Run analysis/ }).click();

test('alpha: only columns of numbers, one column is not enough, two run', async ({ page }) => {
  const picker = await open(page, 'cronbachAlpha');
  await expect(picker.locator('.column-list-options .column-row')).toHaveCount(3);
  await picker.locator('.column-list-left summary').first().click();
  await expect(picker.locator('.column-list-left').first()).toContainText('“<0.01”');

  await picker.getByRole('checkbox', { name: 'q1' }).check();
  await expect(picker.locator('.column-list-status')).toHaveText('Columns still to choose: 1');
  await run(page);
  await expect(page.locator('.error-banner')).toContainText('Columns still to choose: 1');
  await expect(page.locator('.error-banner')).not.toContainText('rStats.js');
  // The focus is on the next column to choose; the keyboard alone completes the choice.
  await expect(picker.getByRole('checkbox', { name: 'q2' })).toBeFocused();
  await page.keyboard.press('Space');
  await expect(picker.locator('.column-list-status')).toHaveText('');
  await page.keyboard.press('ArrowDown');
  await expect(picker.getByRole('checkbox', { name: 'q3' })).toBeFocused();
  await run(page);
  await expect(page.locator('.rstats-formatted-output')).toBeAttached({ timeout: 15000 });
});

test('the statistics show on hover and on keyboard focus, and Esc hides them', async ({ page }) => {
  const picker = await open(page, 'cronbachAlpha');
  const tip = page.locator('.column-row-tip');
  await picker.locator('.column-row').nth(1).hover();
  await expect(tip).toContainText('q2');
  await expect(tip).toContainText('30');
  await page.keyboard.press('Escape');
  await expect(tip).toBeHidden();
  await picker.getByRole('checkbox', { name: 'q1' }).focus();
  await page.keyboard.press('ArrowDown');
  await expect(tip).toContainText('q2');
});

test('closing the column details leaves no statistics over the page; the keyboard and the pointer show them again', async ({ page }) => {
  const picker = await open(page, 'cronbachAlpha');
  const tip = page.locator('.column-row-tip');
  const details = page.locator('dialog.variable-inspector');
  const button = picker.locator('.column-row').nth(1).locator('.variable-combobox-inspect');
  // With the pointer, which stays on the button; then with the keyboard alone.
  for (const press of [() => button.click(), async () => { await page.mouse.move(2, 2); await button.press('Enter'); }]) {
    await press();
    await expect(details).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(details).toBeHidden();
    await expect(button).toBeFocused();
    await page.waitForTimeout(600); // longer than the tooltip waits
    await expect(tip).toHaveCount(0);
  }
  await page.keyboard.press('Shift+Tab');
  await expect(tip).toContainText('q2');
  await page.keyboard.press('Escape');
  await expect(tip).toHaveCount(0);
  await picker.locator('.column-row').nth(2).hover();
  await expect(tip).toContainText('q3');
});

test('Page test: the chosen columns keep the order they are given', async ({ page }) => {
  const picker = await open(page, 'pageTest');
  for (const name of ['q3', 'q1', 'q2']) await picker.locator('.column-list-options').getByRole('checkbox', { name }).check();
  const chosen = picker.locator('.column-list-chosen .column-row-name');
  await expect(chosen).toHaveText(['q3', 'q1', 'q2']);
  await expect(picker.locator('.column-list-options input:checked')).toHaveCount(3);
  await picker.locator('.column-list-chosen button').first().focus();
  await page.keyboard.press('Alt+End');
  await expect(chosen).toHaveText(['q1', 'q2', 'q3']);
  await run(page);
  await expect(page.locator('.rstats-formatted-output')).toBeAttached({ timeout: 15000 });
});
