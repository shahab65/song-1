import type { ICart, ICartItem } from "../types/ICart";
import { coerceMoneyMinor } from "./coerceMoneyMinor";

type LineLike = ICartItem & Record<string, unknown>;

/** Best-effort line total in minor units (Liquid `cart | json` vs `/cart.js`). */
export function lineItemMinorTotal(item: ICartItem): number {
  const rec = item as LineLike;
  for (const key of [
    "final_line_price",
    "line_price",
    "original_line_price",
  ] as const) {
    const v = rec[key];
    const n = coerceMoneyMinor(v);
    if (n > 0) return n;
  }

  const qty = Math.max(0, Math.round(Number(item.quantity) || 0));
  if (qty <= 0) return 0;

  for (const key of [
    "final_price",
    "discounted_price",
    "price",
    "original_price",
  ] as const) {
    const unit = coerceMoneyMinor(rec[key]);
    if (unit > 0) return unit * qty;
  }

  return 0;
}

/** Sum line totals in smallest currency unit. */
export function sumLineItemsMinor(items: ICart["items"]): number {
  return items.reduce((sum, item) => sum + lineItemMinorTotal(item), 0);
}

/**
 * Cart total for UI (e.g. free-shipping progress). Prefer `cart.total_price`
 * when it resolves to a positive minor amount; otherwise sum lines.
 */
export function deriveCartTotalMinor(cart: ICart): number {
  const lineSum = sumLineItemsMinor(cart.items);
  const api = coerceMoneyMinor(cart.total_price);
  if (api > 0) return api;
  return lineSum;
}
