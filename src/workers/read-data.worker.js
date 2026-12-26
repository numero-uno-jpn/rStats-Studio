// Reads a data file away from the page (services/read-data.js). A problem goes back with its reason, which the page words.
import { postPlain } from '../services/plain-copy.js';
import { readDataFile } from '../services/rstats-io.js';

self.onmessage = async ({ data: { file, options, locale } }) => {
  try {
    postPlain((message) => self.postMessage(message), { dataset: await readDataFile(file, options, { locale }) });
  } catch (error) {
    self.postMessage({ error: { message: error?.message || String(error), reason: error?.reason } });
  }
};
self.postMessage({ ready: true });
