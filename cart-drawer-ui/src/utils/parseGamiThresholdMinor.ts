import { coerceMoneyMinor } from "./coerceMoneyMinor";

/** Parse free-shipping threshold from `window.gami` (Liquid: number, string, or money-shaped object). */
export function parseGamiThresholdMinor(raw: unknown): number | undefined {
  if (raw === undefined || raw === null) return undefined;
  const n = coerceMoneyMinor(raw);
  if (!Number.isFinite(n) || n <= 0) return undefined;
  return Math.floor(n);
}
