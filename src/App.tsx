// === APP SHELL ===
// Screens and navigation with plain state: no router.
import { useCallback, useEffect, useState, type CSSProperties } from 'react'
import { unlockAudio } from './audio/useAudio'
import { GAMES, getGame, type GameId } from './games/registry'
import { BigPointer } from './shared/BigPointer'
import { GameShell } from './shared/GameShell'
import { Home } from './shared/Home'
import { ThemeContext } from './themes/ThemeContext'
import { MIXED_COLORS, THEMES, THEME_ORDER, themeVars, type ThemeChoice, type ThemeName } from './themes/themes'

type Nav = { screen: 'home' } | { screen: 'game' | 'complete'; gameId: GameId }
export type ThemeAssignment = Record<GameId, ThemeName>

/**
 * A random theme for each game, re-rolled every time Random is picked.
 * Themes are dealt out evenly (4/3/3 for 10 games) and shuffled, so the mix always shows every theme.
 */
function shuffleThemes(): ThemeAssignment {
  const out: Partial<ThemeAssignment> = {}
  // Deal each home section separately, so every section shows all three themes.
  for (const device of ['mouse', 'keyboard'] as const) {
    const games = GAMES.filter((g) => g.device === device)
    const offset = Math.floor(Math.random() * THEME_ORDER.length) // which themes get the extra games
    const deck = games.map((_, i) => THEME_ORDER[(i + offset) % THEME_ORDER.length])
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[deck[i], deck[j]] = [deck[j], deck[i]]
    }
    games.forEach((g, i) => (out[g.id] = deck[i]))
  }
  return out as ThemeAssignment
}

function App() {
  const [nav, setNav] = useState<Nav>({ screen: 'home' })
  const [choice, setChoice] = useState<ThemeChoice>('forest')
  const [section, setSection] = useState<'mouse' | 'keyboard'>('mouse')
  const [assignment, setAssignment] = useState<ThemeAssignment>(shuffleThemes)

  // Start audio on the first click or key press (browser autoplay rules).
  useEffect(() => {
    const unlock = () => unlockAudio()
    window.addEventListener('pointerdown', unlock, { once: true })
    window.addEventListener('keydown', unlock, { once: true })
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [])

  const chooseTheme = useCallback((next: ThemeChoice) => {
    if (next === 'random') setAssignment(shuffleThemes())
    setChoice(next)
  }, [])

  // From a game's own menu. In Random mode only this game changes, so the rest of the mix stays.
  const chooseGameTheme = (id: GameId, next: ThemeName) => {
    if (choice === 'random') setAssignment((a) => ({ ...a, [id]: next }))
    else setChoice(next)
  }

  const goHome = useCallback(() => setNav({ screen: 'home' }), [])
  const complete = useCallback(() => setNav((n) => (n.screen === 'game' ? { ...n, screen: 'complete' } : n)), [])
  const resume = useCallback(() => setNav((n) => (n.screen === 'complete' ? { ...n, screen: 'game' } : n)), [])

  const themeForGame = (id: GameId): ThemeName => (choice === 'random' ? assignment[id] : choice)

  // The screen's theme: the game's theme in a game; the picked theme (or neutral colors for Random) at home.
  const activeName: ThemeName | 'mixed' =
    nav.screen === 'home' ? (choice === 'random' ? 'mixed' : choice) : themeForGame(nav.gameId)
  const theme = activeName === 'mixed' ? THEMES.forest : THEMES[activeName]
  const colors = activeName === 'mixed' ? MIXED_COLORS : theme

  return (
    <ThemeContext.Provider value={theme}>
      <div
        className="h-full overflow-auto bg-(--bg) text-(--text) transition-colors duration-500 select-none"
        style={themeVars(colors) as CSSProperties}
        data-theme={activeName}
        data-screen={nav.screen}
      >
        {nav.screen === 'home' ? (
          <Home
            choice={choice}
            themeForGame={themeForGame}
            onChooseTheme={chooseTheme}
            onPlay={(gameId) => setNav({ screen: 'game', gameId })}
            section={section}
            onSection={setSection}
          />
        ) : (
          <GameShell
            key={nav.gameId}
            game={getGame(nav.gameId)}
            completed={nav.screen === 'complete'}
            onComplete={complete}
            onContinue={resume}
            onHome={goHome}
            onChooseTheme={(next) => chooseGameTheme(nav.gameId, next)}
          />
        )}
      </div>
      <BigPointer findable={nav.screen !== 'home' && getGame(nav.gameId).device === 'mouse'} />
    </ThemeContext.Provider>
  )
}

export default App
