// Writes src/generated/typed-choices.js: what the settings that rstats-ui 0.3.0 only describes as "text" really take, read
// from the type definitions of rStats.js. Run after updating rStats.js or rstats-ui: node scripts/typed-choices.mjs
// (tests/typed-choices.test.js tells when it is out of date).
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolveUiDefinition } from '@numero-uno-jpn/rstats-ui';
import { bindings } from '../src/generated/bindings/index.js';
import { controlKind } from '../src/generated/form-state.js';

const packages = new URL('../node_modules/@numero-uno-jpn/', import.meta.url);
const types = new Map(); // name → { text } of an alias, { extends, properties } of an interface

/** The text up to the end of a declaration or a member (a `;` outside every bracket), or of a whole `{ body }`. */
function upToEnd(text, from, body = false) {
  let depth = 0;
  for (let index = from; index < text.length; index += 1) {
    if ('({[<'.includes(text[index])) depth += 1;
    else if (')}]'.includes(text[index]) || (text[index] === '>' && text[index - 1] !== '=')) depth -= 1;
    if (depth < 0 || (text[index] === ';' && !depth && !body)) return text.slice(from, index);
  }
  return text.slice(from);
}
function splitUnion(text, marks = '|') {
  const parts = [''];
  let depth = 0;
  for (const letter of text) {
    if ('({[<'.includes(letter)) depth += 1;
    if (')}]>'.includes(letter)) depth -= 1;
    if (marks.includes(letter) && !depth) parts.push(''); else parts[parts.length - 1] += letter;
  }
  return parts.map((part) => part.trim()).filter(Boolean);
}
function members(body) {
  const found = new Map();
  for (let at = 0; at < body.length;) {
    const text = upToEnd(body, at);
    const [, name, type] = /^\s*(?:readonly\s+)?["']?([\w$]+)["']?\??\s*:\s*([\s\S]+)$/.exec(text) ?? [];
    if (name) found.set(name, type.trim());
    at += text.length + 1;
  }
  return found;
}
const dist = new URL('rstats/dist/', packages);
for (const file of readdirSync(dist, { recursive: true }).filter((name) => name.endsWith('.d.ts')).sort()) {
  const text = readFileSync(new URL(file.replaceAll('\\', '/'), dist), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  for (const match of text.matchAll(/\binterface (\w+)(?:<[^{]*?>)?(?:\s+extends\s+([^{]+))?\s*\{/g)) {
    const body = upToEnd(text, match.index + match[0].length, true);
    if (!types.has(match[1])) types.set(match[1], { extends: (match[2] ?? '').split(/,(?![^<]*>)/).map((name) => name.trim()).filter(Boolean), properties: members(body) });
  }
  for (const match of text.matchAll(/\btype (\w+)\s*=\s*/g)) if (!types.has(match[1])) types.set(match[1], { text: upToEnd(text, match.index + match[0].length).trim() });
}

/** The members of a type written in a definition: an interface with those it extends, Omit / Pick / Partial, &. */
function propertiesOf(text, depth = 0) {
  if (depth > 8) return new Map();
  const plain = text.trim();
  const [, wrapper, inner, names = ''] = /^(Omit|Pick|Partial|Readonly|Required)<([\s\S]+?)(?:,([\s\S]*))?>$/.exec(plain) ?? [];
  if (wrapper) {
    const chosen = new Set([...names.matchAll(/["']([\w$]+)["']/g)].map((match) => match[1]));
    return new Map([...propertiesOf(inner, depth + 1)].filter(([name]) => (wrapper === 'Omit' ? !chosen.has(name) : wrapper !== 'Pick' || chosen.has(name))));
  }
  const parts = splitUnion(plain, '&|');
  if (parts.length > 1) return new Map(parts.flatMap((part) => [...propertiesOf(part, depth + 1)]));
  if (plain.startsWith('{')) return members(plain.slice(1, -1));
  if (plain.startsWith('(')) return propertiesOf(plain.slice(1, -1), depth + 1);
  const known = types.get(plain);
  if (!known) return new Map();
  return known.text ? propertiesOf(known.text, depth + 1) : new Map([...known.extends.flatMap((name) => [...propertiesOf(name, depth + 1)]), ...known.properties]);
}
/** { words, number, other } a type accepts. */
function accepted(text, depth = 0) {
  const found = { words: [], number: false, other: false };
  for (const part of splitUnion(text)) {
    if (/^["'][^"']*["']$/.test(part)) found.words.push(part.slice(1, -1));
    else if (part === 'number') found.number = true;
    else if (['null', 'undefined'].includes(part) || /^\(?string & (\{\}|Record<never, never>)\)?$/.test(part)) continue;
    else if (types.get(part)?.text && depth < 5) {
      const inner = accepted(types.get(part).text, depth + 1);
      found.words.push(...inner.words);
      found.number ||= inner.number;
      found.other ||= inner.other;
    } else if (/^\w+Options$/.test(part) && text.includes('Method')) continue; // the same setting, inside an object
    else found.other = true;
  }
  return { ...found, words: [...new Set(found.words)] };
}

const manifests = {};
const choices = {};
const numbers = new Set();
const lists = new Set();
const composites = [];
const describedIn = {}; // area → setting → [[function, overload]] that describe it on its own
const isList = (type) => type.includes('[]') && splitUnion(type).every((part) => /^(number|(readonly )?number\[\])$/.test(part));
for (const binding of bindings) {
  const manifest = (manifests[binding.area] ??= JSON.parse(readFileSync(new URL(`rstats-ui/metadata/${binding.area}.json`, packages), 'utf8')));
  const metadata = manifest.functions.find((item) => item.name === binding.fn);
  for (const overload of binding.overloads) {
    const { parameters } = metadata.overloads.find((item) => item.id === overload.id);
    for (const control of resolveUiDefinition(manifest, binding.fn, overload.id).controls) {
      const [first, ...rest] = control.path.split('.');
      if (first === 'options' && rest.length === 1) ((describedIn[binding.area] ??= {})[rest[0]] ??= []).push([binding.fn, overload.id]);
      const type = rest.reduce((text, name) => (text ? propertiesOf(text).get(name) : text), parameters.find((item) => item.name === first)?.typeText);
      if (!type || controlKind(control, overload) !== 'form' || overload.hidden?.includes(control.path)) continue;
      const key = `${binding.fn}.${control.path}`;
      if (control.widget === 'composite-input') composites.push({ binding, overload, path: control.path, properties: propertiesOf(type) });
      if (['array-input', 'union-input'].includes(control.widget) && control.required && isList(type)) lists.add(key);
      if (!['union-input', 'text-input'].includes(control.widget) || control.requiresAdapter) continue;
      const { words, number, other } = accepted(type);
      if (other) continue;
      if (words.length) choices[key] = { words, ...(number ? { number } : {}) };
      else if (number) numbers.add(key);
    }
  }
}
// Settings that rstats-ui 0.3.0 gives as one text ("options"): their members, each with the function of the same area whose
// words describe it (that of the same distribution first).
const parts = {};
for (const { binding, overload, path, properties } of composites) {
  const stem = binding.fn.slice(1).toLowerCase();
  const found = [...properties].flatMap(([name, type]) => {
    const { words, number, other } = accepted(type);
    if (name === 'levels') return [{ name, kind: 'levels', from: null }];
    const kind = type === 'boolean' ? 'boolean' : /^(readonly )?string\[\]$/.test(type) ? 'names' : other ? null : words.length ? 'words' : number ? 'number' : null;
    if (!kind) return [];
    const donors = (describedIn[binding.area]?.[name] ?? []);
    const from = donors.find(([fn]) => fn === binding.fn) ?? donors.find(([fn]) => fn.slice(1).toLowerCase() === stem) ?? donors.find(([fn]) => fn === binding.fn[0] + 'norm') ?? donors.find(([fn]) => fn.toLowerCase().endsWith(binding.fn.toLowerCase())) ?? donors[0] ?? null;
    return [{ name, kind, ...(kind === 'words' ? { words } : {}), from }];
  });
  if (found.length) parts[`${binding.fn}/${overload.id}.${path}`] = found;
}
const linesOf = (object) => Object.entries(object).sort(([a], [b]) => (a < b ? -1 : 1)).map(([key, value]) => `  '${key}': ${JSON.stringify(value)},`).join('\n');
const setOf = (values) => `new Set(${JSON.stringify([...values].sort())})`;
const text = `// Generated by scripts/typed-choices.mjs from the type definitions of rStats.js. Do not edit.
// function.path → the words a setting takes, and whether it takes a number too.
export const TYPED_CHOICES = {
${linesOf(choices)}
};
// Settings that take one number.
export const TYPED_NUMBERS = ${setOf(numbers)};
// Settings to be filled in that take a list of numbers.
export const TYPED_LISTS = ${setOf(lists)};
// function/overload.path of a setting given as one text → its members, and the [function, overload] whose words describe each.
export const TYPED_PARTS = {
${linesOf(parts)}
};
`;
if (process.argv.includes('--print')) process.stdout.write(text);
else writeFileSync(new URL('../src/generated/typed-choices.js', import.meta.url), text);
