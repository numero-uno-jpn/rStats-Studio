import { expect, test } from '@playwright/test';
import { chooseColumns } from './helpers/choose-columns.js';
import { pickColumn } from './helpers/pick-column.js';

// The levels and methods of confidence intervals that can be chosen since 1.0.0 (docs/UI_SPECIFICATION.ja.md §95).
const wave = (i) => (50 + 6 * Math.sin(i / 2) + ((i * 37) % 11) / 3).toFixed(2);
const rows = Array.from({ length: 48 }, (_, i) => [wave(i), (52 + ((i * 11) % 13) / 2).toFixed(1), (55 + ((i * 7) % 9)).toFixed(1), ['placebo', 'low', 'high'][i % 3], i % 5 < 3 - (i % 2) ? 'yes' : 'no', i % 2 ? 'old' : 'new', i % 7 < 4 ? 'yes' : 'no']);
const CSV = 'first,second,third,dose,healed,care,later\n' + rows.map((row) => row.join(',')).join('\n') + '\n';
const LANG = process.env.SHOT_LANG ?? 'en';
const shot = async (page, name) => { if (process.env.SHOT_DIR) await page.screenshot({ path: `${process.env.SHOT_DIR}/${name}-${LANG}.png` }); };

async function open(page, section) {
  await page.addInitScript((value) => localStorage.setItem('rStatsStudioLocale', value), LANG);
  await page.goto('/');
  await page.locator('input[data-kind="data"]').first().setInputFiles({ name: 'f.csv', mimeType: 'text/csv', buffer: Buffer.from(CSV) });
  await page.locator('.import-dialog').locator('button').last().click();
  await expect(page.locator('.import-dialog')).toHaveCount(0);
  if (process.env.SHOT_WIDTH) await page.setViewportSize({ width: Number(process.env.SHOT_WIDTH), height: 1000 });
  await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  const panel = page.locator('.analysis-picker-panel:visible').first();
  if (!(await panel.count())) await page.locator('.analysis-picker-button:visible').first().click();
  await panel.locator(`[data-section="${section}"]`).first().click();
}
const run = async (page, table) => { await page.locator('.run-button').click(); const made = page.locator(`[data-table="${table}"]`); await expect(made).toBeVisible({ timeout: 20000 }); return made; };
/** Opens the folded part of the settings a field is in. */
const reveal = async (page, id) => { const field = page.locator('#' + id); await field.waitFor({ state: 'attached' }); await field.evaluate((element) => { for (let part = element.closest('details'); part; part = part.parentElement.closest('details')) part.open = true; }); return field; };

test('descriptives: the mean with an interval of the level chosen', async ({ page }) => {
  await open(page, 'descriptives');
  await pickColumn(page, 'analysis-variable', 'first');
  await page.locator('#descriptives-confidence').fill('0.9');
  await shot(page, 'descriptives-form');
  await expect(await run(page, 'mean')).toContainText('90');
  await page.locator('[data-table="mean"]').scrollIntoViewIfNeeded();
  await shot(page, 'descriptives');
});

test('a 2 × 2 table: the methods of its intervals, named under the table', async ({ page }) => {
  await open(page, 'contingency');
  await pickColumn(page, 'contingency-row-variable', 'healed');
  await pickColumn(page, 'contingency-column-variable', 'care');
  const before = await (await run(page, 'effects')).innerText();
  await (await reveal(page, 'contingency-odds-method')).selectOption('midp');
  await page.locator('#contingency-ratio-method').selectOption('koopman');
  await page.locator('#contingency-difference-method').selectOption('mn');
  await page.locator('#contingency-difference-method').scrollIntoViewIfNeeded();
  await shot(page, 'contingency-form');
  await page.locator('.run-button').click();
  await expect(page.locator('main')).toContainText('Miettinen–Nurminen');
  const effects = page.locator('[data-table="effects"]');
  await expect(effects).toContainText('Koopman');
  expect(await effects.innerText()).not.toBe(before);
  await effects.scrollIntoViewIfNeeded();
  await shot(page, 'contingency');
  // Fisher's test has its own odds ratio.
  await page.locator('#contingency-test').selectOption('fisher');
  await expect(page.locator('#contingency-odds-method')).toHaveCount(0);
  await expect(page.locator('#contingency-ratio-method')).toHaveCount(1);
});

test('comparisons with one group and of repeated measurements: intervals when asked for', async ({ page }) => {
  await open(page, 'groups');
  await pickColumn(page, 'outcome-variable', 'first');
  await pickColumn(page, 'group-variable', 'dose');
  await page.locator('#groups-goal input[value="control"]').check();
  await page.locator('#control-group').selectOption('placebo');
  await (await reveal(page, 'control-intervals')).check();
  await page.locator('#ttest-confidence').fill('0.9');
  await shot(page, 'groups-form');
  const control = await run(page, 'control');
  await expect(control.locator('th', { hasText: '90' })).toHaveCount(1);
  await control.scrollIntoViewIfNeeded();
  await shot(page, 'groups');
  if (process.env.SHOT_WIDTH) return;
  await page.locator('.analysis-picker-button:visible').first().click();
  await page.locator('.analysis-picker-panel:visible [data-section="repeated"]').first().click();
  await page.locator('#repeated-variables .column-list-options input').first().waitFor();
  const ids = await page.locator('#repeated-variables .column-list-options input').evaluateAll((boxes) => boxes.map((box) => box.value));
  await chooseColumns(page, 'repeated-variables', ids);
  await page.locator('#compare-by').selectOption('mean');
  await page.locator('#repeated-goal input[value="pairs"], #groups-goal input[value="pairs"]').first().check();
  await (await reveal(page, 'repeated-intervals')).check();
  await shot(page, 'repeated-form');
  const pairs = await run(page, 'pairs');
  await expect(pairs.locator('th', { hasText: '%' })).toHaveCount(1);
  await expect(pairs).toContainText('Bonferroni');
  await pairs.scrollIntoViewIfNeeded();
  await shot(page, 'repeated');
});

for (const section of ['ets', 'arima']) {
  test(`${section}: both bands of the residuals follow the level of the forecast`, async ({ page }) => {
    await open(page, section);
    await pickColumn(page, `${section}-value-variable`, 'first');
    const level = page.locator(`#${section}-level`);
    await expect(level).toHaveValue('0.95');
    await level.fill('0.8');
    await level.scrollIntoViewIfNeeded();
    await shot(page, section + '-form');
    await page.locator('.run-button').click();
    await expect(page.locator('.correlogram-plot-host svg')).toHaveCount(2, { timeout: 20000 });
    // The value of the upper dashed line, read off the axis: 1.28 / √n at 80 %, 1.96 / √n at 95 %.
    const limits = await page.locator('.correlogram-plot-host svg').evaluateAll((charts) => charts.map((svg) => {
      const middle = (element) => { const box = element.getBoundingClientRect(); return box.top + box.height / 2; };
      const at = [...svg.querySelectorAll('[aria-label="y-axis tick label"] text')].map((text) => [middle(text), Number(text.textContent.replace(String.fromCharCode(0x2212), '-'))]);
      const [[y1, v1], [y2, v2]] = [at[0], at.at(-1)];
      const top = Math.min(...[...svg.querySelectorAll('[stroke-dasharray] line, line[stroke-dasharray]')].map(middle));
      return v1 + ((top - y1) * (v2 - v1)) / (y2 - y1);
    }));
    for (const limit of limits) expect(Math.abs(limit - 1.2816 / Math.sqrt(rows.length))).toBeLessThan(0.02);
    await page.locator('.correlogram-plot-host').first().scrollIntoViewIfNeeded();
    await shot(page, section);
  });
}

test('the code of a result has the calculation of the intervals asked for', async ({ page }) => {
  await open(page, 'groups');
  await pickColumn(page, 'outcome-variable', 'first');
  await pickColumn(page, 'group-variable', 'dose');
  await page.locator('#groups-goal input[value="control"]').check();
  await page.locator('#control-group').selectOption('placebo');
  await (await reveal(page, 'control-intervals')).check();
  await run(page, 'control');
  await page.locator('.check-code-button').click();
  await expect(page.locator('.code-dialog')).toContainText('trt.vs.ctrl');
});

test('a scatter plot: a region with a share of one’s own', async ({ page }) => {
  await open(page, 'groups');
  await page.locator('.centre-view-switch [data-view="chart"]:visible').first().click();
  await page.locator('.chart-type-picker-button:visible, #centre-nav-picker button:visible').first().click();
  await page.locator('[data-section="scatter"]:visible').first().click();
  const share = page.locator('#chart-option-ellipseOwnLevel');
  await expect(page.locator('.chart-plot svg[role="img"]').first()).toBeVisible();
  await expect(share).toHaveCount(0);
  await (await reveal(page, 'chart-option-ellipseLevel')).selectOption('0.9');
  const drawn = () => page.locator('.chart-plot svg[role="img"]').first().evaluate((svg) => [...svg.querySelectorAll('path')].map((path) => path.getAttribute('d')).join());
  await expect(share).toHaveCount(0);
  const listed = await drawn();
  await page.locator('#chart-option-ellipseLevel').selectOption('own');
  await expect(share).toHaveValue('0.95');
  await share.fill('0.7');
  await share.press('Tab');
  await expect.poll(drawn).not.toBe(listed);
  await share.scrollIntoViewIfNeeded();
  await shot(page, 'ellipse');
});

test('linear regression: one level, also for the marginal means, and back again', async ({ page }) => {
  await open(page, 'regression');
  await pickColumn(page, 'outcome-variable', 'first');
  const choose = async (id, names) => { for (const name of names) await page.locator(`#${id} .column-list-options`).getByRole('checkbox', { name, exact: true }).check(); };
  await choose('predictor-variable', ['second', 'dose']);
  await page.locator('#regression-emm-enabled').check();
  await choose('regression-emm-variables', ['dose']);
  await expect(page.locator('.options-card .level-buttons')).toHaveCount(1);
  const field = page.locator('.number-field', { has: page.locator('#regression-confidence') });
  const seen = [];
  for (const level of ['95%', '99%', '95%']) {
    await field.getByRole('button', { name: level }).click();
    const table = await run(page, 'coefficients');
    await expect(table).toContainText(level);
    await expect(page.locator('.card-status-band')).toHaveCount(0);
    seen.push([await table.innerText(), await page.locator('.emm-summary-table tbody').innerText()]);
  }
  expect(seen[1][1]).not.toBe(seen[0][1]);
  expect(seen[2]).toEqual(seen[0]);
  await field.scrollIntoViewIfNeeded();
  await shot(page, 'regression');
  // The arrows of the comparisons are in the figure.
  const arrows = page.locator('.emm-means-chart svg [aria-label="arrow"] path');
  await expect(arrows).toHaveCount(0);
  await page.locator('.more-options > summary').click();
  await page.locator('#regression-emm-comparisons').check();
  await run(page, 'coefficients');
  await expect(arrows.first()).toBeAttached();
  await page.locator('.emm-means-chart').scrollIntoViewIfNeeded();
  await shot(page, 'emm-arrows');
});

test('paired answers: the change of every share with its interval, at the level chosen', async ({ page }) => {
  await open(page, 'contingency');
  await pickColumn(page, 'contingency-row-variable', 'healed');
  await pickColumn(page, 'contingency-column-variable', 'later');
  await page.locator('#contingency-test').selectOption('mcnemar');
  await page.locator('#contingency-confidence').fill('0.9');
  await shot(page, 'paired-form');
  const paired = await run(page, 'paired');
  await expect(paired.locator('th', { hasText: '90' })).toHaveCount(1);
  await expect(paired.locator('tbody tr')).toHaveCount(2);
  await expect(paired).toContainText('Tango');
  await paired.scrollIntoViewIfNeeded();
  await shot(page, 'paired');
});

test('groups: the differences of Games and Howell have intervals of the level chosen', async ({ page }) => {
  await open(page, 'groups');
  await pickColumn(page, 'outcome-variable', 'first');
  await pickColumn(page, 'group-variable', 'dose');
  await page.locator('#ttest-confidence').fill('0.9');
  const pairs = await run(page, 'pairs');
  await expect(pairs).toContainText('Games–Howell');
  await expect(pairs.locator('th', { hasText: '90' })).toHaveCount(1);
  await expect(pairs.locator('tbody tr').first()).toContainText(/\[.+,.+\]/);
  await pairs.scrollIntoViewIfNeeded();
  await shot(page, 'games-howell');
});
