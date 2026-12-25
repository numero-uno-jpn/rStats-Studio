// Who belongs together after matching: read by the comparison of the outcome and by the columns given back to the data.

/** The set of each person: that of the one whose partners were looked for. null without a partner. */
export function matchedSets({ pairs, estimand, treat }) {
  const sets = treat.map(() => null);
  pairs.treated.forEach((treated, i) => {
    const control = pairs.control[i];
    const set = estimand === 'ATC' ? control : treated;
    sets[treated] = set;
    sets[control] = set;
  });
  return sets;
}
