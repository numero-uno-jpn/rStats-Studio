// One value for each row of a fitted model (residuals, leverages, …), found while the model is calculated: the fit that
// goes to the screen can no longer be asked for them. analyses/result-columns.js gives them back to the data.

const finite = (value) => (Number.isFinite(value) ? value : null);

/**
 * { total, places, values: { name: [one per place] } }: `places` are the rows in the model among the `total` rows given to it.
 * `ask`: { name: (fit) => values }; a value that this model does not have is left out. The functions for leverage and
 * influence say nothing about the rows of weight 0: `isWeighted(place, index)` tells which rows those are not.
 */
export function rowValues(fit, total, ask, isWeighted = () => true) {
  const omitted = new Set(fit.naAction?.omitted ?? []);
  const places = Array.from({ length: total }, (_, index) => index).filter((index) => !omitted.has(index));
  // With "exclude" the functions put gaps in for the rows left out, beside the wrong rows when some have weight 0.
  const plain = omitted.size ? Object.create(fit, { naAction: { value: { ...fit.naAction, type: 'omit' }, enumerable: true } }) : fit;
  const weighted = places.map((place, index) => isWeighted(place, index));
  const count = weighted.filter(Boolean).length;
  const values = {};
  for (const [name, read] of Object.entries(ask)) {
    let found;
    try { found = read(plain); } catch { continue; }
    if (found?.length === places.length) values[name] = Array.from(found, finite);
    else if (found?.length === count) {
      let next = 0;
      values[name] = weighted.map((isIn) => (isIn ? finite(found[next++]) : null));
    }
  }
  return { total, places, values };
}
