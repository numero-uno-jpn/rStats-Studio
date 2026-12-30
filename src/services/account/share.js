// The links to tell others about the app, at the bottom of the Research Notebook (components/AccountPanel.vue).
// Plain links to the page of each service where a post is written: nothing of theirs is loaded, and nothing is sent before a
// press. Only the name of the app, a line about it and its address are passed on, never data or results.
export const APP_ADDRESS = 'https://rstats-studio.emuyn.net/';

const query = (values) => new URLSearchParams(values).toString();
const SERVICES = {
  line: { name: 'LINE', href: (text, url) => `https://social-plugins.line.me/lineit/share?${query({ url })}` },
  weibo: { name: '微博', href: (text, url) => `https://service.weibo.com/share/share.php?${query({ url, title: text })}` },
  whatsapp: { name: 'WhatsApp', href: (text, url) => `https://wa.me/?${query({ text: `${text} ${url}` })}` },
  x: { name: 'X', href: (text, url) => `https://x.com/intent/post?${query({ text, url })}` },
  facebook: { name: 'Facebook', href: (text, url) => `https://www.facebook.com/sharer/sharer.php?${query({ u: url })}` },
  linkedin: { name: 'LinkedIn', href: (text, url) => `https://www.linkedin.com/sharing/share-offsite/?${query({ url })}` },
};
// What is used where the language is spoken (the user's choice, 2026-12-31). KakaoTalk and WeChat have no such page: "Copy link".
const OF_LOCALE = {
  en: ['x', 'facebook', 'linkedin'],
  ja: ['line', 'x', 'facebook'],
  zh: ['weibo', 'x', 'facebook', 'linkedin'],
  ko: ['x', 'facebook'],
};
const ELSEWHERE = ['whatsapp', 'x', 'facebook', 'linkedin'];

/** The services for a language: [{ id, name, href }]. `text`: the line about the app. */
export const shareLinks = (locale, text) => (OF_LOCALE[locale] ?? ELSEWHERE)
  .map((id) => ({ id, name: SERVICES[id].name, href: SERVICES[id].href(text, APP_ADDRESS) }));

/** Not beside a licence, nor while it is not known whether there is one. `kind`: of accountView (status.js). */
export const offersSharing = (kind) => ['signedOut', 'unverified', 'none', 'expired'].includes(kind);
