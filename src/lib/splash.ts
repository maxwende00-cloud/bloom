/**
 * The startup screen (#splash in index.html) shows the logo while the app starts. It stays for at
 * least MIN_MS after launch, even when the app is ready sooner, then fades out and is removed.
 */
const MIN_MS = 2000

export function hideSplash(): void {
  const el = document.getElementById('splash')
  if (!el) return
  // Show the wordmark once its font is there, so it never flashes in a fallback font.
  const fontReady = document.fonts?.load('52px Schoolbell') ?? Promise.resolve()
  Promise.race([fontReady, new Promise((r) => setTimeout(r, 600))]).finally(() => el.classList.add('splash--ready'))

  const wait = Math.max(0, MIN_MS - performance.now())
  window.setTimeout(() => {
    el.classList.add('splash--out')
    window.setTimeout(() => el.remove(), 600)
  }, wait)
}
