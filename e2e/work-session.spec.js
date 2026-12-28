import { test, expect } from '@playwright/test';

// Saving the work in this browser and resuming it (Notebook pane "Work" menu; useWorkSession.js).

async function selectAnalysis(page, section) {
  // The analysis picker shows in the "Analysis" view: switch to it first.
  if (!(await page.locator('.analysis-picker-button:visible').count())) await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  const button = page.locator('.analysis-picker-button:visible').first();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  await page.locator('.analysis-picker-panel:visible').first().locator('[data-section="' + section + '"]').click();
}

async function workMenu(page, name) {
  await page.getByRole('button', { name: 'Work menu' }).click();
  await page.getByRole('menu', { name: 'Work menu' }).getByRole('menuitem', { name, exact: true }).click();
}

async function runDescriptives(page) {
  await selectAnalysis(page, 'descriptives');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('#research-notebook .notebook-block')).toHaveCount(1);
}

async function setUiLocale(page, locale) {
  await page.locator('.settings-button').click();
  await page.locator('#settings-locale').selectOption(locale);
  await page.locator('.settings-dialog .button-primary').click();
  await expect(page.locator('.settings-dialog')).toBeHidden();
}

const status = (page) => page.locator('.work-menu-status');
const savedWorks = (page) => page.evaluate(() => new Promise((resolve, reject) => {
  const open = indexedDB.open('rStatsStudio');
  open.onsuccess = () => {
    const request = open.result.transaction('works').objectStore('works').getAll();
    request.onsuccess = () => resolve(request.result.map((work) => work.name).sort());
    request.onerror = () => reject(request.error);
  };
  open.onerror = () => reject(open.error);
}));

test('save in this browser, reload returns to the work, a new tab starts empty', async ({ page, context }) => {
  await page.goto('/');
  await expect(status(page)).toHaveText('Not saved in this browser');
  await runDescriptives(page);
  await expect(status(page)).toContainText('Unsaved changes');
  await workMenu(page, 'Save in this browser');
  await expect(page.locator('.app-toast[data-tone="success"]')).toContainText('Saved in this browser.');
  await expect(status(page)).toContainText(/Saved/);

  await page.reload();
  await expect(page.locator('#research-notebook .notebook-block')).toHaveCount(1);
  await expect(status(page)).toContainText(/Saved/);

  const other = await context.newPage();
  await other.goto('/');
  await expect(other.locator('#research-notebook .notebook-block')).toHaveCount(0);
  await expect(other.locator('.work-menu-status')).toHaveText('Not saved in this browser');
  await other.close();
});

test('returning to a work saved in another language keeps the language chosen in the settings', async ({ page }) => {
  await page.goto('/');
  await runDescriptives(page);
  await setUiLocale(page, 'fr');
  await page.getByRole('button', { name: 'Menu du travail' }).click();
  await page.getByRole('menu', { name: 'Menu du travail' }).getByRole('menuitem', { name: 'Enregistrer dans ce navigateur', exact: true }).click();
  await expect(page.locator('.app-toast[data-tone="success"]')).toBeVisible();
  // Switching the language back is not a change to the work, so the saved copy still says French.
  await setUiLocale(page, 'en');
  await page.reload();
  await expect(page.locator('#research-notebook .notebook-block')).toHaveCount(1);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(status(page)).toContainText(/Saved/);
});

test('resume: one saved work opens directly; with several, choose, rename and delete in the list', async ({ page, context }) => {
  await page.goto('/');
  await runDescriptives(page);
  await workMenu(page, 'Save in this browser');
  await expect(status(page)).toContainText(/Saved/);

  // A new tab: the only saved work opens straight away.
  const second = await context.newPage();
  await second.goto('/');
  await workMenu(second, 'Resume…');
  await expect(second.locator('#research-notebook .notebook-block')).toHaveCount(1);
  await expect(second.locator('.app-toast[data-tone="success"]')).toContainText('Opened "Clinical study sample"');
  await second.close();

  // A second saved work (from a new tab with its own data) → the list.
  const third = await context.newPage();
  await third.goto('/');
  await selectAnalysis(third, 'frequencies');
  await third.getByRole('button', { name: /Run analysis/ }).click();
  await workMenu(third, 'Save in this browser');
  await expect(third.locator('.work-menu-status')).toContainText(/Saved/);
  await third.close();

  await workMenu(page, 'Resume…');
  const dialog = page.locator('.resume-dialog');
  await expect(dialog.locator('.resume-item')).toHaveCount(2);
  await expect(dialog.locator('.resume-item--current')).toHaveCount(1);
  await expect(dialog.locator('.resume-item').first()).toContainText('24 rows × 7 columns');
  const first = dialog.locator('.resume-item').first();
  await first.locator('.resume-name').fill('Renamed work');
  await first.locator('.resume-name').press('Enter');
  await expect.poll(() => savedWorks(page)).toContain('Renamed work');
  const notCurrent = dialog.locator('.resume-item:not(.resume-item--current)');
  await notCurrent.locator('.resume-delete').click();
  await page.locator('.app-dialog').getByRole('button', { name: 'Delete' }).click();
  await expect(dialog.locator('.resume-item')).toHaveCount(1);
  await dialog.getByRole('button', { name: 'Close' }).click();
});

test('autosave saves the work a moment after a change', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('checkbox', { name: 'Autosave' }).check();
  await runDescriptives(page);
  await expect(status(page)).toContainText(/Saved/, { timeout: 8000 });
  expect(await savedWorks(page)).toEqual(['Clinical study sample']);
});

test('two tabs saving the same work: the later save becomes "(2)"', async ({ page, context }) => {
  await page.goto('/');
  await runDescriptives(page);
  await workMenu(page, 'Save in this browser');
  await expect(status(page)).toContainText(/Saved/);

  const other = await context.newPage();
  await other.goto('/');
  await workMenu(other, 'Resume…');
  await expect(other.locator('#research-notebook .notebook-block')).toHaveCount(1);
  await workMenu(other, 'Save in this browser');
  await expect(other.locator('.work-menu-status')).toContainText(/Saved/);

  // The first tab saves after the other one did: it must not overwrite it.
  await runDescriptives(page).catch(() => {});
  await workMenu(page, 'Save in this browser');
  await expect(page.locator('.app-toast').filter({ hasText: 'saved as "Clinical study sample (2)"' })).toBeVisible();
  expect(await savedWorks(page)).toEqual(['Clinical study sample', 'Clinical study sample (2)']);
  await other.close();
});

test('leaving with unsaved changes asks first', async ({ page }) => {
  await page.goto('/');
  await runDescriptives(page);
  let asked = false;
  page.on('dialog', async (dialog) => { asked = dialog.type() === 'beforeunload'; await dialog.dismiss(); });
  await page.close({ runBeforeUnload: true });
  await expect.poll(() => asked).toBe(true);
});

test('opening a project file asks before it replaces unsaved changes', async ({ page }) => {
  await page.goto('/');
  const project = await page.evaluate(() => {
    const { manifest, integrity, ...rest } = window.__rStatsStudioTest.project();
    return { ...rest, dataset: { ...rest.dataset, id: 'other', rows: rest.dataset.rows.slice(0, 10) } };
  });
  const open = (content, name = 'other.json') => page.locator('input.work-menu-file').setInputFiles({ name, mimeType: 'application/json', buffer: Buffer.from(content) });
  const heading = page.locator('.analysis-worksheet-heading');
  const cards = page.locator('#research-notebook .notebook-block');
  const question = page.getByRole('dialog', { name: 'Replace the current work?' });

  // Unsaved: cancelled, everything stays, and so does the note that it is not saved.
  await runDescriptives(page);
  await open(JSON.stringify(project));
  await expect(question).toContainText('Opening "other.json" replaces it.');
  await question.getByRole('button', { name: 'Cancel' }).click();
  await expect(heading).toContainText('24 rows');
  await expect(cards).toHaveCount(1);
  await expect(status(page)).toContainText('Unsaved changes');

  // A file that cannot be opened: no question, only the message.
  await open('{"format":"rstats-studio-project","schemaVersion":999}', 'broken.json');
  await expect(page.locator('.app-toast[data-tone="error"]')).toBeVisible();
  await expect(question).toBeHidden();
  await expect(cards).toHaveCount(1);

  // The same file again, accepted.
  await open(JSON.stringify(project));
  await question.getByRole('button', { name: 'Open', exact: true }).click();
  await expect(heading).toContainText('10 rows');
  await expect(cards).toHaveCount(0);

  // Nothing unsaved: opened at once.
  await open(JSON.stringify({ ...project, dataset: { ...project.dataset, rows: project.dataset.rows.slice(0, 5) } }));
  await expect(heading).toContainText('5 rows');
  await expect(question).toBeHidden();
});

test('a work too large for the browser is explained, with the project file as the way out', async ({ page }) => {
  await page.goto('/');
  await runDescriptives(page);
  await page.evaluate(() => {
    IDBObjectStore.prototype.put = function put() { throw new DOMException('Quota exceeded', 'QuotaExceededError'); };
  });
  await workMenu(page, 'Save in this browser');
  await expect(page.locator('.app-toast[data-tone="error"]')).toContainText('too large to save in this browser');
  await expect(status(page)).toContainText('Unsaved changes');
});

test('opening another work while a change is about to be saved: neither work is saved over the other', async ({ page }) => {
  // Reading a saved work takes longer than the pause before an autosave, as with a large one.
  await page.addInitScript(() => {
    const get = IDBObjectStore.prototype.get;
    IDBObjectStore.prototype.get = function slowGet(key) {
      if (this.name !== 'projects' || !window.slowRead) return get.call(this, key);
      const until = Date.now() + 3500;
      const request = { result: undefined, onsuccess: null, onerror: null };
      const wait = () => {
        // The transaction ends unless it is asked something.
        this.count().onsuccess = () => {
          if (Date.now() < until) { wait(); return; }
          const read = get.call(this, key);
          read.onsuccess = () => { request.result = read.result; request.onsuccess?.({ target: request }); };
        };
      };
      wait();
      return request;
    };
  });
  await page.goto('/');
  const stored = () => page.evaluate(() => new Promise((resolve) => {
    const open = indexedDB.open('rStatsStudio');
    open.onsuccess = () => {
      const request = open.result.transaction('works').objectStore('works').getAll();
      request.onsuccess = () => { open.result.close(); resolve(request.result.map((work) => work.rows).sort((a, b) => a - b)); };
    };
  }));
  await workMenu(page, 'Save in this browser');
  await expect.poll(stored).toEqual([24]);
  // The second work: a project file opened is a work of its own.
  const project = await page.evaluate(() => {
    const { manifest, integrity, ...rest } = window.__rStatsStudioTest.project();
    return { ...rest, dataset: { ...rest.dataset, id: 'second', rows: rest.dataset.rows.slice(0, 10) } };
  });
  await page.locator('input.work-menu-file').setInputFiles({ name: 'second.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(project)) });
  await expect(page.locator('.analysis-worksheet-heading')).toContainText('10 rows');
  await page.getByRole('checkbox', { name: 'Autosave' }).check();
  await workMenu(page, 'Save in this browser');
  await expect.poll(stored).toEqual([10, 24]);

  await page.evaluate(() => { window.slowRead = true; });
  await runDescriptives(page);
  await workMenu(page, 'Resume…');
  await page.locator('.resume-open').last().click();
  await page.getByRole('button', { name: 'Open', exact: true }).last().click();
  await expect(page.locator('.analysis-worksheet-heading')).toContainText('24 rows', { timeout: 15000 });
  await page.evaluate(() => { window.slowRead = false; });
  await workMenu(page, 'Save in this browser');
  await page.waitForTimeout(500);
  expect(await stored()).toEqual([10, 24]);
});

test('Tab in an open menu goes on from its button', async ({ page }) => {
  await page.goto('/');
  for (const selector of ['.work-menu-button', '.data-menu-button']) {
    const button = page.locator(selector + ':visible').first();
    await button.waitFor();
    for (const key of ['Tab', 'Shift+Tab']) {
      await button.focus();
      await page.keyboard.press(key);
      const next = await page.evaluateHandle(() => document.activeElement);
      await button.focus();
      await page.keyboard.press('ArrowDown');
      await expect(page.locator('[role="menuitem"]:focus')).toHaveCount(1);
      await page.keyboard.press(key);
      await expect(page.locator('[role="menuitem"]:visible')).toHaveCount(0);
      expect(await page.evaluate((element) => document.activeElement === element, next), `${selector} ${key}`).toBe(true);
    }
  }
});
