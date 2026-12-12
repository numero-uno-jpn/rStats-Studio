const editableFields = new Set(['title', 'comment']);

export function updateNotebookBlock(blocks, id, field, value) {
  if (!editableFields.has(field)) return blocks;
  return blocks.map((block) => block.id === id ? { ...block, [field]: value } : block);
}

export function duplicateNotebookBlock(blocks, id, {
  idFactory = () => crypto.randomUUID(),
  createdAt = new Date().toISOString(),
  copySuffix = 'copy',
} = {}) {
  const index = blocks.findIndex((block) => block.id === id);
  if (index < 0) return { blocks, block: null };
  const source = blocks[index];
  const copy = {
    ...source,
    id: idFactory(),
    title: (source.title || source.label || 'Analysis') + ' — ' + copySuffix,
    comment: source.comment || '',
    createdAt,
    options: source.options ? structuredClone(source.options) : {},
  };
  const next = [...blocks];
  next.splice(index + 1, 0, copy);
  return { blocks: next, block: copy };
}

export function moveNotebookBlock(blocks, id, direction) {
  if (direction !== -1 && direction !== 1) return blocks;
  const from = blocks.findIndex((block) => block.id === id);
  const to = from + direction;
  if (from < 0 || to < 0 || to >= blocks.length) return blocks;
  const next = [...blocks];
  [next[from], next[to]] = [next[to], next[from]];
  return next;
}

export function removeNotebookBlock(blocks, id) {
  return blocks.filter((block) => block.id !== id);
}
