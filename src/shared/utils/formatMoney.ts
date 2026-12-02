export const CURRENCY = {
  code: "INR",
  symbol: "₹",
  locale: "en-IN",
} as const;

const moneyFormatter = new Intl.NumberFormat(CURRENCY.locale, {
  style: "currency",
  currency: CURRENCY.code,
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const countFormatter = new Intl.NumberFormat(CURRENCY.locale);

export function formatMoney(minorUnits: number) {
  return moneyFormatter.format(minorUnits / 100);
}

export function formatCurrencyAmount(amount: number) {
  return moneyFormatter.format(amount);
}

export function formatCount(value: number) {
  return countFormatter.format(value);
}

export function moneyLabel(label: string) {
  return `${label} (${CURRENCY.symbol})`;
}
