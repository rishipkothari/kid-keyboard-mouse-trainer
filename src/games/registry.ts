// === GAME REGISTRY ===
// The 8 games in teaching order. Each game lives in its own file.
import type { ComponentType } from 'react'
import { FollowTheFirefly } from './FollowTheFirefly'
import { PopTheBalloon } from './PopTheBalloon'
import { WakeTheAnimal } from './WakeTheAnimal'
import { FeedTheMonster } from './FeedTheMonster'
import { CatchTheBee } from './CatchTheBee'
import { KeyCritters } from './KeyCritters'
import { SpellTheWord } from './SpellTheWord'
import { FallingStars } from './FallingStars'
import type { GameProps } from './types'

export type GameId = 'firefly' | 'balloon' | 'animal' | 'monster' | 'bee' | 'keys' | 'spell' | 'stars'

export interface GameDef {
  id: GameId
  title: string
  /** Short skill label for the home card */
  skill: string
  device: 'mouse' | 'keyboard'
  /** Successes needed to finish a round */
  goal: number
  component: ComponentType<GameProps>
}

export const GAMES: GameDef[] = [
  { id: 'firefly', title: 'Follow the Firefly', skill: 'Move the mouse', device: 'mouse', goal: 10, component: FollowTheFirefly },
  { id: 'balloon', title: 'Pop the Balloon', skill: 'Click', device: 'mouse', goal: 10, component: PopTheBalloon },
  { id: 'animal', title: 'Wake the Animal', skill: 'Double-click', device: 'mouse', goal: 8, component: WakeTheAnimal },
  { id: 'monster', title: 'Feed the Monster', skill: 'Drag and drop', device: 'mouse', goal: 8, component: FeedTheMonster },
  { id: 'bee', title: 'Catch the Bee', skill: 'Aim and scroll', device: 'mouse', goal: 10, component: CatchTheBee },
  { id: 'keys', title: 'Key Critters', skill: 'Press a key', device: 'keyboard', goal: 10, component: KeyCritters },
  { id: 'spell', title: 'Spell the Word', skill: 'Type a word', device: 'keyboard', goal: 5, component: SpellTheWord },
  { id: 'stars', title: 'Falling Stars', skill: 'Type fast', device: 'keyboard', goal: 10, component: FallingStars },
]

export function getGame(id: GameId): GameDef {
  const game = GAMES.find((g) => g.id === id)
  if (!game) throw new Error(`Unknown game: ${id}`)
  return game
}
