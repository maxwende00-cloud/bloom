/** Small round-headed sprout buddy for chat bubbles (Bloom's own character). */
export type BuddyMood = 'awake' | 'thinking' | 'happy'

export default function BuddyAvatar({ mood = 'awake', size = 40 }: { mood?: BuddyMood; size?: number }) {
  return (
    <svg className={`buddy-avatar buddy-avatar--${mood}`} width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <g stroke="#3E6A46" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round">
        {/* Sprout */}
        <g className="buddy-avatar__sprout">
          <path d="M50 30c-.5-7 0-12 2-17" fill="none" />
          <path d="M51 18c-3-7-11-10-18-7 2 7 10 11 18 7z" fill="#8DB07C" strokeWidth={2.6} />
          <path d="M52 16c3-7 11-9 17-6-3 7-10 9-17 6z" fill="#8DB07C" strokeWidth={2.6} />
        </g>
        {/* Round head */}
        <circle cx="50" cy="62" r="32" fill="#DCE5A6" />
        {/* Face */}
        {mood === 'happy' && (
          <>
            <path d="M36 60c3-4 7-4 10 0" fill="none" strokeWidth={2.8} />
            <path d="M54 60c3-4 7-4 10 0" fill="none" strokeWidth={2.8} />
            <path d="M42 70c4 6 12 6 16 0" fill="none" strokeWidth={2.8} />
          </>
        )}
        {mood === 'thinking' && (
          <>
            <circle cx="41" cy="58" r="3.4" fill="#3E6A46" stroke="none" />
            <circle cx="59" cy="56" r="3.4" fill="#3E6A46" stroke="none" />
            <path d="M44 72c4-2 9-2 13 0" fill="none" strokeWidth={2.8} />
          </>
        )}
        {mood === 'awake' && (
          <>
            <circle cx="41" cy="59" r="3.4" fill="#3E6A46" stroke="none" />
            <circle cx="59" cy="59" r="3.4" fill="#3E6A46" stroke="none" />
            <path d="M44 69c3 4 9 4 12 0" fill="none" strokeWidth={2.8} />
          </>
        )}
        <ellipse cx="32" cy="68" rx="5" ry="3" fill="#E9B79E" stroke="none" opacity={0.7} />
        <ellipse cx="68" cy="68" rx="5" ry="3" fill="#E9B79E" stroke="none" opacity={0.7} />
      </g>
    </svg>
  )
}
