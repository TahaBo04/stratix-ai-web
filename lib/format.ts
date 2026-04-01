function insertThousandsSeparators(value: string): string {
  const sign = value.startsWith("-") ? "-" : "";
  const unsigned = sign ? value.slice(1) : value;
  const [whole, fraction] = unsigned.split(".");
  const withSeparators = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${sign}${fraction ? `${withSeparators}.${fraction}` : withSeparators}`;
}

export function formatNumber(value: number, fractionDigits = 0): string {
  return insertThousandsSeparators(value.toFixed(fractionDigits));
}

export function formatCurrency(value: number, fractionDigits = 2): string {
  return `$${formatNumber(value, fractionDigits)}`;
}

export function formatSignedCurrency(value: number, fractionDigits = 2): string {
  const absolute = formatCurrency(Math.abs(value), fractionDigits);
  return value >= 0 ? `+${absolute}` : `-${absolute}`;
}

export function formatPercent(value: number, fractionDigits = 2): string {
  return `${formatNumber(value, fractionDigits)}%`;
}

export function formatUtcDate(timestamp: string): string {
  const value = new Date(timestamp);
  if (Number.isNaN(value.getTime())) {
    return "--";
  }
  return value.toISOString().slice(0, 10);
}

export function formatUtcDateTime(timestamp: string): string {
  const value = new Date(timestamp);
  if (Number.isNaN(value.getTime())) {
    return "--";
  }
  return `${value.toISOString().slice(0, 16).replace("T", " ")} UTC`;
}
