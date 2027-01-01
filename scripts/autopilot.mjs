// The autopilot from outside (docs/AUTOPILOT.ja.md): many explorations at once, each in a browser of its own, and a list of
// what was found with the fewest steps that lead there. Nothing leaves this computer.
//   node scripts/autopilot.mjs explore --seeds 1-8 --steps 150 [--minutes 1] [--workers 4] [--locale ja] [--base http://127.0.0.1:4173] [--out folder]
//   node scripts/autopilot.mjs replay --file found.json [--nth 0]
//   node scripts/autopilot.mjs film [--script compare-groups,chart] [--locale ja,en] [--theme light,dark] [--width 1920 --height 1080] [--out folder]
//     a video (webm) of each script, and a picture (png) at each step with `shot`
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { chromium, firefox, webkit } from '@playwright/test';
import { shorten } from '../src/autopilot/shorten.js';

const { positionals: [what], values } = parseArgs({ allowPositionals: true, options: {
  seeds: { type: 'string', default: '1-4' }, steps: { type: 'string', default: '100' }, minutes: { type: 'string', default: '1' }, workers: { type: 'string', default: '4' },
  locale: { type: 'string', default: 'ja' }, base: { type: 'string', default: 'http://127.0.0.1:4173' }, out: { type: 'string' }, script: { type: 'string' }, theme: { type: 'string', default: 'light' },
  browser: { type: 'string', default: 'chromium' }, file: { type: 'string' }, nth: { type: 'string', default: '0' }, shorten: { type: 'boolean', default: false }, width: { type: 'string' }, height: { type: 'string' },
} });
values.width ??= what === 'film' ? '1920' : '1600';
values.height ??= what === 'film' ? '1080' : '1000';
values.out ??= what === 'film' ? 'autopilot-film' : 'autopilot-found';
const browser = await { chromium, firefox, webkit }[values.browser].launch();

/** What a problem is, whatever the numbers and names in it: the same is told once. */
const kindOf = ({ kind, text, where = '' }) => `${kind} ${where.replace(/:nth-child\(\d+\)|\[data-value="[^"]*"\]/g, '')} ${text.split('\n')[0].replace(/\d+(\.\d+)?/g, '#').slice(0, 160)}`;

/** Runs `begin` in a new browser and gives the session, also when the page is loaded anew on the way, or the time is over. */
async function session(begin, given, minutes, picture) {
  const context = await browser.newContext({ locale: values.locale, viewport: { width: Number(values.width), height: Number(values.height) } });
  const page = await context.newPage();
  const end = Date.now() + minutes * 60_000;
  try {
    await page.goto(values.base + '/#autopilot');
    await page.waitForFunction(() => window.rStatsAutopilot, null, { timeout: 30_000 });
    await page.evaluate(([name, options]) => { window.rStatsAutopilot.pace = 'fast'; void window.rStatsAutopilot[name](options); }, [begin, given]);
    let last = null;
    while (Date.now() < end) {
      const now = await page.evaluate(() => window.rStatsAutopilot?.session ?? null).catch(() => null);
      if (now) last = now;
      if (now?.finished) break;
      await new Promise((resolve) => { setTimeout(resolve, 250); });
    }
    if (picture && last?.problems.length) await page.screenshot({ path: picture }).catch(() => {});
    return last;
  } finally { await context.close(); }
}
async function inParallel(list, work) {
  const left = [...list];
  await Promise.all(Array.from({ length: Number(values.workers) }, async () => { while (left.length) await work(left.shift()); }));
}

const STRIP = 96;
const FILM = `<!doctype html><meta charset="utf-8"><style>
  html, body { height: 100%; margin: 0; overflow: hidden; background: #111827; }
  body { display: grid; grid-template-rows: 1fr ${STRIP}px; }
  iframe { width: 100%; height: 100%; border: 0; background: #fff; }
  p { display: grid; place-items: center; margin: 0; color: #fff; font: 600 34px/1.4 system-ui, "Segoe UI", "Hiragino Sans", "Noto Sans JP", "Yu Gothic UI", sans-serif; text-align: center; }
</style><iframe name="app" src="/#autopilot"></iframe><p></p>`;

if (what === 'explore') {
  // '1-8' or '13,15,19'
  const seeds = values.seeds.split(',').flatMap((part) => { const [from, to = from] = part.split('-').map(Number); return Array.from({ length: to - from + 1 }, (_, i) => from + i); });
  await mkdir(values.out, { recursive: true });
  const found = new Map();
  const write = () => writeFile(`${values.out}/found.json`, JSON.stringify([...found.values()], null, 1));
  let steps = 0;
  const tally = {};
  await inParallel(seeds, async (seed) => {
    const result = await session('explore', { seed, steps: Number(values.steps) }, Number(values.minutes), `${values.out}/seed-${seed}.png`).catch((error) => ({ trail: [], problems: [{ kind: 'stopped', text: error.message, at: 0 }] }));
    steps += result?.trail.length ?? 0;
    for (const [name, counts] of Object.entries(result?.tally ?? {})) for (const [key, value] of Object.entries(counts)) (tally[name] ??= {})[key] = key === 'slowest' ? Math.max(tally[name][key] ?? 0, value) : (tally[name][key] ?? 0) + value;
    for (const problem of result?.problems ?? []) {
      const key = kindOf(problem);
      const known = found.get(key);
      if (known) { known.times += 1; if (problem.at < known.trail.length) Object.assign(known, { problem, seed, trail: result.trail.slice(0, problem.at) }); } else found.set(key, { key, times: 1, seed, problem, trail: result.trail.slice(0, problem.at) });
    }
    await write(); // also when it is stopped on the way
    console.log(`番号 ${seed}: ${result?.trail.length ?? 0} 手、問題 ${result?.problems.length ?? 0} 件${result?.finished ? '' : ' (時間切れ)'}`);
  });
  const list = [...found.values()];
  if (values.shorten) await inParallel(list.filter(({ trail }) => trail.length > 1), async (item) => {
    item.trail = await shorten(item.trail, async (trail) => (await session('replay', trail, 1))?.problems.some((problem) => kindOf(problem) === item.key) ?? false, 25);
    item.shortened = true;
  });
  await write();
  console.log('\n手の種類ごと (回数、平均と最長のミリ秒、できなかった理由)');
  for (const [name, { times, ms, slowest, ...codes }] of Object.entries(tally)) console.log(`  ${name}: ${times} 回、${Math.round(ms / times)}、${slowest} ${Object.keys(codes).length ? JSON.stringify(codes) : ''}`);
  console.log(`\n${steps} 手で、${list.length} 種類`);
  for (const { key, times, seed, trail } of list) console.log(`- [${times} 回、番号 ${seed}、${trail.length} 手] ${key}`);
} else if (what === 'replay') {
  const item = JSON.parse(await readFile(values.file, 'utf8'))[Number(values.nth)];
  const result = await session('replay', item.trail, Number(values.minutes));
  console.log(JSON.stringify(result?.problems, null, 1));
} else if (what === 'film') {
  const { SCRIPTS } = await import('../src/autopilot/scripts/index.js');
  const wanted = values.script?.split(',') ?? SCRIPTS.map(({ id }) => id);
  const unknown = wanted.filter((id) => !SCRIPTS.some((script) => script.id === id));
  if (unknown.length) throw new Error(`台本がありません: ${unknown.join(', ')}`);
  await mkdir(values.out, { recursive: true });
  const size = { width: Number(values.width), height: Number(values.height) };
  const jobs = wanted.flatMap((id) => values.locale.split(',').flatMap((locale) => values.theme.split(',').map((theme) => ({ id, locale, theme }))));
  await inParallel(jobs, async ({ id, locale, theme }) => {
    const name = `${values.out}/${id}-${locale}-${theme}`;
    const begin = async (viewport, path) => {
      const context = await browser.newContext({ locale, viewport });
      const page = await context.newPage();
      await context.route(`${values.base}/autopilot-film`, (route) => route.fulfill({ contentType: 'text/html', body: FILM }));
      await page.goto(values.base + path);
      const app = () => page.frame({ name: 'app' }) ?? page.mainFrame();
      // The app starts anew with the theme; the old page is marked, to tell the new one from it.
      const ready = async (anew) => {
        for (let tries = 0; tries < 300; tries += 1) {
          if (await app().evaluate((marked) => Boolean(window.rStatsAutopilot) && !(marked && window.beforeTheTheme), anew).catch(() => false)) return;
          await page.waitForTimeout(100);
        }
        throw new Error('the app did not start');
      };
      await ready(false);
      await app().evaluate((preferences) => { window.beforeTheTheme = true; window.rStatsAutopilot.afresh(preferences); }, { rStatsStudioLocale: locale, rStatsStudioTheme: theme }).catch(() => {});
      await ready(true);
      await app().evaluate(() => { window.rStatsAutopilot.panel(false); window.focus(); });
      await page.waitForTimeout(1500); // the small figures of the start page
      return { context, page, app };
    };
    let told;
    const open = [];
    try {
      // The app is in a frame, with a strip for the captions under it, so that they cover nothing.
      const film = await begin(size, '/autopilot-film');
      open.push(film.context);
      await film.app().evaluate(() => { window.rStatsAutopilot.captionsTo((text) => { window.parent.document.querySelector('p').textContent = text; }); });
      // Only now: the film does not begin with an empty page.
      await film.page.screencast.start({ path: `${name}.webm`, size, quality: 95 });
      await film.page.waitForTimeout(600);
      told = await film.app().evaluate((script) => window.rStatsAutopilot.run(script), id);
      await film.page.waitForTimeout(1200);
      await film.page.screencast.stop();
      // The pictures on their own, without pointer and captions: taking one shows in a film.
      const still = await begin({ width: size.width, height: size.height - STRIP }, '/#autopilot');
      open.push(still.context);
      await still.page.exposeFunction('autopilotShot', async (shot) => { await still.page.waitForTimeout(700); await still.page.screenshot({ path: `${name}-${shot}.png` }); });
      const again = await still.page.evaluate((script) => {
        window.rStatsAutopilot.captionsTo(() => {});
        window.rStatsAutopilot.pace = 'fast';
        return window.rStatsAutopilot.run(script, { shot: (shot) => window.autopilotShot(shot) });
      }, id);
      if (told.ok) told = { ...again, problems: told.problems };
    } catch (error) { told = { ok: false, error: { text: error.message } }; } finally { for (const context of open) await context.close(); }
    if (!told.ok) process.exitCode = 1;
    console.log(`${told.ok ? '完了' : '途中で停止'}: ${name}.webm${told.ok ? '' : ` ${told.error?.text}`}${told.problems?.length ? ` 問題 ${told.problems.length} 件` : ''}`);
  });
} else console.log('explore、replay、film のどれかを指定してください');
await browser.close();
