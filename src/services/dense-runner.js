// Paints the images of charts/dense-dots.js beside the page, one after another. What nobody wants any more is dropped.
import { paintDense } from '../charts/dense-image.js';

const inThePage = (job) => paintDense(job, (width, height) => Object.assign(document.createElement('canvas'), { width, height })).toDataURL('image/png');

/** `start()`: a new worker; `here(job)`: the same in the page, where there is no worker or it fails. */
export function createDenseRunner({ start, here = inThePage }) {
  const waiting = [];
  let worker = null;
  let active = null;
  let inPage = false;
  let ids = 0;

  function finish(url) {
    const { resolve } = active;
    active = null;
    resolve(url);
    next();
  }
  function finishHere() {
    const { job, resolve, reject } = active;
    active = null;
    try { resolve(here(job)); } catch (error) { reject(error); }
    next();
  }
  function giveUp() {
    worker?.terminate();
    worker = null;
    inPage = true;
    if (active) finishHere();
  }
  function begin() {
    try { worker = start(); } catch { inPage = true; return; }
    const mine = worker;
    mine.onmessage = ({ data }) => {
      if (mine !== worker || data.id !== active?.id) return;
      if (data.failed) giveUp(); else finish(data.url);
    };
    mine.onerror = (event) => {
      if (mine !== worker) return;
      event.preventDefault?.();
      giveUp();
    };
  }
  function next() {
    if (active) return;
    while (waiting.length && !waiting[0].wanted()) waiting.shift().resolve(null);
    if (!waiting.length) return;
    active = waiting.shift();
    if (!inPage && !worker) begin();
    if (inPage) finishHere(); else worker.postMessage({ id: active.id, job: active.job });
  }

  /** The image of a job as a data URL; null when `wanted()` says no before it is there. */
  return function paint(job, wanted = () => true) {
    return new Promise((resolve, reject) => {
      waiting.push({ id: ids += 1, job, wanted, resolve, reject });
      if (active && !active.wanted()) {
        worker?.terminate();
        worker = null;
        finish(null);
      } else next();
    });
  };
}

let paint = null;
/** Fills the images that densePlot() left empty. */
export async function paintImages(later, wanted) {
  if (!later.length) return;
  paint ??= createDenseRunner({ start: () => new Worker(new URL('../workers/dense.worker.js', import.meta.url), { type: 'module' }) });
  await Promise.all(later.map(async ({ image, job }) => {
    const url = await paint(job, wanted);
    if (url) image.setAttribute('href', url);
  }));
}
