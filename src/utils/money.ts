
export function rupeesToPaise(amount: string): number {
  const value = Number(amount);

  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.round(value * 100);
}

export function formatMoney(paise: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(paise / 100);
}
