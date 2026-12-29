import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';

// Editing a figure for a paper (components/FigureEditor.vue, docs/UI_SPECIFICATION.ja.md §84).
async function openEditor(page, { section = 'groups', example = '' } = {}) {
  await page.goto('/');
  await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  const button = page.locator('.analysis-picker-button:visible').first();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  await page.locator('.analysis-picker-panel:visible').first().locator(`[data-section="${section}"]`).click();
  if (example) {
    await page.locator('.analysis-preset-button').first().click();
    await page.locator(`[data-preset="${example}"]`).click();
  }
  await page.locator('.run-button').click();
  await expect(page.locator('.plot-chart-host[data-rendered] svg[role="img"]').first()).toBeVisible({ timeout: 20_000 });
  await page.locator('.plot-chart-menu-button').first().click();
  await page.getByRole('menuitem', { name: 'Edit' }).click();
  await expect(page.locator('.figure-editor-svg')).toBeVisible();
}
const drawing = (page) => page.locator('.figure-editor-svg');
const words = (page, text) => drawing(page).locator('text[data-edit]').filter({ hasText: text }).first();
const centre = async (locator) => { const box = await locator.boundingBox(); return [box.x + box.width / 2, box.y + box.height / 2]; };
async function drag(page, [x1, y1], [x2, y2]) {
  await page.mouse.move(x1, y1);
  await page.mouse.down();
  await page.mouse.move((x1 + x2) / 2, (y1 + y2) / 2);
  await page.mouse.move(x2, y2);
  await page.mouse.up();
}
async function savedSvg(page) {
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('[data-editor-save="svg"]').click()]);
  expect(download.suggestedFilename()).toMatch(/-edited\.svg$/);
  return readFile(await download.path(), 'utf8');
}

test('words are rewritten, styled and moved; a bracket is added; the saved figure has it all', async ({ page }) => {
  await openEditor(page);
  // A name of a group: rewritten, and in another size with the others of its axis.
  await words(page, 'Control').click();
  await page.locator('[data-editor-content]').fill('Placebo');
  await page.locator('[data-editor-size]').fill('16');
  await page.locator('[data-editor-size]').press('Enter');
  await expect(words(page, 'Placebo')).toHaveCSS('font-size', '16px');
  await expect(words(page, 'Treatment')).toHaveCSS('font-size', '16px');

  // The title of the axis, turned by 90°, follows the pointer.
  const title = words(page, 'Mean: Outcome score');
  const from = await centre(title);
  await drag(page, from, [from[0] + 20, from[1] - 30]);
  const to = await centre(title);
  expect(to[0] - from[0]).toBeCloseTo(20, 0);
  expect(to[1] - from[1]).toBeCloseTo(-30, 0);

  // A bracket from one group to the other, with its mark rewritten and one end moved.
  const [a, b] = [await centre(words(page, 'Placebo')), await centre(words(page, 'Treatment'))];
  const top = (await drawing(page).boundingBox()).y + 40;
  await page.locator('[data-tool="bracket"]').click();
  await drag(page, [a[0], top], [b[0], top]);
  const bracket = drawing(page).locator('[data-added="bracket"]');
  await expect(bracket.locator('text')).toHaveText('*');
  await page.locator('[data-editor-content]').fill('p < 0.001');
  await expect(bracket.locator('text')).toHaveText('p < 0.001');
  const before = await bracket.locator('[data-shape]').boundingBox();
  const end = await centre(page.locator('[data-end="1"]'));
  await drag(page, end, [end[0] - 40, end[1]]);
  expect(before.width - (await bracket.locator('[data-shape]').boundingBox()).width).toBeCloseTo(40, 0);

  const svg = await savedSvg(page);
  expect(svg).toContain('Placebo');
  expect(svg).toContain('p &lt; 0.001');
  expect(svg).toMatch(/width="170mm"/);
  expect(svg).not.toContain('Control');
  expect(svg).not.toMatch(/data-(edit|added|hit|points|layer)/);
  const [png] = await Promise.all([page.waitForEvent('download'), page.locator('[data-editor-save="png"]').click()]);
  // The width of the image, from its header: 170 mm at 300 dpi.
  expect((await readFile(await png.path())).readUInt32BE(16)).toBe(2008);

  // Saved: it closes without a question, and the figure of the analysis is as it was.
  await page.locator('[data-editor-close]').click();
  await expect(page.locator('.figure-editor')).toHaveCount(0);
  await expect(page.locator('.plot-chart-host svg').first()).toContainText('Control');
});

test('what shows the data stays where it is, and a layer is hidden as a whole', async ({ page }) => {
  await openEditor(page);
  const points = drawing(page).locator('g[aria-label="dot"]').first();
  // One near the bottom, away from the means.
  const low = await points.locator('circle').evaluateAll((all) => all.map((node, i) => [Number(node.getAttribute('cy')), i]).sort((x, y) => y[0] - x[0])[1][1]);
  const point = points.locator('circle').nth(low);
  const place = await point.boundingBox();
  await drag(page, await centre(point), [place.x + 60, place.y + 60]);
  expect(await point.boundingBox()).toEqual(place);
  await expect(page.locator('.figure-editor-note')).toContainText('cannot be moved');
  await expect(page.locator('[data-editor-content]')).toHaveCount(0);

  // A number of the axis: its looks only.
  await words(page, /^20$/).click();
  await expect(page.locator('.figure-editor-note')).toContainText('cannot be rewritten');
  await expect(page.locator('[data-editor-content]')).toHaveCount(0);
  await expect(page.locator('[data-editor-size]')).toBeVisible();

  const count = await points.locator('circle').count();
  await point.click();
  await page.locator('[data-editor-away]').click();
  await expect(points).toBeHidden();
  expect((await savedSvg(page)).match(/<circle/g).length).toBeLessThan(count);
  await page.locator('[data-editor-show]').click();
  await expect(points).toBeVisible();
});

test('undo, the keyboard alone, lining up, and a question before edits are lost', async ({ page }) => {
  await openEditor(page);
  const canvas = page.locator('.figure-editor-canvas');
  await page.locator('[data-tool="text"]').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-editor-content]')).toBeFocused();
  await page.keyboard.type('n = 12');
  await page.locator('[data-tool="arrow"]').focus();
  await page.keyboard.press('Enter');
  await expect(canvas).toBeFocused();
  const arrow = drawing(page).locator('[data-added="arrow"]');
  const points = await arrow.getAttribute('data-points');
  await page.keyboard.press('Shift+ArrowRight');
  expect(Number((await arrow.getAttribute('data-points')).split(' ')[0]) - Number(points.split(' ')[0])).toBe(10);
  await page.keyboard.press('Control+z');
  await expect(arrow).toHaveAttribute('data-points', points);
  await page.keyboard.press('Control+z');
  await expect(arrow).toHaveCount(0);
  await expect(words(page, 'n = 12')).toBeVisible();
  await page.locator('[data-editor-redo]').click();
  await expect(arrow).toHaveCount(1);

  // Two words on one line.
  await words(page, 'n = 12').click();
  await words(page, 'Treatment group').click({ modifiers: ['Shift'] });
  await page.locator('[data-align="left"]').click();
  const lefts = await Promise.all(['n = 12', 'Treatment group'].map(async (text) => (await words(page, text).boundingBox()).x));
  expect(Math.abs(lefts[0] - lefts[1])).toBeLessThan(1);

  await page.locator('[data-editor-close]').click();
  const question = page.locator('.app-dialog');
  await expect(question).toContainText('Close without saving');
  await question.getByRole('button', { name: 'Keep editing' }).click();
  await expect(page.locator('.figure-editor')).toBeVisible();
  await page.locator('[data-editor-close]').click();
  await question.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(page.locator('.figure-editor')).toHaveCount(0);
});

test('closing the dialog that saves for a paper gives the focus back to the menu', async ({ page }) => {
  await openEditor(page);
  await page.locator('[data-editor-close]').click();
  await expect(page.locator('.plot-chart-menu-button').first()).toBeFocused();
  await page.locator('.plot-chart-menu-button').first().click();
  await page.getByRole('menuitem', { name: 'Save for a paper' }).click();
  await expect(page.getByRole('dialog', { name: /Save the figure/ })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: /Save the figure/ })).toHaveCount(0);
  await expect(page.locator('.plot-chart-menu-button').first()).toBeFocused();
});

// The corners of the box around the chosen words, as the handles show them: top left, top right, bottom right, bottom left.
const corners = (page) => Promise.all([0, 1, 2, 3].map((i) => centre(page.locator(`[data-corner="${i}"]`))));
const angleField = (page) => page.locator('[data-editor-angle]');

test('words are turned with the round handle and resized at a corner; one drag is one step to undo', async ({ page }) => {
  await openEditor(page);
  // In the middle of the figure: at an edge the drawing would grow, and what is measured here would move.
  await page.locator('[data-tool="text"]').focus();
  await page.keyboard.press('Enter');
  await page.keyboard.type('Words of the trial');
  const title = words(page, /^(Words of the trial|Group)$/);
  await expect(angleField(page)).toHaveValue('0');
  const middle = await centre(title);
  // The handle stands above (or below) the words: taken to the right of them, a quarter of a turn.
  const [hx, hy] = await centre(page.locator('[data-turn]'));
  const away = Math.abs(hy - middle[1]);
  const above = hy < middle[1];
  const at = (angle) => { const a = (((above ? angle : angle + 180) - 90) * Math.PI) / 180; return [middle[0] + away * 2 * Math.cos(a), middle[1] + away * 2 * Math.sin(a)]; };
  await page.mouse.move(hx, hy);
  await page.mouse.down();
  await page.mouse.move(...at(20));
  await page.mouse.move(...at(41));
  await expect(page.locator('[data-reading]')).toHaveText('41°');
  await page.keyboard.down('Shift');
  await page.mouse.move(...at(40));
  await expect(page.locator('[data-reading]')).toHaveText('45°');
  await page.keyboard.up('Shift');
  await page.mouse.move(...at(-37));
  await page.mouse.up();
  await expect(page.locator('[data-reading]')).toHaveCount(0);
  await expect(angleField(page)).toHaveValue('-37');
  // It turned about its middle.
  const turned = await centre(title);
  expect(Math.hypot(turned[0] - middle[0], turned[1] - middle[1])).toBeLessThan(1.5);

  // A corner away from the words: larger, and the corner across stays, also of turned words.
  const before = await corners(page);
  const size = Number(await page.locator('[data-editor-size]').inputValue());
  const [from, held] = [before[1], before[3]];
  await drag(page, from, [from[0] + (from[0] - held[0]) * 0.5, from[1] + (from[1] - held[1]) * 0.5]);
  const larger = Number(await page.locator('[data-editor-size]').inputValue());
  expect(larger).toBeGreaterThan(size * 1.35);
  expect(larger).toBeLessThan(size * 1.65);
  const after = await corners(page);
  expect(Math.hypot(after[3][0] - held[0], after[3][1] - held[1])).toBeLessThan(3);

  await page.locator('[data-editor-undo]').click();
  await expect(page.locator('[data-editor-size]')).toHaveValue(String(size));
  await expect(angleField(page)).toHaveValue('-37');
  await page.locator('[data-editor-undo]').click();
  await expect(angleField(page)).toHaveValue('0');

  // Turned words are moved with the pointer, and keep their angle when they are rewritten.
  await angleField(page).fill('30');
  await angleField(page).press('Enter');
  const place = await centre(title);
  await drag(page, place, [place[0] + 40, place[1] - 25]);
  const moved = await centre(title);
  expect(moved[0] - place[0]).toBeCloseTo(40, 0);
  expect(moved[1] - place[1]).toBeCloseTo(-25, 0);
  await page.locator('[data-editor-content]').fill('Group');
  await expect(angleField(page)).toHaveValue('30');
});

test('the labels of an axis are turned together at their ticks, and nothing is cut off in the saved figure', async ({ page }) => {
  await openEditor(page);
  await words(page, 'Control').click();
  await page.locator('[data-editor-content]').fill('A group with a long name');
  await page.locator('[data-editor-content]').blur();
  const start = await drawing(page).getAttribute('viewBox');
  await angleField(page).fill('-60');
  await angleField(page).press('Enter');
  const labels = [words(page, 'A group with a long name'), words(page, /^Treatment$/)];
  for (const label of labels) await expect(label).toHaveAttribute('transform', /rotate\(-60\)/);
  // The end of each stands at its tick.
  const [long, short] = await Promise.all(labels.map((label) => label.boundingBox()));
  expect(Math.abs(long.y - short.y)).toBeLessThan(1.5);
  // The drawing has grown to hold the longer one, on the screen and in the files.
  const box = (await drawing(page).getAttribute('viewBox')).split(' ').map(Number);
  expect(box[3]).toBeGreaterThan(Number(start.split(' ')[3]));
  const sheet = await drawing(page).boundingBox();
  expect(long.y + long.height).toBeLessThanOrEqual(sheet.y + sheet.height + 0.5);
  expect(await savedSvg(page)).toContain(`viewBox="${box.join(' ')}"`);
  await page.locator('[data-editor-undo]').click();
  await expect(drawing(page)).toHaveAttribute('viewBox', start);

  // The name of the upright axis, made level.
  await words(page, 'Mean: Outcome score').click();
  await expect(angleField(page)).toHaveValue('-90');
  await angleField(page).fill('0');
  await angleField(page).press('Enter');
  const level = await words(page, 'Mean: Outcome score').boundingBox();
  expect(level.width).toBeGreaterThan(level.height * 3);
  expect(level.x).toBeGreaterThanOrEqual((await drawing(page).boundingBox()).x - 0.5);

  // Marks have no handles.
  await drawing(page).locator('g[aria-label="dot"] circle').first().click({ force: true });
  await expect(page.locator('[data-turn]')).toHaveCount(0);
});

test('the results written in a figure stay as they are; the names beside them can be rewritten', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  // Wide enough for the columns of numbers beside the plot.
  await page.setViewportSize({ width: 1800, height: 1000 });
  await openEditor(page, { section: 'meta', example: 'meta-builtin' });
  const interval = drawing(page).locator('.figure-value text').first();
  await interval.click();
  await expect(page.locator('.figure-editor-note')).toContainText('results written in the figure');
  await expect(page.locator('[data-editor-content]')).toHaveCount(0);
  const at = await centre(interval);
  await drag(page, at, [at[0] - 40, at[1] + 30]);
  expect((await centre(interval))[0]).toBeCloseTo(at[0], 0);
  await expect(page.locator('[data-editor-size]')).toBeVisible();
  await drawing(page).locator('.figure-name text').first().click();
  await page.locator('[data-editor-content]').fill('First study');
  await expect(words(page, 'First study')).toBeVisible();

  // The copied picture has the size of the saved one.
  await page.locator('[data-editor-copy]').click();
  await expect(page.locator('.app-toast[data-tone="success"]').filter({ hasText: /copied/i })).toBeVisible();
  const width = await page.evaluate(async () => {
    const [item] = await navigator.clipboard.read();
    return (await createImageBitmap(await item.getType('image/png'))).width;
  });
  expect(width).toBeGreaterThan(1990);
});

test('what is changed while a figure is being saved is not taken as saved', async ({ page }) => {
  await openEditor(page);
  // The picture is ready only when it is let go.
  await page.evaluate(() => {
    const own = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function toBlob(done, ...rest) { window.letGo = () => own.call(this, done, ...rest); };
  });
  const download = page.waitForEvent('download');
  await page.locator('[data-editor-save="png"]').click();
  await page.waitForFunction(() => window.letGo);
  await words(page, 'Control').click();
  await page.locator('[data-editor-content]').fill('Placebo');
  await page.evaluate(() => window.letGo());
  await download;
  await page.locator('[data-editor-close]').click();
  await expect(page.locator('.app-dialog[open]')).toBeVisible();
});
