import { useEffect, useRef, useState } from 'react'

/**
 * Bloom's sprout buddy: an original character standing on the bottom nav. Decorative, and taps pass
 * through him, except for one easter egg: tap the top of his head and he closes his eyes happily
 * while a little heart floats up.
 */
export default function SproutBuddy() {
  const [happy, setHappy] = useState(0)
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const pat = () => {
    window.clearTimeout(timer.current)
    setHappy((n) => n + 1) // a new key restarts the heart animation on every tap
    timer.current = window.setTimeout(() => setHappy(0), 1800)
  }

  return (
    <div className={`backdrop-buddy${happy ? ' backdrop-buddy--happy' : ''}`}>
      {happy > 0 && (
        <svg key={happy} className="buddy-heart" viewBox="0 0 24 22" aria-hidden="true">
          <path d="M12 20.4C5.6 15.8 2 12.2 2 7.9 2 4.8 4.4 2.5 7.3 2.5c1.9 0 3.6 1 4.7 2.6 1.1-1.6 2.8-2.6 4.7-2.6 2.9 0 5.3 2.3 5.3 5.4 0 4.3-3.6 7.9-10 12.5z" />
        </svg>
      )}
      <svg className="buddy-art" viewBox="0 0 220 200" aria-hidden="true">
        <filter id="buddy-ink" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="5" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <g filter="url(#buddy-ink)" stroke="#3E6A46" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
          {/* Sprout */}
          <path d="M112 62c-1-12 0-22 3-31" fill="none" />
          <path d="M114 38c-5-13-20-19-33-14 3 13 18 20 33 14z" fill="#8DB07C" strokeWidth="4.5" />
          <path d="M115 34c6-12 21-16 32-10-5 12-19 16-32 10z" fill="#8DB07C" strokeWidth="4.5" />
          {/* Head, cut off by the bottom edge */}
          <path d="M30 204c-6-30-2-62 18-94 19-30 50-46 80-42 32 4 60 26 70 58 9 28 8 56 2 78" fill="#DCE5A6" />
          {/* Face: open eyes, or happily closed ones after a pat */}
          {happy ? (
            <>
              <path d="M83 133c5-7 13-7 18 0" fill="none" strokeWidth="5" />
              <path d="M133 129c5-7 13-7 18 0" fill="none" strokeWidth="5" />
              <path d="M104 150c7 10 21 11 29 0" fill="none" strokeWidth="5" />
            </>
          ) : (
            <>
              <circle cx="92" cy="132" r="7" fill="#3E6A46" stroke="none" />
              <circle cx="142" cy="128" r="7" fill="#3E6A46" stroke="none" />
              <path d="M106 152c6 7 18 8 25 0" fill="none" strokeWidth="5" />
            </>
          )}
          <ellipse cx="75" cy="152" rx="10" ry="6" fill="#E9B79E" stroke="none" opacity={happy ? 0.9 : 0.6} />
          <ellipse cx="160" cy="147" rx="10" ry="6" fill="#E9B79E" stroke="none" opacity={happy ? 0.9 : 0.6} />
          {/* Hands resting on the edge */}
          <path d="M22 200c-4-14 4-26 18-27 13-1 22 10 19 27" fill="#DCE5A6" />
          <path d="M160 200c-3-15 6-27 20-27 14 0 22 12 18 27" fill="#DCE5A6" />
        </g>
      </svg>
      {/* Only the top of the head (and the sprout) reacts to taps. */}
      <button type="button" className="buddy-pat" aria-label="Den kleinen Spross streicheln" onClick={pat} />
    </div>
  )
}
