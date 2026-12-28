// Which analysis an analysis goes on from: it used the fitted model of another card, or a column made from its result.
// Only what was really used counts, not what was run next to it (the user, 2026-12-28). No Vue here.
import { columnsRead } from './analysis-dependencies.js';
import { modelCardIds } from './card-models.js';
import { isLive, isResultColumn } from './transforms/derived-columns.js';

const madeAt = (record) => record.createdAt ?? record.updatedAt ?? '';

/** The ids of the cards whose results a card used. `variables`: those of the data now, for the origin of the columns. */
export function sourceIds(record, variables = []) {
  const models = record.dependencies?.models?.map(({ id }) => id) ?? modelCardIds(record.section, record.options);
  const known = new Map([...variables, ...(record.inputSnapshot?.dataset?.variables ?? [])].map((variable) => [variable.id, variable]));
  const found = new Set(models);
  const seen = new Set();
  const visit = (id) => {
    if (seen.has(id)) return;
    seen.add(id);
    const variable = known.get(id);
    if (isResultColumn(variable)) found.add(variable.derivedFrom.analysis.recordId);
    else if (isLive(variable)) variable.derivedFrom.sources?.forEach(visit);
  };
  [...columnsRead(record), ...(record.dependencies?.filterOnlyColumnIds ?? [])].forEach(visit);
  found.delete(record.id);
  return [...found];
}

/**
 * Card id → the id of the card its chain starts with (its own id for a card that goes on from none).
 * Of several sources, the one made last leads; a source that is gone does not count.
 */
export function chainRoots(records, variables = []) {
  const byId = new Map(records.map((record) => [record.id, record]));
  const sourceOf = (record) => sourceIds(record, variables).map((id) => byId.get(id)).filter(Boolean)
    .reduce((last, item) => (!last || madeAt(item) > madeAt(last) ? item : last), null);
  return new Map(records.map((record) => {
    const passed = new Set([record.id]);
    let root = record;
    for (let next = sourceOf(root); next; next = sourceOf(root)) {
      // Cards that refer to each other (only in a damaged file) make no chain.
      if (passed.has(next.id)) return [record.id, record.id];
      passed.add(next.id);
      root = next;
    }
    return [record.id, root.id];
  }));
}
