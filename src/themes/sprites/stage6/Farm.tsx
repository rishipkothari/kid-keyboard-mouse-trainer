// === SPRITES: Stage 6 farm animals (Click the Animals, Catch the Animals): pig, cow, sheep, chick ===
// Front views with big friendly faces, each centered in a 100x100 box.
import type { JSX } from 'react'
import type { SpriteProps } from '../../themes'
import { Face, INK } from './Face'

export type FarmAnimal = 'pig' | 'cow' | 'sheep' | 'chick'
export const FARM_ANIMALS: FarmAnimal[] = ['pig', 'cow', 'sheep', 'chick']

function Pig() {
  return (
    <>
      <path d="M16 74 V90 M34 80 V94 M66 80 V94 M84 74 V90" stroke="#f472b6" strokeWidth="8" strokeLinecap="round" />
      <path d="M86 58 q10 -2 8 -10 q-2 -5 -6 0 q-2 5 4 7" stroke="#f472b6" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M20 30 L14 6 L40 18 Z" fill="#f472b6" stroke="#db2777" strokeWidth="2" strokeLinejoin="round" />
      <path d="M80 30 L86 6 L60 18 Z" fill="#f472b6" stroke="#db2777" strokeWidth="2" strokeLinejoin="round" />
      <ellipse cx="50" cy="54" rx="40" ry="34" fill="#f9a8d4" stroke="#db2777" strokeWidth="2" />
      <Face x={50} y={40} r={8} gap={15} />
      <ellipse cx="50" cy="60" rx="15" ry="11" fill="#f472b6" stroke="#db2777" strokeWidth="2" />
      <ellipse cx="45" cy="60" rx="3" ry="4.5" fill="#9d174d" />
      <ellipse cx="55" cy="60" rx="3" ry="4.5" fill="#9d174d" />
      <path d="M42 76 Q50 82 58 76" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
    </>
  )
}

function Cow() {
  return (
    <>
      <path d="M22 80 V96 M38 84 V97 M62 84 V97 M78 80 V96" stroke="#57534e" strokeWidth="8" strokeLinecap="round" />
      {/* horns and ears */}
      <path d="M32 18 Q26 6 32 2 Q34 10 40 14 Z" fill="#fef3c7" stroke="#a16207" strokeWidth="1.5" />
      <path d="M68 18 Q74 6 68 2 Q66 10 60 14 Z" fill="#fef3c7" stroke="#a16207" strokeWidth="1.5" />
      <ellipse cx="12" cy="30" rx="12" ry="6" fill="#fff" stroke="#57534e" strokeWidth="2" transform="rotate(20 12 30)" />
      <ellipse cx="88" cy="30" rx="12" ry="6" fill="#fff" stroke="#57534e" strokeWidth="2" transform="rotate(-20 88 30)" />
      <ellipse cx="13" cy="31" rx="6" ry="3" fill="#f9a8d4" transform="rotate(20 13 31)" />
      <ellipse cx="87" cy="31" rx="6" ry="3" fill="#f9a8d4" transform="rotate(-20 87 31)" />
      {/* head with spots */}
      <path d="M50 10 C76 10 82 30 80 52 C79 72 68 86 50 86 C32 86 21 72 20 52 C18 30 24 10 50 10 Z" fill="#fff" stroke="#57534e" strokeWidth="2" />
      <path d="M24 30 C30 20 42 24 38 34 C34 42 24 40 24 30 Z" fill="#292524" />
      <path d="M66 16 C76 16 80 26 74 30 C68 32 60 24 66 16 Z" fill="#292524" />
      <Face x={50} y={38} r={8} gap={14} />
      {/* muzzle */}
      <ellipse cx="50" cy="68" rx="24" ry="15" fill="#fbcfe8" stroke="#db2777" strokeWidth="2" />
      <ellipse cx="41" cy="66" rx="3.5" ry="4.5" fill="#9d174d" />
      <ellipse cx="59" cy="66" rx="3.5" ry="4.5" fill="#9d174d" />
      <path d="M43 76 Q50 81 57 76" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* bell */}
      <path d="M44 86 h12 l-2 8 h-8 Z" fill="#facc15" stroke="#a16207" strokeWidth="1.5" strokeLinejoin="round" />
    </>
  )
}

function Sheep() {
  const puffs = [
    [50, 16, 14],
    [30, 22, 14],
    [70, 22, 14],
    [18, 40, 14],
    [82, 40, 14],
    [18, 60, 14],
    [82, 60, 14],
    [30, 76, 14],
    [70, 76, 14],
    [50, 82, 14],
  ] as const
  return (
    <>
      <path d="M32 84 V97 M68 84 V97" stroke="#44403c" strokeWidth="7" strokeLinecap="round" />
      {puffs.map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#fafaf9" stroke="#a8a29e" strokeWidth="2" />
      ))}
      <ellipse cx="50" cy="50" rx="34" ry="32" fill="#fafaf9" />
      {/* ears and face */}
      <ellipse cx="22" cy="42" rx="11" ry="6" fill="#57534e" transform="rotate(25 22 42)" />
      <ellipse cx="78" cy="42" rx="11" ry="6" fill="#57534e" transform="rotate(-25 78 42)" />
      <ellipse cx="50" cy="54" rx="20" ry="25" fill="#78716c" />
      <circle cx="42" cy="28" r="7" fill="#fafaf9" />
      <circle cx="50" cy="25" r="8" fill="#fafaf9" />
      <circle cx="58" cy="28" r="7" fill="#fafaf9" />
      <Face x={50} y={48} r={7} gap={10} cheeks="#f9a8d4" />
      <ellipse cx="46" cy="66" rx="2" ry="1.5" fill={INK} />
      <ellipse cx="54" cy="66" rx="2" ry="1.5" fill={INK} />
    </>
  )
}

function Chick() {
  return (
    <>
      <path d="M40 86 V96 M34 97 H46 M60 86 V96 M54 97 H66" stroke="#f97316" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M44 14 Q46 2 52 8 Q56 0 58 12" stroke="#eab308" strokeWidth="4" fill="none" strokeLinecap="round" />
      {/* wings */}
      <ellipse cx="14" cy="56" rx="10" ry="16" fill="#facc15" stroke="#ca8a04" strokeWidth="2" transform="rotate(25 14 56)" />
      <ellipse cx="86" cy="56" rx="10" ry="16" fill="#facc15" stroke="#ca8a04" strokeWidth="2" transform="rotate(-25 86 56)" />
      <circle cx="50" cy="52" r="38" fill="#fde047" stroke="#ca8a04" strokeWidth="2" />
      <ellipse cx="38" cy="30" rx="10" ry="6" fill="#fff" opacity="0.4" transform="rotate(-30 38 30)" />
      <Face x={50} y={44} r={8} gap={14} cheeks="#fb923c" />
      {/* beak over the mouth */}
      <path d="M42 56 L58 56 L50 66 Z" fill="#fb923c" stroke="#c2410c" strokeWidth="2" strokeLinejoin="round" />
    </>
  )
}

const ART: Record<FarmAnimal, () => JSX.Element> = { pig: Pig, cow: Cow, sheep: Sheep, chick: Chick }

export function FarmAnimalArt({ kind, size }: { kind: FarmAnimal; size: number }) {
  const Art = ART[kind]
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" overflow="visible">
      <Art />
    </svg>
  )
}

export function FarmPig({ size }: SpriteProps) {
  return <FarmAnimalArt kind="pig" size={size} />
}

export function FarmSheep({ size }: SpriteProps) {
  return <FarmAnimalArt kind="sheep" size={size} />
}
