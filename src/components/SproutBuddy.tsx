import { useEffect, useRef, useState } from 'react'
import { onBuddyCue } from '../lib/buddyTalk'

/** 22:00 to 6:00: the buddy is sleepy. */
const isNight = (d = new Date()) =>
  (import.meta.env.DEV && new URLSearchParams(location.search).has('nacht')) || d.getHours() >= 22 || d.getHours() < 6

/**
 * Bloom's sprout buddy: an original character standing on the bottom nav. Decorative, and taps pass
 * through him, except for the top of his head. Moments:
 * - he waves once when the app opens (not at night),
 * - at night he is sleepy: eyes closed, a few little "z" float up,
 * - easter egg: pat his head and he closes his eyes happily while a heart floats up,
 * - in the plant check he talks (mouth opens and closes, head leans) and thinks (looks up, leans the other way).
 */
export default function SproutBuddy() {
  const [happy, setHappy] = useState(0)
  const [night, setNight] = useState(isNight)
  const [waving, setWaving] = useState(false)
  const timer = useRef<number>(undefined)
  const [cue, setCue] = useState<'talk' | 'think' | null>(null)
  const cueTimer = useRef<number>(undefined)

  useEffect(() => onBuddyCue((c) => {
    window.clearTimeout(cueTimer.current)
    if (c.kind === 'stop') return setCue(null)
    setCue(c.kind)
    cueTimer.current = window.setTimeout(() => setCue(null), c.ms)
  }), [])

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
      window.clearTimeout(cueTimer.current)
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [])

  const pat = () => {
    window.clearTimeout(timer.current)
    setHappy((n) => n + 1) // a new key restarts the heart animation on every tap
    timer.current = window.setTimeout(() => setHappy(0), 1800)
  }

  // Talking and thinking wake him up, even at night; a pat still wins.
  const face = happy ? 'happy' : cue ?? (night ? 'sleepy' : 'awake')
  const classes = ['backdrop-buddy', happy && 'backdrop-buddy--happy', face === 'sleepy' && 'backdrop-buddy--sleepy', face === 'talk' && 'backdrop-buddy--talk', face === 'think' && 'backdrop-buddy--think'].filter(Boolean).join(' ')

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
            <path d="M110 74c-1-12 0-21 3-30" fill="none" />
            <path d="M112 50c-5-13-20-19-33-14 3 13 18 20 33 14z" fill="#8DB07C" strokeWidth="4.5" />
            <path d="M113 46c6-12 21-16 32-10-5 12-19 16-32 10z" fill="#8DB07C" strokeWidth="4.5" />
          </g>
          {/* Round head peeking over the edge (a circle cut off by the bar) */}
          <path d="M50 200A78 78 0 1 1 170 200" fill="#DCE5A6" />
          {/* Face */}
          {face === 'happy' && (
            <>
              <path d="M79 142c5-7 13-7 18 0" fill="none" strokeWidth="5" />
              <path d="M123 142c5-7 13-7 18 0" fill="none" strokeWidth="5" />
              <path d="M95 158c7 10 23 10 30 0" fill="none" strokeWidth="5" />
            </>
          )}
          {face === 'sleepy' && (
            <>
              {/* Closed, drowsy eyes and a small, soft mouth */}
              <path d="M80 140c5 4 12 4 17 0" fill="none" strokeWidth="5" />
              <path d="M123 140c5 4 12 4 17 0" fill="none" strokeWidth="5" />
              <ellipse cx="110" cy="162" rx="4.5" ry="3.5" fill="#3E6A46" stroke="none" />
            </>
          )}
          {face === 'talk' && (
            <>
              <circle cx="88" cy="138" r="7" fill="#3E6A46" stroke="none" />
              <circle cx="132" cy="138" r="7" fill="#3E6A46" stroke="none" />
              {/* Open mouth that opens and closes while he speaks */}
              <ellipse className="buddy-mouth" cx="110" cy="160" rx="10" ry="8" fill="#3E6A46" strokeWidth="3" />
            </>
          )}
          {face === 'think' && (
            <>
              {/* Eyes glance up, mouth a small sideways line */}
              <circle cx="92" cy="133" r="7" fill="#3E6A46" stroke="none" />
              <circle cx="136" cy="133" r="7" fill="#3E6A46" stroke="none" />
              <path d="M102 160c6-2 12-2 18 1" fill="none" strokeWidth="5" />
            </>
          )}
          {face === 'awake' && (
            <>
              <circle cx="88" cy="140" r="7" fill="#3E6A46" stroke="none" />
              <circle cx="132" cy="140" r="7" fill="#3E6A46" stroke="none" />
              <path d="M99 157c6 7 16 7 22 0" fill="none" strokeWidth="5" />
            </>
          )}
          <ellipse cx="70" cy="158" rx="10" ry="6" fill="#E9B79E" stroke="none" opacity={happy ? 0.9 : 0.6} />
          <ellipse cx="150" cy="158" rx="10" ry="6" fill="#E9B79E" stroke="none" opacity={happy ? 0.9 : 0.6} />
          {/* Hands: the left one rests on the edge; the right one waves when the app opens */}
          <path d="M34 200c-4-14 4-26 18-27 13-1 22 10 19 27" fill="#DCE5A6" />
          {waving ? (
            <g className="buddy-wave">
              <path d="M180 124c-6-12 0-25 12-27 12-2 21 8 19 20-2 11-11 17-20 16" fill="#DCE5A6" />
              <path d="M191 133c-3 4-6 8-9 12" fill="none" strokeWidth="5" />
            </g>
          ) : (
            <path d="M150 200c-3-15 6-27 20-27 14 0 22 12 18 27" fill="#DCE5A6" />
          )}
        </g>
      </svg>
      {/* Only the top of the head (and the sprout) reacts to taps. */}
      <button type="button" className="buddy-pat" aria-label="Den kleinen Sprössling streicheln" onClick={pat} />
    </div>
  )
}
