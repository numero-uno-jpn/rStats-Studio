import { test, expect } from '@playwright/test';

async function setUiLocale(page, locale) {
  await page.locator('.settings-button').click();
  await page.locator('#settings-locale').selectOption(locale);
  await page.locator('.settings-dialog .button-primary').click();
  await expect(page.locator('.settings-dialog')).toBeHidden();
}


// Areas (data, API Lab) are switched in the header; analyses are chosen in the analysis picker panel.
async function openAnalysisPicker(page) {
  const button = page.locator('.analysis-picker-button:visible').first();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  return page.locator('.analysis-picker-panel:visible').first();
}

async function searchAnalyses(page, term) {
  const panel = await openAnalysisPicker(page);
  await panel.getByRole('searchbox').fill(term);
}

async function selectAnalysis(page, section) {
  if (['data', 'api-lab'].includes(section)) {
    await page.locator('.view-switch [data-view="' + section + '"]').click();
    return;
  }
  const panel = await openAnalysisPicker(page);
  await panel.locator('[data-section="' + section + '"]').click();
}

async function expectDocumentFitsViewport(page, label) {
  const metrics = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
    offenders: [...document.querySelectorAll('body *')].map((element) => {
      const rect = element.getBoundingClientRect();
      return {
        tag: element.tagName,
        className: typeof element.className === 'string' ? element.className : '',
        right: Math.round(rect.right),
        width: Math.round(rect.width),
      };
    }).filter((item) => item.width > 0 && item.right > window.innerWidth + 1).slice(0, 8),
  }));
  expect(metrics.document, label + ': ' + JSON.stringify(metrics.offenders)).toBeLessThanOrEqual(metrics.viewport);
  expect(metrics.body, label + ': ' + JSON.stringify(metrics.offenders)).toBeLessThanOrEqual(metrics.viewport);
}

test('Phase 7 sustained worksheet edits, chart refresh and responsive Notebook editing', async ({ page }) => {
  test.setTimeout(120000);
  await page.goto('/rStats-Studio/');
  await setUiLocale(page, 'en');

  const headers = Array.from({ length: 12 }, (_, index) => 'measure_' + String(index + 1).padStart(2, '0'));
  const rows = [headers.join(',')];
  for (let row = 0; row < 2500; row += 1) {
    rows.push(headers.map((_, column) => String(((row + 1) * (column + 3)) % 997 + column)).join(','));
  }

  const startedAt = Date.now();
  await page.locator('input[type="file"]').first().setInputFiles({
    name: 'phase7-performance.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(rows.join('\n'), 'utf8'),
  });
  const importDialog = page.getByRole('dialog');
  await expect(importDialog).toBeVisible();
  await importDialog.getByRole('button', { name: 'Import data' }).click();
  const workspace = page.locator('.workspace-card').first();
  await expect(workspace).toContainText('2500 rows', { timeout: 30000 });

  const chart = page.locator('.chart-builder');
  await expect(chart).toHaveAttribute('data-chart-status', 'ready', { timeout: 30000 });
  await expect(chart.locator('svg')).toBeVisible();

  for (let edit = 1; edit <= 3; edit += 1) {
    await page.getByRole('button', { name: /Add row/ }).click();
    await expect(workspace).toContainText((2500 + edit) + ' rows');
    await expect(chart).toHaveAttribute('data-chart-status', 'ready', { timeout: 30000 });
  }
  const chartType = chart.locator('.chart-controls select').first();
  await chartType.selectOption('scatter');
  await expect(chart).toHaveAttribute('data-chart-status', 'ready', { timeout: 30000 });
  await expect(chart.locator('svg')).toBeVisible();
  await chartType.selectOption('histogram');
  await expect(chart).toHaveAttribute('data-chart-status', 'ready', { timeout: 30000 });

  const widths = [360, 390, 768, 1024, 1280];
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    await expectDocumentFitsViewport(page, 'data/chart workspace at ' + width + 'px');
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await searchAnalyses(page, 'summary');
  await selectAnalysis(page, 'descriptives');
  await page.locator('.run-button').click();
  const notebook = page.locator('#research-notebook');
  await expect.poll(() => notebook.locator('.notebook-latest').count(), { timeout: 30000 }).toBe(1);
  const notebookToggle = page.locator('.notebook-mobile-toggle');
  await notebookToggle.click();
  await expect(notebook).toHaveClass(/notebook-open/);
  await expect(notebook.locator('.notebook-block').first()).toBeVisible({ timeout: 30000 });
  const comment = notebook.locator('.notebook-editor textarea');
  await expect(comment).toBeVisible();
  await comment.fill('Phase 7 responsive Notebook editing smoke test.');

  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    await expectDocumentFitsViewport(page, 'analysis and Notebook at ' + width + 'px');
    const analysisColumns = await page.locator('.analysis-layout').evaluate((element) => getComputedStyle(element).gridTemplateColumns.split(' ').length);
    expect(analysisColumns, 'analysis panels should stack at ' + width + 'px').toBe(width <= 1100 ? 1 : 2);
    if (width <= 1180) {
      const toggle = page.locator('.notebook-mobile-toggle');
      if (await toggle.getAttribute('aria-expanded') !== 'true') await toggle.click();
      await expect(notebook).toHaveClass(/notebook-open/);
      await expect(notebook.locator('.notebook-editor textarea')).toHaveValue('Phase 7 responsive Notebook editing smoke test.');
      await page.keyboard.press('Escape');
      await expect(notebook).not.toHaveClass(/notebook-open/);
    } else {
      await expect(notebook).toBeVisible();
      await expect(notebook.locator('.notebook-editor textarea')).toHaveValue('Phase 7 responsive Notebook editing smoke test.');
    }
  }

  expect(Date.now() - startedAt, 'large import, repeated edits, chart refresh and Notebook interaction').toBeLessThan(90000);
});
