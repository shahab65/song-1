import { json } from "@remix-run/node";
import { authenticate } from "../shopify.server";

function parseCelebrationMetafield(value) {
  if (value === "false" || value === false) return false;
  return true;
}

const noStoreHeaders = {
  "Cache-Control": "private, no-store, max-age=0",
};

/**
 * App proxy: storefront fetches same-origin `/apps/cart-drawer-settings`
 * so celebration toggle updates without a full page reload (Liquid only runs on first paint).
 */
export const loader = async ({ request }) => {
  const fallback = json({ freeShippingCelebrationEnabled: true }, { headers: noStoreHeaders });
  try {
    const { admin } = await authenticate.public.appProxy(request);
    if (!admin) {
      return fallback;
    }

    const response = await admin.graphql(
      `#graphql
      query CartDrawerCelebrationSetting {
        shop {
          freeShippingCelebration: metafield(
            namespace: "custom"
            key: "free_shipping_celebration_enabled"
          ) {
            value
          }
        }
      }`,
    );

    const payload = await response.json();
    if (payload.errors?.length) {
      return fallback;
    }

    const raw = payload.data?.shop?.freeShippingCelebration?.value;
    return json(
      { freeShippingCelebrationEnabled: parseCelebrationMetafield(raw) },
      { headers: noStoreHeaders },
    );
  } catch (error) {
    if (error instanceof Response) {
      throw error;
    }
    return fallback;
  }
};
