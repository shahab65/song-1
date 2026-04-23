# Development workflow

This repo has two storefront-related surfaces: the **Remix admin app** (under `app/`) and the **theme app extension** cart drawer (Liquid + built React under `extensions/gamify-extension/` and `cart-drawer-ui/`).

## Cart drawer: how it loads on the store

1. The theme renders the **cart drawer app block** (`extensions/gamify-extension/blocks/cart-drawer.liquid`).
2. That Liquid outputs a root node, sets **`window.gami`** (cart JSON, checkout color, drawer title, free-shipping threshold, celebration toggle, etc.), then loads either **Vite (dev)** or **built assets (prod)**.

Until the HTML is rendered again, `window.gami` is whatever Liquid last wrote. Changing settings in the **admin app** does not update an already-open browser tab until you **reload the storefront** (or use the dev flow below).

## Inner loop: `fbDebug` + localhost (no deploy)

For fast UI work on the cart drawer:

1. Set the cart line item / cart **attribute** **`fbDebug`** to **`true`** (the Liquid block checks `cart.attributes.fbDebug`).
2. When that is true, the block loads **`http://localhost:5173`** (Vite client + `src/main.tsx`) instead of the theme’s `cart-drawer.js` / `cart-drawer.css` assets.
3. Run the Vite dev server from **`cart-drawer-ui/`** (e.g. repo root `npm run cart-drawer-run` or `cd cart-drawer-ui && yarn dev`).
4. Edit React/CSS in **`cart-drawer-ui/`**; the browser updates via HMR.

You typically still run the **Shopify app** (`shopify app dev` or `npm run dev`) if you need the admin or tunnels; for pure drawer UI, Vite + `fbDebug` is enough.

## Production-style assets (when you choose to)

When you want the store to use **compiled** JS/CSS instead of localhost:

1. Build from **`cart-drawer-ui/`** (`yarn build`). Output is written into **`extensions/gamify-extension/assets/`** (e.g. `cart-drawer.js`, `cart-drawer.css`).
2. Deploy or sync the **theme app extension** (and anything else you version) on **your** schedule—e.g. `shopify app deploy` or your own pipeline (`custom:deploy` in root `package.json` builds the drawer then deploys the app).

There is **no** requirement to deploy after every edit while you are using the `fbDebug` + Vite path.

## Admin app (Remix)

- **`npm run dev`** (or `shopify app dev`) runs the embedded admin and API routes.
- That is separate from the storefront drawer bundle; only deploy when you want those changes live.

## Related layout doc

High-level repo layout: [structure.md](./structure.md).
