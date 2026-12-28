// Names no column can have: that of the row IDs, and the one under which an object keeps no value of its own.
export const isReservedName = (name) => name === '__rowId' || name === '__proto__';
