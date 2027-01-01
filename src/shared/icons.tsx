// === BUTTON ICONS ===
// Symbols for the big navigation buttons, so a child who can't read yet can use them.
const LINE = { stroke: 'currentColor', fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const

export function HouseIcon({ size = 56 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 11.5 12 4l9 7.5" strokeWidth="2.4" {...LINE} />
      <path d="M5.5 10v9.5h13V10" strokeWidth="2.4" {...LINE} />
      <rect x="10" y="14" width="4" height="5.5" rx="0.8" fill="currentColor" />
    </svg>
  )
}

/** Play again: a circling arrow around the number of the level it starts. */
export function RepeatIcon({ level, size = 68 }: { level: number; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20.5 12a8.5 8.5 0 1 1-2.6-6.1L20.5 8.4" strokeWidth="2.2" {...LINE} />
      <path d="M20.8 3.6v5h-5" strokeWidth="2.2" {...LINE} />
      <text x="12" y="15.9" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="currentColor">
        {level}
      </text>
    </svg>
  )
}

export function ArrowIcon({ size = 72 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 12h14M12 5l7 7-7 7" strokeWidth="3" {...LINE} />
    </svg>
  )
}

export function CheckIcon({ size = 48 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4.5 12.5l5 5L19.5 7" strokeWidth="3.4" {...LINE} />
    </svg>
  )
}
