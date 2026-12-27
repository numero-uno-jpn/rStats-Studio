import { expect, test } from '@playwright/test';
import { pickColumn } from './helpers/pick-column.js';
import { foundAnalysis } from './helpers/found-analysis.js';

// From a result to the analyses that use it (analyses/handed-on.js, services/analysis-steps.js usesOf).
const NAMES = { glm: 'Generalized linear model' }; // not found by the name of its function
async function open(page, section) {
  if (!(await page.locator('.analysis-picker-button:visible').count())) await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  const button = page.locator('.analysis-picker-button:visible').first();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  const panel = page.locator('.analysis-picker-panel:visible').first();
  await panel.getByRole('searchbox').fill(NAMES[section] ?? section.replace('rs:', ''));
  await (await foundAnalysis(panel, section)).click();
}
async function run(page) {
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.results-card .rstats-formatted-output').first()).not.toBeEmpty({ timeout: 20000 });
}
const uses = (page) => page.locator('.result-uses button');

test('from a generalized linear model to its Cook distances, also after a reload', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await open(page, 'glm');
  await run(page);
  await expect(page.locator('.result-uses')).toContainText('and more');
  await uses(page).click();
  const panel = page.locator('.analysis-picker-panel:visible');
  await expect(panel.getByRole('heading', { name: 'Analyses that use this result' })).toBeVisible();
  await expect(panel.locator('[data-section="rs:glmerAnova"]')).toHaveCount(0);
  // Escape goes back to the button that opened it.
  await page.keyboard.press('Escape');
  await expect(uses(page)).toBeFocused();
  await page.keyboard.press('Enter');
  await panel.locator('[data-section="rs:glmCooksDistance"]').click();
  await expect(page.locator('#generated-given option:checked')).toHaveText('Generalized linear model');
  await expect(page.locator('.generated-plain-errors')).toHaveCount(0);
  await run(page);
  const first = await page.locator('.results-card .rstats-formatted-output').first().textContent();
  await expect(page.locator('#research-notebook .notebook-block')).toHaveCount(2);
  await page.waitForTimeout(1500); // the log is saved a moment later
  await page.reload();
  await expect(page.locator('#research-notebook .notebook-block')).toHaveCount(2);
  await open(page, 'rs:glmCooksDistance');
  await page.locator('#generated-given').selectOption({ label: 'Generalized linear model' });
  await run(page);
  await expect(page.locator('.results-card .rstats-formatted-output').first()).toHaveText(first);
  expect(errors).toEqual([]);
});

test('robust errors of the result: said in the list and at the field', async ({ page }) => {
  await page.goto('/');
  await open(page, 'regression');
  await page.locator('.options-card details > summary').evaluateAll((all) => all.forEach((item) => { item.parentElement.open = true; }));
  await page.locator('[id="regression-errors"]').selectOption('HC3');
  await run(page);
  await uses(page).click();
  const panel = page.locator('.analysis-picker-panel:visible');
  await expect(panel.locator('.browser-title')).toContainText('robust standard errors');
  // A search shows the usual list again.
  await panel.getByRole('searchbox').fill('t-test');
  await expect(panel.getByRole('heading', { name: 'Analyses that use this result' })).toHaveCount(0);
  await panel.getByRole('searchbox').fill('');
  await panel.locator('[data-section="rs:lmCooksDistance"]').click();
  await expect(page.locator('.generated-plain-errors')).toBeVisible();
});

test('two models that are asked for are left to the reader; a result nothing goes on from has no button', async ({ page }) => {
  await page.goto('/');
  await open(page, 'regression');
  await run(page);
  await uses(page).click();
  await page.locator('.analysis-picker-panel:visible [data-section="rs:mediate"]').click();
  await expect(page.locator('[data-path="modelM"] select')).toHaveValue('');
  await expect(page.locator('[data-path="modelM"] option')).toHaveCount(2);
  await open(page, 'rs:shapiroTest');
  await pickColumn(page, 'generated-x', 'Outcome score');
  await run(page);
  await expect(uses(page)).toHaveCount(0);
});

test('on a phone the list of a result can be used', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto('/');
  await open(page, 'glm');
  await run(page);
  await uses(page).click();
  const panel = page.locator('.analysis-picker-panel:visible');
  await panel.locator('[data-section="rs:glmCooksDistance"]').click();
  await expect(page.locator('#generated-given option:checked')).toHaveText('Generalized linear model');
});
