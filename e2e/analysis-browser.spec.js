import { test, expect } from '@playwright/test';

// The "Analysis" dialog (src/components/AnalysisBrowser.vue): the common analyses first, areas with headings, and a
// search that reads the descriptions too.
async function openDialog(page) {
  if (!(await page.locator('.analysis-picker-button:visible').count())) await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  const button = page.locator('.analysis-picker-button:visible').first();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  return page.locator('.analysis-picker-panel');
}

test('an area lists its analyses under headings; the ones chosen last come back on the first page', async ({ page }) => {
  await page.goto('/rStats-Studio/');
  let panel = await openDialog(page);
  await expect(panel.locator('[data-section="rs:cumprod"]')).toHaveCount(0); // not among the common ones
  await expect(panel.locator('.browser-recent')).toHaveCount(0);
  await panel.locator('[data-area-button="compare"]').click();
  await expect(panel.locator('[data-area-button="compare"]')).toHaveAttribute('aria-current', 'true');
  await expect(panel.locator('[data-group="compare.ranks"] [data-section="rs:kruskalTest"]')).toBeVisible();
  // The t-test is listed once; the one with all settings opens from it, or is found by the name of its function.
  await expect(panel.locator('[data-section="ttests"]')).toBeVisible();
  await expect(panel.locator('[data-section="rs:tTest"]')).toHaveCount(0);
  await panel.locator('[data-section="rs:kruskalTest"]').click();
  await expect(panel).toHaveCount(0);
  await expect(page.locator('.generated-form[data-function="kruskalTest"]')).toBeVisible();
  panel = await openDialog(page);
  await expect(panel.locator('[data-recent="rs:kruskalTest"]')).toBeVisible();
  await panel.locator('[data-area-button="tools"]').click();
  await expect(panel.locator('[data-section="rs:cumprod"]')).toBeVisible();
});

test('the search finds words that stand only in a description, and says where', async ({ page }) => {
  await page.goto('/rStats-Studio/');
  const panel = await openDialog(page);
  await panel.getByRole('searchbox').fill('before-and-after');
  const paired = panel.locator('[data-section="ttests"]');
  await expect(paired).toBeVisible();
  await expect(paired.locator('mark')).toHaveText(/before-and-after/i);
  await expect(paired).toContainText('Compare groups');
  await panel.getByRole('searchbox').fill('qwertyuiop');
  await expect(panel.getByRole('status')).toContainText('No matching analyses');
  await panel.getByRole('searchbox').fill('kruskal wallis');
  await page.keyboard.press('Enter');
  await expect(panel).toHaveCount(0);
});

test('the screen with all settings opens from the dedicated one', async ({ page }) => {
  await page.goto('/rStats-Studio/');
  let panel = await openDialog(page);
  await panel.locator('[data-section="ttests"]').first().click();
  await page.locator('.all-settings button').click();
  await expect(page.locator('.generated-form[data-function="tTest"]')).toBeVisible();
  await expect(page.locator('.all-settings')).toHaveCount(0);
  panel = await openDialog(page);
  await panel.getByRole('searchbox').fill('coxph');
  await expect(panel.locator('[data-section="rs:coxph"]')).toBeVisible();
});

test('on a phone an area is a page of its own, and the side menu opens the same dialog', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/rStats-Studio/');
  await page.locator('.mobile-menu').click();
  await page.locator('.sidebar .nav-item[aria-haspopup="dialog"]').click();
  const panel = page.locator('.analysis-picker-panel');
  await expect(panel).toBeVisible();
  await expect(panel.locator('[data-section="ttests"]')).toBeVisible();
  await panel.locator('[data-area-button="survival"]').click();
  await expect(panel.locator('.browser-areas')).toBeHidden();
  await expect(panel.locator('[data-section="rs:rmst2"]')).toBeVisible();
  expect(await panel.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  await panel.locator('.browser-back').click();
  await panel.locator('[data-section="coxph"]').click();
  await expect(page.locator('.options-card h2').first()).toContainText('Cox');
});
