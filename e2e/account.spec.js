import { expect, test } from '@playwright/test';

// The sign-in and the licence for companies are not in the published app yet (.env, docs/account/PLAN.ja.md).
test('the published app has no account area and contacts no other site', async ({ page }) => {
  const elsewhere = [];
  page.on('request', (request) => { const { protocol, host } = new URL(request.url()); if (/^http/.test(protocol) && host !== new URL(page.url()).host && page.url() !== 'about:blank') elsewhere.push(request.url()); });
  await page.goto('/');
  await expect(page.locator('#research-notebook .work-menu')).toBeVisible();
  await page.waitForLoadState('networkidle');
  await expect(page.locator('.account-panel')).toHaveCount(0);
  await page.getByRole('button', { name: 'Settings' }).click();
  await expect(page.locator('.settings-about')).toContainText('Commercial use (companies): EMUYN LLC (');
  await expect(page.locator('.settings-about a[href*="/en/"]')).toHaveCount(0);
  expect(elsewhere).toEqual([]);
});
