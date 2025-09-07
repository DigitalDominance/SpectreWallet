/**
 * Query key builders for React Query.  Using dedicated helper functions
 * avoids accidental key collisions and makes it easier to update keys in a
 * single place.  Do not include secrets (addresses, mnemonics, etc.) in
 * these keys; pass them as variables into the query functions instead.
 */

export const queryKeys = {
  balance: (address: string) => ['balance', address] as const,
  transactions: (address: string) => ['transactions', address] as const,
  feeEstimate: ['feeEstimate'] as const,
  priceUSD: ['priceUSD'] as const,
  krc20: (address: string) => ['krc20', address] as const,
};