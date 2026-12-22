import { test, expect } from '@playwright/test';
import { chooseColumns } from './helpers/choose-columns.js';

// Generated forms (src/generated/): the sample bindings tTest, coxph, lm and emmeans on the default
// clinical sample data. SHOT_DIR (optional) saves a screenshot of each form for review.
async function openGenerated(page, fn) {
  // The analysis picker shows in the "Analysis" view: switch to it first.
  if (!(await page.locator('.analysis-picker-button:visible').count())) await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  const button = page.locator('.analysis-picker-button:visible').first();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  const panel = page.locator('.analysis-picker-panel:visible').first();
  await panel.getByRole('searchbox').fill(fn);
  await panel.locator(`[data-section="rs:${fn}"]`).click();
  await expect(page.locator(`.generated-form[data-function="${fn}"] .form-field`).first()).toBeVisible();
}
async function chooseVariable(page, id, value) {
  await page.locator('#' + id).click();
  const list = page.locator('#' + id + '-listbox');
  await expect(list).toBeVisible();
  await list.locator('[role="option"][data-value="' + value + '"]').click();
  await expect(list).toBeHidden();
}
async function run(page) {
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.rstats-formatted-output')).toBeVisible({ timeout: 15000 });
}
async function shot(page, name) {
  if (!process.env.SHOT_DIR) return;
  await page.setViewportSize({ width: 1400, height: 2600 });
  await page.locator('.options-card').screenshot({ path: `${process.env.SHOT_DIR}/${name}.png` });
}

test('tTest: two groups from the outcome and group columns, then the paired form', async ({ page }) => {
  await page.goto('/rStats-Studio/');
  await openGenerated(page, 'tTest');
  await expect(page.locator('.options-card h2')).toHaveText('t-test (tTest)');
  await chooseVariable(page, 'generated-slot-response', 'score');
  await chooseVariable(page, 'generated-slot-group', 'group');
  await expect(page.locator('.generated-formula-preview')).toHaveText('Score ~ Group');
  await expect(page.locator('#generated-levels-group')).toHaveValue('Control');
  await shot(page, 'tTest-two-groups');
  await run(page);
  await expect(page.locator('.rstats-formatted-output')).toContainText('Welch Two Sample t-test');
  await expect(page.locator('.rstats-formatted-output')).toContainText('n = 24 (none left out)');

  await page.locator('#generated-overload').selectOption('sig-01');
  await chooseVariable(page, 'generated-x', 'score');
  await chooseVariable(page, 'generated-y', 'age');
  await page.locator('.generated-options summary').click();
  await page.locator('#generated-options-paired').check();
  await shot(page, 'tTest-paired');
  await run(page);
  await expect(page.locator('.rstats-formatted-output')).toContainText('Paired t-test');
});

test('coxph: Surv(time, event) ~ covariates from the slots, with the event value', async ({ page }) => {
  await page.goto('/rStats-Studio/');
  await openGenerated(page, 'coxph');
  await chooseVariable(page, 'generated-slot-time', 'followup');
  await chooseVariable(page, 'generated-slot-event', 'event');
  await chooseColumns(page, 'generated-slot-covariates', ['age', 'group']);
  await expect(page.locator('.generated-formula-preview')).toHaveText('Surv(Follow.up, Event) ~ Group + Age');
  await expect(page.locator('#generated-levels-event')).toHaveValue('1');
  await page.locator('.generated-options summary').click();
  await expect(page.locator('#generated-options-ties')).toHaveValue('efron');
  await expect(page.locator('#generated-options-confLevel')).toHaveValue('0.95');
  await shot(page, 'coxph');
  await run(page);
  await expect(page.locator('.rstats-formatted-output')).toContainText('exp(coef)');
  await expect(page.locator('.notebook-block-list')).toContainText('Cox proportional hazards model (coxph)');
});

test('emmeans: means of an lm card from the Notebook', async ({ page }) => {
  await page.goto('/rStats-Studio/');
  await openGenerated(page, 'emmeans');
  await expect(page.locator('.generated-form')).toContainText('No fitted model in the analysis log yet');
  await openGenerated(page, 'lm');
  await chooseVariable(page, 'generated-slot-response', 'score');
  await chooseColumns(page, 'generated-slot-predictors', ['group', 'age']);
  await run(page);
  await openGenerated(page, 'emmeans');
  const model = page.locator('#generated-object');
  await model.selectOption({ index: 1 });
  await chooseColumns(page, 'generated-specs', ['group']);
  await shot(page, 'emmeans');
  await run(page);
  await expect(page.locator('.rstats-formatted-output')).toContainText('emmean');
  await expect(page.locator('.rstats-formatted-output')).toContainText('Treatment');
});
