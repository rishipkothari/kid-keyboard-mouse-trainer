// === STAGE 4: word lists ===
import type { Level } from '../../shared/useDifficulty'
import type { SpokenWord } from '../../voice/prompts'
import { shuffle } from './keyboard'

/** Spell the Word: every word here has a picture in WordPictures.tsx. */
export const SPELL_WORDS: Record<Level, readonly SpokenWord[]> = {
  1: ['cat', 'dog', 'sun', 'hat', 'cup'],
  2: ['frog', 'bird', 'cake', 'star', 'fish'],
  3: ['cloud', 'plant', 'brush', 'apple'],
}

const THREE = ['cat', 'dog', 'sun', 'hat', 'cup', 'pig', 'bus', 'bed', 'red', 'map', 'box', 'fox', 'bee', 'cow', 'egg', 'hop', 'mud', 'jam', 'van', 'owl']
const FOUR = ['frog', 'fish', 'star', 'cake', 'bird', 'moon', 'tree', 'duck', 'ball', 'boat', 'milk', 'kite', 'rain', 'ship', 'sock', 'jump', 'bear', 'lamp', 'nest', 'leaf']
const FIVE = ['apple', 'bread', 'cloud', 'plant', 'train', 'horse', 'smile', 'happy', 'bunny', 'candy', 'grass', 'sheep', 'tiger', 'zebra', 'robot', 'lemon']

/** Falling Stars: 3 letters, then 4, then a mix of 4 and 5. */
export const FALLING_WORDS: Record<Level, readonly string[]> = {
  1: THREE,
  2: FOUR,
  3: [...FOUR, ...FIVE],
}

/**
 * Draws words at random from per-level lists without repeats until a list is used up,
 * then reshuffles (never starting the new pass with the word just shown).
 */
export class WordBag<W extends string = string> {
  private bags: Partial<Record<Level, W[]>> = {}
  private lists: Record<Level, readonly W[]>

  constructor(lists: Record<Level, readonly W[]>) {
    this.lists = lists
  }

  next(level: Level, last: string | null, accept: (word: W) => boolean = () => true): W {
    let bag = this.bags[level]
    if (!bag || bag.length === 0) {
      bag = shuffle(this.lists[level])
      if (bag.length > 1 && bag[0] === last) bag.push(bag.shift()!)
      this.bags[level] = bag
    }
    // Prefer a word the caller likes (e.g. one that doesn't start like a word on screen).
    const i = bag.findIndex((w) => w !== last && accept(w))
    return bag.splice(i >= 0 ? i : 0, 1)[0]
  }
}
