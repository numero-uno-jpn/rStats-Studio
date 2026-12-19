/**
 * Read a browser File/Blob as the byte vector expected by rStats.js binary readers.
 * Kept separate so the conversion contract can be tested without a binary fixture.
 */
export async function readFileBytes(file) {
  if (!file || typeof file.arrayBuffer !== 'function') {
    throw new TypeError('Expected a File or Blob-like value.');
  }
  const buffer = await file.arrayBuffer();
  if (!(buffer instanceof ArrayBuffer)) {
    throw new TypeError('File arrayBuffer() must return an ArrayBuffer.');
  }
  return new Uint8Array(buffer);
}
