import { test, expect } from '@playwright/test';

async function setUiLocale(page, locale) {
  await page.locator('.settings-button').click();
  await page.locator('#settings-locale').selectOption(locale);
  await page.locator('.settings-dialog .button-primary').click();
  await expect(page.locator('.settings-dialog')).toBeHidden();
}

async function openTableOne(page) {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto('/rStats-Studio/');
  await page.locator('.centre-view-switch [data-view="table-one"]').click();
  await expect(page.locator('.table-one-builder')).toBeVisible();
}

// The table row whose heading is the text, or starts with it followed by a comma ("N" is only the N row).
const startsWith = (text) => new RegExp('^\\s*' + text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(,|$)');
const rowOf = (page, text) => page.locator('.table-one-table tbody tr').filter({ has: page.locator('th', { hasText: startsWith(text) }) });
const lines = (text) => text.split(/\r?\n/).map((line) => line.trimEnd());

test('Table 1: group, add the variables, and read the cells, tests and notes', async ({ page }) => {
  await openTableOne(page);
  await expect(page.locator('.table-one-builder')).toContainText('Add variables to make the table.');
  await page.locator('#table-one-grouping').selectOption({ label: 'Treatment group' });
  await page.locator('.table-one-builder').getByRole('button', { name: 'Add all' }).click();
  const table = page.locator('.table-one-table');
  await expect(table.locator('thead th')).toHaveText(['', 'Overall', 'Control', 'Treatment', 'p']);
  await expect(rowOf(page, 'N').locator('td')).toHaveText(['24', '12', '12', '']);
  await expect(rowOf(page, 'Age (years), mean (SD)').locator('td').first()).toHaveText(/^\d+\.\d \(\d+\.\d\)$/);
  await expect(rowOf(page, 'Age (years), mean (SD)').locator('td').last()).toHaveText(/^0\.\d{3}\*$/);
  await expect(page.locator('.table-one-notes')).toContainText("* Welch's t-test");
  await expect(page.locator('.table-one-notes')).toContainText("Chi-squared test ('N − 1')");

  // A median row: Brunner–Munzel for two groups, with its own mark.
  await page.locator('.table-one-target[data-column] .table-one-target-name', { hasText: 'Age (years)' }).click();
  await page.locator('.table-one-target-details').getByLabel('Summary').selectOption('median');
  await expect(rowOf(page, 'Age (years), median [Q1, Q3]').locator('td').first()).toHaveText(/^\d+(\.\d)? \[\d+(\.\d+)?, \d+(\.\d+)?\]$/);
  await expect(page.locator('.table-one-notes')).toContainText('Brunner–Munzel test');
  await expect(page.locator('.table-one-target-details').getByLabel('Test')).toContainText('Automatic (Brunner–Munzel test)');

  // SMD column and its pairs in the tooltip.
  await page.locator('.table-one-settings summary', { hasText: 'Display' }).click();
  await page.getByLabel('SMD (standardized mean difference)').check();
  await expect(table.locator('thead th').last()).toHaveText('SMD');
  await expect(rowOf(page, 'Outcome score').locator('td').last()).toHaveAttribute('title', /Control vs Treatment: \d/);
});

test('Table 1: copying and the settings kept for the dataset; the words follow the UI language', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await openTableOne(page);
  await page.locator('#table-one-grouping').selectOption({ label: 'Treatment group' });
  await page.locator('#table-one-add').selectOption({ label: 'Outcome score' });
  await page.locator('.table-one-builder').getByRole('button', { name: 'Copy (Markdown)' }).click();
  const markdown = await page.evaluate(() => navigator.clipboard.readText());
  expect(lines(markdown)[0]).toBe('|  | Overall | Control | Treatment | p |');
  expect(markdown).toContain('| Outcome score, mean (SD) |');
  await page.locator('.table-one-builder').getByRole('button', { name: 'Copy (spreadsheet)' }).click();
  expect(lines(await page.evaluate(() => navigator.clipboard.readText()))[0].split('\t')).toEqual(['', 'Overall', 'Control', 'Treatment', 'p']);

  // The settings outlive the view (the sample data get a new id on reload, so switch views instead).
  await page.locator('.centre-view-switch [data-view="overview"]').click();
  await expect(page.locator('.table-one-builder')).toHaveCount(0);
  await page.locator('.centre-view-switch [data-view="table-one"]').click();
  await expect(rowOf(page, 'Outcome score, mean (SD)')).toBeVisible();
  await setUiLocale(page, 'ja');
  await expect(page.locator('.table-one-table thead th').nth(1)).toHaveText('全体');
  await expect(rowOf(page, 'Outcome score, 平均 (SD)')).toBeVisible();
  await expect(page.locator('.table-one-notes')).toContainText('Welch の t 検定');
});

// The wizard: the dialog, one of its cards (by the beginning of its name), and whether a card is in view with its data
// and its choices at once.
const wizard = (page) => page.locator('dialog.table-one-wizard');
const cardOf = (page, name) => wizard(page).locator(`.wizard-card[data-card^="${name}"]`);
async function openWizard(page) {
  await page.locator('.table-one-wizard-open').click();
  await expect(wizard(page)).toBeVisible();
}
const next = (page) => wizard(page).locator('.table-one-wizard-next').click();

test('Table 1 wizard: each card shows the data and asks; the answer decides, not the shape; nothing changes until Apply', async ({ page }) => {
  await openTableOne(page);
  await page.locator('#table-one-grouping').selectOption({ label: 'Treatment group' });
  await page.locator('#table-one-add').selectOption({ label: 'Outcome score' });
  await page.locator('#table-one-add').selectOption({ label: 'Synthetic ordinal response category' });
  await openWizard(page);
  const dialog = wizard(page);
  await expect(dialog).toContainText('Step 1 of 4');
  // The table has rows already, so its choice about p-values is shown.
  await expect(dialog.getByRole('radio', { name: /^With p-values/ })).toBeChecked();
  await next(page);
  await expect(dialog.locator('#table-one-wizard-grouping')).toHaveValue(/.+/);
  await next(page);

  // The first card of a variable: histogram, numbers, what is seen, and the question. Nothing is chosen.
  const shape = cardOf(page, 'shape-');
  await expect(shape.locator('.plot-figure svg[role="img"]')).toHaveCount(1);
  await expect(shape.locator('.wizard-data-table tbody tr')).toHaveText([/Control\s*12\s*0/, /Treatment\s*12\s*0/]);
  await expect(shape.locator('.table-one-wizard-seen')).toContainText('n = 12 in the smallest group');
  await expect(shape.getByRole('radio')).toHaveCount(4);
  await expect(shape.getByRole('radio', { checked: true })).toHaveCount(0);
  await expect(dialog.locator('.wizard-card')).toHaveCount(1);
  // The other variable is defined as ordered, so its question counts as answered.
  await expect(dialog.locator('.table-one-wizard-unanswered')).toContainText('not answered yet: 1');
  await expect(dialog.locator('.table-one-skeleton tr.is-current th')).toHaveText('Outcome score, mean (SD)');

  // An answer brings the next card, with its own copy of the data, into view.
  await shape.getByRole('radio', { name: /^Skewed/ }).check();
  const result = cardOf(page, 'result-');
  await expect(result.getByRole('heading')).toHaveText('Outcome score: Shown as median [Q1, Q3]');
  await expect(result.locator('.plot-figure svg[role="img"]')).toHaveCount(1);
  await expect(result.locator('.table-one-wizard-test')).toHaveText('Test: Brunner–Munzel test');
  // The whole card, once it has come to rest: its data, the test and the way to another method.
  await expect(result).toBeInViewport({ ratio: 0.99 });
  await expect(shape).not.toBeInViewport({ ratio: 0.99 });
  await expect(result.locator('.table-one-wizard-other summary')).toBeInViewport();
  await expect(result).toBeFocused();
  await expect(dialog.locator('.table-one-skeleton tr.is-current td').last()).toHaveText('Brunner–Munzel test');
  await expect(result).not.toContainText(/p [=<]/);

  // Another answer on the first card replaces the card below it.
  await shape.getByRole('radio', { name: /^Roughly symmetric/ }).check();
  await expect(result).toHaveCount(1);
  await expect(result.getByRole('heading')).toHaveText('Outcome score: Shown as mean (SD)');
  await expect(result.locator('.table-one-wizard-test')).toHaveText("Test: Welch's t-test");
  await shape.getByLabel('I am not sure').check();
  await expect(result).toHaveCount(0);
  const pick = cardOf(page, 'pick-');
  await expect(pick.locator('.plot-figure svg[role="img"]')).toHaveCount(1);
  await expect(pick.locator('.wizard-data-table thead th')).toHaveText(['n', 'Missing', 'mean (SD)', 'median [Q1, Q3]']);
  await pick.getByLabel('median [Q1, Q3]').check();
  await expect(result.locator('.table-one-wizard-test')).toHaveText('Test: Brunner–Munzel test');
  await expect(dialog.locator('.table-one-wizard-unanswered')).toHaveCount(0);

  // A categorical variable: its order first, then the counts and the test.
  await next(page);
  await expect(dialog).toContainText('Step 4 of 4');
  await expect(cardOf(page, 'order-').locator('.plot-figure svg[role="img"]')).toHaveCount(1);
  await expect(cardOf(page, 'counts-').locator('.table-one-wizard-test')).toHaveText('Test: Cochran–Armitage trend test');

  // Cancel keeps the table as it was; Apply brings the answers in.
  await dialog.locator('.table-one-wizard-cancel').click();
  await expect(dialog).toBeHidden();
  await expect(page.locator('.table-one-table')).toContainText('Outcome score, mean (SD)');
  await openWizard(page);
  await next(page);
  await next(page);
  await cardOf(page, 'shape-').getByRole('radio', { name: /^Points on a scale/ }).check();
  await dialog.locator('.table-one-wizard-apply').click();
  await expect(dialog).toBeHidden();
  await expect(page.locator('.table-one-table')).toContainText('Outcome score, median [Q1, Q3]');
  await expect(page.locator('.table-one-notes')).toContainText('Brunner–Munzel test');
  // Opened again, the answer is still there.
  await openWizard(page);
  await next(page);
  await next(page);
  await expect(cardOf(page, 'shape-').getByRole('radio', { name: /^Points on a scale/ })).toBeChecked();
});

test('Table 1 wizard from an empty table: p-values are asked first; without them no test is asked about', async ({ page }) => {
  await openTableOne(page);
  await expect(page.locator('.table-one-wizard-open')).toHaveClass(/ui-button--primary/);
  await openWizard(page);
  const dialog = wizard(page);
  await expect(dialog).toContainText('Step 1 of 2');
  await expect(dialog.getByRole('radio', { checked: true })).toHaveCount(0);
  await expect(dialog.locator('.table-one-wizard-preview')).toHaveCount(0);
  await dialog.getByRole('radio', { name: /^No p-values/ }).check();
  await next(page);
  await dialog.locator('#table-one-wizard-grouping').selectOption({ label: 'Synthetic ordinal response category (3 values)' });
  await expect(dialog.locator('.table-one-wizard-preview')).toBeVisible();
  await expect(dialog.locator('.table-one-wizard-rows')).not.toContainText('Synthetic ordinal response category');
  await dialog.getByRole('checkbox', { name: /Age \(years\)/ }).check();
  await dialog.getByRole('checkbox', { name: /Event indicator/ }).check();
  // Three groups, but no step for their order and no p column.
  await expect(dialog).toContainText('Step 2 of 4');
  await expect(dialog.locator('.table-one-skeleton thead th')).toHaveText(['', 'Overall', 'Low', 'Medium', 'High']);
  await next(page);
  await cardOf(page, 'shape-').getByRole('radio', { name: /^Roughly symmetric/ }).check();
  await expect(cardOf(page, 'result-')).toBeVisible();
  await expect(dialog.locator('.table-one-wizard-test')).toHaveCount(0);
  await expect(dialog.locator('[data-choice="test"]')).toHaveCount(0);
  await next(page);
  await expect(cardOf(page, 'counts-').locator('.table-one-wizard-count-table tbody tr')).toHaveCount(2);
  await expect(dialog.locator('.table-one-wizard-test, .table-one-wizard-expected')).toHaveCount(0);
  await dialog.locator('.table-one-wizard-apply').click();
  await expect(page.locator('.table-one-table thead th')).toHaveText(['', 'Overall', 'Low', 'Medium', 'High']);
  await expect(page.locator('.table-one-targets > li')).toHaveCount(2);
  await expect(page.locator('.table-one-wizard-open')).toHaveClass(/ui-button--secondary/);
});

test('Table 1 wizard: applied without answers the rows stay as they are; no grouping means no tests', async ({ page }) => {
  await openTableOne(page);
  await openWizard(page);
  const dialog = wizard(page);
  await dialog.getByRole('radio', { name: /^With p-values/ }).check();
  await next(page);
  await dialog.getByRole('button', { name: 'Select all' }).click();
  await dialog.getByRole('button', { name: 'Clear' }).click();
  await expect(dialog).toContainText('Step 2 of 2');
  await dialog.getByRole('checkbox', { name: /Age \(years\)/ }).check();
  await next(page);
  await expect(cardOf(page, 'shape-').locator('.wizard-data-table tbody th')).toHaveText(['Overall']);
  await expect(dialog.locator('.table-one-wizard-unanswered')).toContainText('1');
  await dialog.locator('.table-one-wizard-apply').click();
  await expect(page.locator('.table-one-table')).toContainText('Age (years), mean (SD)');
});

test('Table 1 wizard: the order is asked only where it changes the test; other methods are a short list', async ({ page }) => {
  await openTableOne(page);
  await openWizard(page);
  const dialog = wizard(page);
  await dialog.getByRole('radio', { name: /^With p-values/ }).check();
  await next(page);
  await dialog.locator('#table-one-wizard-grouping').selectOption({ label: 'Synthetic ordinal response category (3 values)' });
  await dialog.getByRole('checkbox', { name: /Event indicator/ }).check();
  await expect(dialog).toContainText('Step 2 of 4');
  await next(page);
  // Three groups: their order is asked, their columns highlighted in the form of the table.
  await expect(dialog.getByRole('heading', { name: 'Groups: Synthetic ordinal response category' })).toBeVisible();
  await expect(cardOf(page, 'group').locator('.plot-figure svg[role="img"]')).toHaveCount(1);
  await expect(dialog.locator('.table-one-skeleton thead th.is-current')).toHaveText(['Low', 'Medium', 'High']);
  await dialog.getByLabel('No', { exact: true }).check();
  await next(page);
  // Two levels: no order question; the counts, the expected counts and one test.
  await expect(cardOf(page, 'order-')).toHaveCount(0);
  const counts = cardOf(page, 'counts-');
  await expect(counts.locator('.table-one-wizard-expected')).toContainText('expected count');
  await expect(counts.locator('.table-one-wizard-test')).toHaveText(/^Test: (Fisher's exact test|Chi-squared test \(no continuity correction\))$/);
  await counts.locator('summary').click();
  await expect(counts.locator('[data-choice="test"] option')).toHaveCount(3);
  await counts.locator('[data-choice="test"]').selectOption('none');
  await expect(counts.locator('.table-one-wizard-test')).toHaveText('Test: No test');
  await expect(dialog.locator('.table-one-skeleton tr.is-current td').last()).toHaveText('');
});

test('Table 1 wizard with the keyboard only; the arrow keys walk through the choices without losing the focus', async ({ page }) => {
  await openTableOne(page);
  await page.locator('#table-one-grouping').selectOption({ label: 'Treatment group' });
  await page.locator('#table-one-add').selectOption({ label: 'Outcome score' });
  await page.locator('.table-one-wizard-open').focus();
  await page.keyboard.press('Enter');
  const dialog = wizard(page);
  for (const at of [2, 3]) {
    await dialog.locator('.table-one-wizard-next').focus();
    await page.keyboard.press('Enter');
    await expect(dialog).toContainText(`Step ${at} of 3`);
  }
  const radios = cardOf(page, 'shape-').getByRole('radio');
  await page.keyboard.press('Tab');
  await expect(radios.nth(0)).toBeFocused();
  await page.keyboard.press('Space');
  await expect(cardOf(page, 'result-')).toBeFocused();
  await radios.nth(0).focus();
  await page.keyboard.press('ArrowDown');
  await expect(radios.nth(1)).toBeChecked();
  await expect(cardOf(page, 'result-')).toContainText('median [Q1, Q3]');
  await expect(radios.nth(1)).toBeFocused();
  await dialog.locator('.table-one-wizard-apply').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.table-one-table')).toContainText('Outcome score, median [Q1, Q3]');
});

// Drags a sortable handle onto another item with the mouse, in small steps (Pointer Events).
async function dragHandle(page, handle, target, { after = false } = {}) {
  const from = await handle.boundingBox();
  const to = await target.boundingBox();
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  const y = after ? to.y + to.height * 0.8 : to.y + to.height * 0.2;
  await page.mouse.move(from.x + from.width / 2, (from.y + y) / 2, { steps: 5 });
  await page.mouse.move(from.x + from.width / 2, y, { steps: 5 });
  await page.mouse.up();
}

test('Table 1: rows and levels are reordered by dragging the handle or with Alt+arrows, and the move is announced', async ({ page }) => {
  await openTableOne(page);
  await page.locator('#table-one-grouping').selectOption({ label: 'Treatment group' });
  for (const name of ['Age (years)', 'Outcome score', 'Follow-up (months)']) await page.locator('#table-one-add').selectOption({ label: name });
  const rows = page.locator('.table-one-targets .table-one-target-name');
  await expect(rows).toHaveText(['Age (years)', 'Outcome score', 'Follow-up (months)']);
  await expect(page.locator('.table-one-targets button[aria-label^="Move"]')).toHaveCount(0);
  // Drag the third row's handle above the first.
  const handles = page.locator('.table-one-targets > li > .sortable-handle');
  await dragHandle(page, handles.nth(2), page.locator('.table-one-targets > li').nth(0));
  await expect(rows).toHaveText(['Follow-up (months)', 'Age (years)', 'Outcome score']);
  await expect(page.locator('.table-one-table tbody th')).toHaveText(['N', 'Follow-up (months), mean (SD)', 'Age (years), mean (SD)', 'Outcome score, mean (SD)']);
  await expect(page.locator('.table-one-settings [aria-live="polite"]').filter({ hasText: 'moved' })).toHaveText('Follow-up (months): moved to position 1 of 3.');
  // Keyboard: Alt+↓ on the handle, the focus stays with the item.
  await page.getByRole('button', { name: 'Follow-up (months): drag to reorder' }).focus();
  await page.keyboard.press('Alt+ArrowDown');
  await expect(rows).toHaveText(['Age (years)', 'Follow-up (months)', 'Outcome score']);
  await expect(page.getByRole('button', { name: 'Follow-up (months): drag to reorder' })).toBeFocused();
  await page.keyboard.press('Alt+Home');
  await expect(rows).toHaveText(['Follow-up (months)', 'Age (years)', 'Outcome score']);
  // The grouping's levels: drag Treatment above Control, and the columns follow.
  const levels = page.locator('.table-one-level-list').first();
  await dragHandle(page, levels.locator('.sortable-handle').nth(1), levels.locator('li').nth(0));
  await expect(page.locator('.table-one-table thead th')).toHaveText(['', 'Overall', 'Treatment', 'Control', 'p']);
});

test.describe('on a phone', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test('Table 1: a row is reordered by dragging its handle with a finger', async ({ page }) => {
    await page.goto('/rStats-Studio/');
    await page.locator('.centre-view-switch [data-view="table-one"]:visible').first().click();
    await page.locator('#table-one-grouping').selectOption({ label: 'Treatment group' });
    for (const name of ['Age (years)', 'Outcome score']) await page.locator('#table-one-add').selectOption({ label: name });
    const rows = page.locator('.table-one-targets .table-one-target-name');
    await expect(rows).toHaveText(['Age (years)', 'Outcome score']);
    const handle = page.locator('.table-one-targets > li > .sortable-handle').nth(1);
    await handle.scrollIntoViewIfNeeded();
    const from = await handle.boundingBox();
    const to = await page.locator('.table-one-targets > li').nth(0).boundingBox();
    const client = await page.context().newCDPSession(page);
    const point = (x, y) => ({ touchPoints: [{ x, y, id: 1 }] });
    const x = from.x + from.width / 2;
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', ...point(x, from.y + from.height / 2) });
    for (let step = 1; step <= 8; step += 1) {
      const y = from.y + from.height / 2 + ((to.y + 4) - (from.y + from.height / 2)) * (step / 8);
      await client.send('Input.dispatchTouchEvent', { type: 'touchMove', ...point(x, y) });
    }
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect(rows).toHaveText(['Outcome score', 'Age (years)']);
  });
});

test('dragging near the edge of the pane scrolls it, so an item reaches a place that was out of view; Esc cancels', async ({ page }) => {
  await openTableOne(page);
  await page.setViewportSize({ width: 1280, height: 420 });
  for (const name of ['Age (years)', 'Outcome score', 'Follow-up (months)', 'Treatment group']) await page.locator('#table-one-add').selectOption({ label: name });
  const names = page.locator('.table-one-targets .table-one-target-name');
  const centre = page.locator('.centre-pane');
  const scrollTop = () => centre.evaluate((element) => element.scrollTop);
  const last = page.locator('.table-one-targets > li').nth(3);
  const first = page.locator('.table-one-targets > li').nth(0);
  // The first item at the bottom of the pane: the others are below what is visible.
  await first.evaluate((element) => {
    const pane = element.closest('.centre-pane');
    pane.scrollTop += element.getBoundingClientRect().bottom - pane.getBoundingClientRect().bottom + 4;
  });
  const pane = await centre.boundingBox();
  expect((await last.boundingBox()).y).toBeGreaterThan(pane.y + pane.height);
  const before = await scrollTop();
  const drag = async () => {
    const handle = await page.locator('.table-one-targets > li > .sortable-handle').nth(0).boundingBox();
    const x = handle.x + handle.width / 2;
    await page.mouse.move(x, handle.y + handle.height / 2);
    await page.mouse.down();
    await page.mouse.move(x, pane.y + pane.height - 2, { steps: 5 });
    // The pointer stays still: only the pane moves, and it stops at the end of the list.
    await expect.poll(async () => { const box = await last.boundingBox(); return box.y + box.height <= pane.y + pane.height + 1; }).toBe(true);
  };
  await drag();
  const stopped = await scrollTop();
  expect(stopped).toBeGreaterThan(before);
  await page.waitForTimeout(300);
  expect(Math.abs(await scrollTop() - stopped)).toBeLessThanOrEqual(1);
  await page.keyboard.press('Escape');
  await page.mouse.up();
  await expect(names).toHaveText(['Age (years)', 'Outcome score', 'Follow-up (months)', 'Treatment group']);
  await centre.evaluate((element, top) => { element.scrollTop = top; }, before);
  await drag();
  await page.mouse.up();
  await expect(names).toHaveText(['Outcome score', 'Follow-up (months)', 'Treatment group', 'Age (years)']);
});
