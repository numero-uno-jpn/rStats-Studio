import { expect, test } from '@playwright/test';
import { pickColumn } from './helpers/pick-column.js';

// The same work open in two tabs of one browser: the saved works (IndexedDB) and the settings of the
// charts and Table 1 (localStorage) are shared by all of them.

async function workMenu(page, name) {
  await page.getByRole('button', { name: 'Work menu' }).click();
  await page.getByRole('menu', { name: 'Work menu' }).getByRole('menuitem', { name, exact: true }).click();
}
const status = (page) => page.locator('.work-menu-status');
const view = (page, name) => page.locator(`.centre-view-switch [data-view="${name}"]:visible`).first().click();
const savedWorks = (page) => page.evaluate(() => new Promise((resolve, reject) => {
  const open = indexedDB.open('rStatsStudio');
  open.onsuccess = () => {
    const request = open.result.transaction('works').objectStore('works').getAll();
    request.onsuccess = () => {
      open.result.close();
      resolve(request.result.map(({ name, autosave }) => ({ name, autosave })).sort((a, b) => a.name.localeCompare(b.name)));
    };
    request.onerror = () => reject(request.error);
  };
  open.onerror = () => reject(open.error);
}));
const names = async (page) => (await savedWorks(page)).map(({ name }) => name);

/** The sample data saved in the first tab and opened in a second one. */
async function openTwice(page, context) {
  await page.goto('/rStats-Studio/');
  await workMenu(page, 'Save in this browser');
  await expect(status(page)).toContainText(/^Saved/);
  const other = await context.newPage();
  await other.goto('/rStats-Studio/');
  await workMenu(other, 'Resume…');
  await expect(status(other)).toContainText(/^Saved/);
  return other;
}
async function leavingAsks(page) {
  let asked = false;
  page.on('dialog', async (dialog) => { asked = dialog.type() === 'beforeunload'; await dialog.dismiss(); });
  await page.close({ runBeforeUnload: true });
  await expect.poll(() => asked).toBe(true);
}

test('a work deleted in one tab is unsaved in the other, which says so, asks before leaving and can save it again', async ({ page, context }) => {
  const other = await openTwice(page, context);
  // Its only saved work is the open one, so "Resume…" shows the list.
  await workMenu(page, 'Resume…');
  await page.locator('.resume-delete').click();
  await page.locator('.app-dialog').getByRole('button', { name: 'Delete' }).click();
  await expect(page.locator('.resume-item')).toHaveCount(0);

  await expect(status(other)).toContainText('Unsaved changes');
  await expect(other.locator('.app-toast[data-tone="info"]')).toContainText('was deleted in another tab');
  await workMenu(other, 'Save in this browser');
  await expect(status(other)).toContainText(/^Saved/);
  expect(await names(other)).toEqual(['Clinical study sample']);
  // Deleted once more: leaving the page asks first.
  await page.locator('.resume-close').click();
  await workMenu(page, 'Resume…');
  await page.locator('.app-dialog').getByRole('button', { name: 'Open' }).click();
  await expect(status(page)).toContainText(/^Saved/);
  await workMenu(page, 'Resume…');
  await page.locator('.resume-delete').click();
  await page.locator('.app-dialog').getByRole('button', { name: 'Delete' }).click();
  await expect(status(other)).toContainText('Unsaved changes');
  await leavingAsks(other);
});

test('two tabs saving at the same moment: neither save is lost', async ({ page, context }) => {
  // The second tab is slow between looking whether the work was saved elsewhere and writing its own.
  await context.addInitScript(() => {
    const get = IDBObjectStore.prototype.get;
    IDBObjectStore.prototype.get = function slowGet(key) {
      if (this.name !== 'works' || !window.slowRead) return get.call(this, key);
      window.reading = true;
      const until = Date.now() + 1500;
      const request = { result: undefined, onsuccess: null, onerror: null };
      const read = get.call(this, key);
      const wait = () => {
        // The transaction ends unless it is asked something.
        this.count().onsuccess = () => {
          if (Date.now() < until) { wait(); return; }
          request.result = read.result;
          request.onsuccess?.({ target: request });
        };
      };
      wait();
      return request;
    };
  });
  const other = await openTwice(page, context);
  await other.evaluate(() => { window.slowRead = true; });
  await workMenu(other, 'Save in this browser');
  await other.waitForFunction(() => window.reading);
  await workMenu(page, 'Save in this browser');
  await expect(page.locator('.app-toast').last()).toContainText(/aved/);
  await expect.poll(() => names(page), { timeout: 5000 }).toEqual(['Clinical study sample', 'Clinical study sample (2)']);
});

test('Table 1 and the charts keep their settings in a tab while another changes its own', async ({ page, context }) => {
  const other = await openTwice(page, context);
  const targets = (tab) => tab.locator('.table-one-target-name');
  await view(page, 'table-one');
  await pickColumn(page, 'table-one-add', 'Outcome score');
  await expect(targets(page)).toHaveCount(1);
  await view(page, 'chart');
  await page.locator('#chart-option-title').fill('First tab');
  await page.locator('#chart-option-title').press('Tab');

  // The second tab starts with them (the last settings of this browser) and changes them.
  await view(other, 'table-one');
  await expect(targets(other)).toHaveText(['Outcome score']);
  await pickColumn(other, 'table-one-add', 'Age (years)');
  await expect(targets(other)).toHaveCount(2);
  await view(other, 'chart');
  await expect(other.locator('#chart-option-title')).toHaveValue('First tab');
  await other.locator('#chart-option-title').fill('Second tab');
  await other.locator('#chart-option-title').press('Tab');

  // Opened again in the first tab, also after a reload: its own.
  for (const reload of [false, true]) {
    if (reload) await page.reload();
    await view(page, 'table-one');
    await expect(targets(page)).toHaveText(['Outcome score']);
    await view(page, 'chart');
    await expect(page.locator('#chart-option-title')).toHaveValue('First tab');
  }
  await view(other, 'table-one');
  await expect(targets(other)).toHaveCount(2);
});

test('a name and an autosave choice given in one tab stay when the other saves', async ({ page, context }) => {
  const other = await openTwice(page, context);
  await workMenu(page, 'Resume…');
  await page.locator('.resume-name').fill('Renamed');
  await page.locator('.resume-name').press('Enter');
  await expect.poll(() => names(page)).toEqual(['Renamed']);
  await page.locator('.resume-dialog').getByRole('button', { name: 'Close' }).click();
  await page.getByRole('checkbox', { name: 'Autosave' }).check();
  await expect.poll(() => savedWorks(page)).toEqual([{ name: 'Renamed', autosave: true }]);

  await workMenu(other, 'Save in this browser');
  await expect(other.locator('.app-toast').last()).toContainText('Saved in this browser.');
  expect(await savedWorks(other)).toEqual([{ name: 'Renamed', autosave: true }]);
});

test('a work saved elsewhere while the list was open: opened and saved without a needless "(2)"', async ({ page, context }) => {
  const other = await openTwice(page, context);
  await workMenu(other, 'Resume…');
  await expect(other.locator('.resume-item')).toHaveCount(1);
  await workMenu(page, 'Save in this browser');
  await expect(page.locator('.app-toast').last()).toContainText('Saved in this browser.');
  await page.waitForTimeout(300);
  await other.locator('.resume-open').click();
  await expect(other.locator('.resume-dialog')).toBeHidden();
  await workMenu(other, 'Save in this browser');
  await expect(other.locator('.app-toast').last()).toContainText(/aved/);
  await page.waitForTimeout(300);
  expect(await names(other)).toEqual(['Clinical study sample']);
});

test('one project file opened and saved in two tabs: the two works have names of their own', async ({ page, context }) => {
  await page.goto('/rStats-Studio/');
  const project = await page.evaluate(() => JSON.stringify(window.__rStatsStudioTest.project()));
  const other = await context.newPage();
  await other.goto('/rStats-Studio/');
  for (const tab of [page, other]) {
    await tab.locator('input.work-menu-file').setInputFiles({ name: 'same.rstatsproj', mimeType: 'application/json', buffer: Buffer.from(project) });
    await expect(tab.locator('.app-toast').last()).toBeVisible();
    await workMenu(tab, 'Save in this browser');
    await expect(status(tab)).toContainText(/^Saved/);
  }
  expect(await names(page)).toEqual(['Clinical study sample', 'Clinical study sample (2)']);
});

test('the save of an earlier version, with two tabs opened at once, becomes one work', async ({ page, context }) => {
  // The storage opens late, so that both tabs have read the old save before either has moved it.
  await context.addInitScript(() => {
    const open = IDBFactory.prototype.open;
    IDBFactory.prototype.open = function lateOpen(...args) {
      const request = open.apply(this, args);
      Object.defineProperty(request, 'onsuccess', { set(handler) { request.addEventListener('success', (event) => setTimeout(() => handler(event), window.name === 'late' ? 2500 : 0)); } });
      return request;
    };
  });
  await page.goto('/rStats-Studio/');
  await page.evaluate(() => { localStorage.setItem('rStatsStudioProject', JSON.stringify(window.__rStatsStudioTest.project())); });
  const tabs = [await context.newPage(), await context.newPage()];
  for (const tab of tabs) await tab.evaluate(() => { window.name = 'late'; });
  await Promise.all(tabs.map((tab) => tab.goto('/rStats-Studio/')));
  await expect.poll(() => page.evaluate(() => localStorage.getItem('rStatsStudioProject')), { timeout: 8000 }).toBeNull();
  await page.waitForTimeout(1500);
  expect(await names(page)).toHaveLength(1);
});

test('a part of the app that is no longer on the server: the message says to save and reload', async ({ page }) => {
  await page.goto('/rStats-Studio/');
  await expect(page.locator('.analysis-worksheet-heading')).toBeVisible();
  // A new version was published: the files of the open one are gone.
  await page.route('**/assets/*.js', (route) => route.fulfill({ status: 404, body: '' }));
  const failed = page.waitForResponse((response) => response.status() === 404);
  await view(page, 'chart');
  await page.locator('.chart-type-picker-button:visible, #centre-nav-picker button:visible').first().click();
  await page.locator('[data-section="pie"]:visible').first().click();
  await failed;
  await expect(page.locator('.app-toast')).toContainText('Save your work, then reload the page');
});
