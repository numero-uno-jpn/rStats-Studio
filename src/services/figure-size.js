// A figure at its printed size: how many px to draw it in, and the resolution written into the PNG.

const MM_PER_INCH = 25.4;
/** The charts' 12 px text is printed at 8 pt: the size in mm of one px of the drawing. */
export const MM_PER_PX = (8 / 72) * MM_PER_INCH / 12;
/** Larger than an ordinary saved image, so that a full page at 600 dpi fits. */
export const MAX_PRINT_PIXELS = 64_000_000;

export const drawnPx = (mm) => Math.round(mm / MM_PER_PX);
/** The PNG's px for one px of a drawing `drawnWidth` px wide that is printed `widthMm` wide: never below the resolution (rounded up, and kept from falling to the px below). */
export const printScale = (drawnWidth, widthMm, dpi) => (Math.ceil((widthMm / MM_PER_INCH) * dpi) + 1e-6) / drawnWidth;
export const dpiOf = (pixels, mm) => pixels / (mm / MM_PER_INCH);

const CRC_TABLE = Uint32Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(bytes) {
  let c = 0xffffffff;
  for (const byte of bytes) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** The PNG with its resolution (a pHYs chunk after the header), so that other programs place it at its printed size. */
export function withResolution(png, dpi) {
  const HEADER_END = 33; // 8 bytes of signature and the IHDR chunk, always first
  const chunk = new Uint8Array(21);
  const view = new DataView(chunk.buffer);
  const perMetre = Math.round(dpi / MM_PER_INCH * 1000);
  view.setUint32(0, 9);
  chunk.set([0x70, 0x48, 0x59, 0x73], 4); // "pHYs"
  view.setUint32(8, perMetre);
  view.setUint32(12, perMetre);
  chunk[16] = 1; // per metre
  view.setUint32(17, crc32(chunk.subarray(4, 17)));
  const out = new Uint8Array(png.length + chunk.length);
  out.set(png.subarray(0, HEADER_END));
  out.set(chunk, HEADER_END);
  out.set(png.subarray(HEADER_END), HEADER_END + chunk.length);
  return out;
}
