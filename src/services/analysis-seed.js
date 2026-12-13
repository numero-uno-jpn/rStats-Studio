export const MAX_ANALYSIS_SEED = 2147483647;

function secureUint32() {
  if (globalThis.crypto?.getRandomValues) {
    const values = new Uint32Array(1);
    globalThis.crypto.getRandomValues(values);
    return values[0];
  }
  return Math.floor(Math.random() * 0x100000000);
}

export function createAnalysisSeed(randomUint32 = secureUint32) {
  const value = randomUint32();
  if (!Number.isInteger(value) || value < 0 || value > 0xffffffff) {
    throw new RangeError('The random source must return an unsigned 32-bit integer.');
  }
  return value & MAX_ANALYSIS_SEED;
}

export function isValidAnalysisSeed(value) {
  return Number.isInteger(value) && Math.abs(value) <= MAX_ANALYSIS_SEED;
}
