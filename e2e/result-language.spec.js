import { test, expect } from '@playwright/test';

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
  await page.goto('/rStats-Studio/');
  // An English screen has nothing to switch.
  await selectAnalysis(page, 'ttests');
  await page.locator('.run-button').click();
  await expect(page.locator('.rstats-formatted-output')).toBeVisible({ timeout: 15000 });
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
  // The screen keeps its language: the run button and the output's action buttons stay Japanese.
  await expect(page.locator('.run-button')).toContainText(japanese);
  await expect(page.locator('.results-actions')).toContainText(japanese);

  // Copies follow the result language.
  await page.locator('.results-actions button').filter({ hasText: /コピー/ }).first().click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).not.toMatch(japanese);

  // One state for the app, remembered: after a reload the results are still English.
  await page.reload();
  await setUiLocale(page, 'ja').catch(() => {});
  await selectAnalysis(page, 'ttests');
  await page.locator('.run-button').click();
  await expect(page.locator('.rstats-formatted-output')).toBeVisible({ timeout: 15000 });
  await expect(page.locator('.result-language-toggle [data-result-language="en"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.rstats-formatted-output')).not.toContainText(japanese);

  // Back to Japanese.
  await page.locator('.result-language-toggle [data-result-language="ui"]').click();
  await expect(page.locator('.rstats-formatted-output')).toContainText(japanese);
});
