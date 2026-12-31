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

test('with a pane expanded the licence stays in the bottom right corner, and covers neither the end of the pane nor the button', async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 800 });
  await page.goto('/');
  const panel = page.locator('.account-panel');
  for (const [name, pane] of [['Expand data area', '.analysis-worksheet-pane'], ['Expand analysis area', '.centre-pane']]) {
    await page.getByRole('button', { name }).click();
    await expect(page.locator('#research-notebook .work-menu')).toBeHidden();
    await expect(panel.getByRole('button', { name: 'Sign in' })).toBeVisible();
    const box = await panel.boundingBox();
    expect(box.x + box.width).toBeGreaterThan(1360);
    expect(box.y + box.height).toBeGreaterThan(770);
    // At the end of the scrolling, the last thing in the pane is above the panel.
    await expect.poll(() => page.locator(pane).evaluate((element) => {
      element.scrollTop = 1e6;
      return Math.max(...[...element.children].filter((item) => item.offsetHeight).map((item) => item.getBoundingClientRect().bottom));
    })).toBeLessThanOrEqual(box.y + 1);
    await page.keyboard.press('Escape');
    await expect(page.locator('#research-notebook .work-menu')).toBeVisible();
  }
});
