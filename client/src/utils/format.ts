/**
 * Format currency in EUR
 */
export function formatCurrency(amount: number | string | null | undefined): string {
  if (amount === null || amount === undefined) return '0,00 €';

  const num = typeof amount === 'string' ? parseFloat(amount) : amount;

  if (isNaN(num)) return '0,00 €';

  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(num);
}

/**
 * Format number with French locale
 */
export function formatNumber(num: number | string | null | undefined): string {
  if (num === null || num === undefined) return '0';

  const n = typeof num === 'string' ? parseFloat(num) : num;

  if (isNaN(n)) return '0';

  return new Intl.NumberFormat('fr-FR').format(n);
}
