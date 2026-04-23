/** Same-origin app proxy path (must match `shopify.app.toml` [app_proxy] subpath + prefix). */
export const FREE_SHIPPING_CELEBRATION_SETTINGS_PATH =
  "/apps/cart-drawer-settings";

export async function fetchFreeShippingCelebrationEnabled(): Promise<
  boolean | null
> {
  try {
    const res = await fetch(FREE_SHIPPING_CELEBRATION_SETTINGS_PATH, {
      credentials: "same-origin",
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    const data: unknown = await res.json();
    if (
      typeof data === "object" &&
      data !== null &&
      "freeShippingCelebrationEnabled" in data
    ) {
      const v = (data as { freeShippingCelebrationEnabled: unknown })
        .freeShippingCelebrationEnabled;
      if (typeof v === "boolean") return v;
      if (typeof v === "string") return v.toLowerCase() === "true";
    }
    return null;
  } catch {
    return null;
  }
}
