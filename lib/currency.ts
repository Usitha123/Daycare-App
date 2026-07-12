export const CURRENCY = {
  symbol: 'Rs. ',
  locale: 'en-LK',
};

export function formatAmount(
  amount: number,
  options?: { minimumFractionDigits?: number; maximumFractionDigits?: number }
): string {
  const {
    minimumFractionDigits = 2,
    maximumFractionDigits = 2,
  } = options ?? {};
  return `${CURRENCY.symbol}${amount.toLocaleString(CURRENCY.locale, {
    minimumFractionDigits,
    maximumFractionDigits,
  })}`;
}

export function formatNumber(value: number): string {
  return value.toLocaleString(CURRENCY.locale);
}
