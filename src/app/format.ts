// Numbers as Italian results print them: comma decimals, fixed places, no grouping.
const formatters = new Map<string, Intl.NumberFormat>();

export function formatNumber(value: number, decimals: number, locale: string): string {
  const key = `${locale}|${decimals}`;
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      useGrouping: false,
    });
    formatters.set(key, formatter);
  }
  return formatter.format(value);
}
