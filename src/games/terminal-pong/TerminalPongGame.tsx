/**
 * TerminalPongGame
 * React wrapper component that mounts the Phaser game instance.
 */

import { useEffect, useRef, useCallback } from 'react';
import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { MainScene } from './scenes/MainScene';
import { UIScene } from './scenes/UIScene';
import { CANVAS_CONFIG } from './config';
import type { GameEventHandlers } from './types';

interface TerminalPongGameProps {
  eventHandlers: GameEventHandlers;
  initialAudioSettings?: {
    isMuted?: boolean;
    musicVolume?: number;
    sfxVolume?: number;
  };
  autoStart?: boolean;
  onReady?: () => void;
  onExitToMenu?: () => void;
}

export function TerminalPongGame({
  eventHandlers,
  onReady,
}: TerminalPongGameProps) {
  const gameContainerRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const eventHandlersRef = useRef(eventHandlers);
  const onReadyRef = useRef(onReady);

  // Keep refs up to date
  eventHandlersRef.current = eventHandlers;
  onReadyRef.current = onReady;

  const getMainScene = useCallback((): MainScene | null => {
    if (!gameRef.current) return null;
    return gameRef.current.scene.getScene('MainScene') as MainScene;
  }, []);

  // Initialize Phaser game - only once
  useEffect(() => {
    if (!gameContainerRef.current || gameRef.current) return;

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      width: CANVAS_CONFIG.width,
      height: CANVAS_CONFIG.height,
      parent: gameContainerRef.current,
      backgroundColor: CANVAS_CONFIG.backgroundColor,
      scene: [BootScene, MainScene, UIScene],
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { x: 0, y: 0 },
          debug: false,
        },
      },
      audio: {
        disableWebAudio: false,
      },
      callbacks: {
        postBoot: (game) => {
          // Pass event handlers to MainScene via data
          const mainScene = game.scene.getScene('MainScene') as MainScene;
          if (mainScene) {
            mainScene.setEventHandlers(eventHandlersRef.current);
          }

          // Notify React that game is ready
          if (onReadyRef.current) {
            onReadyRef.current();
          }
        },
      },
    };

    gameRef.current = new Phaser.Game(config);

    // Cleanup on unmount
    return () => {
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, []); // Empty dependency array - only run once

  // Handle window blur/focus for auto-pause
  useEffect(() => {
    const handleBlur = () => {
      getMainScene()?.pauseGame();
    };

    window.addEventListener('blur', handleBlur);
    return () => window.removeEventListener('blur', handleBlur);
  }, [getMainScene]);

  return (
    <div
      ref={gameContainerRef}
      className="w-full h-full flex items-center justify-center"
      style={{ maxWidth: '100%', maxHeight: '100%' }}
    />
  );
}
