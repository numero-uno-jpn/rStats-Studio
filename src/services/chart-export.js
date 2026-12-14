export const MAX_PNG_EXPORT_PIXELS = 16_000_000;
export const MAX_PNG_EXPORT_DIMENSION = 16_384;

export function getPngExportDimensions(width, height) {
  const sourceWidth = Number(width);
  const sourceHeight = Number(height);
  if (!Number.isFinite(sourceWidth) || !Number.isFinite(sourceHeight) || sourceWidth <= 0 || sourceHeight <= 0) {
    throw new RangeError('Chart dimensions must be positive finite numbers.');
  }

  const scale = Math.min(
    2,
    Math.sqrt(MAX_PNG_EXPORT_PIXELS / (sourceWidth * sourceHeight)),
    MAX_PNG_EXPORT_DIMENSION / Math.max(sourceWidth, sourceHeight),
  );
  return {
    width: Math.max(1, Math.floor(sourceWidth * scale)),
    height: Math.max(1, Math.floor(sourceHeight * scale)),
    scale,
  };
}
