import { test, expect } from '@playwright/test';

// The demos of the right pane (docs/UI_SPECIFICATION.ja.md §106): the app plays by itself in a frame over the page.
test.describe.configure({ mode: 'parallel' });
test.use({ viewport: { width: 1440, height: 900 } });
const tab = (page) => page.locator('#right-tab-demos');
const card = (page, id) => page.locator(`[data-demo-card="${id}"]`);
const button = (page, name) => page.locator(`[data-demo-action="${name}"]`);
const player = (page) => page.locator('.demo-player');
const progress = (page) => page.locator('.demo-player progress').evaluate((bar) => bar.value);
const focusInside = (page) => page.frameLocator('.demo-player iframe').locator('.settings-button').evaluate((element) => element.focus());
async function play(page, id) {
  await tab(page).click();
  await card(page, id).click();
  await expect(button(page, 'pause')).toBeEnabled({ timeout: 20_000 });
}
/** All that the browser keeps, by name. */
const kept = (page) => page.evaluate(async () => ({
  local: { ...localStorage }, session: Object.keys(sessionStorage).sort(), databases: (await indexedDB.databases()).map(({ name }) => name).sort(),
}));

test('nothing of the demos is loaded before a card is pressed', async ({ page }) => {
  const files = [];
  page.on('request', (request) => files.push(new URL(request.url()).pathname));
  const demos = () => files.filter((name) => name.startsWith('/demos/'));
  await page.goto('/');
  await tab(page).click();
  await expect(card(page, 'chart')).toBeVisible();
  await page.waitForLoadState('networkidle');
  expect(demos()).toEqual([]);
  await card(page, 'chart').click();
  await expect(player(page)).toBeVisible();
  expect(demos()).toEqual(['/demos/chart/demo.json', '/demos/chart/trial.csv']);
  // The card about the licence stays on the page of the user, and is not in the demo.
  await expect(button(page, 'pause')).toBeEnabled({ timeout: 20_000 });
  await expect(page.frameLocator('.demo-player iframe').locator('#research-notebook')).toBeVisible();
  await expect(page.frameLocator('.demo-player iframe').locator('.account-panel')).toHaveCount(0);
  await expect(page.locator('.account-panel')).toHaveCount(1);
});

test('the work of the user stays as it is, and nothing is sent', async ({ page }) => {
  test.setTimeout(90_000);
  const hosts = new Set();
  page.on('request', (request) => { if (/^http/.test(request.url())) hosts.add(new URL(request.url()).host); });
  await page.goto('/');
  for (const name of ['table-one', 'chart']) await page.locator(`.centre-view-switch [data-view="${name}"]:visible`).first().click();
  await page.waitForTimeout(1500); // the tab writes itself down a moment later
  const work = () => page.evaluate(() => JSON.stringify(window.__rStatsStudioTest.project(), (key, value) => (/^(exportedAt|createdAt|checksum)$/.test(key) ? undefined : value)));
  const before = { kept: await kept(page), work: await work(), entries: await page.evaluate(() => history.length) };
  await play(page, 'compare-groups');
  await button(page, 'speed').selectOption('2');
  await expect(button(page, 'replay')).toBeVisible({ timeout: 60_000 });
  await button(page, 'close').click();
  await expect(player(page)).toHaveCount(0);
  await expect(card(page, 'compare-groups')).toBeFocused();
  await expect.poll(() => kept(page)).toEqual(before.kept);
  expect(await work()).toBe(before.work);
  expect(await page.evaluate(() => history.length)).toBe(before.entries);
  expect([...hosts]).toEqual([new URL(page.url()).host]);
  await page.goBack();
  await expect(page.locator('.table-one-builder')).toBeVisible();
});

test('pause, one step, from the start, and Esc; the keys work while the demo has the focus', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('/');
  await play(page, 'compare-groups');
  await expect.poll(() => progress(page)).toBeGreaterThan(0);
  await button(page, 'pause').click();
  await page.waitForTimeout(700);
  const at = await progress(page);
  await page.waitForTimeout(2500);
  expect(await progress(page)).toBe(at);
  await button(page, 'next').click(); // to the end of the step it is in
  await page.waitForTimeout(4000);
  expect(await progress(page)).toBe(at);
  await button(page, 'next').click();
  await expect.poll(() => progress(page), { timeout: 15_000 }).toBe(at + 1);
  await page.waitForTimeout(2500);
  expect(await progress(page)).toBe(at + 1);
  await button(page, 'restart').click();
  await expect(button(page, 'pause')).toBeEnabled({ timeout: 20_000 });
  await expect.poll(() => progress(page)).toBe(1);
  await focusInside(page);
  await page.keyboard.press('Tab');
  await expect(button(page, 'pause')).toBeFocused();
  await expect(button(page, 'pause')).toContainText('Continue');
  await focusInside(page);
  await page.keyboard.press('Escape');
  await expect(player(page)).toHaveCount(0);
  await expect(card(page, 'compare-groups')).toBeFocused();
});

test('a demo shows the screen for a second before it begins, at the fast speed too', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    window.addEventListener('message', ({ data }) => { if (data?.demo && !window[data.type]) window[data.type] = performance.now(); });
  });
  await play(page, 'compare-groups');
  await page.locator('[data-demo-action="speed"]').selectOption('2');
  await expect.poll(() => progress(page), { timeout: 15_000 }).toBeGreaterThan(0);
  const waited = await page.evaluate(() => window.step - window.ready);
  expect(waited).toBeGreaterThan(950);
  expect(waited).toBeLessThan(2500);
});

test('the pointer and the page move at a speed that can be followed, also where the system asks for less motion', async ({ page }) => {
  test.setTimeout(120_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await play(page, 'compare-groups');
  // What the app scrolls by itself, as the cards of a wizard, moves too.
  expect(await page.evaluate(() => document.querySelector('.demo-player iframe').contentWindow.matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(false);
  await page.evaluate(() => {
    const inside = document.querySelector('.demo-player iframe').contentWindow;
    const most = window.most = { pointer: 0, scroll: 0, way: 0 };
    let before = null;
    const look = () => {
      const pointer = inside.document.getElementById('autopilot')?.shadowRoot.querySelector('.pointer');
      const pane = inside.document.querySelector('.centre-pane');
      if (pointer && pane) {
        const [x, y] = pointer.style.transform.match(/-?[\d.]+/g).map(Number);
        const now = { x, y, top: pane.scrollTop };
        if (before) {
          most.pointer = Math.max(most.pointer, Math.hypot(x - before.x, y - before.y));
          most.scroll = Math.max(most.scroll, Math.abs(now.top - before.top));
          most.way += Math.abs(now.top - before.top);
        }
        before = now;
      }
      inside.requestAnimationFrame(look);
    };
    look();
  });
  await expect(button(page, 'replay')).toBeVisible({ timeout: 90_000 });
  const most = await page.evaluate(() => window.most);
  expect(most.way).toBeGreaterThan(50); // it did scroll
  expect(most.pointer).toBeLessThan(120); // it jumped by 500 before
  expect(most.scroll).toBeLessThan(100);
});

test('a demo that does not come says so, and can be tried again', async ({ page }) => {
  await page.goto('/');
  await page.route('**/demos/**', (route) => route.abort());
  await tab(page).click();
  await card(page, 'chart').click();
  await expect(page.locator('.demo-failed')).toBeVisible();
  await expect(player(page)).toHaveCount(0);
  await page.unroute('**/demos/**');
  await card(page, 'chart').click();
  await expect(player(page)).toBeVisible();
  await expect(page.locator('.demo-failed')).toHaveCount(0);
});

test('a link plays its demo at once; closed, the list is there and a reload plays nothing', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('/?demo=compare-groups');
  await expect(button(page, 'pause')).toBeEnabled({ timeout: 30_000 });
  await expect.poll(() => progress(page)).toBeGreaterThan(0);
  await page.reload();
  await expect(button(page, 'pause')).toBeEnabled({ timeout: 30_000 });
  await button(page, 'close').click();
  await expect(player(page)).toHaveCount(0);
  await expect(card(page, 'compare-groups')).toBeFocused();
  await expect(tab(page)).toHaveAttribute('aria-selected', 'true');
  expect(new URL(page.url()).search).toBe('');
  await page.reload();
  await expect(tab(page)).toHaveAttribute('aria-selected', 'false');
  await page.waitForTimeout(1500);
  await expect(player(page)).toHaveCount(0);
});

test('a link plays beside other words of the address and leaves the work that was open', async ({ page }) => {
  await page.goto('/');
  await page.locator('.centre-view-switch [data-view="table-one"]:visible').first().click();
  await page.waitForTimeout(1500);
  await page.goto('/?a=1&demo=chart');
  await expect(button(page, 'pause')).toBeEnabled({ timeout: 30_000 });
  await page.keyboard.press('Escape');
  await expect(player(page)).toHaveCount(0);
  expect(new URL(page.url()).search).toBe('?a=1');
  await expect(page.locator('.table-one-builder')).toBeVisible();
});

test('a link to no demo shows the list; on a phone the list says why nothing plays; on a tablet it plays', async ({ page }) => {
  await page.goto('/?demo=nothing');
  await expect(card(page, 'chart')).toBeVisible();
  await expect.poll(() => new URL(page.url()).search).toBe('');
  await expect(player(page)).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/?demo=chart');
  await expect(page.locator('.demo-narrow')).toBeInViewport();
  await page.waitForTimeout(1000);
  await expect(player(page)).toHaveCount(0);
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto('/?demo=chart');
  await expect(button(page, 'pause')).toBeEnabled({ timeout: 30_000 });
  await button(page, 'close').click();
  await expect(card(page, 'chart')).toBeFocused();
});

test('the tabs answer to the arrow keys; a phone shows why it cannot play', async ({ page }) => {
  await page.goto('/');
  await page.locator('#right-tab-records').focus();
  await page.keyboard.press('ArrowRight');
  await expect(tab(page)).toBeFocused();
  await expect(tab(page)).toHaveAttribute('aria-selected', 'true');
  await page.setViewportSize({ width: 390, height: 800 });
  await page.locator('.notebook-mobile-toggle').click();
  await expect(page.locator('.demo-narrow')).toBeVisible();
  await expect(card(page, 'chart')).toBeDisabled();
});

for (const [locale, width] of [['ja-JP', 1440], ['de-DE', 1024]]) test.describe(`${locale} ${width}`, () => {
  test.use({ locale, viewport: { width, height: 768 } });
  for (const id of ['first-steps', 'compare-groups']) test(`${id} plays to its end`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.goto('/');
    if (width < 1181) await page.locator('.notebook-mobile-toggle').click();
    await play(page, id);
    await button(page, 'speed').selectOption('2');
    await expect(button(page, 'replay')).toBeVisible({ timeout: 70_000 });
    await expect(page.locator('.demo-caption')).toHaveText(locale === 'ja-JP' ? 'デモはここまでです。' : 'Die Demo ist zu Ende.');
  });
});
