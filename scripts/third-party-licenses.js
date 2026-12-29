// Collects the license texts of everything the application ships, from package-lock.json and
// node_modules, and serves them as third-party-licenses.txt (built file and dev server).
// Generated at build time so that it cannot fall behind the installed versions.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export const LICENSES_FILE = 'third-party-licenses.txt';

// Development packages of which a part ends up in the output (CSS theme and utilities, module preload helper).
const SHIPPED_DEV_PACKAGES = ['tailwindcss', 'vite'];
const LICENSE_NAME = /^(licen[cs]e|copying)(\.(md|txt))?$/i;
const NOTICE_NAME = /^(notice|third_party_notices)(\.(md|txt))?$/i;
const RULE = '='.repeat(80);

const readText = (path) => readFileSync(path, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').trim();

function filesText(dir, pattern) {
  return readdirSync(dir).filter((name) => pattern.test(name)).sort().map((name) => readText(join(dir, name))).join('\n\n');
}

function licenseText(root, name, dir) {
  if (name === 'vite') {
    // The rest of the file lists the packages bundled in the build tool itself, which are not shipped.
    const [own, others] = readText(join(dir, 'LICENSE.md')).split(/^# Licenses of bundled dependencies$/m);
    if (others === undefined) throw new Error('vite: LICENSE.md no longer has the expected sections');
    return own.trim();
  }
  const text = filesText(dir, LICENSE_NAME);
  if (text) return text;
  if (name.startsWith('@firebase/')) {
    // No license file in the packages; their package.json and the headers of their sources state Apache-2.0.
    const apache = filesText(join(root, 'node_modules/material-icons'), LICENSE_NAME);
    const { license } = JSON.parse(readText(join(dir, 'package.json')));
    if (license === 'Apache-2.0' && apache.includes('Apache License')) return `Copyright Google LLC\n\n${apache}`;
  }
  if (name === '@jspreadsheet/formula') {
    // No license file or field in the package; only the header of its source states MIT.
    const header = readText(join(dir, 'dist/index.js')).split('*/')[0];
    if (/License:.*MIT/.test(header)) {
      const mit = filesText(join(root, 'node_modules/jspreadsheet-ce'), LICENSE_NAME);
      return `The package has no license file. The header of its source file says:\n\n${header}*/\n\nThe MIT License as published with Jspreadsheet CE, by the same company:\n\n${mit}`;
    }
  }
  throw new Error(`${name}: no license text found; add it to scripts/third-party-licenses.js`);
}

function licenseName(manifest) {
  return manifest.license ?? manifest.licenses?.map(({ type }) => type).join(', ') ?? 'see the text';
}

// Every production dependency in the lockfile, direct or not (a few are not in the output; none is missing).
export function shippedPackages(root) {
  const { packages } = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'));
  return Object.entries(packages)
    .map(([path, entry]) => ({ path, name: path.split('node_modules/').pop(), entry }))
    .filter(({ path, name, entry }) => path && (SHIPPED_DEV_PACKAGES.includes(name) || !(entry.dev || entry.optional || entry.devOptional)))
    .map(({ path, name }) => {
      const dir = join(root, path);
      if (!existsSync(dir)) throw new Error(`${name}: not installed; run npm ci`);
      const manifest = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
      return { name, version: manifest.version, license: licenseName(manifest), text: licenseText(root, name, dir), notices: filesText(dir, NOTICE_NAME) };
    })
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
}

export function thirdPartyLicenses(root) {
  const packages = shippedPackages(root);
  const groups = new Map();
  for (const item of packages) groups.set(item.text, [...(groups.get(item.text) ?? []), item]);
  const title = ({ name, version, license }) => `${name} ${version} (${license})`;
  const sections = [...groups].map(([text, items]) => `${items.map(title).join('\n')}\n\n${text}`);
  for (const { name, version, notices } of packages) if (notices) sections.push(`Notices of ${name} ${version}\n\n${notices}`);
  return 'rStats Studio: licenses of the third-party software\n\n'
    + 'rStats Studio includes the software below, which keeps its own licenses.\n'
    + 'This file is generated from the installed packages when the application is built.\n\n'
    + sections.map((section) => `${RULE}\n${section}\n`).join('\n');
}

export function thirdPartyLicensesPlugin() {
  let config;
  return {
    name: 'third-party-licenses',
    configResolved(resolved) { config = resolved; },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: LICENSES_FILE, source: thirdPartyLicenses(config.root) });
    },
    configureServer(server) {
      server.middlewares.use(`${config.base}${LICENSES_FILE}`, (request, response, next) => {
        try {
          const text = thirdPartyLicenses(config.root);
          response.setHeader('Content-Type', 'text/plain; charset=utf-8');
          response.end(text);
        } catch (error) { next(error); }
      });
    },
  };
}
