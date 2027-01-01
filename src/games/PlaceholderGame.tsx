// === PLACEHOLDER GAME ===
// Stands in for games not built yet (Stages 2–4), and exercises the shell:
// click the target = success, click the background = miss.
import { useState } from 'react'
import { Sprite } from '../themes/sprites/Sprite'
import type { GameProps } from './types'

const SIZE_BY_LEVEL = { 1: 160, 2: 120, 3: 90 } as const

function randomSpot() {
  return { x: 15 + Math.random() * 70, y: 20 + Math.random() * 60 }
}

export function PlaceholderGame({ level, onSuccess, onMiss, paused }: GameProps) {
  const [spot, setSpot] = useState({ x: 50, y: 50 })
  const size = SIZE_BY_LEVEL[level]

  return (
    <div
      className="relative h-full w-full cursor-pointer"
      onClick={() => !paused && onMiss('That was the background.')}
      data-testid="placeholder-game"
    >
      <p className="pointer-events-none absolute inset-x-0 top-6 text-center text-xl font-semibold text-(--text) opacity-70">
        This game is coming soon. For now, click the friend!
      </p>
      <button
        type="button"
        aria-label="Target"
        data-testid="target"
        className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-[left,top] duration-300 hover:scale-110"
        style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
        onClick={(e) => {
          e.stopPropagation()
          if (paused) return
          onSuccess()
          setSpot(randomSpot())
        }}
      >
        <Sprite name="target" size={size} animated />
      </button>
    </div>
  )
}
