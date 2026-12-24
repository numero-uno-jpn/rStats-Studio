// Writes src/generated/typed-choices.js: of the settings that rstats-ui describes as text or a union, which take only words,
// a word or a number, or one number, read from the type definitions of rStats.js. Run after updating rStats.js or rstats-ui: node scripts/typed-choices.mjs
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
const onlyWords = new Set();
const orNumber = new Set();
const numbers = new Set();
for (const binding of bindings) {
  const manifest = (manifests[binding.area] ??= JSON.parse(readFileSync(new URL(`rstats-ui/metadata/${binding.area}.json`, packages), 'utf8')));
  const metadata = manifest.functions.find((item) => item.name === binding.fn);
  for (const overload of binding.overloads) {
    const { parameters } = metadata.overloads.find((item) => item.id === overload.id);
    for (const control of resolveUiDefinition(manifest, binding.fn, overload.id).controls) {
      const [first, ...rest] = control.path.split('.');
      const type = rest.reduce((text, name) => (text ? propertiesOf(text).get(name) : text), parameters.find((item) => item.name === first)?.typeText);
      if (!type || controlKind(control, overload) !== 'form' || overload.hidden?.includes(control.path)) continue;
      if (!['union-input', 'text-input'].includes(control.widget) || control.requiresAdapter) continue;
      const key = `${binding.fn}.${control.path}`;
      const { words, number, other } = accepted(type);
      if (other) continue;
      const unnamed = words.filter((word) => !control.choices?.some(({ value }) => value === word));
      if (unnamed.length) throw new Error(`${key}: rstats-ui does not give ${unnamed}`);
      if (words.length) (number ? orNumber : onlyWords).add(key);
      else if (number) numbers.add(key);
    }
  }
}
const setOf = (values) => `new Set(${JSON.stringify([...values].sort(), null, 1).replaceAll('\n ', '\n  ')})`;
const text = `// Generated by scripts/typed-choices.mjs from the type definitions of rStats.js. Do not edit.
// Settings (function.path) that take nothing but the words rstats-ui gives.
export const TYPED_WORDS = ${setOf(onlyWords)};
// Settings that take one of those words, or a number.
export const TYPED_WORDS_OR_NUMBER = ${setOf(orNumber)};
// Settings that take one number.
export const TYPED_NUMBERS = ${setOf(numbers)};
`;
if (process.argv.includes('--print')) process.stdout.write(text);
else writeFileSync(new URL('../src/generated/typed-choices.js', import.meta.url), text);
