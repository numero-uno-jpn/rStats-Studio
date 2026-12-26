// A formula written as text in the model builder (components/ModelBuilder.vue). `id`: glm-formula, cox-formula, …
export async function writeFormula(page, id, formula) {
  await page.locator(`#${id}-open`).click();
  const dialog = page.locator('.model-builder');
  await dialog.locator('.model-ways button').nth(1).click();
  await dialog.locator(`#${id}`).fill(formula);
  await dialog.locator('.model-use').click();
  await dialog.waitFor({ state: 'detached' });
}
