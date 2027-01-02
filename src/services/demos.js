// The steps and the data of a demo (public/demos/<id>/), fetched only when it is wanted.
import { demoOn } from '../autopilot/gate.js';
import { STUDIO_VERSION } from './rstats.js';

/** The demo a link asks for (…/?demo=chart), or null. The address of the frame in which a demo plays asks for none. */
export const linkedDemo = () => (demoOn ? null : new URLSearchParams(globalThis.location?.search).get('demo'));
/** Watched, or not known: a reload then shows the app as usual. */
export function forgetLinkedDemo() {
  const url = new URL(location.href);
  if (!url.searchParams.has('demo')) return;
  url.searchParams.delete('demo');
  history.replaceState(history.state, '', url);
}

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
