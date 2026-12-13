// === APP SHELL ===
// Screens and navigation with plain state: no router.
import { useCallback, useEffect, useState, type CSSProperties } from 'react'
import { unlockAudio } from './audio/useAudio'
import { getGame, type GameId } from './games/registry'
import { GameShell } from './shared/GameShell'
import { Home } from './shared/Home'
import { ThemeContext } from './themes/ThemeContext'
import { THEMES, nextTheme, type ThemeName } from './themes/themes'

type Nav = { screen: 'home' } | { screen: 'game' | 'complete'; gameId: GameId }

function App() {
  const [nav, setNav] = useState<Nav>({ screen: 'home' })
  const [themeName, setThemeName] = useState<ThemeName>('forest')
  const theme = THEMES[themeName]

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

  const goHome = useCallback(() => setNav({ screen: 'home' }), [])
  const complete = useCallback(() => setNav((n) => (n.screen === 'game' ? { ...n, screen: 'complete' } : n)), [])
  const resume = useCallback(() => setNav((n) => (n.screen === 'complete' ? { ...n, screen: 'game' } : n)), [])

  const style = {
    '--bg': theme.bg,
    '--surface': theme.surface,
    '--text': theme.text,
    '--accent': theme.accent,
    '--accent-text': theme.accentText,
  } as CSSProperties

  return (
    <ThemeContext.Provider value={theme}>
      <div
        className="h-full overflow-auto bg-(--bg) text-(--text) transition-colors duration-500 select-none"
        style={style}
        data-theme={theme.name}
        data-screen={nav.screen}
      >
        {nav.screen === 'home' ? (
          <Home onPlay={(gameId) => setNav({ screen: 'game', gameId })} onNextTheme={() => setThemeName(nextTheme)} />
        ) : (
          <GameShell
            key={nav.gameId}
            game={getGame(nav.gameId)}
            completed={nav.screen === 'complete'}
            onComplete={complete}
            onContinue={resume}
            onHome={goHome}
          />
        )}
      </div>
    </ThemeContext.Provider>
  )
}

export default App
