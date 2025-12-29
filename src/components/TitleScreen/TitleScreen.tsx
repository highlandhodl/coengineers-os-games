/**
 * TitleScreen Component
 * Main title screen container for the CoEngineers Games collection.
 */

import { useCallback, useState } from 'react'
import { GameGrid } from './GameGrid'
import { PressStart } from './PressStart'
import { HodlCharacter } from './HodlCharacter'
import { Branding } from './Branding'
import { GAMES } from '@/data/games'
import { useGameProgress } from '@/hooks/useGameProgress'
import { useFirstVisit } from '@/hooks/useFirstVisit'
import { useKeyboardNavigation } from '@/hooks/useKeyboardNavigation'
import { useTitleMusic } from '@/hooks/useTitleMusic'
import { useKonamiCode } from '@/hooks/useKonamiCode'

interface TitleScreenProps {
  onGameSelect?: (gameId: string) => void;
}

export function TitleScreen({ onGameSelect }: TitleScreenProps) {
  const { progress } = useGameProgress()
  const { isFirstVisit, markIntroSeen } = useFirstVisit()
  const { isMuted, toggleMute, stop: stopMusic } = useTitleMusic()

  const handleGameSelect = useCallback((index: number) => {
    const game = GAMES[index]
    if (game) {
      console.log(`Game selected: ${game.id}`)
      if (onGameSelect) {
        onGameSelect(game.id)
      }
    }
  }, [onGameSelect])

  const { focusedIndex, setFocusedIndex, inputMode } = useKeyboardNavigation({
    cardCount: GAMES.length,
    onSelect: handleGameSelect,
  })

  const handleGameSelectById = useCallback((gameId: string) => {
    console.log(`Game selected by ID: ${gameId}`)
    stopMusic() // Stop title music when entering a game
    if (onGameSelect) {
      onGameSelect(gameId)
    }
  }, [onGameSelect, stopMusic])

  const handleIntroComplete = useCallback(() => {
    markIntroSeen()
  }, [markIntroSeen])

  const handleHodlClick = useCallback(() => {
    // Easter egg: clicking Hodl opens Kong game
    console.log('Easter egg triggered: HODL Kong')
    stopMusic()
    if (onGameSelect) {
      onGameSelect('kong')
    }
  }, [onGameSelect, stopMusic])

  const [showCodeHint, setShowCodeHint] = useState(false)

  const handleKonamiSuccess = useCallback(() => {
    // Easter egg: Konami code opens Tetris game
    console.log('Easter egg triggered: HODL Tetris (Konami code)')
    stopMusic()
    if (onGameSelect) {
      onGameSelect('tetris')
    }
  }, [onGameSelect, stopMusic])

  // Listen for Konami code: ↑↑↓↓←→←→BA Space
  useKonamiCode({ onSuccess: handleKonamiSuccess })

  const handleEnterCode = useCallback(() => {
    setShowCodeHint(prev => !prev)
  }, [])

  return (
    <div className="min-h-screen bg-[#1c1917] flex flex-col items-center p-4 md:p-8 relative">
      {/* Music Toggle Button */}
      <button
        onClick={toggleMute}
        className="absolute top-4 right-4 text-brand-orange hover:text-[#ffaa33] font-pixel text-lg transition-colors z-10"
        title={isMuted ? 'Unmute Music' : 'Mute Music'}
      >
        {isMuted ? '🔇' : '🔊'}
      </button>

      {/* Header with Hodl */}
      <header className="text-center mb-8 md:mb-12">
        <h1 className="text-brand-orange text-xl md:text-3xl lg:text-4xl font-pixel mb-4">
          CoEngineers Games
        </h1>
        <p className="text-gray-400 text-[10px] md:text-xs font-pixel mb-6">
          Choose your challenge
        </p>

        {/* Hodl Character */}
        <div className="flex justify-center">
          <HodlCharacter
            playIntro={isFirstVisit}
            onIntroComplete={handleIntroComplete}
            onClick={handleHodlClick}
          />
        </div>
      </header>

      {/* Game Grid */}
      <main className="flex-1 flex flex-col items-center justify-start w-full">
        <GameGrid
          games={GAMES}
          progress={progress.games}
          focusedIndex={inputMode === 'keyboard' ? focusedIndex : -1}
          onGameSelect={handleGameSelectById}
          onFocusChange={setFocusedIndex}
        />

        {/* Press Start Prompt with Konami code hint */}
        <PressStart onEnterCode={handleEnterCode} />
        {showCodeHint && (
          <p className="font-pixel text-brand-orange text-[8px] mt-2 animate-pulse">
            ↑ ↑ ↓ ↓ ← → ← → B A Space
          </p>
        )}
      </main>

      {/* Footer with Branding */}
      <footer className="mt-8 flex flex-col items-center gap-4">
        <Branding />
        <p className="text-gray-600 text-[8px] font-pixel">
          Featuring Hodl the Honey Badger
        </p>
      </footer>
    </div>
  )
}
