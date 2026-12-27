/** The button of an analysis the search found: one that goes on from another analysis may stand in the second list. */
export async function foundAnalysis(panel, section) {
  const button = panel.locator(`[data-section="${section}"]`).first();
  const next = panel.locator('[data-side="next"]');
  if (!(await button.count()) && (await next.count())) await next.click();
  return button;
}
