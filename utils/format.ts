/**
 * Format a KAS amount as a string with up to 8 decimal places.  Do not
 * localise decimals here; leave localisation to UI components.
 */
export function formatKas(amount: number): string {
  return amount.toFixed(8).replace(/\.0+$/, '');
}

/**
 * Format a USD amount.  Always show two decimal places.
 */
export function formatUSD(amount: number): string {
  return amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}