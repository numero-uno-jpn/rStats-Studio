// The page that presents the app, one in each language: de/index.html and so on, and welcome/index.html, which leads to the one
// in the language of the visitor (docs/UI_SPECIFICATION.ja.md §107). Static files without any part of the app (built files and dev server).
// The pictures, public/welcome/<language>/*.webp, are taken by scripts/landing-shots.mjs.
import { DEMOS } from '../src/data/demos.js';
import { accountPageLinks } from '../src/i18n/account-pages.js';
import { ACCOUNT_TEXTS } from '../src/i18n/account.js';
import { aboutMessages } from '../src/i18n/app-copy.js';
import { demoCopy, demoLength } from '../src/i18n/demos.js';
import { LANDING_TEXTS } from '../src/i18n/landing.js';
import { supportedLocales } from '../src/i18n/messages.js';

const SITE = 'https://rstats-studio.emuyn.net';
const SOURCE = 'https://github.com/numero-uno-jpn/rStats-Studio';
const KEY = 'rStatsStudioLocale'; // the setting of the app: a language chosen here is also that of the app
export const PICTURE = { width: 800, height: 500 };
export const SHARED_PICTURE = { width: 1200, height: 630 };

const STYLE = `:root{color-scheme:light dark;--fg:#111827;--soft:#4b5563;--bg:#fff;--card:#fff;--band:#f5f5fb;--line:#d1d5db;--brand:#4f46e5;--press:#4338ca;--on:#fff;--link:#4338ca}
@media (prefers-color-scheme:dark){:root{--fg:#f1f5f9;--soft:#cbd5e1;--bg:#0f172a;--card:#1e293b;--band:#162036;--line:#475569;--brand:#4f46e5;--press:#4338ca;--link:#a5b4fc}}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:16px}
body{margin:0;font:16px/1.7 system-ui,'Noto Sans JP',sans-serif;color:var(--fg);background:var(--bg);overflow-wrap:break-word}
.in{max-width:1160px;margin:0 auto;padding:0 20px}section{padding:56px 0}.band{background:var(--band)}
header .in{display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px;padding-top:12px;padding-bottom:12px}
.name{display:flex;align-items:center;gap:10px;margin-right:auto;font-size:18px;font-weight:700}
select{min-height:44px;max-width:100%;padding:8px 12px;border:1px solid var(--soft);border-radius:8px;background:var(--card);color:var(--fg);font:inherit}
.button{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:10px 24px;border:2px solid var(--brand);border-radius:8px;background:var(--brand);color:var(--on);font-weight:700;text-decoration:none}
.button:hover{background:var(--press);border-color:var(--press)}.button.second{background:transparent;border-color:var(--link);color:var(--link)}.button.second:hover{text-decoration:underline}
a{color:var(--link);text-underline-offset:3px}:is(a,select):focus-visible{outline:3px solid #000;outline-offset:2px;box-shadow:0 0 0 2px #ffd43d}
h1{margin:0 0 16px;font-size:clamp(26px,3.6vw,38px);line-height:1.35;text-wrap:balance}:is(h1,h2,h3):is(:lang(ja),:lang(ko),:lang(zh)){word-break:keep-all}h2{margin:0 0 12px;font-size:28px;line-height:1.4}h3{margin:0 0 6px;font-size:18px;line-height:1.5}
p{margin:0 0 16px}img{display:block;width:100%;height:auto;background:#fff}
.hero{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);align-items:center;gap:40px;padding-top:40px;padding-bottom:56px}.hero p{font-size:18px}.hero img{border:1px solid var(--line);border-radius:10px}
.buttons{display:flex;flex-wrap:wrap;gap:12px}
ul{margin:24px 0 0;padding:0;list-style:none}.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr));gap:20px}
.card{display:flex;flex-direction:column;height:100%;border:1px solid var(--line);border-radius:10px;background:var(--card);color:inherit;text-decoration:none;overflow:hidden}
.card:hover{border-color:var(--link)}.card:hover h3{text-decoration:underline}.card img{border-bottom:1px solid var(--line)}
.card div{display:flex;flex:1;flex-direction:column;padding:14px 16px 16px}.card p{margin:0 0 12px;color:var(--soft);font-size:15px;line-height:1.6}.card strong{margin-top:auto;color:var(--link)}
.what{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:28px 32px}.what p{margin:0;color:var(--soft)}
.price{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:20px;margin:24px 0}.price>div{padding:20px;border:1px solid var(--line);border-radius:10px;background:var(--card)}.price p{margin:0;color:var(--soft)}
.narrow{display:none;font-weight:700}footer{border-top:1px solid var(--line);padding:28px 0 48px}footer ul{display:flex;flex-wrap:wrap;gap:4px 24px;margin:0 0 12px}footer a{display:inline-block;padding:8px 0}footer p{margin:0;color:var(--soft)}
@media (max-width:900px){.hero{grid-template-columns:minmax(0,1fr);gap:28px}section{padding:40px 0}}
@media (max-width:720px){.narrow{display:block}}@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}`;

const escape = (text) => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const CODES = supportedLocales.map(({ code }) => code);
const alternates = [...CODES.map((code) => `<link rel="alternate" hreflang="${code}" href="${SITE}/${code}/">`), `<link rel="alternate" hreflang="x-default" href="${SITE}/welcome/">`].join('\n');
const head = (code, title, more) => `<!doctype html>
<html lang="${code}">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(title)}</title>
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
${alternates}
${more}
</head>`;
const ofGraph = (values) => Object.entries(values).map(([name, value]) => `<meta property="og:${name}" content="${escape(value)}">`).join('');

/** @param account the app has the licence for commercial use, and with it the pages about it (VITE_ACCOUNT, .env) */
function landingPage(code, account) {
  const text = LANDING_TEXTS[code];
  const demo = demoCopy(code);
  const { commercial, kinds } = ACCOUNT_TEXTS[code];
  const picture = (name) => `/welcome/${code}/${name}.webp`;
  const size = ({ width, height }) => `width="${width}" height="${height}"`;
  const links = account ? accountPageLinks(code) : [];
  const card = ({ id, seconds }) => `<li><a class="card" href="/?demo=${id}" data-demo="${id}">
<img src="${picture(id)}" ${size(PICTURE)} alt="" loading="lazy">
<div><h3>${escape(demo.demos[id].title)}</h3><p>${escape(demo.demos[id].text)}</p><strong>▶ ${escape(`${demo.play} · ${demoLength(code, seconds)}`)}</strong></div></a></li>`;
  return `${head(code, text.title, `<meta name="description" content="${escape(text.text)}">
<link rel="canonical" href="${SITE}/${code}/">
${ofGraph({ type: 'website', site_name: 'rStats Studio', title: text.title, description: text.text, url: `${SITE}/${code}/`, image: `${SITE}/welcome/${code}/shared.jpg`, 'image:width': SHARED_PICTURE.width, 'image:height': SHARED_PICTURE.height })}
<meta name="twitter:card" content="summary_large_image">
<style>${STYLE}</style>`)}
<body>
<header><div class="in"><span class="name"><img src="/logo-64.png" alt="" style="width:36px;background:none" width="36" height="36">rStats Studio</span>
<select id="language" aria-label="${escape(text.language)}">${supportedLocales.map((item) => `<option value="${item.code}" lang="${item.code}"${item.code === code ? ' selected' : ''}>${escape(item.label)}</option>`).join('')}</select>
<a class="button" href="/">${escape(text.open)}</a></div>
<noscript><p class="in">${supportedLocales.map((item) => `<a href="/${item.code}/" lang="${item.code}">${escape(item.label)}</a>`).join(' · ')}</p></noscript></header>
<main>
<div class="in hero"><div><h1>${escape(text.lead)}</h1><p>${escape(text.text)}</p><div class="buttons"><a class="button" href="/">${escape(text.open)}</a><a class="button second" href="#demos">${escape(text.see)}</a></div></div>
<img src="/welcome/${code}/shared.jpg" ${size(SHARED_PICTURE)} alt=""></div>
<section id="demos" class="band"><div class="in"><h2>${escape(text.demos)}</h2><p>${escape(text.demosText)}</p><p class="narrow">${escape(demo.narrow)}</p>
<ul class="cards">
${DEMOS.map(card).join('\n')}
</ul></div></section>
<section><div class="in"><h2>${escape(text.can)}</h2>
<ul class="what">
${text.items.map(([title, about]) => `<li><h3>${escape(title)}</h3><p>${escape(about)}</p></li>`).join('\n')}
</ul></div></section>
${account ? `<section id="price" class="band"><div class="in"><h2>${escape(text.price)}</h2>
<div class="price"><div><h3>${escape(commercial.free)}</h3><p>${escape(commercial.freeUse)}</p></div><div><h3>${escape(kinds.signedOut)}</h3><p>${escape(commercial.paidUse)}</p></div></div>
<p><a href="${links[0].href}">${escape(links[0].name)}</a></p></div></section>` : ''}
</main>
<footer><div class="in"><ul>${[...links, { href: SOURCE, name: text.source }].map(({ href, name }) => `<li><a href="${href}">${escape(name)}</a></li>`).join('')}</ul>
<p>${escape(aboutMessages[code].check)}</p></div></footer>
<script>
const language = document.getElementById('language');
addEventListener('pageshow', () => { language.value = document.documentElement.lang; });
language.addEventListener('change', () => {
  try { localStorage.setItem('${KEY}', language.value); } catch { /* the page still changes */ }
  location.assign('/' + language.value + '/' + location.hash);
});
</script>
</body>
</html>
`;
}

/** As firstLocale (src/i18n/first-locale.js): the language chosen before, else the browser's, else English. */
const welcomePage = () => `${head('en', 'rStats Studio', `<script>
const codes = ${JSON.stringify(CODES)};
const base = (tag) => String(tag).toLowerCase().split('-')[0];
let chosen = null;
try { chosen = localStorage.getItem('${KEY}'); } catch { /* not available */ }
const code = codes.includes(chosen) ? chosen : (navigator.languages ?? []).map((tag) => codes.find((one) => base(one) === base(tag))).find(Boolean) ?? 'en';
location.replace('/' + code + '/' + location.hash);
</script>`)}
<body><noscript><ul>${supportedLocales.map(({ code, label }) => `<li><a href="/${code}/" lang="${code}">${escape(label)}</a></li>`).join('')}</ul></noscript></body>
</html>
`;

/** { 'ja/index.html': html, …, 'welcome/index.html': html } */
export const landingPages = ({ account = true } = {}) => ({
  ...Object.fromEntries(CODES.map((code) => [`${code}/index.html`, landingPage(code, account)])), 'welcome/index.html': welcomePage(),
});

export function landingPagesPlugin() {
  let config;
  const pages = () => landingPages({ account: config.env.VITE_ACCOUNT === '1' });
  return {
    name: 'landing-pages',
    configResolved(resolved) { config = resolved; },
    generateBundle() {
      for (const [fileName, source] of Object.entries(pages())) this.emitFile({ type: 'asset', fileName, source });
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const [, name, slash] = /^\/([\w-]+)(\/?)(?:index\.html)?(?:\?.*)?$/.exec(request.url) ?? [];
        const page = name && pages()[`${name}/index.html`];
        if (!page) return next();
        if (!slash) { response.writeHead(302, { location: `/${name}/` }); return response.end(); }
        response.setHeader('Content-Type', 'text/html; charset=utf-8');
        return response.end(page);
      });
    },
  };
}
