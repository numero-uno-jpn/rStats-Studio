// The data given to a fitted model. rStats.js compares mixed models only when they were fitted to the very same object
// (lmerAnova, glmerAnova), and every run builds its data anew: a run whose data equal those of an earlier fit gets that object.
let frames = [];

const same = (a, b) => {
  const names = Object.keys(a);
  const others = Object.keys(b);
  return names.length === others.length
    && names.every((name, i) => name === others[i] && a[name].length === b[name].length && a[name].every((value, row) => Object.is(value, b[name][row])));
};

/** `frame`, or the equal one given before. Only those that a result still holds are kept in memory. */
export function sharedFrame(frame) {
  frames = frames.filter((ref) => ref.deref());
  const known = frames.map((ref) => ref.deref()).find((other) => other && same(other, frame));
  if (!known) frames.push(new WeakRef(frame));
  return known ?? frame;
}
