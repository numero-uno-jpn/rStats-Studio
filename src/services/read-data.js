// Reading a data file: in a worker, so that the page keeps answering while a large file is read (seconds for some megabytes),
// or in the page where there is no worker (the unit tests, a worker that could not be loaded).
import { plainCopy } from './plain-copy.js';
import { readDataFile } from './rstats-io.js';

const LARGE = 200_000; // bytes; a smaller file is read before a worker has started

export function readData(file, options = {}, { locale } = {}) {
  const here = () => readDataFile(file, options, { locale });
  if (typeof Worker === 'undefined' || !(file?.size > LARGE)) return here();
  return new Promise((resolve, reject) => {
    let worker;
    try { worker = new Worker(new URL('../workers/read-data.worker.js', import.meta.url), { type: 'module' }); } catch { resolve(here()); return; }
    let ready = false;
    const end = (settle, value) => { worker.terminate(); settle(value); };
    worker.onmessage = ({ data }) => {
      if (data.ready) ready = true;
      else if (data.error) end(reject, Object.assign(new Error(data.error.message), { reason: data.error.reason }));
      else end(resolve, data.dataset);
    };
    worker.onerror = (event) => {
      event.preventDefault();
      if (ready) end(reject, new Error(event.message || 'The file could not be read.'));
      else end(resolve, here());
    };
    worker.postMessage({ file, options: plainCopy(options), locale });
  });
}
