import { test, expect } from '@playwright/test';

// "Load example" is at the same place on every screen, and the data beside an analysis of typed values are dimmed (§60).
async function openAnalysis(page, section, words = section.replace('rs:', '')) {
  const button = page.locator('.analysis-picker-button:visible').first();
  if (!(await button.count())) await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  const panel = page.locator('.analysis-picker-panel:visible').first();
  await panel.getByRole('searchbox').fill(words);
  await panel.locator(`[data-section="${section}"]`).first().click();
}

for (const width of [1400, 390]) {
  test(`the button ends at the right edge, at one height, whatever the name of the analysis (${width} px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/rStats-Studio/');
    const place = async (card) => {
      const button = page.locator('.analysis-preset-button:visible');
      await expect(button).toBeVisible();
      return button.evaluate((element, selector) => {
        const [own, box] = [element.getBoundingClientRect(), element.closest(selector)];
        const outer = box.getBoundingClientRect();
        return { right: Math.round(outer.right - parseFloat(getComputedStyle(box).paddingRight) - own.right), top: Math.round(own.top - outer.top) };
      }, card);
    };
    const places = [];
    for (const [section, words] of [['ttests', 't-test'], ['rs:twoSampleProportionEquivalence'], ['glm', 'Generalized linear model']]) { await openAnalysis(page, section, words); places.push(await place('.options-card')); }
    await page.getByRole('tab', { name: 'Direct input' }).click();
    places.push(await place('.options-card'));
    for (const at of places) expect(at).toEqual({ right: 0, top: places[0].top });
    await page.locator('.centre-view-switch [data-view="chart"]:visible').first().click();
    expect((await place('.chart-builder')).right).toBe(0);
  });
}

test('typed values only: the data are dimmed and cannot be used until another analysis, or a column, is chosen', async ({ page }) => {
  await page.goto('/rStats-Studio/');
  const sheet = page.locator('.left-panel-sheet');
  await openAnalysis(page, 'rs:powerTTest');
  await expect(page.locator('.data-unused-note')).toContainText('does not use the data');
  await expect(sheet).toHaveAttribute('inert', '');
  await expect(page.getByRole('tab', { name: 'Direct input' })).toBeEnabled();
  await page.locator('.centre-view-switch [data-view="chart"]').click();
  await expect(sheet).not.toHaveAttribute('inert', '');
  await openAnalysis(page, 'ttests', 't-test');
  await expect(page.locator('.data-unused-note')).toHaveCount(0);
  await expect(sheet).not.toHaveAttribute('inert', '');
});
