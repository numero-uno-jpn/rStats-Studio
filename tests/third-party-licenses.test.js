import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { shippedPackages, thirdPartyLicenses } from '../scripts/third-party-licenses.js';
import { aboutMessages } from '../src/i18n/app-copy.js';

const root = fileURLToPath(new URL('..', import.meta.url));

test('every direct dependency is listed with its version and a license text', () => {
  const { dependencies } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const packages = new Map(shippedPackages(root).map((item) => [item.name, item]));
  for (const [name, version] of Object.entries(dependencies)) {
    assert.equal(packages.get(name)?.version, version, name);
    assert.ok(packages.get(name).text.length > 200, name);
  }
  for (const name of ['tailwindcss', 'vite', 'd3-scale', '@jspreadsheet/formula']) assert.ok(packages.has(name), name);
  assert.ok(!packages.has('@playwright/test'));
});

test('the file has the license texts and the notices of the code ported into rStats.js', () => {
  const text = thirdPartyLicenses(root);
  for (const part of [
    'Permission is hereby granted, free of charge', 'Permission to use, copy, modify, and/or distribute', 'Apache License',
    'This is a free software MIT', 'Notices of @numero-uno-jpn/rstats', 'Copyright (c) 2024, SciPy', '## LAPACK',
  ]) assert.ok(text.includes(part), part);
  assert.ok(!text.includes('Licenses of bundled dependencies'));
});

test('a package without a license text stops the build', () => {
  const dir = mkdtempSync(join(tmpdir(), 'licenses-'));
  try {
    mkdirSync(join(dir, 'node_modules/unknown'), { recursive: true });
    writeFileSync(join(dir, 'node_modules/unknown/package.json'), '{"name":"unknown","version":"1.0.0","license":"MIT"}');
    writeFileSync(join(dir, 'package-lock.json'), '{"packages":{"":{},"node_modules/unknown":{"version":"1.0.0"}}}');
    assert.throws(() => thirdPartyLicenses(dir), /unknown: no license text found/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('the link to the licenses is named in every language', () => {
  assert.equal(Object.keys(aboutMessages).length, 8);
  for (const [locale, copy] of Object.entries(aboutMessages)) assert.ok(copy.thirdParty, locale);
});
