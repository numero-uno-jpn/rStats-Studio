// Work in the page in short turns, so that many small figures do not hold it up: each caller has one place in the queue, and
// asking again while it waits changes nothing (the work reads the state of the moment it runs).
const TURN = 12; // ms
const waiting = new Set();
let timer = 0;

function run() {
  timer = 0;
  const end = performance.now() + TURN;
  // One that fails is told of as any error is; those after it have their turn all the same.
  try {
    for (const work of waiting) {
      waiting.delete(work);
      work();
      if (performance.now() >= end) break;
    }
  } finally {
    if (waiting.size) timer ||= setTimeout(run, 0);
  }
}
export function inPageTurn(work) {
  waiting.add(work);
  timer ||= setTimeout(run, 0);
}
export function leavePageTurn(work) { waiting.delete(work); }
