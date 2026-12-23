import { test, expect } from '@playwright/test';

// The beginner guides under "About this analysis" (src/components/BeginnerGuide.vue).
async function openAnalysis(page, section, search = '') {
  if (!(await page.locator('.analysis-picker-button:visible').count())) await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  const button = page.locator('.analysis-picker-button:visible').first();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  const panel = page.locator('.analysis-picker-panel:visible').first();
  await panel.getByRole('searchbox').fill(search);
  await panel.locator(`[data-section="${section}"]`).click();
}
async function setUiLocale(page, locale) {
  await page.locator('.settings-button').click();
  await page.locator('#settings-locale').selectOption(locale);
  await page.locator('.settings-dialog .button-primary').click();
  await expect(page.locator('.settings-dialog')).toBeHidden();
}
const help = (page) => page.locator('.analysis-method-help');
const guide = (page) => page.locator('.beginner-guide');

test('a dedicated analysis folds the guide under its short help, and the guide follows the settings', async ({ page }) => {
  await page.goto('/rStats-Studio/');
  await openAnalysis(page, 'ttests');
  await help(page).locator(':scope > summary').click();
  await expect(help(page).locator('.analysis-help-sections')).toBeVisible();
  await expect(guide(page)).toHaveCount(0);
  await help(page).locator('.beginner-guide-fold > summary').click();
  await expect(guide(page)).toHaveAttribute('data-concept', 'test.t_test.independent');
  await expect(guide(page).locator('ul').first()).toBeVisible();
  const cautions = guide(page).locator('[data-part="cautions"]');
  await expect(cautions.locator('li').first()).toBeHidden();
  await cautions.locator('summary').click();
  await expect(cautions.locator('li').first()).toBeVisible();

  const independent = await guide(page).locator('.beginner-guide-title').textContent();
  await page.locator('#ttest-mode').selectOption('paired');
  await expect(guide(page)).toHaveAttribute('data-concept', 'test.t_test.paired');
  await expect(guide(page).locator('.beginner-guide-title')).not.toHaveText(independent);
});

test('a generated form shows the guide of its function, in the language of the app', async ({ page }) => {
  await page.goto('/rStats-Studio/');
  await openAnalysis(page, 'rs:cohensD', 'cohensD');
  await help(page).locator(':scope > summary').click();
  await expect(guide(page)).toHaveAttribute('data-concept', 'effect.standardized.mean');
  // The function has a second, more general guide.
  await guide(page).locator('select').selectOption('effect.standardized');
  await expect(guide(page)).toHaveAttribute('data-concept', 'effect.standardized');
  await setUiLocale(page, 'zh');
  await expect(guide(page).locator('h4').first()).toHaveText('能回答的问题');
  await expect(guide(page).locator('p').first()).toContainText(/[一-鿿]/);
});

test('a function without a guide shows no help', async ({ page }) => {
  await page.goto('/rStats-Studio/');
  await openAnalysis(page, 'rs:dnorm', 'dnorm');
  await expect(page.locator('.generated-form[data-function="dnorm"] .form-field').first()).toBeVisible();
  await expect(help(page)).toHaveCount(0);
});
