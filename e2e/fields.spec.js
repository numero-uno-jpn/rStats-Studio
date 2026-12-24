import { test, expect } from '@playwright/test';

// The fields of the analysis settings (components/fields/): the keyboard alone, values that cannot be used, and settings
// that come back with the saved work.
async function open(page, section, search = '') {
  if (!(await page.locator('.analysis-picker-button:visible').count())) await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  const button = page.locator('.analysis-picker-button:visible').first();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  const panel = page.locator('.analysis-picker-panel:visible').first();
  if (search) await panel.getByRole('searchbox').fill(search);
  await panel.locator(`[data-section="${section}"]`).click();
}

test('a t test set up and run with the keyboard alone; the (i) opens and closes with it', async ({ page }) => {
  await page.goto('/rStats-Studio/');
  await open(page, 'ttests');
  const outcome = page.locator('#outcome-variable');
  await outcome.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#outcome-variable-listbox')).toBeVisible();
  await page.keyboard.press('Home');
  await page.keyboard.press('Enter');
  await expect(page.locator('#outcome-variable-listbox')).toBeHidden();
  await expect(outcome).toBeFocused();
  const about = page.locator('.options-card').getByRole('button', { name: 'About: Alternative hypothesis' });
  await about.focus();
  await page.keyboard.press('Enter');
  await expect(about).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(about).toHaveAttribute('aria-expanded', 'false');
  await page.getByRole('button', { name: /Run analysis/ }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.result-figure-table').first()).toBeVisible({ timeout: 15000 });
});

test('a number outside its range is said at the field; the usual levels are one press away', async ({ page }) => {
  await page.goto('/rStats-Studio/');
  await open(page, 'coxph');
  const level = page.locator('.options-card input[type="number"]').first();
  const id = await level.getAttribute('id');
  await level.fill('95');
  await expect(level).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator(`#${id}-error`)).toHaveText(/^Enter a number from 0\.\d+ to 0\.\d+\.$/);
  await page.locator('.number-field-levels button', { hasText: '99%' }).first().click();
  await expect(level).toHaveValue('0.99');
  await expect(page.locator(`#${id}-error`)).toHaveCount(0);
});

test('a folded setting that was changed is named in the heading, comes back with the saved work, and can be put back', async ({ page }) => {
  await page.goto('/rStats-Studio/');
  await open(page, 'regression');
  await page.locator('.more-options > summary').click();
  await page.locator('#regression-na-action').selectOption('exclude');
  await page.locator('.options-card').getByRole('checkbox', { name: /Treatment group/ }).check();
  const heading = page.locator('.more-options > summary');
  await expect(heading).toContainText('changed:');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('[data-table="coefficients"] tbody tr')).toHaveCount(3, { timeout: 15000 });
  // Another analysis, then the card of the first one again.
  await open(page, 'ttests');
  await page.locator('#research-notebook .notebook-block-open').first().click();
  await expect(page.locator('#regression-na-action')).toHaveValue('exclude');
  await expect(page.locator('.options-card').getByRole('checkbox', { name: /Treatment group/ })).toBeChecked();
  await expect(page.locator('.options-card').getByRole('checkbox', { name: /Age/ })).toBeChecked();
  await expect(heading).toContainText('changed:');
  if (!(await page.locator('.more-options-body').isVisible())) await heading.click();
  await page.locator('.more-options-body').getByRole('button', { name: 'Back to the defaults' }).click();
  await expect(page.locator('#regression-na-action')).toHaveValue('omit');
  await expect(heading).toContainText('all at their defaults');
});

test('after an import no setting names a column of the data before', async ({ page }) => {
  await page.goto('/rStats-Studio/');
  const rows = Array.from({ length: 12 }, (_, i) => [i % 2 ? 'x' : 'y', 10 + i, 3 * i % 7].join(','));
  const csv = ['kind,height,width', ...rows].join(String.fromCharCode(10));
  await page.locator('input[data-kind="data"]').setInputFiles({ name: 'other.csv', mimeType: 'text/csv', buffer: Buffer.from(csv) });
  await page.getByRole('button', { name: 'Import data' }).last().click();
  await expect(page.locator('.data-overview')).toBeVisible();
  for (const section of ['cuminc', 'bland-altman', 'quality-control', 'multivariate', 'spectral-analysis', 'coxph']) {
    await open(page, section);
    await expect(page.locator('.options-card .column-list-options, .options-card [aria-haspopup="listbox"]').first()).toBeVisible();
    await expect(page.locator('.options-card .column-list-gone')).toHaveCount(0);
    const ids = await page.locator('.options-card [aria-haspopup="listbox"]').evaluateAll((all) => all.map((item) => item.dataset.value).filter(Boolean));
    const known = await page.evaluate(() => window.__rStatsStudioTest.project().dataset.variables.map((variable) => variable.id));
    for (const id of ids) expect(known, section).toContain(id);
  }
});

test('a generated form: choices have names, and brackets that do not match are said before running', async ({ page }) => {
  await page.goto('/rStats-Studio/');
  await open(page, 'rs:coxph', 'coxph');
  const card = page.locator('.options-card');
  await card.locator('.generated-options > summary').click();
  await expect(card.locator('#generated-options-naAction option').first()).toHaveText('Leave out rows with a missing value');
  await card.locator('.generated-tuning > summary').click();
  await card.locator('#generated-options-init').fill('[0.5, 0.5');
  await page.keyboard.press('Tab');
  await expect(card.locator('.option-field-error').first()).toContainText('could not be read');
});

test('another family of the generalized linear model starts with its usual link', async ({ page }) => {
  await page.goto('/rStats-Studio/');
  await open(page, 'glm');
  const link = page.locator('#glm-link');
  await page.locator('#glm-family').selectOption('poisson');
  await expect(link).toHaveValue('log');
  await page.locator('#glm-family').selectOption('binomial');
  await expect(link).toHaveValue('logit');
  await link.selectOption('probit');
  await expect(link).toHaveValue('probit');
});
