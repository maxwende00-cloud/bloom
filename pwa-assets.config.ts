import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config'

// App icons from public/app-icon.svg (hand-drawn flower on a cream disc in an olive pebble).
// Maskable and Apple icons get the olive background so they look right on any launcher.
export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...minimal2023Preset,
    maskable: { ...minimal2023Preset.maskable, padding: 0.25, resizeOptions: { background: '#6E7D4B' } },
    apple: { ...minimal2023Preset.apple, padding: 0.2, resizeOptions: { background: '#6E7D4B' } },
  },
  images: ['public/app-icon.svg'],
})
