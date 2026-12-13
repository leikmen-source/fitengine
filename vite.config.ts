import tailwind from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [react(), tailwind(), VitePWA({ registerType: 'autoUpdate', manifest: {
    name: 'FitEngine', short_name: 'FitEngine', display: 'standalone', theme_color: '#101418', background_color: '#101418', lang: 'pl',
    icons: [192, 512].map((s) => ({ src: `icon-${s}.png`, sizes: `${s}x${s}`, type: 'image/png', purpose: 'any maskable' })),
  }, workbox: { globPatterns: ['**/*.{js,css,html,png}'] } })],
});
