import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import type { Plugin } from 'vite'

/**
 * Build only: drop the English source wording from data/plants.json (light, water_rule, problems)
 * and the check notes. The app shows the German "de" texts; the English stays in the repo for
 * checking against the sources (and for the tests, which run without this plugin).
 */
function slimPlantData(): Plugin {
  return {
    name: 'slim-plant-data',
    apply: 'build',
    enforce: 'pre', // runs on the raw JSON, before Vite turns it into a module
    transform(code, id) {
      if (!id.replace(/\\/g, '/').endsWith('/data/plants.json')) return null
      const data = JSON.parse(code) as { plants: Record<string, unknown>[]; [k: string]: unknown }
      const { verified: _v, dryness_check_levels: _d, ...rest } = data
      const plants = data.plants.map(({ light: _l, water_rule: _w, problems: _p, ...keep }) => keep)
      return { code: JSON.stringify({ ...rest, plants }), map: null }
    },
  }
}

export default defineConfig({
  // Relative paths, so the built app works from any folder or sub-path (e.g. GitHub Pages).
  base: './',
  plugins: [
    react(),
    slimPlantData(),
    VitePWA({
      // Ask before switching to a new version, so nothing reloads in the middle of logging a watering.
      registerType: 'prompt',
      includeAssets: ['favicon.ico', 'icon.svg', 'apple-touch-icon-180x180.png'],
      manifest: {
        id: './',
        name: 'Bloom',
        short_name: 'Bloom',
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
