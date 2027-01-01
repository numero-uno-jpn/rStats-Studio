import { test, expect } from '@playwright/test';

// The autopilot (docs/AUTOPILOT.ja.md): only at its address, and never near the works of the user or the licences.
test.describe.configure({ mode: 'parallel' });
const view = (page, name) => page.locator(`.centre-view-switch [data-view="${name}"]:visible`).first();
async function open(page) {
  await page.goto('/#autopilot');
  await page.waitForFunction(() => window.rStatsAutopilot);
  await page.evaluate(() => { window.rStatsAutopilot.pace = 'fast'; });
}
const run = (page, id) => page.evaluate((name) => window.rStatsAutopilot.run(name), id);
/** Everything that the browser keeps for the app, except what belongs to the autopilot. */
const kept = (page) => page.evaluate(async () => {
  const own = (name) => !name.startsWith('autopilot:');
  const all = {};
  for (const [name, storage] of Object.entries({ local: localStorage })) all[name] = Object.fromEntries(Object.keys(storage).filter(own).map((key) => [key, storage.getItem(key)]));
  for (const { name } of (await indexedDB.databases()).filter((database) => own(database.name))) {
    const db = await new Promise((resolve, reject) => { const ask = indexedDB.open(name); ask.onsuccess = () => resolve(ask.result); ask.onerror = reject; });
    for (const store of db.objectStoreNames) all[`${name}/${store}`] = await new Promise((resolve) => { const ask = db.transaction(store).objectStore(store).getAll(); ask.onsuccess = () => resolve(JSON.stringify(ask.result, (key, value) => (value instanceof ArrayBuffer ? [...new Uint8Array(value)] : value))); });
    db.close();
  }
  return all;
});

test('nobody meets it at the usual address', async ({ page }) => {
  const files = [];
  page.on('request', (request) => files.push(request.url()));
  await page.goto('/');
  await expect(view(page, 'chart')).toBeVisible();
  await page.waitForLoadState('networkidle');
  expect(await page.evaluate(() => [typeof window.rStatsAutopilot, document.getElementById('autopilot')])).toEqual(['undefined', null]);
  const before = files.length;
  await page.goto('/#autopilot'); // the address alone changes: the page loads again
  await page.waitForFunction(() => window.rStatsAutopilot);
  const added = files.slice(before).filter((url) => url.endsWith('.js') && !files.slice(0, before).includes(url));
  expect(added.length).toBeGreaterThan(0);
});

test('it leaves the works and settings of the user as they are, and sends nothing', async ({ page, context }) => {
  await page.goto('/');
  await view(page, 'table-one').click();
  await page.evaluate(() => localStorage.setItem('rStatsStudioLocale', 'en'));
  await page.locator('.work-menu-button').click();
  await page.locator('.work-menu-list [data-action="save"]').click();
  await expect(page.locator('.work-menu-status')).toContainText('Saved');
  await page.waitForTimeout(1500); // the tab writes itself down a moment later
  const before = await kept(page);
  expect(Object.keys(before)).toContain('rStatsStudio/works');

  const other = await context.newPage();
  const hosts = new Set();
  other.on('request', (request) => { if (/^http/.test(request.url())) hosts.add(new URL(request.url()).host); });
  await open(other);
  for (const id of ['compare-groups', 'table-one', 'chart']) expect(await run(other, id)).toMatchObject({ ok: true });
  const does = (steps) => other.evaluate((list) => window.rStatsAutopilot.do(list), steps);
  expect(await does([
    { do: 'click', at: '.work-menu-button' }, { do: 'click', at: '.work-menu-list [data-action="save"]' },
    { do: 'click', at: '.work-menu-button' }, { do: 'click', at: '.work-menu-list [data-action="export"]' },
    { do: 'click', at: '.settings-button' }, { do: 'choose', at: '#settings-locale', value: 'de' },
  ])).toMatchObject({ ok: true });
  // The file was made, and only looked at.
  expect(await other.evaluate(() => window.rStatsAutopilot.outside().map(({ kind }) => kind))).toEqual(['file']);
  await expect(other.locator('html')).toHaveAttribute('lang', 'de');
  expect([...hosts]).toEqual([new URL(page.url()).host]);
  // The sign-in is not pressed, and its server is out of reach.
  expect(await does([{ do: 'press', keys: 'Escape' }, { do: 'click', at: '.account-panel button' }])).toMatchObject({ ok: false, error: { code: 'forbidden' } });
  expect(await other.evaluate(() => fetch('https://api.emuyn.net/rstats/license.php?action=account').then(() => 'sent', () => 'not sent'))).toBe('not sent');
  await other.close();

  expect(await kept(page)).toEqual(before);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

for (const locale of ['ja-JP', 'de-DE']) test.describe(locale, () => {
  test.use({ locale });
  test('every script runs to its end', async ({ page }) => {
    await open(page);
    for (const id of await page.evaluate(() => window.rStatsAutopilot.scripts.map((script) => script.id))) {
      expect(await run(page, id), id).toMatchObject({ ok: true, error: null });
    }
    expect(await page.evaluate(() => window.rStatsAutopilot.errors())).toEqual([]);
  });
});

test('watched: the pointer, the caption and the list of a <select>; what cannot be pressed is said', async ({ page }) => {
  await open(page);
  const shown = (selector) => page.evaluate((name) => { const part = document.getElementById('autopilot').shadowRoot.querySelector(name); return part && !part.hidden ? part.textContent : null; }, selector);
  await page.evaluate(() => { window.rStatsAutopilot.pace = 'show'; window.done = window.rStatsAutopilot.do([{ do: 'click', at: '.settings-button', say: 'Settings' }, { do: 'choose', at: '#settings-locale', value: 'fr' }]); });
  await expect.poll(() => shown('.caption')).toBe('Settings');
  await expect.poll(() => shown('.list')).toContain('Français');
  expect(await page.evaluate(() => window.done)).toMatchObject({ ok: true });
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  // Behind the open settings nothing can be reached.
  await page.evaluate(() => { window.rStatsAutopilot.pace = 'fast'; });
  expect(await page.evaluate(() => window.rStatsAutopilot.do({ do: 'click', at: '.data-menu-button' }))).toMatchObject({ ok: false, error: { code: 'covered' } });
});

test('it drags, and it types as a person does', async ({ page }) => {
  await open(page);
  const width = () => page.locator('.pane-resizer').getAttribute('aria-valuenow').then(Number);
  const before = await width();
  await page.evaluate(() => window.rStatsAutopilot.do({ do: 'drag', at: '.pane-resizer', by: [60, 0] }));
  expect(await width()).toBe(before + 60);
  expect(await page.evaluate(() => window.rStatsAutopilot.do([
    { do: 'type', at: '#analysis-row-filter-input', text: 'Age > 50', stay: true }, { do: 'press', keys: 'Enter' },
  ]))).toMatchObject({ ok: true });
  await expect.poll(() => page.evaluate(() => JSON.stringify(window.__rStatsStudioTest.project().dataset.rowFilter ?? ''))).toContain('50');
});
