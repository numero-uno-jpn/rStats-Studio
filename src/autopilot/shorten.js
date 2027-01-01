// From the steps that led to a problem, those that are needed for it (delta debugging).
/** `fails(steps)`: does the problem come with these steps too? Asked at most `most` times. */
export async function shorten(steps, fails, most = 60) {
  let left = [...steps];
  let asked = 0;
  for (let size = Math.ceil(left.length / 2); size >= 1 && left.length > 1;) {
    let less = false;
    // From the end: what came last is most often needed, so the long beginning goes first.
    for (let start = 0; start < left.length && asked < most;) {
      const tried = [...left.slice(0, start), ...left.slice(start + size)];
      asked += 1;
      if (tried.length && await fails(tried)) { left = tried; less = true; } else start += size;
    }
    if (asked >= most) break;
    if (size === 1 && !less) break;
    size = size === 1 ? 1 : Math.ceil(size / 2);
  }
  return left;
}
