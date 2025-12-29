/**
 * App Entry Point
 * Main application component with routing between title screen and games.
 */

import { useState, useCallback } from 'react'
import { TitleScreen } from './components/TitleScreen/TitleScreen'
import { GameContainer as TerminalPongContainer } from './components/TerminalPong/GameContainer'
import { GameContainer as TimeShooterContainer } from './components/TimeShooter/GameContainer'
import { GameContainer as FudInvadersContainer } from './components/FudInvaders/GameContainer'
import { GameContainer as HodlSnakeContainer } from './components/HodlSnake/GameContainer'
import { GameContainer as HodlPlatformerContainer } from './components/HodlPlatformer/GameContainer'
import { GameContainer as HodlKongContainer } from './components/HodlKong/GameContainer'
import { GameContainer as HodlTetrisContainer } from './components/HodlTetris/GameContainer'

type AppRoute = 'title' | 'pong' | 'duck-hunt' | 'space-invaders' | 'snake' | 'platformer' | 'kong' | 'tetris';

function App() {
  const [currentRoute, setCurrentRoute] = useState<AppRoute>('title');

  const handleGameSelect = useCallback((gameId: string) => {
    if (gameId === 'pong') {
      setCurrentRoute('pong');
    } else if (gameId === 'duck-hunt') {
      setCurrentRoute('duck-hunt');
    } else if (gameId === 'space-invaders') {
      setCurrentRoute('space-invaders');
    } else if (gameId === 'snake') {
      setCurrentRoute('snake');
    } else if (gameId === 'platformer') {
      setCurrentRoute('platformer');
    } else if (gameId === 'kong') {
      setCurrentRoute('kong');
    } else if (gameId === 'tetris') {
      setCurrentRoute('tetris');
    }
  }, []);

  const handleExitToMenu = useCallback(() => {
    setCurrentRoute('title');
  }, []);

  switch (currentRoute) {
    case 'pong':
      return <TerminalPongContainer onExitToMenu={handleExitToMenu} />;
    case 'duck-hunt':
      return <TimeShooterContainer onExitToMenu={handleExitToMenu} />;
    case 'space-invaders':
      return <FudInvadersContainer onExitToMenu={handleExitToMenu} />;
    case 'snake':
      return <HodlSnakeContainer onExitToMenu={handleExitToMenu} />;
    case 'platformer':
      return <HodlPlatformerContainer onExitToMenu={handleExitToMenu} />;
    case 'kong':
      return <HodlKongContainer onExitToMenu={handleExitToMenu} />;
    case 'tetris':
      return <HodlTetrisContainer onExitToMenu={handleExitToMenu} />;
    case 'title':
    default:
      return <TitleScreen onGameSelect={handleGameSelect} />;
  }
}

export default App
