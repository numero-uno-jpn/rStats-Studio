import { test, expect } from '@playwright/test';
import { DEMOS } from '../src/data/demos.js';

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
  for (const id of ['compare-groups', 'chart', 'table-one']) expect(await run(other, id)).toMatchObject({ ok: true });
  const does = (steps) => other.evaluate((list) => window.rStatsAutopilot.do(list), steps);
  expect(await does([
    { do: 'click', at: '.work-menu-button' }, { do: 'click', at: '.work-menu-list [data-action="save"]' },
    { do: 'click', at: '.work-menu-button' }, { do: 'click', at: '.work-menu-list [data-action="export"]' },
    { do: 'click', at: '.settings-button' }, { do: 'choose', at: '#settings-locale', value: 'de' },
  ])).toMatchObject({ ok: true });
  // The files (the picture of the chart demo, the project) were made, and only looked at.
  expect(await other.evaluate(() => window.rStatsAutopilot.outside().map(({ kind }) => kind))).toEqual(['file', 'file']);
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

test('what is pressed is seen whole first: scrolled out of the edge of its place, and out from under a foot that stays', async ({ page }) => {
  await open(page);
  const seen = await page.evaluate(async () => {
    const dialog = Object.assign(document.createElement('dialog'), { innerHTML: `<div id="try-place" style="height:200px;width:300px;overflow:auto;position:relative">
      <div style="height:190px"></div><button id="try-edge" style="display:block;height:40px">Edge</button><div style="height:120px"></div>
      <button id="try-foot" style="display:block;height:40px">Foot</button><div style="height:300px"></div>
      <div style="position:sticky;bottom:0;height:50px;background:#fff">Foot of the dialog</div></div>` });
    document.body.append(dialog);
    dialog.showModal();
    const place = dialog.querySelector('#try-place');
    const pressed = {};
    for (const button of dialog.querySelectorAll('button')) button.addEventListener('pointerdown', () => {
      const [box, around] = [button.getBoundingClientRect(), place.getBoundingClientRect()];
      pressed[button.id] = box.top >= around.top && box.bottom <= around.bottom - 50;
    });
    const told = await window.rStatsAutopilot.do([{ do: 'click', at: '#try-edge' }, { do: 'click', at: '#try-foot' }]);
    dialog.remove();
    return { ok: told.ok, pressed };
  });
  expect(seen).toEqual({ ok: true, pressed: { 'try-edge': true, 'try-foot': true } });
});

test('a notice that leaves by itself while it is being closed stops nothing', async ({ page }) => {
  await open(page);
  const told = await page.evaluate(async () => {
    const box = document.createElement('div');
    box.innerHTML = '<button id="try-under" style="position:fixed;z-index:9998;left:300px;top:300px;width:200px;height:60px">Under</button><div class="app-toast" style="position:fixed;z-index:9999;left:280px;top:280px;width:240px;height:100px;background:#fff"><button class="toast-close">Close</button></div>';
    document.body.append(box);
    // Gone just when the pointer has set out for it.
    const toast = box.querySelector('.app-toast');
    const { getBoundingClientRect } = toast.querySelector('button');
    toast.querySelector('button').getBoundingClientRect = function gone() { toast.remove(); return getBoundingClientRect.call(this); };
    let pressed = 0;
    box.querySelector('#try-under').addEventListener('click', () => { pressed += 1; });
    const { ok, error } = await window.rStatsAutopilot.do([{ do: 'click', at: '#try-under' }]);
    box.remove();
    return { ok, error, pressed };
  });
  expect(told).toMatchObject({ ok: true, pressed: 1 });
});

for (const locale of ['ja-JP', 'de-DE']) test.describe(locale, () => {
  test.use({ locale });
  for (const { id } of DEMOS) test(`the script ${id} runs to its end`, async ({ page }) => {
    await open(page);
    expect(await run(page, id)).toMatchObject({ ok: true, error: null });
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
  expect(await page.evaluate(() => window.rStatsAutopilot.do({ do: 'click', at: '.data-menu-button' }))).toMatchObject({ ok: false, error: { code: 'behind' } });
});

test('watched: a column that is chosen already is chosen again, words are typed in the language, the captions can go elsewhere', async ({ page }) => {
  await open(page);
  await page.evaluate(() => window.rStatsAutopilot.do({ do: 'analysis', id: 'groups' }));
  const list = page.locator('#outcome-variable-listbox');
  await expect(page.locator('#outcome-variable')).toHaveAttribute('data-value', 'score');
  const told = page.evaluate(() => {
    const { rStatsAutopilot: autopilot } = window;
    window.told = [];
    autopilot.pace = 'show';
    autopilot.captionsTo((text) => window.told.push(text));
    return autopilot.do([{ do: 'column', id: 'outcome-variable', value: 'score', say: { ja: '列', en: 'Column' } }, { do: 'type', at: '#analysis-row-filter-input', text: { ja: '年齢', en: 'Age' }, stay: true }]);
  });
  await expect(list).toBeVisible();
  expect(await told).toMatchObject({ ok: true });
  await expect(page.locator('#outcome-variable')).toHaveAttribute('data-value', 'score');
  await expect(page.locator('#analysis-row-filter-input')).toHaveValue('Age');
  expect(await page.evaluate(() => [window.told[0], document.getElementById('autopilot').shadowRoot.querySelector('.caption').hidden])).toEqual(['Column', true]);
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

const explored = async (page, options) => {
  await page.evaluate((given) => { void window.rStatsAutopilot.explore(given); }, options);
  // It may load the page anew on the way.
  await expect.poll(() => page.evaluate(() => window.rStatsAutopilot?.session?.finished ?? false).catch(() => false), { timeout: 40_000 }).toBe(true);
  return page.evaluate(() => window.rStatsAutopilot.session);
};

test('it goes on by itself: the same number, the same steps', async ({ page, context }) => {
  await context.route('https://numero-uno-jpn.github.io/**', (route) => route.abort());
  const other = await context.newPage();
  const sessions = await Promise.all([page, other].map(async (tab) => { await open(tab); return explored(tab, { seed: 5, steps: 25 }); }));
  // The ids of cards and data are new each time.
  const plain = ({ trail }) => trail.map((step) => JSON.stringify(step).replace(/[0-9a-f-]{36}/g, 'id'));
  expect(plain(sessions[0]).length).toBeGreaterThanOrEqual(25);
  expect(plain(sessions[1])).toEqual(plain(sessions[0]));
});

test('it waits for a form that is slow to load', async ({ page, context }) => {
  await open(page);
  await page.waitForLoadState('networkidle');
  await context.route('**/assets/**', async (route) => { await new Promise((resolve) => { setTimeout(resolve, 900); }); await route.continue(); });
  const told = await page.evaluate(() => window.rStatsAutopilot.do([{ do: 'view', id: 'analysis' }, { do: 'type', at: '#analysis-picker-search', text: 'tost' }, { do: 'click', at: '[data-section="rs:tost"]' }]));
  expect(told).toMatchObject({ ok: true });
  expect(await page.locator('.generated-form .option-field').count()).toBeGreaterThan(0); // at once, not in a while
});

test('it finds what is made wrong on purpose', async ({ page }) => {
  await open(page);
  const problems = (step, harm) => page.evaluate(async ([given, name]) => {
    const app = window.__rStatsStudioTest;
    const { project, rerun } = app;
    let times = 0;
    const undo = ({
      error: () => setTimeout(() => { throw new Error('on purpose'); }, 30),
      text: () => document.querySelector('.centre-pane').append(Object.assign(document.createElement('p'), { textContent: 'n = {n}' })),
      wide: () => document.body.append(Object.assign(document.createElement('div'), { style: 'width: 5000px; height: 1px; position: absolute; top: 0' })),
      // A calculation that gives another number each time.
      rerun: () => { app.rerun = async () => { await rerun(); times += 1; }; app.project = () => { const work = project(); if (times) work.notebook[0].result.made = times; return work; }; },
      // A cell that does not come back.
      undo: () => { app.project = () => { const work = project(); times += 1; work.dataset.rows[0].lost = times; return work; }; },
      none: () => {},
    })[name]();
    void undo;
    const entry = await window.rStatsAutopilot.do(given);
    Object.assign(app, { project, rerun });
    return entry.problems.map(({ kind }) => kind);
  }, [step, harm]);
  const nothing = { do: 'wait', ms: 200 };
  expect(await problems(nothing, 'none')).toEqual([]);
  expect(await problems(nothing, 'error')).toEqual(['error']);
  expect(await problems(nothing, 'text')).toEqual(['text']);
  expect(await problems(nothing, 'wide')).toEqual(['place']);
  for (const step of [{ do: 'analysis', id: 'groups' }, { do: 'column', id: 'outcome-variable', value: 'score' }, { do: 'column', id: 'group-variable', value: 'group' }, { do: 'run' }]) await page.evaluate((given) => window.rStatsAutopilot.do(given), step);
  const again = { do: 'verify', what: 'rerun' };
  const cell = { do: 'verify', what: 'undo', column: 3, row: 2, text: '55' };
  for (const step of [again, cell]) expect(await problems(step, 'none'), step.what).toEqual([]);
  expect(await problems(cell, 'undo')).toEqual(['undo', 'redo']);
  await page.evaluate(() => window.rStatsAutopilot.do({ do: 'press', keys: 'Control+z' }));
});

test('an AI can read the screen and go on with what it read', async ({ page }) => {
  await open(page);
  const look = (options) => page.evaluate((given) => window.rStatsAutopilot.look(given), options);
  const does = (step) => page.evaluate((given) => window.rStatsAutopilot.do(given), step);
  const start = await look();
  expect(start).toMatchObject({ language: 'en', view: 'overview', dialog: null, data: { rows: 24 }, errors: [], records: [] });
  expect(start.data.columns.map(({ id }) => id)).toContain('score');
  expect(JSON.stringify(start.controls)).not.toMatch(/account|Sign in/);
  // Every selector that it gives finds the same thing again.
  expect(await page.evaluate((controls) => controls.filter(({ at }) => document.querySelectorAll(at).length !== 1), start.controls)).toEqual([]);
  for (const step of [{ do: 'analysis', id: 'groups' }, { do: 'column', id: 'outcome-variable', value: 'score' }, { do: 'column', id: 'group-variable', value: 'group' }]) await does(step);
  const form = await look({ within: '.options-card' });
  const method = form.controls.find(({ kind, options }) => kind === 'select' && options.some(({ value }) => value === 'welch'));
  expect(await does({ do: 'choose', at: method.at, value: 'student' })).toMatchObject({ ok: true });
  await does({ do: 'run' });
  const after = await look();
  expect(after.records).toEqual([expect.objectContaining({ section: 'groups', status: 'latest' })]);
  expect(after.tables.flatMap(({ rows }) => rows.flat())).toEqual(expect.arrayContaining(['18.67', '29.00']));
});

test('a view is found also while the data take the whole width, and a notice in the way is closed', async ({ page }) => {
  await open(page);
  const does = (step) => page.evaluate((given) => window.rStatsAutopilot.do(given), step);
  expect(await does([{ do: 'click', at: '.analysis-worksheet-heading .pane-expand-button' }, { do: 'chart', id: 'bar' }, { do: 'click', at: '.add-to-report' }, { do: 'verify', what: 'file' }, { do: 'analysis', id: 'groups' }])).toMatchObject({ ok: true, problems: [] });
});

test('going on by itself it can be paused, taken one step further and stopped, in the panel or with Esc', async ({ page }) => {
  await open(page);
  const count = () => page.evaluate(() => window.rStatsAutopilot?.session?.trail.length ?? 0).catch(() => 0);
  const finished = () => page.evaluate(() => window.rStatsAutopilot?.session?.finished ?? false).catch(() => false);
  const button = (id) => page.locator(`#autopilot [data-id="${id}"]`);
  const begin = () => page.evaluate(() => { void window.rStatsAutopilot.explore({ seed: 5, steps: 200 }); });
  await expect(button('stop')).toBeDisabled();
  await begin();
  await expect.poll(count).toBeGreaterThan(1);
  await button('pause').click();
  await expect(button('pause')).toHaveText('続ける');
  await page.waitForTimeout(2500); // the step that was on its way
  const paused = await count();
  await page.waitForTimeout(1200);
  expect(await count()).toBe(paused);
  await button('next').click();
  await expect.poll(count).toBe(paused + 1);
  await button('stop').click();
  await expect.poll(finished).toBe(true);
  await expect(button('stop')).toBeDisabled();
  await expect(button('explore')).toBeEnabled();
  await begin();
  await expect.poll(count).toBeGreaterThan(1);
  await page.keyboard.press('Escape');
  await expect.poll(finished).toBe(true);
  expect(await count()).toBeLessThan(200);
});
