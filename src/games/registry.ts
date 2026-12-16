// === GAME REGISTRY ===
// The 10 games in teaching order. Each game lives in its own file.
import type { ComponentType } from 'react'
import { FollowTheFirefly, TouchTheFirefly } from './FollowTheFirefly'
import { CatchTheFriend, ClickTheFriend } from './ClickGames'
import { WakeTheAnimal } from './WakeTheAnimal'
import { FeedTheMonster } from './FeedTheMonster'
import { ScrollClimb } from './ScrollClimb'
import { CatchTheBee } from './CatchTheBee'
import { KeyCritters } from './KeyCritters'
import { SpellTheWord } from './SpellTheWord'
import { FallingStars } from './FallingStars'
import { LetterDrops } from './LetterDrops'
import { PeekabooKeys } from './PeekabooKeys'
import type { SpriteName, ThemeName } from '../themes/themes'
import type { GameProps } from './types'

export type GameId = 'touch' | 'firefly' | 'click' | 'clickmove' | 'animal' | 'monster' | 'climb' | 'bee' | 'keys' | 'drops' | 'peekaboo' | 'spell' | 'stars'
import { CountAndPress } from './CountAndPress'
import { NumberCode } from './NumberCode'
import type { SpriteName, ThemeName } from '../themes/themes'
import type { GameProps } from './types'

export type GameId = 'touch' | 'firefly' | 'balloon' | 'animal' | 'monster' | 'climb' | 'bee' | 'keys' | 'spell' | 'stars' | 'count' | 'code'
import { ArrowPath } from './ArrowPath'
import { ArrowPick } from './ArrowPick'
import type { SpriteName, ThemeName } from '../themes/themes'
import type { GameProps } from './types'

export type GameId = 'touch' | 'firefly' | 'balloon' | 'animal' | 'monster' | 'climb' | 'bee' | 'keys' | 'spell' | 'stars' | 'arrows' | 'pick'

export interface GameDef {
  id: GameId
  title: string
  /** Short skill label for the home card */
  skill: string
  device: 'mouse' | 'keyboard'
  /** Title when the theme has its own name for the game's object (e.g. the space firefly is a comet) */
  themeTitles?: Partial<Record<ThemeName, string>>
  /** Successes needed to finish each level */
  goal: number
  /** The theme sprite the HUD counter is made of: the object the child is catching, popping or feeding */
  counter: SpriteName
  component: ComponentType<GameProps>
}

export const GAMES: GameDef[] = [
  {
    id: 'touch',
    title: 'Touch the Firefly',
    themeTitles: { space: 'Touch the Comet', farm: 'Touch the Butterfly' },
    skill: 'Point the mouse',
    device: 'mouse',
    goal: 10,
    counter: 'target',
    component: TouchTheFirefly,
  },
  {
    id: 'firefly',
    title: 'Follow the Firefly',
    themeTitles: { space: 'Follow the Comet', farm: 'Follow the Butterfly' },
    skill: 'Follow with the mouse',
    device: 'mouse',
    goal: 10,
    counter: 'target',
    component: FollowTheFirefly,
  },
  {
    id: 'click',
    title: 'Click the Frog',
    themeTitles: { space: 'Click the Planet', farm: 'Click the Animals' },
    skill: 'Click',
    device: 'mouse',
    goal: 10,
    counter: 'clicker',
    component: ClickTheFriend,
  },
  {
    id: 'clickmove',
    title: 'Catch the Leaf',
    themeTitles: { space: 'Catch the UFO', farm: 'Catch the Animals' },
    skill: 'Click a moving target',
    device: 'mouse',
    goal: 10,
    counter: 'drifter',
    component: CatchTheFriend,
  },
  {
    id: 'animal',
    title: 'Wake the Owl',
    themeTitles: { space: 'Wake the Alien', farm: 'Wake the Piglet' },
    skill: 'Double-click',
    device: 'mouse',
    goal: 10,
    counter: 'animal',
    component: WakeTheAnimal,
  },
  {
    id: 'monster',
    title: 'Feed the Bear',
    themeTitles: { space: 'Feed the Alien', farm: 'Feed the Pig' },
    skill: 'Drag and drop',
    device: 'mouse',
    goal: 10,
    counter: 'food',
    component: FeedTheMonster,
  },
  // Scrolling on its own first (wheel only, no clicking), before Catch the Bee mixes it with aiming.
  {
    id: 'climb',
    title: 'Climb the Tree',
    themeTitles: { space: 'Climb to the Rocket', farm: 'Climb the Barn' },
    skill: 'Scroll the wheel',
    device: 'mouse',
    goal: 10,
    counter: 'critter',
    component: ScrollClimb,
  },
  { id: 'bee', title: 'Catch the Bee', skill: 'Aim and scroll', device: 'mouse', goal: 10, counter: 'bee', component: CatchTheBee },
  {
    id: 'keys',
    title: 'Key Bunnies',
    themeTitles: { space: 'Key Aliens', farm: 'Key Piglets' },
    skill: 'Press a key',
    device: 'keyboard',
    goal: 10,
    counter: 'critter',
    component: KeyCritters,
  },
  {
    id: 'drops',
    title: 'Falling Leaves',
    themeTitles: { space: 'Meteor Letters', farm: 'Apple Drop' },
    skill: 'Catch a letter',
    device: 'keyboard',
    goal: 10,
    counter: 'drop',
    component: LetterDrops,
  },
  {
    id: 'peekaboo',
    title: 'Peekaboo Bunnies',
    themeTitles: { space: 'Peekaboo Aliens', farm: 'Peekaboo Chicks' },
    skill: 'Find the letter',
    device: 'keyboard',
    goal: 10,
    counter: 'peeker',
    component: PeekabooKeys,
  },
  // Words take longer than single catches, so a level is 5 words.
  { id: 'spell', title: 'Spell the Word', skill: 'Type a word', device: 'keyboard', goal: 5, counter: 'star', component: SpellTheWord },
  { id: 'stars', title: 'Falling Stars', skill: 'Type fast', device: 'keyboard', goal: 10, counter: 'star', component: FallingStars },
  // Number keys: count a group and press its number, then type a short code to open a door.
  {
    id: 'count',
    title: 'Count the Acorns',
    themeTitles: { space: 'Count the Stars', farm: 'Count the Eggs' },
    skill: 'Number keys',
    device: 'keyboard',
    goal: 10,
    counter: 'countable',
    component: CountAndPress,
  },
  // Codes take longer than single presses, so a level is 5 codes.
  {
    id: 'code',
    title: 'Treehouse Code',
    themeTitles: { space: 'Rocket Code', farm: 'Barn Code' },
    skill: 'Type a number',
    device: 'keyboard',
    goal: 5,
    counter: 'codeDoor',
    component: NumberCode,
  // Arrow keys: hop a critter to its treat, then move a highlight and press Enter to choose, like a menu.
  {
    id: 'arrows',
    title: 'Arrow Path',
    themeTitles: { forest: 'Bunny Path', space: 'Alien Path', farm: 'Piglet Path' },
    skill: 'Arrow keys',
    device: 'keyboard',
    goal: 10,
    counter: 'treat',
    component: ArrowPath,
  },
  {
    id: 'pick',
    title: 'Arrow Pick',
    themeTitles: { forest: 'Pick in the Forest', space: 'Pick in Space', farm: 'Pick on the Farm' },
    skill: 'Arrow keys and Enter',
    device: 'keyboard',
    goal: 10,
    counter: 'pickCard',
    component: ArrowPick,
  },
]

/** The game's title in a theme, e.g. "Touch the Comet" in space. */
export function gameTitle(game: GameDef, theme: ThemeName): string {
  return game.themeTitles?.[theme] ?? game.title
}

export function getGame(id: GameId): GameDef {
  const game = GAMES.find((g) => g.id === id)
  if (!game) throw new Error(`Unknown game: ${id}`)
  return game
}
