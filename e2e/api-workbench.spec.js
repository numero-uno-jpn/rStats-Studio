import { test, expect } from '@playwright/test';

async function openApiWorkbench(page) {
  await page.goto('/rStats-Studio/');
  await page.locator('.nav-item').filter({ hasText: 'API Lab' }).click();
  await expect(page.getByRole('heading', { name: 'rStats.js API workbench' })).toBeVisible();
}

test('API workbench runs a direct formula against the current worksheet', async ({ page }) => {
  await openApiWorkbench(page);
  await page.getByRole('tab', { name: 'Formula / API call' }).click();
  await page.locator('.api-formula-editor textarea').fill('mean(Score)');
  await page.getByRole('button', { name: 'Run function' }).click();
  await expect(page.locator('.api-output').first()).toBeVisible();
  await expect(page.locator('.api-output').first()).not.toBeEmpty();
});

test('GUI formula and data bindings can feed a previous model into Formula mode', async ({ page }) => {
  await openApiWorkbench(page);
  await page.locator('.api-area-select select').selectOption('tests');
  await page.locator('.api-search input').fill('lm');
  await page.locator('.api-method:visible').getByText('lm', { exact:true }).click();

  const formulaArgument = page.locator('.api-argument-row').nth(0);
  await expect(formulaArgument.locator('textarea')).toBeVisible();
  await formulaArgument.locator('textarea').fill('Score ~ Age');
  const dataArgument = page.locator('.api-argument-row').nth(1);
  await expect(dataArgument.locator('select')).toHaveValue('data');
  await page.getByRole('button', { name:'Run function' }).click();
  await expect(page.locator('.api-output').first()).toBeVisible();
  await expect(page.locator('.api-error')).toHaveCount(0);

  await page.getByRole('tab', { name:'Formula / API call' }).click();
  await expect(page.locator('.api-formula-editor textarea')).toHaveValue(/lm\("Score ~ Age", data\)/);
  await page.locator('.api-formula-editor textarea').fill('confint(result)');
  await page.getByRole('button', { name:'Run function' }).click();
  await expect(page.locator('.api-output').first()).toBeVisible();
  await expect(page.locator('.api-error')).toHaveCount(0);
  await page.getByRole('tab', { name:'Guided GUI' }).click();
  await expect(page.locator('.api-method-heading h3')).toHaveText('confint');
  await expect(page.locator('.api-argument-row').first().locator('select')).toHaveValue('previous');
});


test('vector and matrix argument controls execute and preserve Formula values', async ({ page }) => {
  await openApiWorkbench(page);
  await page.locator('.api-area-select select').selectOption('descriptive');
  await page.locator('.api-search input').fill('mean');
  await page.locator('.api-method:visible').getByText('mean', { exact:true }).click();
  const vectorArgument = page.locator('.api-argument-row').first();
  await vectorArgument.locator('select').first().selectOption('vector');
  await vectorArgument.locator('textarea').fill('[1, 2, 3]');
  await page.getByRole('button', { name:'Run function' }).click();
  await expect(page.locator('.api-output').first()).toBeVisible();
  await expect(page.locator('.api-error')).toHaveCount(0);
  await page.getByRole('tab', { name:'Formula / API call' }).click();
  await expect(page.locator('.api-formula-editor textarea')).toHaveValue(/mean\(\[1, 2, 3\]\)/);
  await page.getByRole('tab', { name:'Guided GUI' }).click();
  await expect.poll(async () => JSON.parse(await page.locator('.api-argument-row').first().locator('textarea').inputValue())).toEqual([1, 2, 3]);

  await page.locator('.api-search input').fill('');
  await page.locator('.api-area-select select').selectOption('linalg');
  await page.locator('.api-search input').fill('det');
  await page.locator('.api-method:visible').getByText('det', { exact:true }).click();
  const matrixArgument = page.locator('.api-argument-row').first();
  await matrixArgument.locator('select').first().selectOption('matrix');
  await matrixArgument.locator('textarea').fill('[[1, 2], [3, 4]]');
  await page.getByRole('button', { name:'Run function' }).click();
  await expect(page.locator('.api-output').first()).toBeVisible();
  await expect(page.locator('.api-error')).toHaveCount(0);
  await page.getByRole('tab', { name:'Formula / API call' }).click();
  await expect(page.locator('.api-formula-editor textarea')).toHaveValue(/det\(\[\[1, 2\], \[3, 4\]\]\)/);
  await page.getByRole('tab', { name:'Guided GUI' }).click();
  await expect(matrixArgument.locator('select').first()).toHaveValue('json');
  await expect.poll(async () => JSON.parse(await matrixArgument.locator('textarea').inputValue())).toEqual([[1, 2], [3, 4]]);
});


test('Formula passes a nested fitted model directly into a downstream API call', async ({ page }) => {
  await openApiWorkbench(page);
  await page.getByRole('tab', { name: 'Formula / API call' }).click();
  await page.locator('.api-formula-editor textarea').fill('confint(lm("Score ~ Age", data))');
  await page.getByRole('button', { name: 'Run function' }).click();
  await expect(page.locator('.api-output').first()).toBeVisible();
  await expect(page.locator('.api-output').first()).not.toBeEmpty();
  await expect(page.locator('.api-error')).toHaveCount(0);
});

test('GUI and Formula modes preserve the selected function and arguments', async ({ page }) => {
  await openApiWorkbench(page);
  await page.getByRole('tab', { name: 'Formula / API call' }).click();
  const formula = page.locator('.api-formula-editor textarea');
  await expect(formula).toHaveValue('mean(Age)');
  await formula.fill('mean(Score)');
  await page.getByRole('tab', { name: 'Guided GUI' }).click();
  await expect(page.locator('.api-method-heading h3')).toHaveText('mean');
  await expect(page.locator('.api-argument-row select').last()).toHaveValue('Score');
  await page.getByRole('tab', { name: 'Formula / API call' }).click();
  await expect(page.locator('.api-formula-editor textarea')).toHaveValue('mean(Score)');
});

test('GUI preserves omitted optional positional arguments when switching to Formula mode', async ({ page }) => {
  await openApiWorkbench(page);
  await page.locator('.api-area-select select').selectOption('descriptive');
  await page.locator('.api-search input').fill('quantile');
  await page.locator('.api-method').filter({ hasText: /^quantile/ }).click();
  await expect(page.locator('.api-area-select select')).toHaveValue('descriptive');
  const optional = page.locator('.api-argument-row input[type="checkbox"]');
  await expect(optional.first()).toBeVisible();
  await expect(optional.first()).not.toBeChecked();
  await page.getByRole('tab', { name: 'Formula / API call' }).click();
  await expect(page.locator('.api-formula-editor textarea')).toHaveValue(/undefined/);
  await page.getByRole('tab', { name: 'Guided GUI' }).click();
  await expect(optional.first()).not.toBeChecked();
});

test('numeric API arguments use numeric controls and survive Formula round-trip', async ({ page }) => {
  await openApiWorkbench(page);
  await page.locator('.api-area-select select').selectOption('numerics');
  await page.locator('.api-search input').fill('integrate');
  await page.locator('.api-method').filter({ hasText: /^integrate/ }).click();
  const numbers = page.locator('.api-argument-row input[type="number"]');
  await expect(numbers).toHaveCount(2);
  await expect(numbers.nth(0)).toHaveValue('0');
  await expect(numbers.nth(1)).toHaveValue('1');
  await page.getByRole('tab', { name: 'Formula / API call' }).click();
  await expect(page.locator('.api-formula-editor textarea')).toHaveValue(/, 0, 1/);
  await page.getByRole('tab', { name: 'Guided GUI' }).click();
  await expect(page.locator('.api-argument-row input[type="number"]').nth(0)).toHaveValue('0');
  await expect(page.locator('.api-argument-row input[type="number"]').nth(1)).toHaveValue('1');
});

test('rest positional parameters round-trip and execute as repeated arguments', async ({ page }) => {
  await openApiWorkbench(page);
  await page.locator('.api-area-select select').selectOption('linalg');
  await page.locator('.api-search input').fill('cbind');
  await page.locator('.api-method').filter({ hasText: /^cbind/ }).click();
  const restRow = page.locator('.api-argument-row').filter({ hasText: 'Repeated positional arguments' });
  const restEditor = restRow.locator('textarea');
  await expect(restEditor).toBeVisible();
  await restEditor.fill('[[1, 2], [3, 4]]');
  await page.getByRole('tab', { name: 'Formula / API call' }).click();
  await expect(page.locator('.api-formula-editor textarea')).toHaveValue(/cbind\(\[1,\s*2\],\s*\[3,\s*4\]\)/);
  await page.getByRole('tab', { name: 'Guided GUI' }).click();
  const restored = page.locator('.api-argument-row').filter({ hasText: 'Repeated positional arguments' }).locator('textarea');
  expect(JSON.parse(await restored.inputValue())).toEqual([[1, 2], [3, 4]]);
  await page.getByRole('button', { name: 'Run function' }).click();
  await expect(page.locator('.api-output').first()).toBeVisible();
});

test('nested option controls expose child settings and update the raw options object', async ({ page }) => {
  await openApiWorkbench(page);
  await page.locator('.api-area-select select').selectOption('regression');
  await page.locator('.api-search input').fill('nls');
  await page.locator('.api-method').first().click();
  const control = page.locator('.api-option-field[data-option-key="control"]');
  await control.locator('[data-option-enabled="control"]').check();
  await expect(control.locator('.api-option-nested')).toBeVisible();
  await control.locator('.api-option-nested summary').click();
  const maxiterField = control.locator('.api-option-child[data-option-key="maxiter"]');
  await maxiterField.locator('[data-option-enabled="maxiter"]').check();
  const maxiter = maxiterField.locator('input[type="number"]');
  await expect(maxiter).toBeVisible();
  await maxiter.fill('200');
  await expect(page.locator('.api-options textarea')).toHaveValue(/"control"\s*:\s*\{\s*"maxiter"\s*:\s*200/);
  await page.getByRole('tab', { name: 'Formula / API call' }).click();
  await expect(page.locator('.api-formula-editor textarea')).toHaveValue(/"control":\{"maxiter":200\}/);
  await page.getByRole('tab', { name: 'Guided GUI' }).click();
  await expect(maxiter).toHaveValue('200');
});

test('clogit inline control exposes eps and iterMax', async ({ page }) => {
  await openApiWorkbench(page);
  await page.locator('.api-area-select select').selectOption('tests');
  await page.locator('.api-search input').fill('clogit');
  await page.locator('.api-method').filter({ hasText: /^clogit/ }).click();
  const control = page.locator('.api-option-field[data-option-key="control"]');
  await control.locator('[data-option-enabled="control"]').check();
  await control.locator('.api-option-nested summary').click();
  const eps = control.locator('.api-option-child[data-option-key="eps"]');
  const iterMax = control.locator('.api-option-child[data-option-key="iterMax"]');
  await eps.locator('[data-option-enabled="eps"]').check();
  await iterMax.locator('[data-option-enabled="iterMax"]').check();
  await expect(eps.locator('input[type="number"]')).toBeVisible();
  await expect(iterMax.locator('input[type="number"]')).toBeVisible();
});

test('coxme inline control exposes only iterMax', async ({ page }) => {
  await openApiWorkbench(page);
  await page.locator('.api-area-select select').selectOption('mixed');
  await page.locator('.api-search input').fill('coxme');
  await page.getByRole('button', { name: 'coxme Guided' }).click();
  const control = page.locator('.api-option-field[data-option-key="control"]');
  await control.locator('[data-option-enabled="control"]').check();
  await control.locator('.api-option-nested summary').click();
  const iterMax = control.locator('.api-option-child[data-option-key="iterMax"]');
  await iterMax.locator('[data-option-enabled="iterMax"]').check();
  await expect(iterMax.locator('input[type="number"]')).toBeVisible();
  await expect(control.locator('.api-option-child[data-option-key="eps"]')).toHaveCount(0);
});

test('factanal inline control exposes numeric arrays as typed list controls', async ({ page }) => {
  await openApiWorkbench(page);
  await page.locator('.api-area-select select').selectOption('tests');
  await page.locator('.api-search input').fill('factanal');
  await page.locator('.api-method').filter({ hasText: /^factanal/ }).click();
  const control = page.locator('.api-option-field[data-option-key="control"]');
  await control.locator('[data-option-enabled="control"]').check();
  await control.locator('.api-option-nested summary').click();
  const lower = control.locator('.api-option-child[data-option-key="lower"]');
  await lower.locator('[data-option-enabled="lower"]').check();
  await expect(lower.locator('input[type="number"]')).toBeVisible();
  const start = control.locator('.api-option-child[data-option-key="start"]');
  await start.locator('[data-option-enabled="start"]').check();
  await expect(start.locator('.api-array-editor')).toBeVisible();
  await expect(start.locator('input[type="number"]')).toHaveCount(0);
  await expect(start.locator('.api-array-add')).toBeVisible();
});

test('closed string aliases become selects while object unions remain JSON', async ({ page }) => {
  await openApiWorkbench(page);
  await page.locator('.api-area-select select').selectOption('tests');
  await page.locator('.api-search input').fill('tTest');
  await page.locator('.api-method:visible').getByText('tTest', { exact: true }).click();
  await expect(page.locator('.api-method-heading h3')).toHaveText('tTest');
  const alternativeField = page.locator('.api-option-field[data-option-key="alternative"]');
  await alternativeField.locator('[data-option-enabled="alternative"]').check();
  const alternative = alternativeField.locator('select');
  await expect(alternative).toBeVisible();
  await expect(alternative.locator('option')).toHaveText(['Use library default','two.sided','less','greater','two','l','g']);
  await page.locator('.api-search input').fill('glm');
  await page.locator('.api-method:visible').getByText('glm', { exact: true }).click();
  await expect(page.locator('.api-method-heading h3')).toHaveText('glm');
  const link = page.locator('.api-option-field[data-option-key="link"]');
  await link.locator('[data-option-enabled="link"]').check();
  const editor = link.locator('textarea');
  await expect(editor).toBeVisible();
  await editor.fill('{');
  await editor.dispatchEvent('change');
  await expect(page.locator('.api-error')).toContainText('Invalid JSON for option link');
  await editor.fill('"logit"');
  await editor.dispatchEvent('change');
  await expect(page.locator('.api-error')).toHaveCount(0);
  await expect.poll(async () => JSON.parse(await page.locator('.api-options textarea').inputValue())).toEqual({ link:'logit' });
  await page.getByRole('tab', { name:'Formula / API call' }).click();
  await expect(page.locator('.api-formula-editor textarea')).toHaveValue(/"link":"logit"/);
  await page.getByRole('tab', { name:'Guided GUI' }).click();
  await expect(editor).toHaveValue('"logit"');
});

test('Formula mode supports safe callbacks for numerical integration', async ({ page }) => {
  await openApiWorkbench(page);
  await page.getByRole('tab', { name: 'Formula / API call' }).click();
  await page.locator('.api-formula-editor textarea').fill('integrate(x => Math.exp(-x*x), 0, 1)');
  await page.getByRole('button', { name: 'Run function' }).click();
  await expect(page.locator('.api-output').first()).toBeVisible();
  await expect(page.locator('.api-output').first()).toContainText('0.746');
});

test('primitive numeric arrays use editable typed list controls and preserve Formula parity', async ({ page }) => {
  await openApiWorkbench(page);
  await page.locator('.api-area-select select').selectOption('tests');
  await page.locator('.api-search input').fill('factanal');
  await page.locator('.api-method').filter({ hasText: /^factanal/ }).click();
  const control = page.locator('.api-option-field[data-option-key="control"]');
  await control.locator('[data-option-enabled="control"]').check();
  await control.locator('.api-option-nested summary').click();
  const start = control.locator('.api-option-child[data-option-key="start"]');
  await start.locator('[data-option-enabled="start"]').check();
  await expect(start.locator('.api-array-editor')).toBeVisible();
  await start.locator('.api-array-add').click();
  await start.locator('input[type="number"]').last().fill('0.25');
  await expect.poll(async () => JSON.parse(await page.locator('.api-options textarea').inputValue())).toEqual({ control:{ start:[0.25] } });
  await page.getByRole('tab', { name: 'Formula / API call' }).click();
  await expect.poll(async () => page.locator('.api-formula-editor textarea').inputValue()).toContain('{"control":{"start":[0.25]}}');
  await page.getByRole('tab', { name: 'Guided GUI' }).click();
  await control.locator('.api-option-nested summary').click();
  const item = start.locator('input[type="number"]').last();
  await expect(item).toHaveValue('0.25');
  await item.fill('0.75');
  await expect.poll(async () => JSON.parse(await page.locator('.api-options textarea').inputValue())).toEqual({ control:{ start:[0.75] } });
  await item.fill('');
  await item.blur();
  await expect(item).toHaveValue('0.75');
  await expect.poll(async () => JSON.parse(await page.locator('.api-options textarea').inputValue())).toEqual({ control:{ start:[0.75] } });
  await page.getByRole('tab', { name: 'Formula / API call' }).click();
  await expect(page.locator('.api-formula-editor textarea')).toHaveValue(/"start":\[0.75\]/);
  await page.getByRole('tab', { name: 'Guided GUI' }).click();
  await control.locator('.api-option-nested summary').click();
  await expect(start.locator('input[type="number"]').last()).toHaveValue('0.75');
  await start.locator('.api-array-remove').last().click();
  await expect.poll(async () => JSON.parse(await page.locator('.api-options textarea').inputValue())).toEqual({ control:{ start:[] } });
});

test('literal-valued records use a key/value editor and preserve Formula parity', async ({ page }) => {
  await openApiWorkbench(page);
  await page.locator('.api-area-select select').selectOption('tests');
  await page.locator('.api-search input').fill('modelMatrix');
  await page.locator('.api-method:visible').getByText('modelMatrix', { exact:true }).click();
  const contrasts = page.locator('.api-option-field[data-option-key="contrasts"]');
  await contrasts.locator('[data-option-enabled="contrasts"]').check();
  await expect(contrasts.locator('.api-record-editor')).toBeVisible();
  await contrasts.locator('.api-array-add').click();
  const row = contrasts.locator('.api-record-item').last();
  await row.locator('input[type="text"]').fill('group');
  await row.locator('input[type="text"]').dispatchEvent('change');
  await expect(row.locator('select')).toHaveValue('contr.treatment');
  await expect.poll(async () => JSON.parse(await page.locator('.api-options textarea').inputValue())).toEqual({ contrasts:{ group:'contr.treatment' } });
  await page.getByRole('tab', { name:'Formula / API call' }).click();
  await expect.poll(async () => page.locator('.api-formula-editor textarea').inputValue()).toContain('{"contrasts":{"group":"contr.treatment"}}');
});


test('record option keys such as __proto__ remain ordinary own data properties', async ({ page }) => {
  await openApiWorkbench(page);
  await page.locator('.api-area-select select').selectOption('tests');
  await page.locator('.api-search input').fill('modelMatrix');
  await page.locator('.api-method:visible').getByText('modelMatrix', { exact:true }).click();
  const contrasts = page.locator('.api-option-field[data-option-key="contrasts"]');
  await contrasts.locator('[data-option-enabled="contrasts"]').check();
  await contrasts.locator('.api-array-add').click();
  const row = contrasts.locator('.api-record-item').last();
  await row.locator('input[type="text"]').fill('__proto__');
  await row.locator('input[type="text"]').dispatchEvent('change');
  await expect(row.locator('select')).toHaveValue('contr.treatment');
  const options = await page.locator('.api-options textarea').inputValue();
  const parsed = JSON.parse(options);
  expect(Object.hasOwn(parsed.contrasts, '__proto__')).toBe(true);
  expect(Object.getPrototypeOf(parsed.contrasts)).toBe(Object.prototype);
  expect(parsed.contrasts.__proto__).toBe('contr.treatment');
  await page.getByRole('tab', { name:'Formula / API call' }).click();
  await expect(page.locator('.api-formula-editor textarea')).toHaveValue(/"__proto__":"contr.treatment"/);
  await page.getByRole('tab', { name:'Guided GUI' }).click();
  await expect(page.locator('.api-error')).toHaveCount(0);
  const restoredText = await page.locator('.api-options textarea').inputValue();
  expect(restoredText).toContain('"contrasts"');
  const restored = JSON.parse(restoredText);
  expect(Object.hasOwn(restored.contrasts, '__proto__')).toBe(true);
  expect(restored.contrasts.__proto__).toBe('contr.treatment');
});

test('simple nullable and scalar-array option unions have lossless controls', async ({ page }) => {
  await openApiWorkbench(page);
  await page.locator('.api-area-select select').selectOption('tests');
  await page.locator('.api-search input').fill('powerTTest');
  await page.locator('.api-method').filter({ hasText: /^powerTTest/ }).click();

  const sampleSize = page.locator('.api-option-field[data-option-key="n"]');
  await sampleSize.locator('[data-option-enabled="n"]').check();
  const sampleSizeKind = sampleSize.locator('select');
  await expect(sampleSizeKind).toHaveValue('null');
  await sampleSizeKind.selectOption('number');
  await sampleSize.locator('input[type="number"]').fill('20');
  await expect.poll(async () => JSON.parse(await page.locator('.api-options textarea').inputValue())).toEqual({ n:20 });
  const alternative = page.locator('.api-option-field[data-option-key="alternative"]');
  await alternative.locator('[data-option-enabled="alternative"]').check();
  const alternativeInput = alternative.locator('input[list]');
  await expect(alternativeInput).toBeVisible();
  await expect(alternative.locator('datalist option')).toHaveCount(2);
  await alternativeInput.fill('custom-method');
  await expect.poll(async () => JSON.parse(await page.locator('.api-options textarea').inputValue())).toEqual({ n:20, alternative:'custom-method' });

  await page.locator('.api-search input').fill('poissonTest');
  await page.locator('.api-method').filter({ hasText: /^poissonTest/ }).click();
  const total = page.locator('.api-option-field[data-option-key="T"]');
  await total.locator('[data-option-enabled="T"]').check();
  const totalKind = total.locator('select');
  await expect(totalKind).toHaveValue('number');
  await totalKind.selectOption('array');
  await expect(total.locator('.api-array-editor')).toBeVisible();
  await total.locator('.api-array-add').click();
  await total.locator('input[type="number"]').last().fill('24');
  await expect.poll(async () => JSON.parse(await page.locator('.api-options textarea').inputValue())).toEqual({ T:[24] });
  await page.getByRole('tab', { name:'Formula / API call' }).click();
  await expect(page.locator('.api-formula-editor textarea')).toHaveValue(/"T":\[24\]/);
});

test('poissonTest accepts scalar and vector totals through the engine', async ({ page }) => {
  await openApiWorkbench(page);
  await page.getByRole('tab', { name:'Formula / API call' }).click();
  await page.locator('.api-formula-editor textarea').fill('poissonTest([11, 23], { T: [800, 3011] })');
  await page.getByRole('button', { name:'Run function' }).click();
  await expect(page.locator('.api-output').first()).toBeVisible();
  await expect(page.locator('.api-error')).toHaveCount(0);
});


test('numeric literal unions preserve numeric values in the typed select', async ({ page }) => {
  await openApiWorkbench(page);
  await page.locator('.api-area-select select').selectOption('regression');
  await page.locator('.api-search input').fill('psiHuber');
  await page.locator('.api-method').filter({ hasText: /^psiHuber/ }).first().click();
  const deriv = page.locator('.api-option-field[data-option-key="deriv"]');
  await deriv.locator('[data-option-enabled="deriv"]').check();
  const select = deriv.locator('select');
  await expect(select.locator('option')).toHaveText(['Use library default','0','1']);
  await select.selectOption('1');
  await expect.poll(async () => JSON.parse(await page.locator('.api-options textarea').inputValue())).toEqual({ deriv:1 });
});

test('boolean-or-vector options preserve the selected primitive branch', async ({ page }) => {
  await openApiWorkbench(page);
  await page.locator('.api-search input').fill('');
  await page.locator('.api-area-select select').selectOption('linalg');
  await page.locator('.api-search input').fill('prcomp');
  await page.locator('.api-method').filter({ hasText: /^prcomp/ }).click();
  const center = page.locator('.api-option-field[data-option-key="center"]');
  await center.locator('[data-option-enabled="center"]').check();
  const branch = center.locator('select').first();
  await expect(branch).toHaveValue('boolean');
  await branch.selectOption('array');
  await expect(center.locator('.api-array-editor')).toBeVisible();
  await center.locator('.api-array-add').click();
  await center.locator('input[type="number"]').last().fill('0.5');
  await expect.poll(async () => JSON.parse(await page.locator('.api-options textarea').inputValue())).toEqual({ center:[0.5] });
});


test('invalid options JSON can be corrected without leaving a stale error', async ({ page }) => {
  await openApiWorkbench(page);
  const options = page.locator('.api-options textarea');
  await options.fill('{"mu":');
  await page.getByRole('button', { name:'Run function' }).click();
  await expect(page.locator('.api-error')).toContainText('Invalid options JSON');
  await options.fill('{"mu":0}');
  await expect(page.locator('.api-error')).toHaveCount(0);
  await expect.poll(async () => JSON.parse(await options.inputValue())).toEqual({ mu:0 });
});


test('null, false, and zero option values survive Formula round-trip', async ({ page }) => {
  await openApiWorkbench(page);
  await page.locator('.api-area-select select').selectOption('tests');
  await page.locator('.api-search input').fill('pwrTTest');
  await page.locator('.api-method').filter({ hasText: /^pwrTTest/ }).first().click();

  const sampleSize = page.locator('.api-option-field[data-option-key="n"]');
  await sampleSize.locator('[data-option-enabled="n"]').check();
  await expect(sampleSize.locator('select')).toHaveValue('null');
  const effectSize = page.locator('.api-option-field[data-option-key="d"]');
  await effectSize.locator('[data-option-enabled="d"]').check();
  await effectSize.locator('select').first().selectOption('number');
  await effectSize.locator('input[type="number"]').fill('0');
  await expect.poll(async () => JSON.parse(await page.locator('.api-options textarea').inputValue())).toEqual({ n:null, d:0 });

  await page.getByRole('tab', { name:'Formula / API call' }).click();
  await expect(page.locator('.api-formula-editor textarea')).toHaveValue(/"n":null/);
  await expect(page.locator('.api-formula-editor textarea')).toHaveValue(/"d":0/);
  await page.getByRole('tab', { name:'Guided GUI' }).click();
  await expect.poll(async () => JSON.parse(await page.locator('.api-options textarea').inputValue())).toEqual({ n:null, d:0 });

  await page.locator('.api-search input').fill('');
  await page.locator('.api-area-select select').selectOption('linalg');
  await page.locator('.api-search input').fill('prcomp');
  await page.locator('.api-method').filter({ hasText: /^prcomp/ }).click();
  const center = page.locator('.api-option-field[data-option-key="center"]');
  await center.locator('[data-option-enabled="center"]').check();
  await center.locator('select').first().selectOption('boolean');
  await expect(center.locator('select')).toHaveCount(2);
  await center.locator('select').last().selectOption('false');
  await expect.poll(async () => JSON.parse(await page.locator('.api-options textarea').inputValue())).toEqual({ center:false });
  await page.getByRole('tab', { name:'Formula / API call' }).click();
  await expect(page.locator('.api-formula-editor textarea')).toHaveValue(/"center":false/);
  await page.getByRole('tab', { name:'Guided GUI' }).click();
  await expect.poll(async () => JSON.parse(await page.locator('.api-options textarea').inputValue())).toEqual({ center:false });
});


test('effect-size aliases preserve number, null, and named string alternatives', async ({ page }) => {
  await openApiWorkbench(page);
  await page.locator('.api-area-select select').selectOption('tests');
  await page.locator('.api-search input').fill('pwrTTest');
  await page.locator('.api-method').filter({ hasText: /^pwrTTest/ }).first().click();
  const effectSize = page.locator('.api-option-field[data-option-key="d"]');
  await effectSize.locator('[data-option-enabled="d"]').check();
  const branch = effectSize.locator('select').first();
  await expect(branch).toHaveValue('null');
  await branch.selectOption('string');
  const textInput = effectSize.locator('input[list]');
  await expect(effectSize.locator('datalist option')).toHaveCount(3);
  await textInput.fill('medium');
  await expect.poll(async () => JSON.parse(await page.locator('.api-options textarea').inputValue())).toEqual({ d:'medium' });
  await branch.selectOption('number');
  await effectSize.locator('input[type="number"]').fill('0.5');
  await expect.poll(async () => JSON.parse(await page.locator('.api-options textarea').inputValue())).toEqual({ d:0.5 });
});


test('closed string aliases can be edited as a scalar or string array', async ({ page }) => {
  await openApiWorkbench(page);
  await page.locator('.api-area-select select').selectOption('emmeans');
  await page.locator('.api-search input').fill('contrast');
  await page.locator('.api-method').filter({ hasText: /^contrast/ }).first().click();
  const interaction = page.locator('.api-option-field[data-option-key="interaction"]');
  await interaction.locator('[data-option-enabled="interaction"]').check();
  const branch = interaction.locator('select').first();
  await branch.selectOption('array');
  await expect(interaction.locator('.api-array-editor')).toBeVisible();
  await interaction.locator('.api-array-add').click();
  await interaction.locator('input[type="text"]').last().fill('pairwise');
  await expect.poll(async () => JSON.parse(await page.locator('.api-options textarea').inputValue())).toEqual({ interaction:['pairwise'] });
  await page.getByRole('tab', { name:'Formula / API call' }).click();
  await expect(page.locator('.api-formula-editor textarea')).toHaveValue(/"interaction":\["pairwise"\]/);
  await page.getByRole('tab', { name:'Guided GUI' }).click();
  await expect.poll(async () => JSON.parse(await page.locator('.api-options textarea').inputValue())).toEqual({ interaction:['pairwise'] });
});


test('API Workbench selects an overload-specific argument schema', async ({ page }) => {
  await openApiWorkbench(page);
  await page.locator('.api-area-select select').selectOption('tests');
  await page.locator('.api-search input').fill('tTest');
  await page.locator('.api-method:visible').getByText('tTest', { exact:true }).click();
  await expect(page.locator('.api-area-select select')).toHaveValue('tests');
  const overload = page.locator('.api-overload-picker select');
  await expect(overload.locator('option')).toHaveCount(2);
  await expect(page.locator('.api-argument-row').first()).toContainText('x');
  await overload.selectOption({ value:'1' });
  await expect(overload).toHaveValue('1');
  await expect(page.locator('.api-argument-row').nth(0)).toContainText('formula');
  await expect(page.locator('.api-argument-row').nth(1)).toContainText('data');
  await expect(page.locator('.api-argument-row').nth(1).locator('input[type="checkbox"]')).toHaveCount(0);

  await page.getByRole('tab', { name:'Formula / API call' }).click();
  await page.locator('.api-formula-editor textarea').fill('tTest("Score ~ Group", data)');
  await page.getByRole('tab', { name:'Guided GUI' }).click();
  await expect(overload).toHaveValue('1');
  await expect(page.locator('.api-argument-row').nth(0)).toContainText('formula');
  await expect(page.locator('.api-argument-row').nth(1)).toContainText('data');
});


test('API Workbench uploads file bytes, displays declaration examples, and translates Portuguese', async ({ page }) => {
  await openApiWorkbench(page);
  await page.locator('#locale-select').selectOption('pt-BR');
  await expect(page.getByRole('heading', { name: 'Área de trabalho da API rStats.js' })).toBeVisible();
  await expect(page.locator('.api-search span')).toHaveText('Buscar funções');

  await page.locator('.api-area-select select').selectOption('io');
  await page.locator('.api-search input').fill('readCsv');
  await page.locator('.api-method').filter({ hasText: /^readCsv/ }).first().click();
  await expect(page.locator('.api-method-heading h3')).toHaveText('readCsv');

  const documentation = page.locator('.api-declaration-doc');
  await expect(documentation).toBeVisible();
  await expect(documentation.locator('summary')).toHaveText('Documentação da declaração');
  await documentation.locator('summary').click();
  await expect(documentation.locator('pre')).toContainText('@example');

  const fileInput = page.locator('.api-argument-row').first().locator('input[type="file"]');
  await expect(fileInput).toBeVisible();
  await fileInput.setInputFiles({
    name: 'api-workbench-fixture.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from('subject,score\\nS01,12.5\\nS02,42\\n', 'utf8'),
  });
  await page.locator('.api-run').click();
  await expect(page.locator('.api-error')).toHaveCount(0);
  const rawResult = page.locator('.api-result details');
  await rawResult.locator('summary').click();
  await expect(rawResult.locator('pre')).toContainText('42');
});

test('API Workbench keeps duplicate export names bound to the selected entry point', async ({ page }) => {
  await openApiWorkbench(page);
  await page.locator('.api-search input').fill('setWarningHandler');
  const area = page.locator('.api-area-select select');
  await expect(area.locator('option')).toHaveCount(3);
  await area.selectOption('mixed');
  await expect(page.locator('.api-method')).toHaveCount(1);
  await page.locator('.api-method').filter({ hasText: /^setWarningHandler/ }).click();
  await expect(page.locator('.api-method-heading .api-eyebrow')).toHaveText('Mixed and ordinal models');
});
