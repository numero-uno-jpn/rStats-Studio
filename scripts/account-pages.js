// The pages about the price, the terms, the seller and privacy, made from docs/account/pages/<language>.md: ja/terms.html and
// so on (built files and dev server). Only where the app has the licence for commercial use (VITE_ACCOUNT, .env).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// In the order of the texts in the files.
export const ACCOUNT_PAGES = ['pricing', 'terms', 'commerce', 'privacy'];
const LANGUAGES = { ja: { other: 'en', name: '日本語', app: 'アプリを開く' }, en: { other: 'ja', name: 'English', app: 'Open the app' } };
const ADDRESSES = {
  '{contact}': 'https://www.emuyn.net/%E3%81%8A%E5%95%8F%E3%81%84%E5%90%88%E3%82%8F%E3%81%9B%E3%83%95%E3%82%A9%E3%83%BC%E3%83%A0',
};
const STYLE = `:root{color-scheme:light dark;--fg:#1a1a1a;--bg:#fff;--link:#0017c1;--line:#ccc;--head:#f2f2f2}
@media (prefers-color-scheme:dark){:root{--fg:#e8e8e8;--bg:#16181c;--link:#9db7ff;--line:#444;--head:#24272d}}
body{margin:0;padding:24px 16px 64px;font:16px/1.8 system-ui,sans-serif;color:var(--fg);background:var(--bg)}
header,main{max-width:760px;margin:0 auto}a{color:var(--link);overflow-wrap:anywhere}
nav{display:flex;flex-wrap:wrap;gap:4px 20px;padding:12px 0;border-bottom:1px solid var(--line)}nav [aria-current]{color:inherit;font-weight:700;text-decoration:none}
h1{margin:32px 0 16px;font-size:28px;line-height:1.4}h2{margin:36px 0 8px;font-size:20px;line-height:1.5}
.price{margin:16px 0;font-size:24px;font-weight:700;line-height:1.6}
.table{overflow-x:auto}table{width:100%;border-collapse:collapse}th,td{padding:8px 12px;border:1px solid var(--line);text-align:left;vertical-align:top}th{background:var(--head)}td:first-child{min-width:8em}`;

const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const inline = (text) => escape(text)
  .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>')
  .replace(/(^|[\s:|])([\w.]+@[\w.]+\w)/g, '$1<a href="mailto:$2">$2</a>');
const cells = (line, tag) => `<tr>${line.split('|').slice(1, -1).map((cell) => `<${tag}>${inline(cell.trim())}</${tag}>`).join('')}</tr>`;

/** The Markdown of these texts: headings, paragraphs, lists, tables, and the price in large letters (`> `). */
function block(text) {
  const lines = text.split('\n');
  const heading = /^(#{1,2}) (.+)$/.exec(text);
  if (heading) return `<h${heading[1].length}>${inline(heading[2])}</h${heading[1].length}>`;
  if (lines.every((line) => line.startsWith('> '))) return `<p class="price">${lines.map((line) => inline(line.slice(2))).join('<br>')}</p>`;
  if (lines.every((line) => line.startsWith('- '))) return `<ul>\n${lines.map((line) => `<li>${inline(line.slice(2))}</li>`).join('\n')}\n</ul>`;
  if (lines.every((line) => line.startsWith('|'))) return `<div class="table" tabindex="0"><table>\n<thead>${cells(lines[0], 'th')}</thead>\n<tbody>${lines.slice(2).map((line) => cells(line, 'td')).join('\n')}</tbody>\n</table></div>`;
  return `<p>${lines.map(inline).join('<br>')}</p>`;
}

/** { 'ja/terms.html': html, … } */
export function accountPages(root) {
  const pages = {};
  for (const [language, { other, app }] of Object.entries(LANGUAGES)) {
    let source = readFileSync(join(root, `docs/account/pages/${language}.md`), 'utf8').replaceAll('\r\n', '\n');
    for (const [name, address] of Object.entries(ADDRESSES)) source = source.replaceAll(name, address);
    const texts = source.split('\n---\n').slice(1).map((text) => text.trim()); // the first part is about the file
    if (texts.length !== ACCOUNT_PAGES.length) throw new Error(`docs/account/pages/${language}.md: ${texts.length} texts`);
    const titles = texts.map((text) => /^# (.+)$/m.exec(text)[1]);
    ACCOUNT_PAGES.forEach((page, index) => {
      const links = ACCOUNT_PAGES.map((name, at) => `<a href="${name}.html"${at === index ? ' aria-current="page"' : ''}>${escape(titles[at])}</a>`);
      pages[`${language}/${page}.html`] = `<!doctype html>
<html lang="${language}">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(titles[index])} · rStats Studio</title>
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
<link rel="alternate" hreflang="${other}" href="/${other}/${page}.html">
<style>${STYLE}</style>
</head>
<body>
<header><nav>${links.join('\n')}
<a href="/${other}/${page}.html" lang="${other}" hreflang="${other}">${LANGUAGES[other].name}</a>
<a href="/">${app}</a></nav></header>
<main>
${texts[index].split(/\n{2,}/).map(block).join('\n')}
</main>
</body>
</html>
`;
    });
  }
  return pages;
}

export function accountPagesPlugin() {
  let config;
  const shown = () => config.env.VITE_ACCOUNT === '1';
  return {
    name: 'account-pages',
    configResolved(resolved) { config = resolved; },
    generateBundle() {
      if (shown()) for (const [fileName, source] of Object.entries(accountPages(config.root))) this.emitFile({ type: 'asset', fileName, source });
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const name = request.url.split('?')[0].slice(1);
        if (!shown() || !/^(ja|en)\/\w+\.html$/.test(name)) return next();
        try {
          const page = accountPages(config.root)[name];
          if (!page) return next();
          response.setHeader('Content-Type', 'text/html; charset=utf-8');
          return response.end(page);
        } catch (error) { return next(error); }
      });
    },
  };
}
