// The steps and the data of a demo (public/demos/<id>/), fetched only when it is wanted.
import { STUDIO_VERSION } from './rstats.js';

/** { steps, files: { name: text } }; throws when one of its files does not come. */
export async function loadDemo(id, ask = globalThis.fetch) {
  const get = async (name) => {
    const answer = await ask(`/demos/${id}/${name}?v=${STUDIO_VERSION}`);
    if (!answer.ok) throw new Error(`${name}: ${answer.status}`);
    return answer;
  };
  const { steps, files = [] } = await (await get('demo.json')).json();
  return { steps, files: Object.fromEntries(await Promise.all(files.map(async (name) => [name, await (await get(name)).text()]))) };
}
