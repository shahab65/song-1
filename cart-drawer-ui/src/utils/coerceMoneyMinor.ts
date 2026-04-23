/**
 * Normalize Shopify / Liquid money values to integer minor units (cents/pence).
 * Handles: number, digit strings, decimal major strings, and { amount }, { shop_money: { amount } }.
 */
export function coerceMoneyMinor(value: unknown): number {
  if (value === null || value === undefined) return 0;

  if (typeof value === "number" && Number.isFinite(value)) {
    return Math.round(value);
  }

  if (typeof value === "string") {
    const t = value.trim();
    if (!t) return 0;
    if (t.includes(".")) {
      const majors = parseFloat(t.replace(/,/g, ""));
      return Number.isFinite(majors) ? Math.round(majors * 100) : 0;
    }
    const n = parseInt(t.replace(/,/g, ""), 10);
    return Number.isFinite(n) ? n : 0;
  }

  if (typeof value === "object") {
    const o = value as Record<string, unknown>;
    if ("amount" in o) return coerceMoneyMinor(o.amount);
    if (o.shop_money && typeof o.shop_money === "object") {
      return coerceMoneyMinor(
        (o.shop_money as Record<string, unknown>).amount,
      );
    }
    if (typeof o.cents === "number" && Number.isFinite(o.cents)) {
      return Math.round(o.cents);
    }
  }

  return 0;
}
