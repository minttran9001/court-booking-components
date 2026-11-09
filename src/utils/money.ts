export function formatMoney(
  money: { amount: number | string; currency: string } | null,
): string {
  if (!money) return "—";
  const amount = typeof money.amount === "string" ? Number(money.amount) : money.amount;
  if (!Number.isFinite(amount)) return "—";
  const currency = money.currency.trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(currency)) return `${amount} ${currency}`.trim();
  return new Intl.NumberFormat("en", { style: "currency", currency }).format(amount);
}
