/**
 * [smallest, largest] of the numbers of one or several lists; [Infinity, -Infinity] of none, as Math.min() and Math.max() say.
 * For lists as long as the data: Math.max(...values) fails from about 120 000 values.
 */
export function limitsOf(...lists) {
  let low = Infinity;
  let high = -Infinity;
  for (const list of lists) {
    for (const value of list) {
      if (value < low) low = value;
      if (value > high) high = value;
    }
  }
  return [low, high];
}
