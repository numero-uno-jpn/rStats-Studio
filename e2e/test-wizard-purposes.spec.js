import { test, expect } from '@playwright/test';
import { pickColumn } from './helpers/pick-column.js';

// One walk per purpose of the wizard: from the first card to the result of the analysis it opens.
const wave = (i, k) => Math.sin(i * k);
const people = [
  'pid,arm,sex,age,before,after,item1,item2,item3,grade1,grade2,sick,test,marker,days,state,falls',
  ...Array.from({ length: 80 }, (_, i) => {
    const level = wave(i, 1.7);
    const step = (k) => Math.min(5, Math.max(1, Math.round(3 + 1.4 * level + wave(i, k))));
    const before = (20 + 4 * level + wave(i, 0.9)).toFixed(2);
    const sick = level + 0.9 * wave(i, 2.3) > 0;
    return ['p' + (i + 1), ['a', 'b', 'c'][i % 3], i % 2 ? 'm' : 'f', Math.round(55 + 9 * level + 6 * wave(i, 3.1)), before, (Number(before) + 0.3 + wave(i, 2.7)).toFixed(2), step(2.1), step(3.3), step(4.7), ['mild', 'severe'][i % 5 < 3 ? 0 : 1], ['mild', 'severe'][i % 7 < 4 ? 0 : 1],
      sick ? 'yes' : 'no', (i % 6 === 0 ? !sick : sick) ? 'pos' : 'neg', (5 + 2 * level + wave(i, 5.3)).toFixed(2), (12 + 6 * wave(i, 0.7) + (i % 4)).toFixed(1), i % 3 ? 'dead' : 'alive', Math.floor(2 + 2 * wave(i, 1.1))].join(',');
  }),
].join('\n');
const studies = ['study,n1,n2,e1,e2', ...Array.from({ length: 8 }, (_, i) => [`Study ${i + 1}`, 60 + 7 * i, 64 + 5 * i, 8 + (i % 5), 13 + (i % 4)].join(','))].join('\n');

const card = (page, step) => page.locator(`.test-wizard [data-step="${step}"]`);
const choose = (page, step, value) => card(page, step).locator(`input[value="${value}"]`).check();
const column = (page, step, name) => card(page, step).getByRole('radio', { name: new RegExp(`^${name}\\b`) }).check();
const tick = async (page, step, names) => { for (const name of names) await card(page, step).getByRole('checkbox', { name, exact: true }).check(); };
const select = (page, key, name) => pickColumn(page, `test-wizard-${key}`, name);
const type = async (page, key, value) => { await page.locator(`#test-wizard-${key}`).fill(String(value)); await page.keyboard.press('Enter'); };

async function open(page, purpose, text = people) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.locator('input[data-kind="data"]').setInputFiles({ name: 'purposes.csv', mimeType: 'text/csv', buffer: Buffer.from(text) });
  await page.getByRole('button', { name: 'Import data' }).click();
  await expect(page.locator('.data-overview')).toBeVisible();
  await page.locator('.centre-view-switch [data-view="analysis"]').click();
  await page.locator('.analysis-picker-panel .test-wizard-open').click();
  await choose(page, 'purpose', purpose);
  return errors;
}
async function run(page, test, expected, errors) {
  await expect(card(page, 'result')).toHaveAttribute('data-test', test);
  await page.locator('.test-wizard-run').click();
  await expect(page.locator('.test-wizard')).toBeHidden();
  await expect(page.locator('.results-card')).toContainText(expected, { timeout: 15000 });
  expect(errors).toEqual([]);
}

test('equivalence of two groups', async ({ page }) => {
  const errors = await open(page, 'equivalence');
  await column(page, 'outcome', 'before');
  await choose(page, 'design', 'groups');
  await select(page, 'group', 'sex');
  await choose(page, 'unit', 'one');
  await choose(page, 'goal', 'same');
  await type(page, 'margin', 5);
  await choose(page, 'nature', 'symmetric');
  await run(page, 'equivalence-welch', '90 percent confidence interval', errors);
});

test('the relationship of two numbers, with the scatter plot on the card', async ({ page }) => {
  const errors = await open(page, 'relationship');
  await column(page, 'first', 'before');
  await column(page, 'second', 'after');
  await choose(page, 'unit', 'one');
  await expect(card(page, 'pattern').locator('svg circle').first()).toBeVisible();
  await choose(page, 'pattern', 'line');
  await run(page, 'pearson', /Pearson/, errors);
});

test('a number with a category goes on to the comparison of groups', async ({ page }) => {
  const errors = await open(page, 'relationship');
  await column(page, 'first', 'before');
  await column(page, 'second', 'arm');
  await page.locator('.test-wizard-go').click();
  await expect(card(page, 'purpose').locator('input[value="groups"]')).toBeChecked();
  await expect(card(page, 'unit')).toBeVisible();
  expect(errors).toEqual([]);
});

test('the factors of a yes/no outcome: logistic regression', async ({ page }) => {
  const errors = await open(page, 'regression');
  await column(page, 'outcome', 'sick');
  await choose(page, 'unit', 'one');
  await tick(page, 'factors', ['sex', 'age']);
  await card(page, 'event').locator('input[name="test-wizard-event"][value="yes"]').check();
  await card(page, 'event').locator('input[name="test-wizard-complete"][value="yes"]').check();
  await run(page, 'logistic-regression', /binomial|Coefficients/i, errors);
});

test('time to an event: log-rank, with the curves on the card', async ({ page }) => {
  const errors = await open(page, 'survival');
  await column(page, 'time', 'days');
  await column(page, 'status', 'state');
  await choose(page, 'event', 'dead');
  await choose(page, 'unit', 'one');
  await expect(card(page, 'goal').locator('svg [aria-label="line"] path').first()).toBeVisible();
  await choose(page, 'goal', 'groups');
  await select(page, 'group', 'sex');
  await run(page, 'logrank', /log-?rank|chi-?sq/i, errors);
});

test('agreement of two methods: Bland–Altman; the items of a questionnaire: alpha', async ({ page }) => {
  const errors = await open(page, 'agreement');
  await choose(page, 'what', 'methods');
  await tick(page, 'columns', ['before', 'after']);
  await choose(page, 'unit', 'one');
  await choose(page, 'spread', 'steady');
  await expect(card(page, 'result')).toHaveAttribute('data-test', 'bland-altman');
  await choose(page, 'what', 'items');
  await expect(card(page, 'result')).toHaveCount(0);
  await tick(page, 'columns', ['item1', 'item2', 'item3']);
  for (const name of ['before', 'after']) await card(page, 'columns').getByRole('checkbox', { name, exact: true }).uncheck();
  await choose(page, 'unit', 'one');
  await choose(page, 'reversed', 'none');
  await run(page, 'cronbach-alpha', /alpha/i, errors);
});

test('a test for a disease: the ROC curve', async ({ page }) => {
  const errors = await open(page, 'diagnostic');
  await column(page, 'truth', 'sick');
  await choose(page, 'disease', 'yes');
  await tick(page, 'markers', ['marker']);
  await choose(page, 'unit', 'one');
  await choose(page, 'sampling', 'together');
  await card(page, 'direction').getByRole('radio').first().check();
  await expect(card(page, 'result').locator('.test-wizard-sources a').first()).toHaveAttribute('href', /^https:\/\/doi\.org\//);
  await run(page, 'roc', /area under the curve|AUC/i, errors);
});

test('several studies: the risk ratio with random effects', async ({ page }) => {
  const errors = await open(page, 'meta', studies);
  await choose(page, 'kind', 'counts');
  for (const [key, name] of [['event1', 'e1'], ['n1', 'n1'], ['event2', 'e2'], ['n2', 'n2'], ['study', 'study']]) await (key === 'study' ? (p, k, n) => p.locator(`#test-wizard-${k}`).selectOption({ label: n }) : select)(page, key, name);
  await choose(page, 'measure', 'followed');
  await run(page, 'meta-rr', /random effects/i, errors);
});

test('the number of people for two shares', async ({ page }) => {
  const errors = await open(page, 'planning');
  await choose(page, 'aim', 'two');
  await choose(page, 'measure', 'share');
  await choose(page, 'goal', 'difference');
  await type(page, 'share1', 30);
  await type(page, 'share2', 50);
  await choose(page, 'conduct', '0.8');
  await type(page, 'dropout', 10);
  await expect(card(page, 'result').locator('.test-wizard-reason').first()).toContainText('93');
  await run(page, 'planning-shares', /power/i, errors);
});

test('not inferior: expected slightly worse, two to one, and the values used', async ({ page }) => {
  const errors = await open(page, 'planning');
  await choose(page, 'aim', 'two');
  await choose(page, 'measure', 'mean');
  await choose(page, 'goal', 'notWorse');
  await type(page, 'margin', 5);
  await type(page, 'sd', 10);
  await expect(page.locator('#test-wizard-trueWorse')).toHaveValue('0');
  await choose(page, 'conduct', '0.8');
  await expect(page.locator('#test-wizard-alpha')).toHaveValue('2.5');
  await type(page, 'dropout', 0);
  const needed = card(page, 'result').locator('.test-wizard-reason').first();
  await expect(needed).toContainText('63');
  await type(page, 'trueWorse', 2);
  await expect(needed).toContainText('175');
  await type(page, 'trueWorse', 6);
  await expect(card(page, 'values')).toContainText('must be smaller than the acceptable one');
  await expect(card(page, 'result')).toHaveCount(0);
  await type(page, 'trueWorse', '');
  await expect(page.locator('#test-wizard-trueWorse')).toHaveValue('0');
  await type(page, 'ratio', 50);
  await expect(card(page, 'conduct').getByRole('alert')).toBeVisible();
  await expect(card(page, 'result')).toHaveCount(0);
  // The message stays while another answer changes: it is why there is no result.
  await type(page, 'dropout', 10);
  await expect(card(page, 'conduct').getByRole('alert')).toBeVisible();
  await type(page, 'dropout', 0);
  await type(page, 'ratio', 2);
  await expect(card(page, 'conduct').getByRole('alert')).toHaveCount(0);
  await expect(needed).toContainText('in the new group');
  await expect(card(page, 'result').locator('.test-wizard-used li')).toHaveCount(7);
  await run(page, 'planning-means-not-worse', /control/i, errors);
});

test('a purpose that is not listed opens the analysis itself', async ({ page }) => {
  const errors = await open(page, 'other');
  await card(page, 'stop').getByRole('button').first().click();
  await expect(page.locator('.test-wizard')).toBeHidden();
  await expect(page.locator('.options-card')).toBeVisible();
  expect(errors).toEqual([]);
});

test('a count with few different numbers, taken for categories on import: the wizard asks, and sets its level', async ({ page }) => {
  const errors = await open(page, 'regression');
  await column(page, 'outcome', 'falls');
  await choose(page, 'scale', 'continuous');
  await choose(page, 'unit', 'one');
  await tick(page, 'factors', ['sex', 'age']);
  await choose(page, 'measure', 'count');
  await choose(page, 'exposure', 'same');
  await run(page, 'quasi-poisson', /poisson/i, errors);
});
