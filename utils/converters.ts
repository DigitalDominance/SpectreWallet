/**
 * Convert sompi (the smallest unit of KAS) to a KAS floating point number.
 * The API returns balances and amounts as either numbers or strings; using
 * `BigInt` ensures no precision is lost.  Note that converting back to
 * floating point may introduce rounding for very large values.
 */
export function sompiToKas(sompi: bigint | number | string): number {
  const big = typeof sompi === 'bigint' ? sompi : BigInt(sompi);
  // 1 KAS = 1e8 sompi
  return Number(big) / 1e8;
}

/**
 * Convert a KAS amount to sompi.  Accepts numbers or strings.  The result
 * is rounded to the nearest integer sompi.
 */
export function kasToSompi(kas: number | string): bigint {
  const num = typeof kas === 'number' ? kas : Number(kas);
  return BigInt(Math.round(num * 1e8));
}