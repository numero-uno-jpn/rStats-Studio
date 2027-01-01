// Random choices that are the same for the same seed; the state is one number, so it can be kept over a reload.
export function createRandom(seed) {
  let state = seed >>> 0;
  const next = () => { // mulberry32
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const random = {
    next,
    get state() { return state; },
    chance: (share) => next() < share,
    of: (list) => list[Math.floor(next() * list.length)],
    /** From [[weight, value], …]. */
    weighted(list) {
      let at = next() * list.reduce((sum, [weight]) => sum + weight, 0);
      return (list.find(([weight]) => (at -= weight) < 0) ?? list.at(-1))[1];
    },
  };
  return random;
}
