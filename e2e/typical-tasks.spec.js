import { test, expect } from '@playwright/test';
import * as rstats from '@numero-uno-jpn/rstats';
import { emmeans, emmTest, pairs } from '@numero-uno-jpn/rstats/emmeans';
import { lmer } from '@numero-uno-jpn/rstats/mixed';
import { chooseColumns } from './helpers/choose-columns.js';

// What a researcher comes to do, from their own file to the result, without an example: the analysis is found by the
// words they would type, and the settings are only those of the task. The numbers must be those of the same call written
// here by hand, so a wrong column, level or order on the way is caught. (Sample size and partial correlation:
// generated.spec.js.) The steps are counted; `most` is the number a task may take.
const csv = (columns) => [Object.keys(columns).join(','), ...Object.values(columns)[0].map((_, row) => Object.values(columns).map((values) => values[row]).join(','))].join('\n');

function person(page) {
  let steps = 0;
  const step = async (action) => { steps += 1; await action; };
  return {
    steps: () => steps,
    async bring(columns) {
      await page.goto('/rStats-Studio/');
      await page.locator('.data-menu-file[data-kind="data"]').setInputFiles({ name: 'mine.csv', mimeType: 'text/csv', buffer: Buffer.from(csv(columns)) });
      const dialog = page.getByRole('dialog');
      await step(dialog.getByRole('button', { name: 'Import data' }).click());
      await expect(dialog).toBeHidden();
    },
    async find(words, section) {
      if (!(await page.locator('.analysis-picker-button:visible').count())) await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
      const button = page.locator('.analysis-picker-button:visible').first();
      if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
      const panel = page.locator('.analysis-picker-panel:visible').first();
      await step(panel.getByRole('searchbox').fill(words));
      await expect(panel.locator(`[data-section="${section}"]`).first()).toBeVisible();
      const found = await panel.locator('[data-section]').evaluateAll((items) => items.map((item) => item.dataset.section));
      expect(found.slice(0, 3), `"${words}" finds ${section}`).toContain(section);
      await step(panel.locator(`[data-section="${section}"]`).first().click());
    },
    async column(id, name) {
      await page.locator('#' + id).click();
      const list = page.locator('#' + id + '-listbox');
      await step(list.getByRole('option').filter({ has: page.getByText(name, { exact: true }) }).first().click());
      await expect(list).toBeHidden();
    },
    async columns(id, names) {
      const boxes = page.locator(`#${id} .column-list-options label, #${id} .column-list-options li`).filter({ has: page.locator('input[type="checkbox"]') });
      await boxes.first().waitFor();
      const ids = [];
      for (const name of names) ids.push(await boxes.filter({ has: page.getByText(name, { exact: true }) }).first().locator('input').first().getAttribute('value'));
      steps += names.length;
      await chooseColumns(page, id, ids);
    },
    check: (id) => step(page.locator('#' + id).check()),
    select: (id, value) => step(page.locator('#' + id).selectOption(value)),
    press: (name) => step(page.getByRole('button', { name, exact: true }).click()),
    // The result of the card that the button makes.
    async run() {
      const cards = () => page.evaluate(() => window.__rStatsStudioTest.project().notebook);
      const before = (await cards()).map((card) => card.id);
      await step(page.locator('.run-button').click());
      let made;
      await expect.poll(async () => {
        made = (await cards()).find((card) => !before.includes(card.id));
        if (made?.errorMessage) throw new Error(made.errorMessage);
        return Boolean(made?.result) || (await page.locator('.error-banner').allTextContents()).join(' ');
      }, { timeout: 20000 }).toBe(true);
      if (process.env.SHOT_DIR) await page.screenshot({ path: `${process.env.SHOT_DIR}/${test.info().title.split(':')[0].replaceAll(' ', '-')}-${steps}.png`, fullPage: true });
      return made.result;
    },
  };
}

const numbersIn = (value, found = []) => {
  if (typeof value === 'number') found.push(value);
  else if (value && typeof value === 'object') for (const item of Object.values(value)) numbersIn(item, found);
  return found;
};
// Every number of a result, by its place.
const numbersOf = (value) => Object.fromEntries(numbersIn(value).filter(Number.isFinite).map((number, i) => [`number ${i + 1}`, number]));
function expectNumbers(result, expected) {
  const found = numbersIn(result);
  for (const [name, value] of Object.entries(expected)) {
    expect(Number.isFinite(value), `${name} is a number`).toBe(true);
    expect(found.some((number) => Math.abs(number - value) <= 1e-8 * Math.max(1, Math.abs(value))), `${name} = ${value}`).toBe(true);
  }
}
function done(me, most) {
  test.info().annotations.push({ type: 'steps', description: String(me.steps()) });
  if (process.env.STEPS) console.log(`${me.steps()} steps: ${test.info().title}`);
  expect(me.steps()).toBeLessThanOrEqual(most);
}

test('paired t test: before and after in two columns', async ({ page }) => {
  const data = { subject: [1, 2, 3, 4, 5, 6, 7, 8], before: [142, 150, 138, 161, 155, 147, 149, 158], after: [135, 148, 139, 150, 149, 141, 146, 147] };
  const me = person(page);
  await me.bring(data);
  await me.find('paired t test', 'ttests');
  await me.select('ttest-mode', 'paired');
  await me.column('outcome-variable', 'before');
  await me.column('paired-variable', 'after');
  const expected = rstats.tTest(data.before, data.after, { paired: true });
  expectNumbers(await me.run(), { t: expected.statistic, p: expected.pValue, difference: expected.estimate, low: expected.confInt[0] });
  done(me, 8);
});

test('mixed model: repeated measures, then the times compared pair by pair', async ({ page }) => {
  const data = { subject: [], time: [], score: [] };
  for (let i = 0; i < 8; i += 1) for (const [j, time] of ['w0', 'w4', 'w8'].entries()) {
    data.subject.push(`p${i + 1}`); data.time.push(time); data.score.push(Number((20 + i * 1.3 + j * 2 + ((i * 7 + j * 5) % 4) * 0.6).toFixed(1)));
  }
  const me = person(page);
  await me.bring(data);
  await me.find('mixed model', 'rs:lmer');
  await me.column('generated-slot-response', 'score');
  await me.columns('generated-slot-predictors', ['time']);
  await me.column('generated-slot-group', 'subject');
  const model = lmer('score ~ time + (1 | subject)', data);
  expectNumbers(await me.run(), { intercept: model.fixef[0], w8: model.fixef[2], se: model.coefTable.stdError[1], logLik: model.logLik });
  // The model and its groups are filled in; the means and every pair with its p value come together.
  await me.press('Compare the means of the groups');
  await expect(page.locator('#generated-object')).not.toHaveValue('');
  await expect(page.locator('.generated-missing')).toHaveCount(0);
  const means = emmeans(model, 'time');
  const result = await me.run();
  expectNumbers(result, { variance: means.cov[0][0], covariance: means.cov[0][1] });
  const { data: rows } = emmTest(pairs(means));
  expectNumbers(result.further, Object.fromEntries(['estimate', 'SE', 't.ratio', 'p.value'].flatMap((name) => rows[name].map((value, k) => [`${name} ${rows.contrast[k]}`, value]))));
  await expect(page.locator('.rstats-formatted-output')).toContainText('w0 - w8');
  await expect(page.locator('.rstats-formatted-output')).toContainText('p-value');
  done(me, 9);
  // The adjustment chosen in the form is that of the comparisons.
  await page.locator('#generated-options-adjust').selectOption('bonferroni');
  const { data: other } = emmTest(pairs(means, { adjust: 'bonferroni' }));
  expectNumbers((await me.run()).further, Object.fromEntries(other['p.value'].map((value, k) => [`p ${k}`, value])));
});

test('agreement of two raters: Cohen kappa of labels', async ({ page }) => {
  const data = { case: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], rater1: [...'yynnyynyny'].map((x) => (x === 'y' ? 'yes' : 'no')), rater2: [...'yynyyynnny'].map((x) => (x === 'y' ? 'yes' : 'no')) };
  const me = person(page);
  await me.bring(data);
  await me.find('kappa', 'rs:kappa2');
  await me.columns('generated-ratings', ['rater1', 'rater2']);
  const expected = rstats.kappa2(data.rater1.map((x, i) => [x, data.rater2[i]]), { levels: { ratings: ['no', 'yes'] } });
  expectNumbers(await me.run(), { kappa: expected.value, z: expected.statistic, p: expected.pValue });
  done(me, 6);
});

test('three groups: analysis of variance with multiple comparisons', async ({ page }) => {
  const data = { dose: [...'hhhhhmmmmmlllll'].map((x) => ({ h: 'high', m: 'middle', l: 'low' })[x]), weight: [71, 69, 74, 72, 70, 66, 64, 67, 65, 69, 60, 62, 59, 63, 61] };
  const me = person(page);
  await me.bring(data);
  await me.find('one-way anova', 'anova');
  await me.column('outcome-variable', 'weight');
  await me.column('group-variable', 'dose');
  await me.select('anova-variance', { index: 1 });
  await me.select('anova-posthoc', 'tukey');
  const expected = rstats.aov('weight ~ dose', data);
  // The groups in the order of the words: high, low, middle.
  const compared = rstats.tukeyTest(data.weight, data.dose, { levels: { g: ['high', 'low', 'middle'] } });
  expectNumbers(await me.run(), { p: expected.fPValue, ...numbersOf(compared) });
  done(me, 8);
});

test('two by two table: Fisher test of two columns of words', async ({ page }) => {
  const treatment = [], outcome = [];
  for (const [arm, cured, not] of [['new drug', 12, 3], ['placebo', 5, 11]]) for (let i = 0; i < cured + not; i += 1) { treatment.push(arm); outcome.push(i < cured ? 'cured' : 'not cured'); }
  const me = person(page);
  await me.bring({ treatment, outcome });
  await me.find('fisher exact test', 'contingency');
  await me.column('contingency-row-variable', 'treatment');
  await me.column('contingency-column-variable', 'outcome');
  await me.select('contingency-test', 'fisher');
  const expected = rstats.fisherTest([[12, 3], [5, 11]]);
  expectNumbers(await me.run(), { p: expected.pValue, odds: expected.estimate });
  done(me, 7);
});

test('logistic regression: a yes or no outcome on age and smoking', async ({ page }) => {
  const age = [34, 45, 52, 61, 38, 47, 66, 58, 41, 55, 63, 49, 36, 70, 44, 59, 51, 67, 39, 62];
  const smoker = [...'nynynnyynyynnynnyyny'].map((x) => (x === 'y' ? 'yes' : 'no'));
  const disease = [...'nnyynnyynnyynynyynny'].map((x) => (x === 'y' ? 'yes' : 'no'));
  const me = person(page);
  await me.bring({ age, smoker, disease });
  await me.find('logistic regression', 'glm');
  await me.column('glm-response-variable', 'disease');
  await me.columns('glm-predictors', ['age', 'smoker']);
  const expected = rstats.glm('disease ~ age + smoker', { age, smoker, disease: disease.map((x) => Number(x === 'yes')) }, { family: 'binomial' });
  await me.press('Use “Binomial”');
  await expect(page.locator('#glm-event-value')).toHaveAttribute('data-value', 'yes');
  expectNumbers(await me.run(), { intercept: expected.coefficients[0], age: expected.coefficients[1], smoker: expected.coefficients[2], aic: expected.aic });
  await expect(page.locator('main')).toContainText('Probability modelled: disease = yes (against no)');
  done(me, 8);
  // The other value: the signs turn.
  await page.locator('#glm-event-value').getByRole('radio', { name: 'no' }).check();
  expectNumbers(await me.run(), { intercept: -expected.coefficients[0], age: -expected.coefficients[1] });
});

test('diagnostic marker: ROC curve of a measurement', async ({ page }) => {
  const marker = [1.2, 2.3, 1.9, 3.8, 2.9, 4.4, 3.1, 5.2, 2.2, 4.9, 3.5, 1.4], status = [...'hhhshshshssh'].map((x) => (x === 's' ? 'sick' : 'healthy'));
  const me = person(page);
  await me.bring({ marker, status });
  await me.find('roc curve', 'rs:roc');
  await me.column('generated-response', 'status');
  await me.column('generated-predictor', 'marker');
  const expected = rstats.roc(status, marker, { levels: ['healthy', 'sick'] });
  const result = await me.run();
  expectNumbers(result, { auc: expected.auc });
  expect(JSON.stringify(result)).toContain('["healthy","sick"]');
  done(me, 7);
});

test('survival of two groups: Kaplan-Meier and the log-rank test', async ({ page }) => {
  const data = { months: [3, 5, 7, 9, 12, 14, 18, 20, 2, 4, 4, 6, 8, 9, 11, 13], died: [1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 1, 1, 0, 1, 1, 1], arm: [...'aaaaaaaabbbbbbbb'].map((x) => (x === 'a' ? 'new' : 'usual')) };
  const me = person(page);
  await me.bring(data);
  await me.find('kaplan-meier', 'survival');
  await me.column('survival-time-variable', 'months');
  await me.column('survival-status-variable', 'died');
  await me.column('survival-group-variable', 'arm');
  const expected = rstats.survdiff(data.months, data.died, data.arm, { levels: { status: [0, 1] } });
  expectNumbers(await me.run(), { chisq: expected.chisq, p: expected.pValue, expectedEvents: expected.exp[0] });
  done(me, 7);
});

test('reliability of three raters: intraclass correlation', async ({ page }) => {
  const data = { a: [9, 6, 8, 7, 10, 6], b: [2, 1, 4, 1, 5, 2], c: [5, 3, 6, 2, 6, 4] };
  const me = person(page);
  await me.bring(data);
  await me.find('intraclass correlation', 'rs:icc');
  await me.columns('generated-ratings', ['a', 'b', 'c']);
  const expected = rstats.icc(data.a.map((_, i) => [data.a[i], data.b[i], data.c[i]]));
  expectNumbers(await me.run(), { icc: expected.value, low: expected.lbound, high: expected.ubound });
  done(me, 7);
});

test('meta-analysis: events and patients of two arms', async ({ page }) => {
  const data = { study: ['Abe 2019', 'Baker 2020', 'Chen 2021', 'Diaz 2022'], ev1: [4, 6, 3, 9], n1: [20, 20, 18, 40], ev2: [8, 9, 7, 15], n2: [20, 21, 19, 41] };
  const me = person(page);
  await me.bring(data);
  await me.find('meta-analysis', 'meta');
  await me.select('meta-input-mode', { index: 1 });
  await me.check('meta-binary-group-sizes');
  for (const [id, name] of [['ai', 'ev1'], ['ci', 'ev2'], ['n1', 'n1'], ['n2', 'n2']]) await me.column(`meta-binary-${id}`, name);
  await me.column('meta-study-variable-binary', 'study');
  const expected = rstats.rmaMh({ measure: 'OR', ai: data.ev1, ci: data.ev2, n1i: data.n1, n2i: data.n2 });
  expectNumbers(await me.run(), { logOR: expected.beta, se: expected.se, Q: expected.QE });
  await expect(page.locator('main')).toContainText('Chen 2021');
  done(me, 12);
});
