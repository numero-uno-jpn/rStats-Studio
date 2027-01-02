// Takes the pictures of the page that presents the app (scripts/landing-pages.js): every demo is played to its end, in each
// language, and its last view is saved as public/welcome/<language>/<demo>.webp; the whole app as shared.jpg. Needs ffmpeg.
//   npm run build && npm run preview   (in another terminal)
//   node scripts/landing-shots.mjs [--base http://127.0.0.1:4173] [--languages ja,en] [--demos chart,meta]
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from '@playwright/test';
import { DEMOS } from '../src/data/demos.js';
import { supportedLocales } from '../src/i18n/messages.js';
import { PICTURE, SHARED_PICTURE } from './landing-pages.js';

const ALL = supportedLocales.map(({ code }) => code);
const { values } = parseArgs({ options: { base: { type: 'string', default: 'http://127.0.0.1:4173' }, languages: { type: 'string', default: ALL.join() }, demos: { type: 'string', default: DEMOS.map(({ id }) => id).join() }, workers: { type: 'string', default: '3' } } });
const SHARED = 'compare-groups'; // the demo whose end shows the whole app
const RATE = 6; // times the usual speed
// What the picture of a card begins with, where that is not the last view of the demo as it is; and the step (from 1) before
// which the demo is stopped, where its best view is on the way.
const FIRST = { 'first-steps': '.results-card', 'compare-groups': '.figure-area', logistic: '.figure-area', meta: '.figure-area', survival: '.survival-plot-host', 'table-one': '.table-one-table' };
const BEFORE = { survival: 10, 'table-one': 22 };
const raw = mkdtempSync(join(tmpdir(), 'landing-'));
const jobs = values.languages.split(',').flatMap((language) => values.demos.split(',').map((id) => ({ language, id })));

const browser = await chromium.launch();
async function take({ language, id }) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5, colorScheme: 'light', locale: language });
  try {
    const page = await context.newPage();
    await page.addInitScript((code) => { if (window.top === window) localStorage.setItem('rStatsStudioLocale', code); }, language);
    await page.addInitScript(() => { window.addEventListener('message', ({ data }) => { if (data?.type === 'step') window.demoStep = data.at; }); });
    await page.goto(`${values.base}/?demo=${id}`);
    await page.locator('[data-demo-action="pause"]:enabled').waitFor({ timeout: 60_000 });
    await page.evaluate((value) => document.querySelector('.demo-player iframe').contentWindow.postMessage({ type: 'rate', value }, location.origin), RATE);
    if (BEFORE[id]) {
      await page.waitForFunction((step) => window.demoStep >= step, BEFORE[id], { timeout: 240_000, polling: 20 });
      await page.locator('[data-demo-action="pause"]').click();
    } else await page.locator('[data-demo-action="replay"]').waitFor({ timeout: 240_000 });
    const app = page.frames()[1];
    await app.addStyleTag({ content: '#autopilot, .app-toast { display: none !important; }' });
    await page.waitForTimeout(800);
    const picture = async (to, { x, y, width }, size, quality) => {
      const file = join(raw, `${language}-${id}.png`);
      await page.screenshot({ path: file, clip: { x, y, width, height: width * size.height / size.width } });
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', file, '-vf', `scale=${size.width}:${size.height}:flags=lanczos`, ...quality, to]);
    };
    const folder = `public/welcome/${language}`;
    mkdirSync(folder, { recursive: true });
    if (id === SHARED) await picture(`${folder}/shared.jpg`, { x: 0, y: 0, width: 1440 }, SHARED_PICTURE, ['-q:v', '4']);
    const view = await app.evaluate(async ([first, widest]) => {
      const pane = document.querySelector('.centre-pane');
      const nav = parseFloat(getComputedStyle(pane).getPropertyValue('--centre-nav-height')) || 0;
      const box = pane.getBoundingClientRect();
      if (first) pane.scrollTop += document.querySelector(first).getBoundingClientRect().top - box.top - nav - 12;
      await new Promise((done) => { setTimeout(done, 500); });
      return { x: box.left, y: box.top + nav + 2, width: Math.min(box.width, widest) };
    }, [FIRST[id], id === 'table-one' ? 1050 : 900]);
    await picture(`${folder}/${id}.webp`, view, PICTURE, ['-c:v', 'libwebp', '-quality', '80']);
    console.log(`${language} ${id}`);
  } catch (error) { process.exitCode = 1; console.log(`${language} ${id}: ${error.message.split('\n')[0]}`); } finally { await context.close(); }
}
await Promise.all(Array.from({ length: Number(values.workers) }, async () => { while (jobs.length) await take(jobs.shift()); }));
await browser.close();
rmSync(raw, { recursive: true, force: true });
