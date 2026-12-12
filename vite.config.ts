import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  // Relative paths, so the built app works from any folder or sub-path (e.g. GitHub Pages).
  base: './',
  plugins: [
    react(),
    VitePWA({
      // Ask before switching to a new version, so nothing reloads in the middle of logging a watering.
      registerType: 'prompt',
      includeAssets: ['favicon.ico', 'icon.svg', 'apple-touch-icon-180x180.png'],
      manifest: {
        id: './',
        name: 'Blattwerk',
        short_name: 'Blattwerk',
        description: 'Deine Zimmerpflanzen: Regal, Gießplan mit Sommer und Winter, Tagebuch und Wunschliste. Alle Daten bleiben auf deinem Gerät.',
        lang: 'de',
        dir: 'ltr',
        start_url: './#/heute',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#F3EAD3',
        theme_color: '#F3EAD3',
        categories: ['lifestyle', 'utilities'],
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        shortcuts: [
          { name: 'Heute', url: './#/heute', icons: [{ src: 'pwa-192x192.png', sizes: '192x192' }] },
          { name: 'Pflanze hinzufügen', url: './#/regal/neu', icons: [{ src: 'pwa-192x192.png', sizes: '192x192' }] },
        ],
      },
      workbox: {
        // Everything the app needs offline, fonts included.
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        // German text only needs the Latin font subsets; others still load online if ever needed.
        globIgnores: ['**/*cyrillic*', '**/*greek*', '**/*vietnamese*'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  server: { host: true, port: 5173 },
  preview: { host: true, port: 4173 },
})
