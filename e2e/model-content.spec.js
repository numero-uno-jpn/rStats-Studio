// The content of a model: an ordinary one by choosing columns, effects that depend on a column, curves, the formula as text, and
// what the result says about them (docs/UI_SPECIFICATION.ja.md §66).
import { expect, test } from '@playwright/test';
import { chooseColumns } from './helpers/choose-columns.js';
import { pickColumn } from './helpers/pick-column.js';
import { openModelMore, writeFormula } from './helpers/write-formula.js';

async function openAnalysis(page, id) {
  const button = page.locator('.analysis-picker-button:visible').first();
  if (!(await button.count())) await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  const panel = page.locator('.analysis-picker-panel:visible').first();
  await panel.getByRole('searchbox').fill({ regression: 'linear model', glm: 'generalized linear model', coxph: 'cox' }[id]);
  await panel.locator(`[data-section="${id}"]`).first().click();
}
const run = (page) => page.getByRole('button', { name: /Run analysis/ }).click();
const rows = (page, table = 'coefficients') => page.locator(`[data-table="${table}"] tbody tr`);
const formulaOf = (page) => page.evaluate(() => window.__rStatsStudioTest.project().notebook[0].options.regressionFormula);

test('an effect that depends on a column, and a curve: added in small dialogs, answered in the result', async ({ page }) => {
  await page.goto('/');
  await openAnalysis(page, 'regression');
  const content = page.locator('#regression-formula-content');
  await chooseColumns(page, 'predictor-variable', ['age', 'group']);
  await expect(content).toContainText('Outcome score is explained by Treatment group, Age (years).');
  await expect(page.locator('.model-ready')).toBeHidden();
  await openModelMore(page);
  await expect(page.locator('.model-ready')).toContainText('Ready to run');

  await page.locator('.model-add-product').click();
  const dialog = page.locator('.model-part');
  // Two columns: both are chosen already, with an example of each answer.
  await expect(dialog.locator('.part-a')).toHaveValue('Group');
  await expect(dialog.locator('figure')).toHaveCount(2);
  await expect(dialog).toContainText('not your data');
  await expect(dialog.locator('figcaption').first()).toContainText('The difference between Control and Treatment');
  await dialog.locator('.part-take').click();
  await expect(dialog).toHaveCount(0);
  await expect(content.locator('[data-part="product"]')).toContainText('Does the effect of Treatment group depend on Age (years)?');
  await run(page);
  await expect(rows(page, 'effect-1')).toHaveCount(4, { timeout: 15000 });
  await expect(page.locator('[data-table="effect-1"]')).toContainText('Does the effect of Treatment group depend on Age (years)?');
  await expect(rows(page)).toHaveCount(4);
  await expect(page.locator('[data-figure-choice="effect-1"]')).toHaveText('Effect of Treatment group by Age (years)');
  expect(await formulaOf(page)).toBe('Score ~ factor(Group) + Age + factor(Group):Age');

  // The other way round: along age in each group; and age as a curve.
  await content.getByRole('button', { name: /^Change/ }).click();
  await dialog.getByRole('button', { name: 'Swap' }).click();
  await dialog.locator('.part-take').click();
  await page.locator('.model-add-curve').click();
  await expect(dialog.locator('input[value="smooth"]')).toBeChecked();
  await dialog.locator('.part-take').click();
  await expect(content.locator('[data-part]')).toHaveCount(2);
  await run(page);
  await expect(rows(page, 'effect-1')).toHaveCount(3, { timeout: 15000 });
  expect(await formulaOf(page)).toBe('Score ~ factor(Group) + ns(Age, 3) + ns(Age, 3):factor(Group)');

  // Another column joins and what was added stays; a column that leaves takes its part along.
  await chooseColumns(page, 'predictor-variable', ['age', 'group', 'followup']);
  await expect(content.locator('[data-part]')).toHaveCount(2);
  await chooseColumns(page, 'predictor-variable', ['age', 'followup']);
  await expect(content.locator('[data-part]')).toHaveCount(1);
  await run(page);
  await expect(rows(page, 'curve-1')).toHaveCount(2, { timeout: 15000 });
  await content.getByRole('button', { name: /^Remove/ }).click();
  await expect(content.locator('[data-part]')).toHaveCount(0);
});

test('three columns: the second one is to be chosen, and the dialog closes without a change', async ({ page }) => {
  await page.goto('/');
  await openAnalysis(page, 'regression');
  await chooseColumns(page, 'predictor-variable', ['age', 'group', 'followup']);
  await openModelMore(page);
  await page.locator('.model-add-product').click();
  const dialog = page.locator('.model-part');
  await expect(dialog.locator('.part-take')).toBeDisabled();
  await expect(dialog.locator('figure')).toHaveCount(0);
  await dialog.locator('.part-a').selectOption('Age');
  await dialog.locator('.part-b').selectOption('Follow_x2d_up');
  await expect(dialog.locator('.part-take')).toBeEnabled();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(page.locator('.model-add-product')).toBeFocused();
  await expect(page.locator('#regression-formula-content [data-part]')).toHaveCount(0);
});

test('as text: the names of the columns, buttons that insert them, and what cannot be read', async ({ page }) => {
  await page.goto('/');
  await openAnalysis(page, 'regression');
  await openModelMore(page);
  const field = page.locator('.model-text');
  await field.locator('summary').click();
  const area = page.locator('#regression-formula');
  await expect(area).toHaveValue(/^`Outcome score` ~ /);
  await area.fill('`Outcome score` ~ poly(');
  await expect(field.getByRole('alert')).toContainText('not closed');
  await expect(field.locator('.model-use-text')).toBeDisabled();
  await field.locator('.model-names button').filter({ hasText: 'Age (years)' }).click();
  await expect(area).toHaveValue('`Outcome score` ~ poly(`Age (years)`');
  await expect(area).toBeFocused();
  await page.keyboard.type(', 2) + Hight');
  await expect(field.getByRole('alert')).toContainText('No column has this name: Hight');
  await area.fill('`Outcome score` ~ poly(`Age (years)`, 2)');
  await field.locator('.model-use-text').click();
  const content = page.locator('#regression-formula-content');
  await expect(content).toContainText('A formula you wrote is used');
  await run(page);
  await expect(rows(page)).toHaveCount(3, { timeout: 15000 });
  await content.locator('.model-plain').click();
  await expect(content).toContainText('Outcome score is explained by Age (years).');
});

test('a formula made of parts is read into the content, with its columns chosen', async ({ page }) => {
  await page.goto('/');
  await openAnalysis(page, 'glm');
  await writeFormula(page, 'glm-formula', '`Outcome score` ~ `Age (years)` * `Treatment group`');
  await expect(page.locator('#glm-predictors input[value="group"]')).toBeChecked();
  await expect(page.locator('#glm-formula-content [data-part="product"]')).toHaveCount(1);
  await run(page);
  await expect(rows(page)).toHaveCount(4, { timeout: 15000 });
});

test('with the keyboard alone', async ({ page }) => {
  await page.goto('/');
  await openAnalysis(page, 'regression');
  await chooseColumns(page, 'predictor-variable', ['age', 'group']);
  await openModelMore(page);
  await page.locator('.model-add-product').focus();
  await page.keyboard.press('Enter');
  const dialog = page.locator('.model-part');
  await expect(dialog.locator('.part-a')).toBeFocused();
  for (let i = 0; i < 8 && !(await dialog.locator('.part-take').evaluate((node) => node === document.activeElement)); i += 1) await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(dialog).toHaveCount(0);
  await expect(page.locator('.model-add-product')).toBeFocused();
  await run(page);
  await expect(rows(page, 'effect-1')).toHaveCount(4, { timeout: 15000 });
});

test('the short names of the columns are nowhere on the page, nor in the report', async ({ page }) => {
  const short = () => page.evaluate(() => {
    document.querySelectorAll('details').forEach((node) => { node.open = true; });
    const texts = [...document.querySelectorAll('.app-frame-analysis, .report-builder, .report-document')].map((node) => node.innerText);
    const values = [...document.querySelectorAll('textarea, [aria-label], [title]')].map((node) => [node.value, node.getAttribute('aria-label'), node.title].join(' '));
    return [...texts, ...values].join('\n').match(/.{0,30}(?<![\w.])(after_)?v\d+(?![\w.]).{0,30}/g) ?? [];
  });
  await page.goto('/');
  await openAnalysis(page, 'regression');
  await chooseColumns(page, 'predictor-variable', ['age', 'group']);
  await openModelMore(page);
  await page.locator('.model-add-product').click();
  await page.locator('.part-take').click();
  await run(page);
  await expect(rows(page, 'effect-1')).toHaveCount(4, { timeout: 15000 });
  await expect(page.locator('.rstats-formatted-output')).toContainText('Score ~ factor(Group) + Age');
  expect(await short()).toEqual([]);

  await page.locator('#regression-model-type').selectOption('ordinal');
  await run(page);
  await expect(page.locator('.ordinal-regression-results')).toBeVisible({ timeout: 15000 });
  expect(await short()).toEqual([]);

  await openAnalysis(page, 'glm');
  await chooseColumns(page, 'glm-predictors', ['age', 'group']);
  await run(page);
  await expect(rows(page)).toHaveCount(3, { timeout: 15000 });
  expect(await short()).toEqual([]);

  const report = await page.evaluate(() => window.__rStatsStudioTest.project().notebook.map((record) => Object.values(record.result.formattedByLocale)).flat().join('\n'));
  expect(report).not.toMatch(/(?<![\w.])v\d+(?![\w.])/);
});

for (const id of ['regression', 'glm']) {
  test(`${id}: with one predictor, the second column is chosen in the dialog and joins`, async ({ page }) => {
    await page.goto('/');
    await openAnalysis(page, id);
    const picker = { regression: 'predictor-variable', glm: 'glm-predictors' }[id];
    await chooseColumns(page, picker, ['age']);
    await openModelMore(page);
    await page.locator('.model-add-product').click();
    const dialog = page.locator('.model-part');
    await expect(dialog.locator('.part-a')).toHaveValue('Age');
    // Neither the outcome nor the first column can be the second.
    await expect(dialog.locator('.part-b option[value="Score"], .part-b option[value="Age"]')).toHaveCount(0);
    await dialog.locator('.part-b').selectOption({ label: 'Treatment group' });
    await expect(dialog).toContainText('Treatment group joins the predictors.');
    await dialog.locator('.part-take').click();
    await expect(page.locator(`#${picker} input[value="group"]`)).toBeChecked();
    const content = page.locator(`#${id}-formula-content`);
    await expect(content.locator('[data-part]')).toHaveCount(1);
    await expect(content.locator('[data-part="product"]')).toContainText('Does the effect of Age (years) depend on Treatment group?');
    await run(page);
    await expect(rows(page)).toHaveCount(4, { timeout: 15000 });
  });
}

// The same parts and the same answer in every analysis; where effects are ratios, the answer is one.
for (const [name, id, picker, prepare, columns, ratio] of [
  ['logistic', 'glm', 'glm-predictors', async (page) => { await pickColumn(page, 'glm-response-variable', 'Event indicator (1 = event, 0 = censored)'); await page.locator('#glm-family').selectOption('binomial'); }, ['age', 'group'], 'Odds ratio'],
  ['ordinal', 'regression', 'ordinal-predictors', (page) => page.locator('#regression-model-type').selectOption('ordinal'), ['age', 'group'], 'Odds ratio'],
  ['Cox', 'coxph', 'cox-predictors', async () => {}, ['age', 'score'], 'Hazard ratio'],
]) {
  test(`${name}: the effect at each condition is a ratio, with the test of the difference`, async ({ page }) => {
    await page.goto('/');
    await openAnalysis(page, id);
    await prepare(page);
    await chooseColumns(page, picker, columns);
    await openModelMore(page);
    await page.locator('.model-add-product').click();
    await page.locator('.part-take').click();
    await run(page);
    const table = page.locator('[data-table="effect-1"]');
    await expect(rows(page, 'effect-1')).toHaveCount(name === 'logistic' ? 3 : 4, { timeout: 15000 });
    await expect(table.locator('thead')).toContainText(ratio);
    await expect(table).toContainText('χ²(1)');
    await expect(page.locator('.result-figures svg').first()).toBeVisible();
    await expect(page.locator('.result-figures')).not.toContainText('hazardRatios');
  });
}

test('subgroups of a column whose effect already depends on another one: said before the run', async ({ page }) => {
  await page.goto('/');
  await openAnalysis(page, 'coxph');
  await chooseColumns(page, 'cox-predictors', ['age', 'score']);
  await pickColumn(page, 'cox-subgroup-exposure', 'Age (years)');
  await expect(page.locator('.subgroup-twice')).toHaveCount(0);
  await openModelMore(page);
  await page.locator('.model-add-product').click();
  await page.locator('.model-part .part-take').click();
  await expect(page.locator('.subgroup-twice')).toContainText('use one of the two');
});
