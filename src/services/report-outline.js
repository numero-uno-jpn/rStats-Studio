// The chapters of a report (docs/UI_SPECIFICATION.ja.md §22.3): an analysis is a chapter, and the analyses that go on from its
// result are parts of it (1, 1.1, 1.2). The dialog and the exported page take the order and the numbers from here.
//
// A section keeps `partOf` (the id of the section its chain starts with) and `apart` (taken out of it by the reader).
// Reports from before have neither: every section is a chapter. No Vue here.
import { moveItem } from './sortable.js';

/** What a section can show, in the order it is shown. `has`: which sections have it at all. */
export const REPORT_PARTS = [
  // A table or figure that was added by itself (report-items.js) is always shown, and has no settings.
  { key: 'includeResult', has: (section) => !section.snapshot?.kind }, { key: 'includeComment' }, { key: 'includeOptions', has: (section) => !section.snapshot?.kind },
  { key: 'includeCode', has: (section) => Boolean(section.snapshot?.code) },
  { key: 'includeRCode', has: (section) => Boolean(section.snapshot?.code?.r) },
  { key: 'includeProvenance' },
];
export const REPORT_ORDERS = ['record', 'old', 'new'];

const isIn = (section) => section.included !== false;
// Reports from before the R code had no choice about it.
const shows = (section, key) => section[key] ?? key === 'includeRCode';
const timeOf = (section) => section.sourceUpdatedAt ?? '';
const byTime = (a, b) => (timeOf(a) < timeOf(b) ? -1 : timeOf(a) > timeOf(b) ? 1 : 0);

/** The chapters in their order: [{ section, parts }]. */
export function reportChapters(sections = []) {
  const byId = new Map(sections.map((section) => [section.id, section]));
  const chapterOf = (section) => {
    const chapter = section.apart ? null : byId.get(section.partOf);
    return chapter && chapter !== section && !chapter.partOf ? chapter : section;
  };
  const chapters = new Map();
  for (const section of sections) if (chapterOf(section) === section) chapters.set(section.id, { section, parts: [] });
  for (const section of sections) if (chapterOf(section) !== section) chapters.get(chapterOf(section).id).parts.push(section);
  return [...chapters.values()];
}
const flat = (chapters) => chapters.flatMap(({ section, parts }) => [section, ...parts]);
const membersOf = ({ section, parts }) => [section, ...parts];
/** A chapter is as new as the newest of its set. */
const newestOf = (chapter) => membersOf(chapter).map(timeOf).reduce((last, time) => (time > last ? time : last), '');

/** The sections that are in the report, numbered: [{ section, number, level }]. A part whose chapter is left out is a chapter. */
export function reportOutline(sections = []) {
  const outline = [];
  let chapter = 0;
  for (const { section, parts } of reportChapters(sections)) {
    const included = parts.filter(isIn);
    if (isIn(section)) {
      chapter += 1;
      outline.push({ section, number: String(chapter), level: 1 });
      included.forEach((part, index) => outline.push({ section: part, number: `${chapter}.${index + 1}`, level: 2 }));
    } else for (const part of included) {
      chapter += 1;
      outline.push({ section: part, number: String(chapter), level: 1 });
    }
  }
  return outline;
}

/** `shown`: the items the list shows, of `all`; the move is by their places in the list. */
function moveShown(all, shown, from, to) {
  const next = moveItem(shown, from, to);
  const rest = all.filter((item) => item !== shown[from]);
  const at = next[to + 1] ? rest.indexOf(next[to + 1]) : next[to - 1] ? rest.indexOf(next[to - 1]) + 1 : rest.length;
  return [...rest.slice(0, at), shown[from], ...rest.slice(at)];
}
const hasIncluded = (chapter) => membersOf(chapter).some(isIn);
/** The chapters the list shows: without those left out, when they are hidden. */
export const shownChapters = (sections, hide = false) => reportChapters(sections)
  .filter((chapter) => !hide || hasIncluded(chapter))
  .map(({ section, parts }) => ({ section, parts: hide ? parts.filter(isIn) : parts }));

export function moveChapter(sections, from, to, hide = false) {
  const all = reportChapters(sections);
  return flat(moveShown(all, all.filter((chapter) => !hide || hasIncluded(chapter)), from, to));
}
export function movePart(sections, chapterId, from, to, hide = false) {
  return flat(reportChapters(sections).map((chapter) => (chapter.section.id !== chapterId ? chapter
    : { ...chapter, parts: moveShown(chapter.parts, hide ? chapter.parts.filter(isIn) : chapter.parts, from, to) })));
}

/** In the order chosen: that of the records ('record', by their ids), the oldest or the newest first; the parts as calculated. */
export function orderSections(sections, order, recordIds = []) {
  if (!REPORT_ORDERS.includes(order)) return flat(reportChapters(sections));
  const place = new Map(recordIds.map((id, index) => [id, index]));
  const placeOf = ({ section }) => place.get(section.sourceBlockId) ?? recordIds.length;
  const compare = order === 'record' ? (a, b) => placeOf(a) - placeOf(b) : (a, b) => {
    const [x, y] = order === 'old' ? [newestOf(a), newestOf(b)] : [newestOf(b), newestOf(a)];
    return x < y ? -1 : x > y ? 1 : 0;
  };
  return flat(reportChapters(sections).sort(compare).map(({ section, parts }) => ({ section, parts: [...parts].sort(byTime) })));
}

/** Take a section in or out; a chapter takes its parts with it. */
export function setIncluded(sections, section, included) {
  const chapter = reportChapters(sections).find((item) => item.section === section);
  for (const item of chapter ? membersOf(chapter) : [section]) item.included = included;
}

const newestFirst = (sections) => reportChapters(sections)
  .map((chapter) => ({ chapter, time: newestOf(chapter) })).sort((a, b) => (a.time > b.time ? -1 : a.time < b.time ? 1 : 0));
/** How far back the report goes: { count: chapters down to the oldest one in it, total, since: its time }. */
export function newestIncluded(sections) {
  const chapters = newestFirst(sections);
  const count = chapters.map(({ chapter }) => Boolean(hasIncluded(chapter))).lastIndexOf(true) + 1;
  return { count, total: chapters.length, since: count ? chapters[count - 1].time : null };
}
/** Go back to the `count` newest chapters. Only the chapters passed on the way change: what was left out by hand among the rest stays out. */
export function includeNewest(sections, count) {
  const chapters = newestFirst(sections);
  const { count: now } = newestIncluded(sections);
  chapters.slice(Math.min(now, count), Math.max(now, count))
    .forEach(({ chapter }) => membersOf(chapter).forEach((item) => { item.included = count > now; }));
}

/** What all chapters show: [{ key, state: 'all' | 'none' | 'some' }], without what none of them has. */
export function commonParts(sections) {
  return REPORT_PARTS.flatMap(({ key, has = () => true }) => {
    const values = sections.filter(has).map((section) => shows(section, key));
    if (!values.length) return [];
    return [{ key, state: values.every(Boolean) ? 'all' : values.some(Boolean) ? 'some' : 'none' }];
  });
}
export const partsOf = (section) => REPORT_PARTS.filter(({ has = () => true }) => has(section)).map(({ key }) => ({ key, on: shows(section, key) }));
export const setPart = (sections, key, on) => sections.forEach((section) => { section[key] = on; });

/** Put the sections of cards (`ids`) where their chains say. `roots`: services/record-chains.js, `chainRoots`. */
export function linkSections(sections, roots, ids) {
  const byRecord = new Map(sections.map((section) => [section.sourceBlockId, section]));
  for (const id of ids) {
    const section = byRecord.get(id);
    const chapter = byRecord.get(roots.get(id));
    if (section) section.partOf = chapter && chapter !== section ? chapter.id : null;
  }
}
