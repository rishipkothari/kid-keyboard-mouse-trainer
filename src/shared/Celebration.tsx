// === CELEBRATION ===
// The treat for finishing level 3 of a game, in four steps:
// 1. gift:    friends float by and a present wiggles. Click it to open.
// 2. bubbles: it bursts into fireworks and bubbles (with the game's object inside) to pop.
// 3. sticker: pick one of three stickers.
// 4. book:    the sticker lands in the sticker book. Level 3 again, a new game, or home.
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { useAudio } from '../audio/useAudio'
import { promptText } from '../voice/prompts'
import { useTheme } from '../themes/ThemeContext'
import { Sprite } from '../themes/sprites/Sprite'
import type { SpriteName } from '../themes/themes'
import './celebration.css'
import { ArrowIcon, HouseIcon, RepeatIcon } from './icons'
import { StickerArt, StickerBook, addSticker, loadCollection, stickerChoices, type Collection, type StickerDef } from './stickers'

type Phase = 'gift' | 'bubbles' | 'sticker' | 'book'

const COLORS = ['#f87171', '#facc15', '#4ade80', '#60a5fa', '#c084fc', '#fb923c', '#f472b6', '#22d3ee']
/** Few and slow, so a small child can pop them all without chasing them off the top. */
const BUBBLE_COUNT = 6
const GIFT_OPEN_MS = 650
const POP_MS = 450

interface Props {
  /** The game's own object, shown floating by and inside the bubbles */
  object: SpriteName
  /** Left out when the child chose to go home: the book then offers only Home. */
  onRepeat?: () => void
  /** A new game from level 1; left out along with onRepeat */
  onPlayAgain?: () => void
  onHome: () => void
}

/** A ring of sparks flying out from (x, y), in % of the parent. */
function Burst({ x, y, count = 14, distance = 120, delay = 0 }: { x: number; y: number; count?: number; distance?: number; delay?: number }) {
  const sparks = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2 + Math.random() * 0.3
        const d = distance * (0.6 + Math.random() * 0.5)
        return { dx: Math.cos(angle) * d, dy: Math.sin(angle) * d, color: COLORS[i % COLORS.length], size: 8 + Math.random() * 8 }
      }),
    [count, distance],
  )
  return (
    <>
      {sparks.map((s, i) => (
        <span
          key={i}
          className="cel-spark pointer-events-none absolute rounded-full"
          style={
            {
              left: `${x}%`,
              top: `${y}%`,
              width: s.size,
              height: s.size,
              background: s.color,
              boxShadow: `0 0 10px ${s.color}`,
              '--dx': `${s.dx}px`,
              '--dy': `${s.dy}px`,
              '--spark-delay': `${delay}s`,
            } as CSSProperties
          }
        />
      ))}
    </>
  )
}

function GiftBox({ opened }: { opened: boolean }) {
  return (
    <svg width="200" height="200" viewBox="0 0 100 100" aria-hidden="true" overflow="visible">
      <rect x="16" y="44" width="68" height="48" rx="5" fill="var(--accent)" stroke="#0003" strokeWidth="2" />
      <rect x="45" y="44" width="10" height="48" fill="#fff" opacity="0.9" />
      <g className={opened ? 'cel-lid-open' : undefined}>
        <rect x="10" y="32" width="80" height="16" rx="4" fill="var(--accent)" stroke="#0003" strokeWidth="2" />
        <rect x="45" y="32" width="10" height="16" fill="#fff" opacity="0.9" />
        <path d="M50 32 C38 14 22 18 30 28 C34 32 44 32 50 32 Z" fill="#f472b6" stroke="#be185d" strokeWidth="2" />
        <path d="M50 32 C62 14 78 18 70 28 C66 32 56 32 50 32 Z" fill="#f472b6" stroke="#be185d" strokeWidth="2" />
        <circle cx="50" cy="31" r="5" fill="#ec4899" />
      </g>
      <circle cx="28" cy="66" r="3" fill="#fff" opacity="0.6" />
      <circle cx="72" cy="78" r="3" fill="#fff" opacity="0.6" />
      <circle cx="70" cy="58" r="2" fill="#fff" opacity="0.6" />
    </svg>
  )
}

interface Bubble {
  id: number
  left: number
  size: number
  delay: number
  seconds: number
  color: string
  popped: boolean
  gone: boolean
}

function makeBubbles(): Bubble[] {
  return Array.from({ length: BUBBLE_COUNT }, (_, i) => ({
    id: i,
    left: 8 + ((i * 47) % 76) + Math.random() * 6,
    size: 120 + Math.random() * 40,
    delay: 0.3 + i * 0.8,
    seconds: 15 + Math.random() * 3,
    color: COLORS[i % COLORS.length],
    popped: false,
    gone: false,
  }))
}

function BubbleArt({ color, size, object }: { color: string; size: number; object: SpriteName }) {
  return (
    <span className="relative block" style={{ width: size, height: size }}>
      <span
        className="absolute inset-0 rounded-full"
        style={{
          background: `radial-gradient(circle at 50% 55%, transparent 52%, ${color}55 72%, ${color}cc 100%)`,
          boxShadow: `inset 0 0 18px ${color}88, 0 0 12px ${color}66`,
        }}
      />
      <span className="absolute inset-0 flex items-center justify-center opacity-90" data-awake="true">
        <Sprite name={object} size={object === 'balloon' ? size * 0.4 : size * 0.55} />
      </span>
      <span className="absolute rounded-full bg-white/80" style={{ left: '22%', top: '18%', width: size * 0.18, height: size * 0.1, transform: 'rotate(-35deg)' }} />
    </span>
  )
}

export function Celebration({ object, onRepeat, onPlayAgain, onHome }: Props) {
  const audio = useAudio()
  const theme = useTheme()
  const [phase, setPhase] = useState<Phase>('gift')
  const [opening, setOpening] = useState(false)
  const [bubbles, setBubbles] = useState<Bubble[]>([])
  const [choices] = useState<StickerDef[]>(() => stickerChoices(loadCollection(), theme.name))
  const [collection, setCollection] = useState<Collection>({})
  const [picked, setPicked] = useState<string | undefined>()
  const timers = useRef<number[]>([])

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }, [])
  useEffect(() => {
    const list = timers.current
    return () => list.forEach((t) => window.clearTimeout(t))
  }, [])

  useEffect(() => {
    audio.complete()
  }, [audio])

  const openGift = () => {
    if (opening) return
    setOpening(true)
    audio.unwrap()
    later(() => {
      setBubbles(makeBubbles())
      setPhase('bubbles')
    }, GIFT_OPEN_MS)
  }

  const popBubble = (id: number) => {
    audio.pop()
    setBubbles((list) => list.map((b) => (b.id === id ? { ...b, popped: true } : b)))
    later(() => setBubbles((list) => list.map((b) => (b.id === id ? { ...b, gone: true } : b))), POP_MS)
  }

  const allGone = phase === 'bubbles' && bubbles.length > 0 && bubbles.every((b) => b.gone)
  useEffect(() => {
    if (!allGone) return
    const t = window.setTimeout(() => setPhase('sticker'), 400)
    return () => window.clearTimeout(t)
  }, [allGone])

  const chooseSticker = (id: string) => {
    audio.success()
    setCollection(addSticker(id))
    setPicked(id)
    setPhase('book')
  }

  // Confetti and floating friends, fixed for the life of the overlay.
  const confetti = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.8,
        duration: 1.8 + Math.random() * 1.4,
        size: 8 + Math.random() * 10,
        color: COLORS[i % COLORS.length],
        round: i % 2 === 0,
      })),
    [],
  )
  const fireworks = useMemo(
    () => Array.from({ length: 4 }, (_, i) => ({ x: 15 + Math.random() * 70, y: 12 + Math.random() * 40, delay: 0.3 + i * 0.5 })),
    [],
  )

  const button =
    'flex shrink-0 cursor-pointer items-center justify-center rounded-full shadow-lg transition hover:scale-110 active:scale-95'

  return (
    <div
      className="absolute inset-0 z-40 flex flex-col items-center justify-center overflow-hidden bg-black/55 backdrop-blur-sm"
      data-testid="celebration"
      data-phase={phase}
    >
      {confetti.map((c, i) => (
        <span
          key={i}
          className="animate-confetti pointer-events-none absolute -top-6"
          style={{
            left: `${c.left}%`,
            width: c.size,
            height: c.size,
            background: c.color,
            borderRadius: c.round ? '50%' : '2px',
            animationDelay: `${c.delay}s`,
            animationDuration: `${c.duration}s`,
          }}
        />
      ))}

      {/* Friends floating across the sky */}
      <div className="cel-float pointer-events-none absolute top-[8%] left-0" style={{ '--float-s': '14s' } as CSSProperties}>
        <Sprite name="mascot" size={110} animated />
      </div>
      <div
        className="cel-float pointer-events-none absolute bottom-[10%] left-0"
        style={{ '--float-s': '19s', animationDelay: '-9s' } as CSSProperties}
        data-awake="true"
      >
        <Sprite name={object} size={90} animated />
      </div>

      {phase === 'gift' && (
        <div className="animate-pop relative flex flex-col items-center gap-4 text-center text-white">
          <h2 className="px-4 text-center text-5xl font-extrabold drop-shadow-lg">{promptText([onPlayAgain ? 'all-levels-done' : 'all-done-for-now'])}</h2>
          <button
            type="button"
            onClick={openGift}
            aria-label="Open your present"
            data-testid="gift-box"
            className={`cursor-pointer ${opening ? 'cel-gift-open' : 'cel-gift'}`}
          >
            <GiftBox opened={opening} />
          </button>
          <p className="text-2xl font-bold drop-shadow">{opening ? '' : 'Open your present!'}</p>
          {opening && <Burst x={50} y={55} count={22} distance={220} />}
        </div>
      )}

      {phase === 'bubbles' && (
        <>
          {fireworks.map((f, i) => (
            <Burst key={i} x={f.x} y={f.y} count={18} distance={150} delay={f.delay} />
          ))}
          <p className="pointer-events-none absolute top-6 text-4xl font-extrabold text-white drop-shadow-lg">Pop the bubbles!</p>
          {bubbles.map(
            (b) =>
              !b.gone && (
                <button
                  key={b.id}
                  type="button"
                  aria-label="Pop the bubble"
                  data-testid="bubble"
                  data-popped={b.popped}
                  onPointerDown={() => !b.popped && popBubble(b.id)}
                  onAnimationEnd={(e) => {
                    if (e.target === e.currentTarget) setBubbles((list) => list.map((x) => (x.id === b.id ? { ...x, gone: true } : x)))
                  }}
                  className={`cel-rise absolute cursor-pointer ${b.popped ? 'cel-popped' : ''}`}
                  style={
                    {
                      left: `${b.left}%`,
                      bottom: -b.size * 0.6, // peeking up from the bottom, so they're poppable right away
                      '--rise-s': `${b.seconds}s`,
                      '--rise-delay': `${b.delay}s`,
                    } as CSSProperties
                  }
                >
                  <span className={`block ${b.popped ? '' : 'cel-sway'}`}>
                    {b.popped ? (
                      <span className="relative block" style={{ width: b.size, height: b.size }}>
                        <Burst x={50} y={50} count={12} distance={80} />
                      </span>
                    ) : (
                      <BubbleArt color={b.color} size={b.size} object={object} />
                    )}
                  </span>
                </button>
              ),
          )}
          <button
            type="button"
            onClick={() => setPhase('sticker')}
            data-testid="skip-bubbles"
            aria-label="Go on to the stickers"
            className="absolute right-6 bottom-6 flex h-20 w-20 cursor-pointer items-center justify-center rounded-full bg-white/25 text-white transition hover:scale-110 hover:bg-white/35"
          >
            <ArrowIcon size={48} />
          </button>
        </>
      )}

      {phase === 'sticker' && (
        <div className="animate-pop flex flex-col items-center gap-8 rounded-[2.5rem] bg-(--surface) px-12 py-10 text-(--text) shadow-2xl">
          <h2 className="text-5xl font-extrabold">Pick a sticker!</h2>
          <div className="flex gap-8">
            {choices.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => chooseSticker(s.id)}
                onMouseEnter={audio.hover}
                data-testid="sticker-choice"
                data-sticker={s.id}
                aria-label="Choose this sticker"
                className="cel-wobble cursor-pointer rounded-3xl bg-(--bg)/40 p-4 transition hover:scale-110"
                style={{ animationDelay: `${i * 0.3}s` }}
              >
                <StickerArt sticker={s} size={130} />
              </button>
            ))}
          </div>
        </div>
      )}

      {phase === 'book' && (
        <div className="animate-pop flex max-h-full flex-col items-center gap-5 overflow-auto rounded-[2.5rem] bg-(--surface) px-8 py-8 text-(--text) shadow-2xl">
          <h2 className="text-4xl font-extrabold">Your sticker book</h2>
          <StickerBook collection={collection} on={theme} highlight={picked} size={56} />
          <div className="flex flex-wrap items-center justify-center gap-8">
            <button
              type="button"
              onClick={onHome}
              aria-label="Home"
              data-testid="celebration-home"
              className={`${button} h-24 w-24 ${onPlayAgain ? 'bg-(--bg)/60 text-(--text)' : 'bg-(--accent) text-(--accent-text)'}`}
            >
              <HouseIcon />
            </button>
            {onPlayAgain && (
              <button
                type="button"
                onClick={onPlayAgain}
                aria-label="Start again at level 1"
                data-testid="play-again"
                className={`${button} h-24 w-24 bg-(--bg)/60 text-(--text)`}
              >
                <RepeatIcon level={1} />
              </button>
            )}
            {onRepeat && (
              <button
                type="button"
                onClick={onRepeat}
                aria-label="Play level 3 again"
                data-testid="repeat-level"
                className={`${button} h-24 w-24 bg-(--accent) text-(--accent-text)`}
              >
                <RepeatIcon level={3} />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
