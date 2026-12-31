import { expect, test } from '@playwright/test';
import { pickColumn } from './helpers/pick-column.js';

// What the review of all screens found (docs/UI_SPECIFICATION.ja.md §96).
const GROUPS = ['新薬 (低用量)', '新薬 (高用量)', '標準治療'];
const CSV = 'value,before,after,group\n' + Array.from({ length: 60 }, (_, i) => [(50 + 6 * Math.sin(i) + (i % 3) * 3).toFixed(1), i % 3 ? 'あり' : 'なし', i % 4 ? 'あり' : 'なし', GROUPS[i % 3]].join(',')).join('\n') + '\n';
const shot = async (page, name) => { if (process.env.SHOT_DIR) await page.screenshot({ path: `${process.env.SHOT_DIR}/${name}.png` }); };

async function choose(page, kind) {
  await page.locator('#chart-type-picker-button:visible').click();
  await page.locator(`#chart-type-picker-panel [data-section="${kind}"]`).first().click();
}

async function open(page, section, size) {
  if (size) await page.setViewportSize(size);
  await page.addInitScript(() => localStorage.setItem('rStatsStudioLocale', 'ja'));
  await page.goto('/');
  await page.locator('input[data-kind="data"]').first().setInputFiles({ name: 'f.csv', mimeType: 'text/csv', buffer: Buffer.from(CSV) });
  await page.locator('.import-dialog').locator('button').last().click();
  await expect(page.locator('.import-dialog')).toHaveCount(0);
  if (!section) return;
  await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  const panel = page.locator('.analysis-picker-panel:visible').first();
  if (!(await panel.count())) await page.locator('.analysis-picker-button:visible').first().click();
  await panel.locator(`[data-section="${section}"]`).first().click();
}

test('the wheel leaves a number alone, and the arrow keys go on from it', async ({ page }) => {
  await open(page, 'descriptives');
  const level = page.locator('#descriptives-confidence');
  await level.click();
  await page.mouse.wheel(0, 200);
  await expect(level).not.toBeFocused();
  await expect(level).toHaveValue('0.95');
  await level.focus();
  await level.press('ArrowDown');
  await expect(level).toHaveValue('0.94');
  for (let i = 0; i < 9; i++) await level.press('ArrowUp');
  await expect(level).toHaveValue('0.999');
  await level.fill('0.95');
  await pickColumn(page, 'analysis-variable', 'value');
  await level.focus();
  await level.press('ArrowDown');
  await page.locator('.run-button').click();
  await expect(page.locator('[data-table="mean"]')).toContainText('94');
  // A field of whole numbers keeps the browser's own steps.
  await open(page, 'arima');
  const steps = page.locator('#arima-horizon');
  await steps.focus();
  await steps.press('ArrowUp');
  await expect(steps).toHaveValue('13');
  await expect(page.locator('#arima-level')).toHaveValue('0.95');
});

test('McNemar’s test takes two columns of words', async ({ page }) => {
  await open(page, 'rs:mcnemarTest');
  const fields = page.locator('.options-card .analysis-variable-picker button[aria-haspopup="listbox"]');
  for (const [i, name] of ['before', 'after'].entries()) {
    await fields.nth(i).click();
    await page.locator('[role="listbox"] [role="option"]:visible').filter({ hasText: name }).first().click();
  }
  await shot(page, 'mcnemar');
  await page.locator('.run-button').click();
  await expect(page.locator('.results-card')).toContainText('McNemar');
  await expect(page.locator('.options-card')).not.toContainText('ここの候補にはない');
});

test('narrow windows: what the menu opens comes into view', async ({ page }) => {
  await open(page, null, { width: 1024, height: 768 });
  await page.locator('.mobile-menu').click();
  await page.locator('#primary-navigation').getByRole('button', { name: 'グラフ', exact: true }).first().click();
  const title = page.locator('#chart-builder-title');
  await expect(title).toBeInViewport();
  // Not under the bar at the top.
  await expect.poll(() => title.evaluate((element) => { const { left, top, height } = element.getBoundingClientRect(); return element.contains(document.elementFromPoint(left + 5, top + height / 2)); })).toBe(true);
  await shot(page, 'narrow-chart');
});

test('the data over the whole window: the account panel leaves the row filter free', async ({ page }) => {
  await open(page, null, { width: 1280, height: 800 });
  await page.locator('.analysis-worksheet-heading .pane-expand-button').click();
  await expect(page.locator('.app-frame')).toHaveClass(/data-pane-expanded/);
  await page.locator('.row-filter-bar textarea, .row-filter-bar input').first().fill('value > 50');
  await page.locator('.row-filter-input-row .secondary-button').first().click();
  await expect(page.locator('.row-filter-active').first()).toBeVisible();
  await shot(page, 'expanded');
});

test('horizontal bars and heat maps: the name of the axis lies beside the names of the groups', async ({ page }) => {
  await open(page, null, { width: 1440, height: 1000 });
  await page.locator('.centre-view-switch [data-view="chart"]:visible').first().click();
  const apart = () => page.locator('.chart-plot svg[role="img"]').first().evaluate((svg) => {
    const names = [...svg.querySelectorAll('[aria-label="y-axis tick label"] text')].map((text) => text.getBoundingClientRect().left);
    const title = svg.querySelector('[aria-label="y-axis label"]')?.getBoundingClientRect();
    return title && names.length ? Math.min(...names) - title.right : -1;
  });
  await choose(page, 'bar');
  await pickColumn(page, 'chart-x', 'group');
  await page.locator('#chart-option-orientation').selectOption('horizontal');
  await expect.poll(apart).toBeGreaterThan(0);
  await shot(page, 'bar-horizontal');
  await choose(page, 'heatmap');
  await pickColumn(page, 'chart-x', 'before');
  await pickColumn(page, 'chart-group', 'group');
  await expect.poll(apart).toBeGreaterThan(0);
  await shot(page, 'heatmap');
});
