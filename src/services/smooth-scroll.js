// Scrolls a box so that one of its elements comes into view, in one even movement. The browser's own smooth scrolling
// takes its target once and its own time; here the target is followed (a card may still grow while its figure is drawn)
// and the movement takes as long as the card's entrance (components/WizardCard.vue).

export const SCROLL_MS = 450;
const ease = (t) => 1 - (1 - t) ** 3;

/** Where the box should be scrolled to: as little as possible, the element's top first when it is taller than the box. */
export function revealTop({ top, height }, { scrollTop, clientHeight }) {
  if (height >= clientHeight || top < scrollTop) return top;
  return Math.max(scrollTop, top + height - clientHeight);
}

export function smoothScroller() {
  let stop = () => {};
  /** `node` must be placed relative to `box` (offsetParent), so that its entrance does not count. */
  function reveal(box, node, { calm = false, done = () => {} } = {}) {
    stop();
    const from = box.scrollTop;
    const target = () => revealTop({ top: node.offsetTop, height: node.offsetHeight }, { scrollTop: from, clientHeight: box.clientHeight });
    if (calm) { box.scrollTop = target(); done(); return; }
    let frame = 0;
    let start = null;
    const events = ['wheel', 'touchmove', 'pointerdown'];
    stop = () => {
      cancelAnimationFrame(frame);
      for (const event of events) box.removeEventListener(event, stop);
      stop = () => {};
      done();
    };
    // The person's own scrolling comes first.
    for (const event of events) box.addEventListener(event, stop, { passive: true });
    const step = (now) => {
      start ??= now;
      const t = Math.min(1, (now - start) / SCROLL_MS);
      box.scrollTop = from + (target() - from) * ease(t);
      if (t < 1) frame = requestAnimationFrame(step); else stop();
    };
    frame = requestAnimationFrame(step);
  }
  return { reveal, stop: () => stop() };
}
