// === VOICE: WHAT IT CAN SAY ===
// Every spoken line is made of prompt keys, one audio clip each, played in order:
// ['find-the', 'word-owl'] says "Find the owl". The same keys give the words shown on screen.
// After adding a key, run scripts/voice/generate.py (see docs/voice.md); a test fails while a key has no clip.
// Keep this file free of imports: the clip script reads it with plain Node.
//
// Style: say what happened or what to do. No praise ("good job"), no "wrong", "oops" or "almost".

const PHRASES = {
  // Level and game endings
  'level-1-done': 'Level one done.',
  'level-2-done': 'Level two done.',
  'all-levels-done': 'You finished all three levels.',
  'all-done-for-now': 'All done for now.',
  'took-a-few-tries': 'That took a few tries. You kept going.',
  // After a miss: what it was, then what to look for
  'that-was': 'That was',
  'look-for': 'Look for',
  // Wake the Owl / Alien / Piglet
  'wake-owl': 'Wake the owl. Click two times, fast.',
  'wake-alien': 'Wake the alien. Click two times, fast.',
  'wake-piglet': 'Wake the piglet. Click two times, fast.',
  'wake-owls': 'Wake the owls. Click two times, fast.',
  'wake-aliens': 'Wake the aliens. Click two times, fast.',
  'wake-piglets': 'Wake the piglets. Click two times, fast.',
  'two-clicks-owl': 'Two quick clicks wake the owl.',
  'two-clicks-alien': 'Two quick clicks wake the alien.',
  'two-clicks-piglet': 'Two quick clicks wake the piglet.',
  'woke-owl': 'Two quick clicks. The owl woke up.',
  'woke-alien': 'Two quick clicks. The alien woke up.',
  'woke-piglet': 'Two quick clicks. The piglet woke up.',
  'new-owls': 'Here are some new sleepy owls.',
  'new-aliens': 'Here are some new sleepy aliens.',
  'new-piglets': 'Here are some new sleepy piglets.',
  // Spell the Word
  'spell-the-word': 'Spell the word.',
  // Arrow Pick
  'use-arrows-enter': 'Use the arrows, then press Enter.',
  'find-the': 'Find the',
  'thats-the': "That's the",
  'you-picked-the': 'You picked the',
} as const

/** Words with a clip of their own. Word lists and pictures are typed with SpokenWord, so a missing one fails the type check. */
const WORDS = [
  // Spell the Word
  'cat', 'dog', 'sun', 'hat', 'cup', 'frog', 'bird', 'cake', 'star', 'fish', 'cloud', 'plant', 'brush', 'apple',
  // Arrow Pick
  'tree', 'mushroom', 'acorn', 'owl', 'leaf', 'bunny', 'flower', 'log', 'pinecone', 'moon',
  'rocket', 'planet', 'alien', 'comet', 'UFO', 'satellite', 'helmet', 'crater', 'telescope',
  'cow', 'pig', 'chick', 'barn', 'tractor', 'carrot', 'egg', 'sheep', 'corn', 'fence',
] as const

const DIGITS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'] as const

export type SpokenWord = (typeof WORDS)[number]
export type PhraseKey = keyof typeof PHRASES
export type PromptKey = PhraseKey | `word-${SpokenWord}` | `letter-${string}` | `number-${string}`

export const wordKey = (word: SpokenWord): PromptKey => `word-${word}`

/** The key for a typed letter or digit ('a' -> "A"), or null for any other key. */
export function typedKey(typed: string): PromptKey | null {
  if (/^[a-z]$/i.test(typed)) return `letter-${typed.toUpperCase()}`
  if (/^[0-9]$/.test(typed)) return `number-${typed}`
  return null
}

/** Every key there is, with what the voice says for it. */
export function allPrompts(): { key: PromptKey; text: string }[] {
  return [
    ...Object.entries(PHRASES).map(([key, text]) => ({ key: key as PhraseKey, text })),
    ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((l) => ({ key: `letter-${l}` as const, text: l })),
    ...DIGITS.map((text, i) => ({ key: `number-${i}` as const, text })),
    ...WORDS.map((w) => ({ key: wordKey(w), text: w })),
  ]
}

/** The line as written on screen: "That was K. Look for J." */
export function promptText(keys: readonly PromptKey[]): string {
  let text = ''
  for (const key of keys) {
    const phrase = (PHRASES as Record<string, string>)[key]
    const part = phrase ?? key.slice(key.indexOf('-') + 1)
    if (!text) text = part
    else text += phrase && !/[.!?]$/.test(text) ? `. ${part}` : ` ${part}`
  }
  return /[.!?]$/.test(text) ? text : `${text}.`
}
