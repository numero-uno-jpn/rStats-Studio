import { expect, test } from '@playwright/test';
import { foundAnalysis } from './helpers/found-analysis.js';

// What the user does while something is still going on, or where the keyboard belongs to something else.
const view = (page, name) => page.locator(`.centre-view-switch [data-view="${name}"]:visible`).first();
async function openAnalysis(page, section) {
  await view(page, 'analysis').click();
  const button = page.locator('.analysis-picker-button:visible').first();
  if (await button.count() && (await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  await page.locator('.analysis-picker-panel:visible').first().locator(`[data-section="${section}"]`).first().click();
}

test('Ctrl+Z in the search above the grid undoes the search, not the data', async ({ page }) => {
  await page.goto('/');
  const cell = page.locator('.worksheet-shell td[data-x="2"][data-y="0"]').first();
  await cell.dblclick();
  await page.keyboard.press('Control+A');
  await page.keyboard.type('77');
  await page.keyboard.press('Enter');
  await expect(cell).toHaveText('77');
  const search = page.locator('.worksheet-search-input');
  await search.click();
  await page.keyboard.type('abc');
  await page.keyboard.press('Control+Z');
  await expect(search).not.toHaveValue('abc');
  await expect(cell).toHaveText('77');
  // With a cell selected, it is the change of the data.
  await page.locator('.worksheet-shell td[data-x="2"][data-y="3"]').first().click();
  await page.keyboard.press('Control+Z');
  await expect(cell).not.toHaveText('77');
});

test('Back closes the settings and the report; the view stays', async ({ page }) => {
  await page.goto('/');
  await openAnalysis(page, 'groups');
  await page.locator('.run-button').click();
  await expect(page.locator('.rstats-formatted-output')).toBeAttached();
  await page.locator('.settings-trigger:visible, [aria-label="Settings"]:visible').first().click();
  await expect(page.locator('.settings-dialog')).toBeVisible();
  await page.goBack();
  await expect(page.locator('.settings-dialog')).toHaveCount(0);
  await expect(page.locator('.rstats-formatted-output')).toBeAttached();
});

test('a report is saved only with its figures', async ({ page }) => {
  await page.goto('/');
  await openAnalysis(page, 'groups');
  await page.locator('.run-button').click();
  await expect(page.locator('.rstats-formatted-output')).toBeAttached();
  await page.locator('.notebook-report-button').click();
  const dialog = page.locator('.report-builder-dialog');
  const save = dialog.locator('.report-builder-footer .button-primary');
  await expect(dialog.locator('.report-figures-wait')).toBeVisible();
  await expect(save).toBeDisabled();
  await expect(save).toBeEnabled({ timeout: 15000 });
  await expect(dialog.locator('.report-figures-wait')).toHaveCount(0);
  await expect(dialog.frameLocator('iframe').locator('.report-plot svg').first()).toBeAttached();
  await page.goBack();
  await expect(dialog).toHaveCount(0);
});

test('Esc closes a dialog and leaves the enlarged pane; the next Esc restores the panes', async ({ page }) => {
  await page.goto('/');
  await page.locator('.analysis-worksheet-heading .pane-expand-button').click();
  await expect(page.locator('.app-frame.data-pane-expanded')).toHaveCount(1);
  await page.locator('.worksheet-host').getByText('Score', { exact: true }).first().click();
  await page.evaluate(() => window.__rStatsStudioTest.inspectSelected());
  await expect(page.locator('dialog.variable-inspector')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog.variable-inspector')).toBeHidden();
  await expect(page.locator('.app-frame.data-pane-expanded')).toHaveCount(1);
  await page.locator('.analysis-worksheet-heading .pane-expand-button').focus();
  await page.keyboard.press('Escape');
  await expect(page.locator('.app-frame.data-pane-expanded')).toHaveCount(0);
});

test('Home and End go to the first and the last column of a list that begins with an empty line', async ({ page }) => {
  await page.goto('/');
  await view(page, 'table-one').click();
  await page.locator('#table-one-add').click();
  await page.keyboard.press('End');
  const last = await page.locator('#table-one-add').getAttribute('aria-activedescendant');
  await page.keyboard.press('Home');
  const first = await page.locator('#table-one-add').getAttribute('aria-activedescendant');
  expect(first).toBeTruthy();
  expect(first).not.toBe(last);
  await page.keyboard.press('Enter');
  await expect(page.locator('#table-one-add-listbox')).toBeHidden();
  await expect(page.locator('.table-one-target-details, .table-one-builder [data-sortable-index]').first()).toBeVisible();
});

test('while another file to join is read, the one before cannot be joined', async ({ page }) => {
  await page.addInitScript(() => {
    const own = Blob.prototype.arrayBuffer;
    Blob.prototype.arrayBuffer = async function wait() {
      if (this.name === 'slow.csv') await new Promise((resolve) => { window.releaseFile = resolve; });
      return own.call(this);
    };
  });
  await page.goto('/');
  await page.locator('.data-menu-button').click();
  await page.getByRole('menuitem', { name: 'Rearrange the data…' }).click();
  const dialog = page.locator('.reshape-dialog');
  await dialog.locator('[data-operation="join"]').click();
  const file = (name, text) => dialog.locator('#reshape-file').setInputFiles({ name, mimeType: 'text/csv', buffer: Buffer.from(text) });
  await file('first.csv', 'key,one\nA,1\nB,2\n');
  await expect(dialog.locator('[data-key="there"]')).toContainText('one');
  await file('slow.csv', 'key,two\nA,1\nB,2\n');
  await expect(dialog.locator('[data-key="there"]')).toHaveCount(0);
  await expect(dialog.locator('.transform-submit')).toBeDisabled();
  await file('last.csv', 'key,three\nA,1\nB,2\n');
  await expect(dialog.locator('[data-key="there"]')).toContainText('three');
  await page.evaluate(() => window.releaseFile());
  await page.waitForTimeout(300);
  await expect(dialog.locator('[data-key="there"]')).toContainText('three');
});

test('an example that makes a model first does not bring back the user who went elsewhere', async ({ page }) => {
  await page.goto('/');
  await view(page, 'analysis').click();
  const button = page.locator('.analysis-picker-button:visible').first();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  const panel = page.locator('.analysis-picker-panel:visible').first();
  await panel.getByRole('searchbox').fill('matchWeights');
  await (await foundAnalysis(panel, 'rs:matchWeights')).click();
  await expect(page.locator('.generated-form[data-function="matchWeights"]')).toBeAttached();
  // What the model needs comes slowly, so that there is time to leave.
  await page.route('**/assets/*.js', async (route) => { await new Promise((resolve) => { setTimeout(resolve, 500); }); await route.continue(); });
  await page.locator('.analysis-preset-button:visible').click();
  await page.locator('.analysis-preset-item').first().click();
  await expect(page.locator('.generated-form[data-function="matchWeights"]')).toHaveCount(0, { timeout: 10000 });
  await openAnalysis(page, 'groups');
  // The example is over: an analysis can be run again.
  await expect(page.locator('.run-button')).toBeEnabled({ timeout: 15000 });
  await page.waitForTimeout(1000);
  await expect(page.locator('.generated-form')).toHaveCount(0);
  await expect(page.locator('.app-toast--error')).toHaveCount(0);
});

test('Esc closes the dialog over the drawer of the Notebook, not the drawer', async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 900 });
  await page.goto('/');
  const toggle = page.locator('.notebook-mobile-toggle');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.getByRole('button', { name: 'Work menu' }).click();
  await page.getByRole('menuitem', { name: 'Resume…' }).click();
  await expect(page.locator('dialog[open]')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});

test('Ctrl+Z in a dialog does not undo the data behind it', async ({ page }) => {
  await page.goto('/');
  const cell = page.locator('.worksheet-shell td[data-x="2"][data-y="0"]').first();
  await cell.dblclick();
  await page.keyboard.press('Control+A');
  await page.keyboard.type('77');
  await page.keyboard.press('Enter');
  await expect(cell).toHaveText('77');
  await page.getByRole('button', { name: 'Work menu' }).click();
  await page.getByRole('menuitem', { name: 'Resume…' }).click();
  await page.locator('dialog[open] button').first().focus();
  await page.keyboard.press('Control+Z');
  await expect(cell).toHaveText('77');
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await cell.click();
  await page.keyboard.press('Control+Z');
  await expect(cell).not.toHaveText('77');
});

test('Esc closes an explanation and leaves the enlarged pane', async ({ page }) => {
  await page.goto('/');
  await openAnalysis(page, 'groups');
  await page.locator('.pane-expand-button:visible').last().click();
  const enlarged = page.locator('.app-frame.data-pane-expanded, .app-frame.centre-pane-expanded');
  await expect(enlarged).toHaveCount(1);
  const button = page.locator('.info-tip-button:visible').first();
  await button.click();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await expect(enlarged).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(enlarged).toHaveCount(0);
});
