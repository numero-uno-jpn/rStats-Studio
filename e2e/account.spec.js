import { expect, test } from '@playwright/test';

// The sign-in and the licence for commercial use are in the published app (.env, docs/account/PLAN.ja.md); more in e2e-account/.
test('the published app shows the licence and its pages, and contacts no other site before someone signs in', async ({ page }) => {
  const elsewhere = [];
  page.on('request', (request) => { const { protocol, host } = new URL(request.url()); if (/^http/.test(protocol) && host !== new URL(page.url()).host && page.url() !== 'about:blank') elsewhere.push(request.url()); });
  await page.goto('/');
  await expect(page.locator('#research-notebook .work-menu')).toBeVisible();
  await page.waitForLoadState('networkidle');
  await expect(page.locator('.account-panel').getByRole('button', { name: 'Sign in' })).toBeVisible();
  await page.getByRole('button', { name: 'Settings' }).click();
  await expect(page.locator('.settings-about')).toContainText('Commercial use needs a licence');
  const links = page.locator('.settings-about a[href*="/en/"]');
  await expect(links).toHaveCount(4);
  for (const link of await links.all()) {
    const response = await page.request.get(await link.getAttribute('href'));
    expect(response.status()).toBe(200);
    expect(await response.text()).not.toContain('【');
  }
  expect(elsewhere).toEqual([]);
});
