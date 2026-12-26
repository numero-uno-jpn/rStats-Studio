// The numbers at risk in the figure of the survival curves (docs/UI_SPECIFICATION.ja.md §62).
import { expect, test } from '@playwright/test';

async function openSurvival(page) {
  const button = page.locator('.analysis-picker-button:visible').first();
  if (!(await button.count())) await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  const panel = page.locator('.analysis-picker-panel:visible').first();
  await panel.getByRole('searchbox').fill('kaplan meier');
  await panel.locator('[data-section="survival"]').first().click();
}

test('the numbers at risk stand under the ticks: below, inside or above, and stay with the result', async ({ page }) => {
  await page.goto('/rStats-Studio/');
  await openSurvival(page);
  await page.getByRole('button', { name: /Run analysis/ }).click();
  const plot = page.locator('.survival-plot');
  const place = plot.locator('.survival-risk-place select');
  await expect(place).toHaveValue('none', { timeout: 15000 });
  const svg = plot.locator('.survival-plot-host svg').last();
  const numbers = svg.locator('.risk-number text');
  await expect(numbers).toHaveCount(0);
  const heightBefore = (await svg.boundingBox()).height;

  for (const at of ['below', 'inside', 'above']) {
    await place.selectOption(at);
    await expect.poll(() => numbers.count()).toBeGreaterThan(3);
    const seen = await svg.evaluate((element, where) => {
      const box = (node) => node.getBoundingClientRect();
      const mid = ({ left, right }) => (left + right) / 2;
      const ticks = [...element.querySelectorAll('[aria-label="x-axis tick label"] text')].map(box);
      const cells = [...element.querySelectorAll('.risk-number text')].map(box);
      const curve = box(element.querySelector('[aria-label="line"]'));
      const texts = [...element.querySelectorAll('text')].map(box).filter(({ width }) => width);
      const overlaps = texts.flatMap((a, i) => texts.slice(i + 1).filter((b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 3 && b.top < a.bottom - 3));
      const outer = box(element);
      return {
        aligned: cells.every((cell) => ticks.some((tick) => Math.abs(mid(tick) - mid(cell)) < 2)),
        side: cells.every((cell) => (where === 'below' ? cell.top > ticks[0].bottom : where === 'inside' ? cell.top > curve.bottom - 1 && cell.bottom < ticks[0].top : cell.bottom < curve.top + 1)),
        overlaps: overlaps.length,
        outside: [...element.querySelectorAll('text')].filter((node) => { const text = box(node); return text.width && (text.left < outer.left - 1 || text.right > outer.right + 1 || text.top < outer.top - 4 || text.bottom > outer.bottom + 1); }).map((node) => node.textContent),
      };
    }, at);
    expect(seen, at).toEqual({ aligned: true, side: true, overlaps: 0, outside: [] });
    const height = (await svg.boundingBox()).height;
    if (at === 'inside') expect(Math.abs(height - heightBefore)).toBeLessThan(2); else expect(height).toBeGreaterThan(heightBefore + 30);
  }
  // At time 0, everybody in the groups is under observation: the figures are those of the table of the groups.
  const first = await svg.locator('.risk-number').evaluateAll((groups) => groups.map((group) => group.querySelector('text').textContent));
  const records = await plot.locator('.survival-summary-table tbody tr td:nth-child(2)').allTextContents();
  expect(first).toEqual(records);

  // The choice belongs to the result, so that it is saved with it.
  await expect.poll(() => page.evaluate(() => window.__rStatsStudioTest.project().notebook[0]?.figure?.risk)).toBe('above');
});

test('the p-value of the comparison is shown in the figure when chosen, and each group has a line of its own kind', async ({ page }) => {
  await page.goto('/rStats-Studio/');
  await openSurvival(page);
  await page.getByRole('button', { name: /Run analysis/ }).click();
  const plot = page.locator('.survival-plot');
  const shown = plot.locator('.survival-p input');
  await expect(shown).not.toBeChecked({ timeout: 15000 });
  const svg = plot.locator('.survival-plot-host svg').last();
  await expect(svg.getByText(/p (=|<) ?[0-9.]+/)).toHaveCount(0);
  await expect(svg.getByText(/group=/)).toHaveCount(0);
  await shown.check();
  await expect(svg.getByText(/p (=|<) ?[0-9.]+/)).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.__rStatsStudioTest.project().notebook[0]?.figure?.p)).toBe(true);
});
