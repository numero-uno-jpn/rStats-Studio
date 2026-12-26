import { test, expect } from '@playwright/test';
import { pickColumn } from './helpers/pick-column.js';

// 48 people in three arms: a value measured twice, a 2-level outcome, all with some spread. Fixed, so every run is the same.
const csv = ['pid,arm,sex,before,after,cured', ...Array.from({ length: 48 }, (_, i) => {
  const wave = (k) => Math.sin(i * k) * 3;
  const before = (20 + wave(1.7) + (i % 3)).toFixed(2);
  return [i + 1, ['a', 'b', 'c'][i % 3], i % 2 ? 'm' : 'f', before, (Number(before) + 1 + wave(2.3) / 3).toFixed(2), (i * 7) % 5 < 2 ? 'yes' : 'no'].join(',');
})].join('\n');

async function openWizard(page, purpose = 'groups') {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.locator('input[data-kind="data"]').setInputFiles({ name: 'wizard.csv', mimeType: 'text/csv', buffer: Buffer.from(csv) });
  await page.getByRole('button', { name: 'Import data' }).click();
  await expect(page.locator('.data-overview')).toBeVisible();
  await page.locator('.centre-view-switch [data-view="analysis"]').click();
  // No analysis is chosen yet: the picker opens, with the wizard on top of the list.
  await page.locator('.analysis-picker-panel .test-wizard-open').click();
  await expect(page.locator('.test-wizard')).toBeVisible();
  if (purpose) await choose(page, 'purpose', purpose);
  return errors;
}
const card = (page, step) => page.locator(`.test-wizard [data-step="${step}"]`);
const choose = (page, step, value) => card(page, step).locator(`input[value="${value}"]`).check();
const outcome = (page, name) => card(page, 'outcome').getByRole('radio', { name: new RegExp(`^${name}`) }).check();
async function byGroup(page, column) {
  await choose(page, 'design', 'groups');
  await pickColumn(page, 'test-wizard-group', column);
  await choose(page, 'unit', 'one');
}
async function runWizard(page) {
  await page.locator('.test-wizard-run').click();
  await expect(page.locator('.test-wizard')).toBeHidden();
  await expect(page.locator('.results-card .results-heading')).toBeVisible();
}

test('two groups, numbers: the shape is shown and asked about, Welch is recommended and run', async ({ page }) => {
  const errors = await openWizard(page);
  await outcome(page, 'before');
  await byGroup(page, 'sex');
  await expect(card(page, 'nature').locator('svg').first()).toBeVisible();
  await expect(card(page, 'nature').locator('.test-wizard-seen')).not.toBeEmpty();
  await expect(card(page, 'result')).toHaveCount(0);
  await choose(page, 'nature', 'symmetric');
  await expect(card(page, 'result')).toHaveAttribute('data-test', 'welch-t');
  // Another answer replaces the conclusion; a discouraged test gives its reason once chosen.
  await choose(page, 'nature', 'skewed');
  await expect(card(page, 'result')).toHaveAttribute('data-test', 'brunner-munzel');
  await choose(page, 'nature', 'symmetric');
  await expect(card(page, 'result')).toHaveAttribute('data-test', 'welch-t');
  await card(page, 'result').locator('summary').click();
  await expect(page.locator('.test-wizard-against')).toHaveCount(0);
  await choose(page, 'result', 'student-t');
  await expect(page.locator('.test-wizard-against')).toContainText('Not recommended');
  await choose(page, 'result', 'welch-t');
  await runWizard(page);
  await expect(page.locator('.results-card')).toContainText('Welch');
  expect(errors).toEqual([]);
});

test('2 × 2 table: the counts are on the card, the contingency analysis runs the recommended test', async ({ page }) => {
  const errors = await openWizard(page);
  await outcome(page, 'cured');
  await byGroup(page, 'sex');
  await expect(card(page, 'result')).toHaveAttribute('data-test', 'n-1-chisq');
  await expect(card(page, 'result').locator('table')).toContainText('yes');
  await runWizard(page);
  await expect(page.locator('[data-table="test"]')).toContainText('N − 1');
  await expect(page.locator('[data-table="counts"] tbody tr')).toHaveCount(2);
  expect(errors).toEqual([]);
});

test('three groups: Kruskal–Wallis with Dunn for all pairs, Jonckheere–Terpstra when they are ordered', async ({ page }) => {
  const errors = await openWizard(page);
  await outcome(page, 'before');
  await byGroup(page, 'arm');
  await choose(page, 'nature', 'skewed');
  await choose(page, 'order', 'false');
  await choose(page, 'pairs', 'all');
  await expect(card(page, 'result')).toHaveAttribute('data-test', 'kruskal-wallis');
  await expect(card(page, 'result')).toContainText('Dunn (Holm)');
  await choose(page, 'order', 'true');
  await expect(card(page, 'pairs')).toHaveCount(0);
  // The order itself is confirmed, and can be changed, before anything is tested along it.
  await expect(card(page, 'result')).toHaveCount(0);
  await card(page, 'order').getByRole('checkbox', { name: 'This order is right' }).check();
  await expect(card(page, 'result')).toHaveAttribute('data-test', 'jonckheere');
  await runWizard(page);
  await expect(page.locator('.results-card')).toContainText('Jonckheere');
  expect(errors).toEqual([]);
});

test('two measurements of the same people: the differences are asked about; the signed-rank test runs', async ({ page }) => {
  const errors = await openWizard(page);
  await outcome(page, 'before');
  await choose(page, 'design', 'unsure');
  await expect(card(page, 'design').getByRole('status')).toContainText('how the data were collected');
  await expect(card(page, 'unit')).toHaveCount(0);
  await choose(page, 'design', 'repeated');
  await card(page, 'design').getByRole('checkbox', { name: 'after' }).check();
  await choose(page, 'unit', 'one');
  await expect(card(page, 'nature').locator('h3')).toHaveText('before − after');
  await choose(page, 'nature', 'symmetric');
  await expect(card(page, 'result')).toHaveAttribute('data-test', 'paired-t');
  await choose(page, 'nature', 'skewed');
  await expect(card(page, 'result')).toHaveAttribute('data-test', 'signed-rank');
  await runWizard(page);
  await expect(page.locator('.results-card')).toContainText(/signed.rank/i);
  expect(errors).toEqual([]);
});

test('cancelling changes nothing; several rows per person lead to the mixed model; the keyboard is enough', async ({ page }) => {
  const errors = await openWizard(page, null);
  await page.keyboard.press('Escape');
  await expect(page.locator('.test-wizard')).toBeHidden();
  await expect(page.locator('.options-card')).toHaveCount(0);

  // Nothing was chosen: the view is the one before, and "Analysis" opens the picker again.
  await page.locator('.centre-view-switch [data-view="analysis"]').click();
  await page.locator('.analysis-picker-panel .test-wizard-open').click();
  await card(page, 'purpose').locator('input').first().focus();
  await page.keyboard.press('Space');
  await expect(card(page, 'outcome')).toBeFocused();
  await card(page, 'outcome').getByRole('radio', { name: /^before/ }).focus();
  await page.keyboard.press('Space');
  // The focus goes to each new card.
  await expect(card(page, 'design')).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Space');
  await page.keyboard.press('Tab');
  await expect(page.locator('#test-wizard-group')).toBeFocused();
  await pickColumn(page, 'test-wizard-group', 'sex');
  await expect(card(page, 'unit')).toBeFocused();
  // First the column that says who a row belongs to, which can stay empty.
  await page.keyboard.press('Tab');
  await expect(page.locator('#test-wizard-people')).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('ArrowDown');
  await expect(card(page, 'stop')).toBeVisible();
  await page.locator('.test-wizard-go').click();
  await expect(card(page, 'person')).toBeVisible();
  // The factor came along; every number of a person occurs once here, so another column stands for the clusters.
  await pickColumn(page, 'test-wizard-person', 'arm');
  await expect(card(page, 'factors').getByRole('checkbox', { name: 'sex' })).toBeChecked();
  await choose(page, 'measure', 'amount');
  await expect(card(page, 'result')).toHaveAttribute('data-test', 'linear-mixed');
  await page.locator('.test-wizard-settings').click();
  await expect(page.locator('.test-wizard')).toBeHidden();
  await expect(page.locator('.options-card h2').first()).toContainText(/mixed/i);
  expect(errors).toEqual([]);
});

test('one group and a fixed value: the value is typed; the exact binomial test runs in the frequency analysis', async ({ page }) => {
  const errors = await openWizard(page, 'one-sample');
  await outcome(page, 'cured');
  await choose(page, 'unit', 'one');
  await choose(page, 'reference', 'yes');
  await page.locator('#test-wizard-reference').fill('140');
  await page.keyboard.press('Enter');
  await expect(card(page, 'reference').getByRole('alert')).toBeVisible();
  await page.locator('#test-wizard-reference').fill('25');
  await page.keyboard.press('Enter');
  await expect(card(page, 'result')).toHaveAttribute('data-test', 'binom');
  await runWizard(page);
  await expect(page.locator('.results-card')).toContainText('Exact binomial test');
  expect(errors).toEqual([]);
});

test('each group against a control group: Dunnett with the chosen control', async ({ page }) => {
  const errors = await openWizard(page);
  await outcome(page, 'before');
  await byGroup(page, 'arm');
  await choose(page, 'nature', 'symmetric');
  await choose(page, 'pairs', 'control');
  await page.locator('#test-wizard-control').selectOption('b');
  await expect(card(page, 'result')).toHaveAttribute('data-test', 'dunnett');
  await runWizard(page);
  await expect(page.locator('.results-card')).toContainText('Dunnett');
  expect(errors).toEqual([]);
});
