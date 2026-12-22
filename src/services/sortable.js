// Reordering a list (components/SortableList.vue): the arithmetic, kept apart from the pointer and the DOM.

/** A new array with the item at `from` moved to `to` (indices in the result). */
export function moveItem(list, from, to) {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

const middle = (rect, orientation) => (orientation === 'horizontal' ? (rect.left + rect.right) / 2 : (rect.top + rect.bottom) / 2);

/**
 * Where the dragged item lands: the number of the other items whose middle is before the pointer (so the index in the
 * list after the move). `rects` are the items' boxes in their order, taken when the drag started.
 */
export function dropIndexFor(rects, point, orientation, from) {
  const position = orientation === 'horizontal' ? point.x : point.y;
  return rects.reduce((count, rect, index) => count + (index !== from && middle(rect, orientation) < position ? 1 : 0), 0);
}

/**
 * The index a key moves an item to, or null: Alt+↑/↓ (Alt+←/→ in a row) by one, Alt+Home / Alt+End to the first / last.
 * Null too when the item would not move (already at the end).
 */
export function keyMove(event, orientation, index, length) {
  if (!event.altKey || event.ctrlKey || event.metaKey) return null;
  const [back, forward] = orientation === 'horizontal' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown'];
  const to = { [back]: index - 1, [forward]: index + 1, Home: 0, End: length - 1 }[event.key];
  if (to === undefined || to < 0 || to >= length || to === index) return null;
  return to;
}

/** The item the drop line is drawn at: { index, side: 'before' | 'after' } in the current order, or null. */
export function dropMarker(from, to, length) {
  if (from === null || to === null || from === to) return null;
  const others = Array.from({ length }, (_, index) => index).filter((index) => index !== from);
  return to < others.length ? { index: others[to], side: 'before' } : { index: others[others.length - 1], side: 'after' };
}
