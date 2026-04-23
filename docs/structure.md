# Repo layout
**Root** — Shopify Remix admin app (`app/`), Prisma, and `shopify app dev` / deploy entrypoint.  
**`cart-drawer-ui/`** — Vite + React cart drawer UI; build output is copied into the theme extension assets.  
**`extensions/gamify-extension/`** — Theme app extension: Liquid blocks (e.g. `cart-drawer.liquid`) load the built JS/CSS on the storefront.  
**Workflow** — [development.md](./development.md) (`fbDebug` + localhost Vite vs built assets; deploy on your schedule).
