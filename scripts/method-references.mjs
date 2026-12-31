// Writes src/data/references/ from rStats.js's bibliography (docs/references in its repository; it is not in
// the npm package): the works behind each function that has a generated form or that a dedicated analysis calls.
//   node scripts/method-references.mjs [<git tag of rStats.js>]
// Run it after a new version of rStats.js (the tag is that of the version in use), or after a new binding. Do not edit the written files by hand.
import { readFileSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { bindings } from '../src/generated/bindings/index.js';
import { DEDICATED_FUNCTIONS } from '../src/services/method-references.js';

export const TAG = `v${JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).dependencies['@numero-uno-jpn/rstats']}`;
// Links the app does not show: a whole book on a university page, whose permission is not known (claude-code-work #40).
export const LEFT_OUT_LINKS = ['https://www.utstat.toronto.edu/~brunner/oldclass/378f16/readings/CohenPower.pdf'];
const OUT = new URL('../src/data/references/', import.meta.url);
// Studio's locale codes → the bibliography's.
const LOCALES = { en: 'en', ja: 'ja', zh: 'zh-Hans', ko: 'ko', es: 'es', de: 'de', fr: 'fr', 'pt-BR': 'pt-BR' };

/**
 * A note without its sentences about rStats.js and its functions ("... is the source of rStats.js's `aovEz`"),
 * which are for the library's developers. A note that says nothing else is left out.
 */
export function readerNote(note) {
  const DOT = String.fromCharCode(1);
  const sentences = note.replaceAll('rStats.js', 'rStats' + DOT + 'js').split(/(?<=[。！？])|(?<=[.!?][)»”"]?)\s+(?=[\p{Lu}\p{Lo}`«“¿¡]|rStats)/u);
  return sentences.filter((sentence) => !sentence.includes('rStats' + DOT + 'js')).join(/[。]/.test(note) ? '' : ' ').trim();
}

/** Every function whose works the app can show. */
export const shownFunctions = () => [...new Set([...bindings.map((binding) => binding.fn), ...Object.values(DEDICATED_FUNCTIONS).flat()])].sort();

async function run(tag) {
  const load = async (file) => {
    const response = await fetch(`https://raw.githubusercontent.com/numero-uno-jpn/rStats.js/${tag}/docs/references/${file}`);
    if (!response.ok) throw new Error(`${file}: HTTP ${response.status}`);
    return response.json();
  };
  const [{ references }, { functions }] = await Promise.all([load('references.json'), load('api-map.json')]);
  const byFunction = {};
  const used = new Set();
  for (const fn of shownFunctions()) {
    const works = new Map(); // a work can be listed twice, for two parts of a function: keep its first role
    for (const { id, role } of functions[fn]?.refs ?? []) if (references[id] && !works.has(id)) works.set(id, role);
    if (!works.size) continue;
    byFunction[fn] = [...works];
    for (const id of works.keys()) used.add(id);
  }
  const ids = [...used].sort();
  const write = async (name, value) => writeFile(new URL(name, OUT), `${JSON.stringify(value, null, 1)}\n`);
  await mkdir(new URL('notes/', OUT), { recursive: true });
  await write('by-function.json', byFunction);
  await write('works.json', Object.fromEntries(ids.map((id) => {
    const { note, ...work } = references[id];
    if (work.links) work.links = work.links.filter(({ url }) => !LEFT_OUT_LINKS.includes(url));
    return [id, work];
  })));
  for (const [locale, tagName] of Object.entries(LOCALES)) {
    await write(`notes/${locale}.json`, Object.fromEntries(ids.map((id) => [id, readerNote(references[id].note[tagName])]).filter(([, note]) => note)));
  }
  await write('source.json', { repository: 'https://github.com/numero-uno-jpn/rStats.js', tag, path: 'docs/references' });
  console.log(`${Object.keys(byFunction).length} functions, ${ids.length} works (${tag})`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await run(process.argv[2] ?? TAG);
