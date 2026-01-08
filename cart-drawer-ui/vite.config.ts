import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from "path";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: resolve(__dirname, "../extensions/gamify-extension/assets"),
    cssCodeSplit: false, // Disable CSS code splitting
    rollupOptions: {
      input: resolve(__dirname, "src/main.tsx"),
      output: {
        entryFileNames: "cart-drawer.js",
        assetFileNames: (assetInfo) => {
          if (assetInfo.name && assetInfo.name.endsWith('.css')) {
            return 'cart-drawer.css';
          }
          return assetInfo.name || 'assets/[name].[ext]';
        },
        inlineDynamicImports: true, // Inline dynamic imports
      },
    },
  },
})
