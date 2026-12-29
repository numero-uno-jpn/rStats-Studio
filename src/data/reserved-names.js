// Names no column can have: those under which a row keeps its ID, its name and what the file said of its cells, and the one
// under which an object keeps no value of its own.
const RESERVED = ['__rowId', '__sourceRowName', '__importMeta', '__proto__'];
export const isReservedName = (name) => RESERVED.includes(name);
