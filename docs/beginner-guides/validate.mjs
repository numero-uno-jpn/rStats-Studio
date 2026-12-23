#!/usr/bin/env node
/**
 * Dependency-free structural and cross-file validator for the beginner-guide data.
 *
 * This mirrors the constraints in schema/*.schema.json and checks references that
 * JSON Schema cannot validate across files. It is not a general Draft 2020-12 engine.
 * Run from any working directory: node docs/beginner-guides/validate.mjs
 */
import { readFile } from "node:fs/promises";

const readText = async (relativePath) =>
  readFile(new URL(relativePath, import.meta.url), "utf8");
const readJson = async (relativePath) => JSON.parse(await readText(relativePath));
const errors = [];
const fail = (message) => errors.push(message);
const exactKeys = (value, required, optional, label) => {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    fail(`${label}: expected an object`);
    return;
  }
  for (const key of required) if (!(key in value)) fail(`${label}: missing ${key}`);
  const allowed = new Set([...required, ...optional]);
  for (const key of Object.keys(value)) if (!allowed.has(key)) fail(`${label}: unknown property ${key}`);
};
const nonEmptyString = (value, label) => {
  if (typeof value !== "string" || value.trim() === "") fail(`${label}: expected non-empty string`);
};
const stringArray = (value, label, { nonEmpty = false } = {}) => {
  if (!Array.isArray(value)) return fail(`${label}: expected an array`);
  if (nonEmpty && value.length === 0) fail(`${label}: must not be empty`);
  value.forEach((item, i) => nonEmptyString(item, `${label}[${i}]`));
};
const unique = (values, label) => {
  if (new Set(values).size !== values.length) fail(`${label}: duplicate values`);
};

const companionLocaleCodes = ["ja", "zh-CN", "ko", "es", "de", "fr", "pt-BR"];
const [conceptSchema, localeSchema, conceptsFile, englishFile, audit, inventoryText, ...companionLocales] =
  await Promise.all([
    readJson("./schema/concept.schema.json"),
    readJson("./schema/locale.schema.json"),
    readJson("../../src/data/beginner-guides/concepts.json"),
    readJson("../../src/data/beginner-guides/locales/en.json"),
    readJson("./EXPORT_AUDIT.json"),
    readText("./INVENTORY.md"),
    ...companionLocaleCodes.map((code) => readJson(`../../src/data/beginner-guides/locales/${code}.json`)),
  ]);

if (conceptSchema.$schema !== "https://json-schema.org/draft/2020-12/schema")
  fail("concept schema: unexpected JSON Schema dialect");
if (localeSchema.$schema !== "https://json-schema.org/draft/2020-12/schema")
  fail("locale schema: unexpected JSON Schema dialect");
// concepts.json is a top-level array; schemaVersion is checked on each concept record below.
if (englishFile.schemaVersion !== "0.1.0") fail("English data: unsupported schemaVersion");
if (englishFile.locale !== "en") fail("English data: locale must be en");

const concepts = conceptsFile;
const entries = englishFile.entries;
if (!Array.isArray(concepts)) fail("concept data: expected an array");
if (!Array.isArray(entries)) fail("English data: entries must be an array");

const conceptIds = concepts.map((x) => x.id);
const englishIds = entries.map((x) => x.id);
unique(conceptIds, "concept IDs");
unique(englishIds, "English entry IDs");

const inventoryIds = new Set(
  [...inventoryText.matchAll(/`([a-z][a-z0-9]*(?:\.[a-z0-9_-]+)+)`/g)].map((m) => m[1]),
);
const exportNames = new Set(audit.entries.map((x) => x.name));
const measurements = new Set([
  "quantitative_continuous", "quantitative_discrete", "categorical_nominal",
  "categorical_ordinal", "binary", "count", "time_to_event", "date_time",
  "multivariate", "study_effect", "none", "time", "matrix",
]);
const dependences = new Set([
  "independent", "paired", "repeated", "clustered", "hierarchical",
  "time_ordered", "study_level_dependent", "not_applicable", "design_dependent",
]);
const reviewStatuses = new Set(["draft", "needs_statistical_review", "reviewed", "excluded"]);
const conceptIdPattern = /^[a-z][a-z0-9]*(\.[a-z0-9_-]+)+$/;

for (const c of concepts) {
  const label = `concept ${c.id ?? "(missing id)"}`;
  exactKeys(c,
    ["schemaVersion", "id", "topic", "exports", "dataContract", "sourceRefs", "review"],
    ["related"], label);
  if (c.schemaVersion !== "0.1.0") fail(`${label}: wrong schemaVersion`);
  if (typeof c.id !== "string" || !conceptIdPattern.test(c.id)) fail(`${label}: invalid semantic ID`);
  nonEmptyString(c.topic, `${label}.topic`);
  stringArray(c.exports, `${label}.exports`, { nonEmpty: true });
  unique(c.exports, `${label}.exports`);
  for (const name of c.exports ?? []) if (!exportNames.has(name)) fail(`${label}: unknown rStats.js export ${name}`);
  if (c.related !== undefined) {
    stringArray(c.related, `${label}.related`);
    for (const id of c.related) if (!inventoryIds.has(id)) fail(`${label}: unresolved related ID ${id}`);
  }

  const d = c.dataContract;
  exactKeys(d, ["observationalUnit", "outcome", "predictors", "dependence", "design", "requirements"], [], `${label}.dataContract`);
  nonEmptyString(d?.observationalUnit, `${label}.observationalUnit`);
  nonEmptyString(d?.design, `${label}.design`);
  if (!dependences.has(d?.dependence)) fail(`${label}: invalid dependence value`);
  exactKeys(d?.outcome, ["role", "measurement"], ["coding", "notes"], `${label}.outcome`);
  nonEmptyString(d?.outcome?.role, `${label}.outcome.role`);
  if (!measurements.has(d?.outcome?.measurement)) fail(`${label}: invalid outcome measurement`);
  if (!Array.isArray(d?.predictors)) fail(`${label}: predictors must be an array`);
  for (const [i, p] of (d?.predictors ?? []).entries()) {
    exactKeys(p, ["role", "measurement"], ["coding", "optional"], `${label}.predictors[${i}]`);
    nonEmptyString(p.role, `${label}.predictors[${i}].role`);
    if (!measurements.has(p.measurement)) fail(`${label}: invalid predictor measurement at ${i}`);
    if (p.optional !== undefined && typeof p.optional !== "boolean") fail(`${label}: optional must be boolean at predictor ${i}`);
  }
  stringArray(d?.requirements, `${label}.requirements`);
  if (!Array.isArray(c.sourceRefs) || c.sourceRefs.length === 0) fail(`${label}: sourceRefs must not be empty`);
  for (const [i, s] of (c.sourceRefs ?? []).entries()) {
    exactKeys(s, ["path", "purpose"], ["section"], `${label}.sourceRefs[${i}]`);
    nonEmptyString(s.path, `${label}.sourceRefs[${i}].path`);
    nonEmptyString(s.purpose, `${label}.sourceRefs[${i}].purpose`);
  }
  exactKeys(c.review, ["status", "statisticalReview", "languageReview"], [], `${label}.review`);
  if (!reviewStatuses.has(c.review?.status)) fail(`${label}: invalid review status`);
  nonEmptyString(c.review?.statisticalReview, `${label}.review.statisticalReview`);
  nonEmptyString(c.review?.languageReview, `${label}.review.languageReview`);
}

const localeTextKeys = ["title", "summary", "question"];
const localeArrayKeys = ["whenToUse", "assumptions", "interpretation", "cautions", "alternatives"];
for (const e of entries) {
  const label = `English entry ${e.id ?? "(missing id)"}`;
  exactKeys(e, ["id", ...localeTextKeys, ...localeArrayKeys], [], label);
  nonEmptyString(e.id, `${label}.id`);
  for (const key of localeTextKeys) nonEmptyString(e[key], `${label}.${key}`);
  for (const key of localeArrayKeys) stringArray(e[key], `${label}.${key}`, { nonEmpty: true });
}
for (const id of conceptIds) if (!englishIds.includes(id)) fail(`missing English entry for ${id}`);
for (const id of englishIds) if (!conceptIds.includes(id)) fail(`orphan English entry ${id}`);

for (const [index, locale] of companionLocales.entries()) {
  const code = companionLocaleCodes[index];
  const label = `${code} locale`;
  exactKeys(locale, ["schemaVersion", "locale", "entries"], [], label);
  if (locale.schemaVersion !== englishFile.schemaVersion) fail(`${label}: schemaVersion mismatch`);
  if (locale.locale !== code) fail(`${label}: locale must be ${code}`);
  if (!Array.isArray(locale.entries)) {
    fail(`${label}: entries must be an array`);
    continue;
  }

  const localeIds = locale.entries.map((entry) => entry.id);
  unique(localeIds, `${code} entry IDs`);
  if (localeIds.length !== englishIds.length)
    fail(`${label}: expected ${englishIds.length} entries, got ${localeIds.length}`);

  for (const id of conceptIds) if (!localeIds.includes(id)) fail(`${label}: missing entry for ${id}`);
  for (const id of localeIds) if (!conceptIds.includes(id)) fail(`${label}: orphan entry ${id}`);

  for (const [entryIndex, entry] of locale.entries.entries()) {
    const entryLabel = `${code} entry ${entry.id ?? "(missing id)"}`;
    exactKeys(entry, ["id", ...localeTextKeys, ...localeArrayKeys], [], entryLabel);
    nonEmptyString(entry.id, `${entryLabel}.id`);
    for (const key of localeTextKeys) nonEmptyString(entry[key], `${entryLabel}.${key}`);
    for (const key of localeArrayKeys)
      stringArray(entry[key], `${entryLabel}.${key}`, { nonEmpty: true });
    if (entry.id !== englishIds[entryIndex])
      fail(`${label}: entry ${entryIndex} ID/order differs from English`);
  }
}

const decisions = new Set(["method", "support", "context_only", "excluded"]);
// The texts are read by people who fill in a form: no function names, argument names or code. `camelCase` words
// that are proper names go into `properNames`.
const properNames = new Set([]);
const codePatterns = [/`/, /\b\w+ ?= ?(?:true|false|TRUE|FALSE|null|NULL|fail|omit)\b/, /\b[A-Za-z]\w*\.[a-z]\w*(?:\.\w+)*\(/];
const camelCase = /\b[a-z]+[0-9]*[A-Z][A-Za-z0-9]*\b/g;
const englishById = new Map(entries.map((entry) => [entry.id, entry]));
for (const { locale, entries: list } of [englishFile, ...companionLocales]) {
  for (const entry of list) {
    const label = `${locale} ${entry.id}`;
    for (const key of localeArrayKeys) {
      unique(entry[key], `${label}.${key}`);
      // Every item of the English is translated.
      const expected = englishById.get(entry.id)?.[key].length;
      if (entry[key].length !== expected) fail(`${label}.${key}: ${entry[key].length} items, English has ${expected}`);
    }
    for (const text of [...localeTextKeys, ...localeArrayKeys].flatMap((key) => entry[key])) {
      const names = (text.match(camelCase) ?? []).filter((word) => !properNames.has(word));
      if (names.length || codePatterns.some((pattern) => pattern.test(text))) fail(`${label}: code in the text: ${text.slice(0, 80)}`);
      if (locale === "ja" && /[\uff08\uff09]/.test(text)) fail(`${label}: full-width parentheses: ${text.slice(0, 80)}`);
    }
  }
}

const auditIds = audit.entries.map((x) => x.id);
unique(auditIds, "export audit IDs");
if (audit.entries.length !== 923) fail(`export audit: expected 923 entries, got ${audit.entries.length}`);
const counts = {};
for (const x of audit.entries) {
  if (!decisions.has(x.decision)) fail(`export audit ${x.name}: unresolved/invalid decision ${x.decision}`);
  counts[x.decision] = (counts[x.decision] ?? 0) + 1;
  if (x.decision === "method") {
    if (!Array.isArray(x.conceptIds) || x.conceptIds.length === 0)
      fail(`export audit ${x.name}: method has no concept ID`);
    for (const id of x.conceptIds ?? []) if (!inventoryIds.has(id))
      fail(`export audit ${x.name}: unknown concept ID ${id}`);
  }
}
for (const [key, value] of Object.entries(counts))
  if (audit.summary?.[key] !== value) fail(`export audit summary mismatch for ${key}`);
if (audit.summary?.methodWithoutConceptId !== 0) fail("export audit summary reports unmapped method exports");

if (errors.length) {
  for (const error of errors) console.error(`ERROR: ${error}`);
  process.exitCode = 1;
} else {
  console.log(
    `Beginner-guide data OK: ${concepts.length} concepts, ${entries.length} English entries, ` +
    `${companionLocales.length} companion locales (${companionLocaleCodes.join(", ")}), ${audit.entries.length} exports ` +
    `(${counts.method} method, ${counts.support} support, ${counts.context_only} context-only).`,
  );
}
