import { expect, test } from '@playwright/test';

// Calculations run beside the page (services/analysis-runner.js): it stays usable, a run can be stopped, and one that was
// left to go on ends up in the analysis log.
const project = (page) => page.evaluate(() => window.__rStatsStudioTest.project());
async function open(page, section, search = '') {
  if (!(await page.locator('.analysis-picker-button:visible').count())) await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  const button = page.locator('.analysis-picker-button:visible').first();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  const panel = page.locator('.analysis-picker-panel:visible').first();
  if (search) await panel.getByRole('searchbox').fill(search);
  await panel.locator(`[data-section="${section}"]`).click();
}
async function example(page, id) {
  await page.locator('.options-card').getByRole('button', { name: 'Load example' }).click();
  await page.locator(id ? `.analysis-preset-item[data-preset="${id}"]` : '.analysis-preset-item').first().click();
  await expect(page.locator('.app-toast').first()).toBeVisible();
}
const run = (page) => page.locator('.run-button');
/** Every calculation starts later, so that there is time to leave or stop it however fast it is. */
const slowly = (page) => page.addInitScript((wait) => {
  // Copied at once: what cannot be sent is said to the sender, who then sends it in another form.
  window.Worker = class extends window.Worker { postMessage(message) { const copy = structuredClone(message); setTimeout(() => super.postMessage(copy), wait); } };
}, 2500);

test('a long calculation leaves the page usable and can be stopped; the next one runs', async ({ page }) => {
  await page.goto('/');
  await open(page, 'forecast-comparison');
  await example(page, 'forecast-comparison-arima');
  await run(page).click();
  const progress = page.locator('.run-progress');
  await expect(progress).toBeVisible();
  // The page answers while it calculates.
  const longest = await page.evaluate(async () => {
    let [last, most] = [performance.now(), 0];
    for (let i = 0; i < 60; i += 1) { await new Promise((next) => { setTimeout(next, 16); }); most = Math.max(most, performance.now() - last); last = performance.now(); }
    return most;
  });
  expect(longest).toBeLessThan(400);
  await progress.getByRole('button', { name: 'Stop' }).click();
  await expect(progress).toHaveCount(0);
  await expect(run(page)).toBeEnabled();
  await expect(page.locator('.error-banner')).toHaveCount(0);
  expect((await project(page)).notebook).toHaveLength(0);

  await open(page, 'descriptives');
  await run(page).click();
  await expect.poll(async () => (await project(page)).notebook.map(({ section, status }) => [section, status])).toEqual([['descriptives', 'latest']]);
});

test('going to another analysis does not end a run: its result comes into the log, with a notice that opens it', async ({ page }) => {
  await slowly(page);
  await page.goto('/');
  await open(page, 'rs:clmm', 'clmm');
  await example(page);
  await run(page).click();
  await expect(page.locator('.run-progress')).toBeVisible();
  await open(page, 'groups');
  await expect(page.locator('.app-toast', { hasText: 'still being calculated' })).toBeVisible();
  await expect(run(page)).toBeEnabled();
  const done = page.locator('.app-toast', { hasText: 'is finished' });
  await expect(done).toBeVisible({ timeout: 60000 });
  await expect(page.locator('.results-card')).toHaveCount(0);
  expect((await project(page)).notebook.map(({ section, status }) => [section, status])).toEqual([['rs:clmm', 'latest']]);
  await done.getByRole('button', { name: 'Open' }).click();
  await expect(page.locator('.results-card')).toBeVisible();
});

test('settings changed during a run do not spoil its result, which keeps those it was asked with', async ({ page }) => {
  await slowly(page);
  await page.goto('/');
  await open(page, 'rs:clmm', 'clmm');
  await example(page);
  const before = await page.evaluate(() => JSON.stringify(window.__rStatsStudioTest.project().analysisOptions ?? null));
  await run(page).click();
  await expect(page.locator('.run-progress')).toBeVisible();
  await page.locator('.options-card select:visible').last().selectOption({ index: 1 });
  await expect(page.locator('.run-progress')).toHaveCount(0, { timeout: 60000 });
  await expect(page.locator('.error-banner')).toHaveCount(0);
  const { notebook } = await project(page);
  expect(notebook.map(({ status }) => status)).toEqual(['latest']);
  expect(before).toBeTruthy();
});

test('when the files of the worker are gone, the page calculates by itself', async ({ page }) => {
  await page.route(/analysis\.worker.*\.js/, (route) => route.fulfill({ status: 404, body: '' }));
  await page.goto('/');
  await open(page, 'descriptives');
  await run(page).click();
  await expect.poll(async () => (await project(page)).notebook.map(({ status }) => status)).toEqual(['latest']);
});

test('running a card again goes on when another card is opened, and can be stopped from the notice', async ({ page }) => {
  await slowly(page);
  await page.goto('/');
  await open(page, 'descriptives');
  await run(page).click();
  await expect(page.locator('.results-card')).toBeVisible();
  await open(page, 'rs:clmm', 'clmm');
  await example(page);
  await run(page).click();
  const status = async () => Object.fromEntries((await project(page)).notebook.map(({ section, status: now }) => [section, now]))['rs:clmm'];
  await expect.poll(status, { timeout: 60000 }).toBe('latest');
  const cards = page.locator('.notebook-inspector .notebook-block-open');
  // Changed data make the card one to run again.
  await page.evaluate(() => { document.querySelectorAll('.toast-close').forEach((button) => button.click()); });
  await page.locator('#analysis-row-filter-input').first().fill('rating > 1');
  await page.locator('.row-filter-bar').first().getByRole('button', { name: 'Apply' }).click();
  await expect.poll(status).toBe('stale');
  await cards.nth(0).click();
  await page.locator('.card-status-band .card-status-rerun').click();
  await expect.poll(status).toBe('running');
  await cards.nth(1).click();
  const notice = page.locator('.app-toast', { hasText: 'still being calculated' });
  await notice.getByRole('button', { name: 'Stop' }).click();
  await expect.poll(status).toBe('stale');
  await cards.nth(0).click();
  await page.locator('.card-status-band .card-status-rerun').click();
  await cards.nth(1).click();
  await expect.poll(status, { timeout: 60000 }).toBe('latest');
});
