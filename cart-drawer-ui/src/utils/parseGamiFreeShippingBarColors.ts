/** Defaults match the original storefront bar. */
export const DEFAULT_FREE_SHIPPING_TRACK_COLOR = "#d4d4d4";
export const DEFAULT_FREE_SHIPPING_FILL_COLOR = "#1a1a1a";
export const DEFAULT_FREE_SHIPPING_UNLOCKED_COLOR = "#2e7d32";

function normalizeHexColor(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const raw = value.trim();
  if (!raw) return fallback;
  const s = raw.startsWith("#") ? raw.slice(1) : raw;
  if (/^[0-9a-fA-F]{6}$/.test(s)) return `#${s.toLowerCase()}`;
  if (/^[0-9a-fA-F]{3}$/.test(s)) {
    return `#${s[0]}${s[0]}${s[1]}${s[1]}${s[2]}${s[2]}`.toLowerCase();
  }
  return fallback;
}

export interface FreeShippingBarColors {
  trackColor: string;
  fillColor: string;
  unlockedColor: string;
}

/** Read free-shipping bar colors from `window.gami` (Liquid). */
export function parseGamiFreeShippingBarColors(): FreeShippingBarColors {
  const g = typeof window !== "undefined" ? window.gami : undefined;
  return {
    trackColor: normalizeHexColor(
      g?.freeShippingProgressTrackColor,
      DEFAULT_FREE_SHIPPING_TRACK_COLOR,
    ),
    fillColor: normalizeHexColor(
      g?.freeShippingProgressFillColor,
      DEFAULT_FREE_SHIPPING_FILL_COLOR,
    ),
    unlockedColor: normalizeHexColor(
      g?.freeShippingProgressUnlockedColor,
      DEFAULT_FREE_SHIPPING_UNLOCKED_COLOR,
    ),
  };
}
