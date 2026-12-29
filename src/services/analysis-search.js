// The search of the "Analysis" dialog: names, search terms and the texts of the beginner guides, so that a question
// in the reader's own words finds the method (as the search of Reactive stat, which reads its descriptions too).

/**
 * One spelling for what a reader takes as the same: spaces, hyphens and middle dots do not count, nor do width
 * (ｔ = t), accents (é = e), and in Japanese hiragana or katakana and small kana.
 */
export function searchKey(text) {
  return String(text ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').normalize('NFC')
    .toLowerCase()
    .replace(/[\u30a1-\u30f6]/g, (kana) => String.fromCharCode(kana.charCodeAt(0) - 0x60))
    .replace(/[ぁぃぅぇぉっゃゅょゎ]/g, (kana) => String.fromCharCode(kana.charCodeAt(0) + 1))
    .replace(/[\s\-‐‑‒–—−・･·ー=’']/g, '');
}

/**
 * The analyses that match, the best first: the name itself, a name that contains the words, a search term, then a
 * description. Of those that hold the words in a name or a term, the ones most people look for (`common`) come before the
 * others. Within each, the order of `items`.
 * @param {{ id: string, name: string, terms: string[], texts: string[], only?: string, common?: boolean }[]} items `only`: found by this word or its whole name alone
 * @returns {{ id: string, text: string }[]} `text` is the sentence that matched when neither name nor term did
 */
export function searchAnalyses(items, query) {
  const whole = searchKey(query);
  if (!whole) return [];
  // Several words may stand apart ("paired categories"); a lone letter ("t 検定") says too little by itself.
  const words = String(query).trim().split(/\s+/).map(searchKey).filter(Boolean);
  const apart = words.length > 1 && words.every((word) => word.length > 1) ? words : null;
  const found = [];
  for (const { id, name, terms, texts, only, common } of items) {
    const ownName = searchKey(name);
    if (only && searchKey(only) !== whole && ownName !== whole) continue;
    const ownTerms = terms.map(searchKey);
    let rank = -1;
    let text = '';
    if (ownName === whole || ownTerms.includes(whole)) rank = 0;
    else if (ownName.includes(whole)) rank = 1;
    else if (ownTerms.some((term) => term.includes(whole))) rank = 2;
    else {
      const own = [ownName, ...ownTerms].join(' ');
      if (apart?.every((word) => own.includes(word))) rank = 3;
      else {
        text = texts.find((item) => searchKey(item).includes(whole))
          ?? (apart && texts.find((item) => { const key = searchKey(item); return apart.every((word) => key.includes(word) || own.includes(word)); })) ?? '';
        if (text) rank = 4;
      }
    }
    if (rank >= 0) found.push({ id, text, rank: common && rank > 0 && rank < 4 ? rank / 10 : rank });
  }
  return found.sort((a, b) => a.rank - b.rank).map(({ id, text }) => ({ id, text }));
}

/** A text cut at the words that were searched for, to mark them, in the spelling of the text: [before, match, after]; no match gives [text, '', '']. */
export function markMatch(text, query) {
  const word = searchKey(query);
  let key = '';
  const from = []; // for each character of the key, where its character starts in the text, and where that ends
  let at = 0;
  for (const char of text) {
    const part = searchKey(char);
    key += part;
    for (let i = 0; i < part.length; i += 1) from.push([at, at + char.length]);
    at += char.length;
  }
  const found = word ? key.indexOf(word) : -1;
  if (found < 0) return [text, '', ''];
  const [start, end] = [from[found][0], from[found + word.length - 1][1]];
  return [text.slice(0, start), text.slice(start, end), text.slice(end)];
}
