import { useEffect, useRef, useState } from 'react'

/** 22:00 to 6:00: the buddy is sleepy. */
const isNight = (d = new Date()) =>
  (import.meta.env.DEV && new URLSearchParams(location.search).has('nacht')) || d.getHours() >= 22 || d.getHours() < 6

/**
 * Bloom's sprout buddy: an original character standing on the bottom nav. Decorative, and taps pass
 * through him, except for the top of his head. Moments:
 * - he waves once when the app opens (not at night),
 * - at night he is sleepy: eyes closed, a few little "z" float up,
 * - easter egg: pat his head and he closes his eyes happily while a heart floats up.
 */
export default function SproutBuddy() {
  const [happy, setHappy] = useState(0)
  const [night, setNight] = useState(isNight)
  const [waving, setWaving] = useState(false)
  const timer = useRef<number>(undefined)

  useEffect(() => {
    // Wave once the startup screen (shown for the first ~2 s, see lib/splash.ts) has faded.
    let stopWave = 0
    const wave = window.setTimeout(() => {
      if (isNight()) return
      setWaving(true)
      stopWave = window.setTimeout(() => setWaving(false), 2600)
    }, Math.max(300, 2500 - performance.now()))
    // Check the clock every minute and when the app comes back to the foreground.
    const tick = () => setNight(isNight())
    const interval = window.setInterval(tick, 60_000)
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearTimeout(wave)
      window.clearTimeout(stopWave)
      window.clearTimeout(timer.current)
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [])

  const pat = () => {
    window.clearTimeout(timer.current)
    setHappy((n) => n + 1) // a new key restarts the heart animation on every tap
    timer.current = window.setTimeout(() => setHappy(0), 1800)
  }

  const face = happy ? 'happy' : night ? 'sleepy' : 'awake'
  const classes = ['backdrop-buddy', happy && 'backdrop-buddy--happy', face === 'sleepy' && 'backdrop-buddy--sleepy'].filter(Boolean).join(' ')

  return (
    <div className={classes}>
      {happy > 0 && (
        <svg key={happy} className="buddy-heart" viewBox="0 0 24 22" aria-hidden="true">
          <path d="M12 20.4C5.6 15.8 2 12.2 2 7.9 2 4.8 4.4 2.5 7.3 2.5c1.9 0 3.6 1 4.7 2.6 1.1-1.6 2.8-2.6 4.7-2.6 2.9 0 5.3 2.3 5.3 5.4 0 4.3-3.6 7.9-10 12.5z" />
        </svg>
      )}
      {face === 'sleepy' && (
        <div className="buddy-zzz" aria-hidden="true">
          <span>z</span><span>z</span><span>z</span>
        </div>
      )}
      <svg className="buddy-art" viewBox="0 0 220 200" aria-hidden="true" overflow="visible">
        <filter id="buddy-ink" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="5" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <g filter="url(#buddy-ink)" stroke="#3E6A46" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
          {/* Sprout (droops a little at night) */}
          <g className="buddy-sprout">
            <path d="M112 62c-1-12 0-22 3-31" fill="none" />
            <path d="M114 38c-5-13-20-19-33-14 3 13 18 20 33 14z" fill="#8DB07C" strokeWidth="4.5" />
            <path d="M115 34c6-12 21-16 32-10-5 12-19 16-32 10z" fill="#8DB07C" strokeWidth="4.5" />
          </g>
          {/* Head, cut off by the bottom edge */}
          <path d="M30 204c-6-30-2-62 18-94 19-30 50-46 80-42 32 4 60 26 70 58 9 28 8 56 2 78" fill="#DCE5A6" />
          {/* Face */}
          {face === 'happy' && (
            <>
              <path d="M83 133c5-7 13-7 18 0" fill="none" strokeWidth="5" />
              <path d="M133 129c5-7 13-7 18 0" fill="none" strokeWidth="5" />
              <path d="M104 150c7 10 21 11 29 0" fill="none" strokeWidth="5" />
            </>
          )}
          {face === 'sleepy' && (
            <>
              {/* Closed, drowsy eyes and a small, soft mouth */}
              <path d="M84 133c5 4 12 4 17 0" fill="none" strokeWidth="5" />
              <path d="M134 129c5 4 12 4 17 0" fill="none" strokeWidth="5" />
              <ellipse cx="118" cy="154" rx="4.5" ry="3.5" fill="#3E6A46" stroke="none" />
            </>
          )}
          {face === 'awake' && (
            <>
              <circle cx="92" cy="132" r="7" fill="#3E6A46" stroke="none" />
              <circle cx="142" cy="128" r="7" fill="#3E6A46" stroke="none" />
              <path d="M106 152c6 7 18 8 25 0" fill="none" strokeWidth="5" />
            </>
          )}
          <ellipse cx="75" cy="152" rx="10" ry="6" fill="#E9B79E" stroke="none" opacity={happy ? 0.9 : 0.6} />
          <ellipse cx="160" cy="147" rx="10" ry="6" fill="#E9B79E" stroke="none" opacity={happy ? 0.9 : 0.6} />
          {/* Hands: the left one rests on the edge; the right one waves when the app opens */}
          <path d="M22 200c-4-14 4-26 18-27 13-1 22 10 19 27" fill="#DCE5A6" />
          {waving ? (
            <g className="buddy-wave">
              <path d="M188 126c-6-12 0-25 12-27 12-2 21 8 19 20-2 11-11 17-20 16" fill="#DCE5A6" />
              <path d="M199 135c-3 4-6 8-9 12" fill="none" strokeWidth="5" />
            </g>
          ) : (
            <path d="M160 200c-3-15 6-27 20-27 14 0 22 12 18 27" fill="#DCE5A6" />
          )}
        </g>
      </svg>
      {/* Only the top of the head (and the sprout) reacts to taps. */}
      <button type="button" className="buddy-pat" aria-label="Den kleinen Spross streicheln" onClick={pat} />
    </div>
  )
}
