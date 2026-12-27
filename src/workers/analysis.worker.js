// The calculations, beside the page, which stays usable meanwhile (services/analysis-runner.js sends one job at a time).
// Fitted models are kept here as the engine made them: what the page gets of them is what can be sent (plain-copy.js),
// and an analysis that uses a model names the one kept.
import { execute } from '../analyses/execute.js';
import { handedOn } from '../analyses/handed-on.js';
import { postPlain } from '../services/plain-copy.js';
import { isRStatsError } from '../services/rstats-areas.js';

const models = new Map();
const post = (message) => postPlain((plain) => self.postMessage(plain), message);

self.addEventListener('message', async ({ data }) => {
  if (data.forget) { models.delete(data.forget); return; }
  const { id, job, keep } = data;
  try {
    const records = job.records.map(({ model, ...record }) => (model ? { ...record, result: { values: models.get(model) } } : record));
    const { result, options } = await execute({ ...job, records });
    if (keep) models.set(id, handedOn({ section: job.section, result })?.value);
    post({ id, result, options });
  } catch (error) {
    models.delete(id);
    post({ id, error: { name: error?.name, message: error?.message ?? String(error), engine: isRStatsError(error) } });
  }
});
self.postMessage({ ready: true });
