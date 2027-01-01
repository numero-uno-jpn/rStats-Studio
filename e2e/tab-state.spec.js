import { test, expect } from '@playwright/test';
import { pickColumn } from './helpers/pick-column.js';

// A reload returns to where the tab was, saved in this browser or not (useTabState.js; UI specification §74).

async function selectAnalysis(page, section) {
  if (!(await page.locator('.analysis-picker-button:visible').count())) await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  const button = page.locator('.analysis-picker-button:visible').first();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  await page.locator('.analysis-picker-panel:visible').first().locator('[data-section="' + section + '"]').click();
}
const blocks = (page) => page.locator('#research-notebook .notebook-block');

test('a reload keeps the open analysis and settings that were not run', async ({ page }) => {
  await page.goto('/');
  await selectAnalysis(page, 'coxph');
  await page.locator('.more-options:visible summary').first().click();
  await page.locator('#cox-ties').selectOption('breslow');
  await page.waitForTimeout(600);
  await page.reload();
  await expect(page.locator('#cox-ties')).toHaveValue('breslow');
  await expect(blocks(page)).toHaveCount(0);
});

test('a reload keeps a result that was not saved; a new tab starts empty', async ({ page, context }) => {
  await page.goto('/');
  await selectAnalysis(page, 'descriptives');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(blocks(page)).toHaveCount(1);
  await page.waitForTimeout(1500);
  page.on('dialog', (dialog) => dialog.accept());
  await page.reload();
  await expect(blocks(page)).toHaveCount(1);
  await expect(page.locator('.results-card')).toBeVisible();
  await expect(page.locator('.work-menu-status')).toContainText('Unsaved changes');

  const other = await context.newPage();
  await other.goto('/');
  await expect(blocks(other)).toHaveCount(0);
});

test('a state that stopped the last start is not tried again', async ({ page }) => {
  await page.goto('/');
  await selectAnalysis(page, 'coxph');
  await page.waitForTimeout(600);
  await page.evaluate(() => sessionStorage.setItem('rStatsStudioTabRestoring', '1'));
  await page.reload();
  await expect(page.locator('#cox-ties')).toHaveCount(0);
});

test('Ctrl+Shift+R starts over', async ({ page }) => {
  await page.goto('/');
  await selectAnalysis(page, 'coxph');
  await page.waitForTimeout(600);
  // The key does not reload the page in a test: the page only sees that it was pressed before the reload.
  await page.keyboard.press('Control+Shift+R');
  await page.reload();
  await expect(page.locator('.worksheet-host')).toBeVisible();
  await expect(page.locator('#cox-ties')).toHaveCount(0);
});

test('a reload keeps the settings of Table 1 of data nobody has changed', async ({ page }) => {
  await page.goto('/');
  await page.locator('.centre-view-switch [data-view="table-one"]:visible').first().click();
  await pickColumn(page, 'table-one-add', 'Outcome score');
  await page.waitForTimeout(1000);
  await page.reload();
  await expect(page.locator('.table-one-target-name')).toHaveText(['Outcome score']);
});

test('the data are kept for a reload as soon as the app is open, not after the pause of an edit', async ({ page }) => {
  // That pause never ends here.
  await page.addInitScript(() => {
    const wait = window.setTimeout;
    window.setTimeout = (run, time, ...rest) => wait(run, time === 400 ? 1e6 : time, ...rest);
  });
  await page.goto('/');
  await page.locator('.centre-view-switch [data-view="table-one"]').click();
  await page.locator('.table-one-builder').getByRole('button', { name: 'Add all' }).click();
  const rows = page.locator('.table-one-table tbody tr');
  await expect(rows).not.toHaveCount(0);
  await page.waitForTimeout(1000);
  await page.reload();
  await expect(rows).not.toHaveCount(0);
});

test('Ctrl+Shift+R answered with "cancel" is over: a later reload keeps the state', async ({ page }) => {
  await page.goto('/');
  await selectAnalysis(page, 'coxph');
  await page.waitForTimeout(600);
  await page.keyboard.press('Control+Shift+R');
  // The question about unsaved changes, answered with "cancel": the page only sees this event and stays.
  await page.evaluate(() => { window.dispatchEvent(new Event('beforeunload')); });
  await page.waitForTimeout(5500);
  await page.reload();
  await expect(page.locator('#cox-ties')).toBeAttached();
});

test('the app starts and keeps its state also where the browser refuses locks', async ({ page }) => {
  await page.addInitScript(() => { navigator.locks.request = () => Promise.reject(new DOMException('refused', 'SecurityError')); });
  await page.goto('/');
  await selectAnalysis(page, 'descriptives');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(blocks(page)).toHaveCount(1);
  await page.waitForTimeout(1500);
  page.on('dialog', (dialog) => dialog.accept());
  await page.reload();
  await expect(blocks(page)).toHaveCount(1);
});

test('until the work is back after a reload, a note covers the sample data; a new tab has none', async ({ page, context }) => {
  await page.goto('/');
  await expect(page.locator('.returning-cover')).toHaveCount(0);
  await selectAnalysis(page, 'descriptives');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(blocks(page)).toHaveCount(1);
  await page.waitForTimeout(1500);
  // A large work: reading what was kept takes until the test lets it go on.
  await page.addInitScript(() => {
    const decrypt = SubtleCrypto.prototype.decrypt;
    const held = new Promise((resolve) => { window.letGo = resolve; });
    SubtleCrypto.prototype.decrypt = async function (...given) { await held; return decrypt.apply(this, given); };
  });
  page.on('dialog', (dialog) => dialog.accept());
  await page.reload();
  const cover = page.locator('.returning-cover');
  await expect(cover).toHaveText('Opening your previous work…');
  expect(await cover.evaluate((element) => element.contains(document.elementFromPoint(innerWidth / 2, innerHeight / 4)))).toBe(true);
  await expect(page.locator('.app-frame')).toHaveAttribute('inert', '');
  await page.evaluate(() => window.letGo());
  await expect(cover).toHaveCount(0);
  await expect(page.locator('.app-frame')).not.toHaveAttribute('inert');
  await expect(blocks(page)).toHaveCount(1);
  const fresh = await context.newPage();
  await fresh.goto('/');
  await expect(fresh.locator('#primary-navigation')).toBeAttached();
  await expect(fresh.locator('.returning-cover')).toHaveCount(0);
});
