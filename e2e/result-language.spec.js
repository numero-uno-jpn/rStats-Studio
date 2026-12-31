import { test, expect } from '@playwright/test';
import { pickColumn } from './helpers/pick-column.js';

async function setUiLocale(page, locale) {
  await page.locator('.settings-button').click();
  await page.locator('#settings-locale').selectOption(locale);
  await page.locator('.settings-dialog .button-primary').click();
  await expect(page.locator('.settings-dialog')).toBeHidden();
}

async function selectAnalysis(page, section) {
  if (!(await page.locator('.analysis-picker-button:visible').count())) await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  const button = page.locator('.analysis-picker-button:visible').first();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  await page.locator('.analysis-picker-panel:visible').first().locator('[data-section="' + section + '"]').click();
}

const japanese = /[ぁ-んァ-ヶ一-龠]/;

test('results: a Japanese screen with the results switched to English, at once and for the whole app', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  // An English screen has nothing to switch.
  await selectAnalysis(page, 'groups');
  await page.locator('.run-button').click();
  await expect(page.locator('.result-figure-table').first()).toBeVisible({ timeout: 15000 });
  await expect(page.locator('.result-language-toggle')).toHaveCount(0);

  await setUiLocale(page, 'ja');
  const output = page.locator('.rstats-formatted-output');
  const toggle = page.locator('.result-language-toggle');
  await expect(toggle).toBeVisible();
  await expect(toggle.locator('[data-result-language="ui"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(output).toContainText(japanese);

  await toggle.getByRole('button', { name: 'English' }).click();
  await expect(toggle.locator('[data-result-language="en"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(output).not.toContainText(japanese);
  await expect(output).toContainText(/t-test|t =/);
  await expect(page.locator('.paper-table').first()).not.toContainText(japanese);
  // The screen keeps its language: the run button and the output's action buttons stay Japanese.
  await expect(page.locator('.run-button')).toContainText(japanese);
  await expect(page.locator('.results-actions')).toContainText(japanese);

  // Copies follow the result language.
  await page.locator('.result-export-button').click();
  await page.locator('[data-export="copy-result"]').click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).not.toMatch(japanese);

  // One state for the app, remembered: after a reload the results are still English.
  await page.reload();
  await setUiLocale(page, 'ja').catch(() => {});
  await selectAnalysis(page, 'groups');
  await page.locator('.run-button').click();
  await expect(page.locator('.result-figure-table').first()).toBeVisible({ timeout: 15000 });
  await expect(page.locator('.result-language-toggle [data-result-language="en"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.rstats-formatted-output')).not.toContainText(japanese);

  // Back to Japanese.
  await page.locator('.result-language-toggle [data-result-language="ui"]').click();
  await expect(page.locator('.rstats-formatted-output')).toContainText(japanese);
});

test('Table 1 and the chart: their texts follow the result language, their settings stay in the UI language', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto('/');
  await setUiLocale(page, 'ja');
  await page.locator('.centre-view-switch [data-view="table-one"]').click();
  await pickColumn(page, 'table-one-grouping', 'Treatment group');
  await pickColumn(page, 'table-one-add', 'Outcome score');
  await page.locator('.table-one-settings > details > summary').filter({ hasText: '表示' }).first().click();
  await page.locator('.table-one-settings').getByRole('checkbox', { name: 'p 値', exact: true }).check();
  const table = page.locator('.table-one-table');
  await expect(table.locator('thead th').nth(1)).toHaveText('全体');
  await expect(page.locator('.table-one-notes')).toContainText('Welch の t 検定');

  await page.locator('.table-one-builder .result-language-toggle').getByRole('button', { name: 'English' }).click();
  await expect(table.locator('thead th').nth(1)).toHaveText('Overall');
  await expect(table.locator('tbody th').nth(1)).toHaveText('Outcome score, mean (SD)');
  await expect(page.locator('.table-one-notes')).toContainText("Welch's t-test");
  // The settings and buttons keep the UI language.
  await expect(page.locator('.table-one-settings')).toContainText('群分け');
  await page.locator('.table-one-builder').getByRole('button', { name: 'コピー・保存' }).click();
  await page.getByRole('menuitem', { name: 'Markdown: コピー' }).click();
  await expect(page.getByText('表をコピーしました。')).toBeVisible();
  expect((await page.evaluate(() => navigator.clipboard.readText())).split(/\r?\n/)[0].trimEnd()).toBe('|  | Overall | Control | Treatment | p |');

  // The chart: the same state (English), its title in English and its settings in Japanese.
  await page.locator('.centre-view-switch [data-view="chart"]').click();
  await expect(page.locator('.chart-builder .result-language-toggle [data-result-language="en"]')).toHaveAttribute('aria-pressed', 'true');
  const figure = page.locator('.chart-plot svg[role="img"]').first();
  await expect(figure).toHaveAttribute('aria-label', /^Create a chart: /);
  await expect(page.locator('.chart-options')).toContainText(japanese);
  await page.locator('.chart-builder .result-language-toggle [data-result-language="ui"]').click();
  await expect(figure).toHaveAttribute('aria-label', /^グラフを作成: /);
});

test('the report is written in the result language; its dialog keeps the UI language', async ({ page }) => {
  await page.goto('/');
  await setUiLocale(page, 'ja');
  await selectAnalysis(page, 'groups');
  await page.locator('.run-button').click();
  await expect(page.locator('.result-figure-table').first()).toBeVisible({ timeout: 15000 });
  await page.locator('.notebook-report-button').click();
  const dialog = page.locator('.report-builder-dialog');
  await expect(dialog).toBeVisible();
  const preview = dialog.locator('.report-preview-frame');
  await expect(preview).toHaveAttribute('srcdoc', /解析結果/);
  await dialog.locator('.result-language-toggle').getByRole('button', { name: 'English' }).click();
  await expect(preview).toHaveAttribute('srcdoc', /<html lang="en"/);
  await expect(preview).not.toHaveAttribute('srcdoc', /解析結果/);
  await expect(dialog.locator('.report-builder-header h2')).toHaveText('レポート作成');
  await expect(dialog.locator('.report-result-language-note')).toContainText('結果の言語');
});
