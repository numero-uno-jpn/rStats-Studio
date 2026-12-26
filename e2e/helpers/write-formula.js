// What can be added to a model, and its formula, are folded at first.
export async function openModelMore(page) {
  const more = page.locator('.model-more');
  if ((await more.getAttribute('open')) === null) await more.locator(':scope > summary').click();
}
// A formula written as text (components/fields/FormulaField.vue). `id`: glm-formula, cox-formula, …
export async function writeFormula(page, id, formula) {
  await openModelMore(page);
  const details = page.locator('.model-text').filter({ has: page.locator(`#${id}`) });
  if ((await details.getAttribute('open')) === null) await details.locator('summary').click();
  await details.locator(`#${id}`).fill(formula);
  await details.locator('.model-use-text').click();
}
