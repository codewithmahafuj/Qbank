import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'fonts/*.woff2'],
      devOptions: { enabled: false },
      manifest: {
        name: 'Qbank — BCS Preliminary Practice',
        short_name: 'Qbank',
        description: 'Flashcard-style practice for BCS Preliminary MCQs with instant feedback and explanations.',
        theme_color: '#ffffff',
        background_color: '#f4f5f7',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
          { src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,woff2}'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api/],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    rolldownOptions: {
      output: {
        // Split stable libraries into long-term-cacheable vendor chunks.
        // Clean dependency DAG (everything points at the react core, no cycles).
        manualChunks(id: string) {
          if (!id.includes('node_modules')) return;
          if (/[\\/](motion|framer-motion|motion-dom|motion-utils)[\\/]/.test(id) || id.includes('@animate-ui'))
            return 'vendor-motion';
          if (id.includes('i18next')) return 'vendor-i18n';
          if (id.includes('lucide-react')) return 'vendor-icons';
          if (
            id.includes('react-router') ||
            id.includes('react-dom') ||
            id.includes('scheduler') ||
            /[\\/]react[\\/]/.test(id)
          )
            return 'vendor-react';
          return 'vendor';
        },
      },
    },
  },
});