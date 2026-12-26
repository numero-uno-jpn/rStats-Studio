// A formula written as text (components/fields/FormulaField.vue). `id`: glm-formula, cox-formula, …
export async function writeFormula(page, id, formula) {
  const details = page.locator('.model-text').filter({ has: page.locator(`#${id}`) });
  if ((await details.getAttribute('open')) === null) await details.locator('summary').click();
  await details.locator(`#${id}`).fill(formula);
  await details.locator('.model-use-text').click();
}
