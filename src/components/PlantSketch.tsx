/**
 * Placeholder for plants without a photo: a small potted plant, drawn with clean vector shapes
 * (no turbulence filter, so it stays sharp at every size). Colours come from the surrounding text.
 */
export default function PlantSketch({ size = 28, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      className={`plant-sketch ${className}`}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* Leaves */}
      <path d="M24 27.5C23.6 21 21.4 15.8 16.6 12.4c-1.9 4.8-1.2 10.6 7.4 15.1z" fill="currentColor" fillOpacity={0.16} />
      <path d="M24.2 27.3c.6-7.2 3.6-12.9 9.4-16.1 1.4 5.8-.9 12.2-9.4 16.1z" fill="currentColor" fillOpacity={0.16} />
      <path d="M23.8 28c-3.1-3.6-7.3-5.3-12.3-4.6 1.8 3.9 6.4 6.1 12.3 4.6z" fill="currentColor" fillOpacity={0.16} />
      <path d="M24.3 28c3.4-3 7.7-4 12.4-2.8-2.2 3.6-6.8 5.1-12.4 2.8z" fill="currentColor" fillOpacity={0.16} />
      {/* Leaf veins and stem */}
      <path d="M24 28.4c-.2-5.3-2.2-10-5.4-13.4M24.2 28c.9-5.7 3.3-10.2 7.4-13.4M24 28.3V31" strokeWidth={1.2} />
      {/* Pot */}
      <path d="M13.2 31c7.2-.3 14.4-.3 21.6 0 .5 0 .8.4.8.9l-.1 1.6c0 .5-.4.8-.9.9-7.1.2-14.2.2-21.3 0-.5 0-.8-.4-.9-.9l-.1-1.6c0-.5.4-.9.9-.9z" fill="currentColor" fillOpacity={0.28} />
      <path d="M14.4 34.6l1.6 7.6c.1.7.7 1.2 1.4 1.2h13.2c.7 0 1.3-.5 1.4-1.2l1.6-7.6" fill="currentColor" fillOpacity={0.16} />
    </svg>
  )
}
