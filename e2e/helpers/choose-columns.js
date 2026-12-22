// Exactly these columns (variable IDs) in a picker of several columns (components/ColumnListPicker.vue).
export async function chooseColumns(page, id, columns) {
  const boxes = page.locator(`#${id} .column-list-options input[type="checkbox"]`);
  await boxes.first().waitFor();
  for (const box of await boxes.all()) await box.setChecked(columns.includes(await box.getAttribute('value')));
}
