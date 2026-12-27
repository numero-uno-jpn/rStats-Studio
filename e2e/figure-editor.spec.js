import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';

// Editing an enlarged figure for a paper (components/FigureEditor.vue, docs/UI_SPECIFICATION.ja.md §84).
async function openEditor(page) {
  await page.goto('/');
  await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  const button = page.locator('.analysis-picker-button:visible').first();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  await page.locator('.analysis-picker-panel:visible').first().locator('[data-section="ttests"]').click();
  await page.locator('.run-button').click();
  await expect(page.locator('.plot-chart-host[data-rendered] svg[role="img"]').first()).toBeVisible({ timeout: 20_000 });
  await page.locator('.plot-chart-menu-button').first().click();
  await page.getByRole('menuitem', { name: 'Enlarge' }).click();
  await page.locator('.plot-chart-edit').click();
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
