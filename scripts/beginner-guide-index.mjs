// Writes src/data/beginner-guides/by-export.json: the guide concepts of each rStats.js function that has a
// generated form. The app reads this small table instead of concepts.json (about 600 kB).
// Run it after changing `exports` in concepts.json: node scripts/beginner-guide-index.mjs
// (tests/beginner-guides.test.js fails when the file is out of date).
import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { bindings } from '../src/generated/bindings/index.js';

const DATA = new URL('../src/data/beginner-guides/', import.meta.url);

export async function buildIndex() {
  const concepts = JSON.parse(await readFile(new URL('concepts.json', DATA), 'utf8'));
  const withForm = new Set(bindings.map((binding) => binding.fn));
  const index = {};
  for (const { id, exports } of concepts) {
    for (const name of exports) if (withForm.has(name)) (index[name] ??= []).push(id);
  }
  return Object.fromEntries(Object.entries(index).sort(([a], [b]) => (a < b ? -1 : 1)));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const index = await buildIndex();
  await writeFile(new URL('by-export.json', DATA), `${JSON.stringify(index, null, 1)}\n`);
  console.log(`${Object.keys(index).length} functions`);
}
