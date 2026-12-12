import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config'

// App icons from public/app-icon.svg (sage pebble with the hand-drawn sprout).
// Maskable and Apple icons get the cream app background so they look right on any launcher.
export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...minimal2023Preset,
    maskable: { ...minimal2023Preset.maskable, padding: 0.25, resizeOptions: { background: '#F3EAD3' } },
    apple: { ...minimal2023Preset.apple, padding: 0.2, resizeOptions: { background: '#F3EAD3' } },
  },
  images: ['public/app-icon.svg'],
})
