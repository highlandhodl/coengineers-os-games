/**
 * HodlKongGame
 * React wrapper component for HODL Kong Phaser game.
 * Manages Phaser instance lifecycle and React-Phaser communication.
 */

import { useEffect, useRef, useCallback, forwardRef, useImperativeHandle } from 'react';
import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { MainScene } from './scenes/MainScene';
import { UIScene } from './scenes/UIScene';
import { CANVAS_WIDTH, CANVAS_HEIGHT, getPhysicsGravity } from './config';
import type { HodlKongGameProps, GameEventHandlers } from './types';

/**
 * Methods exposed to parent components
 */
export interface HodlKongGameMethods {
  pauseGame: () => void;
  resumeGame: () => void;
  restartGame: () => void;
  toggleMute: () => void;
}

/**
 * HodlKongGame Component
 */
export const HodlKongGame = forwardRef<HodlKongGameMethods, HodlKongGameProps>(
  function HodlKongGame(
    { eventHandlers, initialAudioSettings, onReady, onExitToMenu: _onExitToMenu },
    ref
  ) {
    void _onExitToMenu; // Reserved for future menu integration
    const gameContainerRef = useRef<HTMLDivElement>(null);
    const gameRef = useRef<Phaser.Game | null>(null);
    const eventHandlersRef = useRef<GameEventHandlers>(eventHandlers);

    // Keep event handlers ref up to date
    useEffect(() => {
      eventHandlersRef.current = eventHandlers;
    }, [eventHandlers]);

    // Get main scene reference
    const getMainScene = useCallback((): MainScene | null => {
      if (!gameRef.current) return null;
      const scene = gameRef.current.scene.getScene('MainScene');
      return scene as MainScene | null;
    }, []);

    // Expose methods to parent via ref
    useImperativeHandle(ref, () => ({
      pauseGame: () => getMainScene()?.pauseGame(),
      resumeGame: () => getMainScene()?.resumeGame(),
      restartGame: () => getMainScene()?.restartGame(),
      toggleMute: () => getMainScene()?.toggleMute(),
    }), [getMainScene]);

    // Initialize Phaser game
    useEffect(() => {
      if (!gameContainerRef.current || gameRef.current) return;

      const config: Phaser.Types.Core.GameConfig = {
        type: Phaser.AUTO,
        width: CANVAS_WIDTH,
        height: CANVAS_HEIGHT,
        parent: gameContainerRef.current,
        backgroundColor: '#1c1917',
        pixelArt: true,
        roundPixels: true,
        physics: {
          default: 'arcade',
          arcade: {
            gravity: getPhysicsGravity(),
            debug: false,
          },
        },
        scene: [BootScene, MainScene, UIScene],
        scale: {
          mode: Phaser.Scale.FIT,
          autoCenter: Phaser.Scale.CENTER_BOTH,
        },
        input: {
          activePointers: 3, // Support multi-touch
        },
      };

      // Create game instance
      gameRef.current = new Phaser.Game(config);

      // Pass event handlers and initial settings to MainScene
      gameRef.current.events.once('ready', () => {
        const mainScene = getMainScene();
        if (mainScene) {
          mainScene.setEventHandlers(eventHandlersRef.current);

          // Apply initial audio settings
          if (initialAudioSettings?.isMuted) {
            mainScene.toggleMute();
          }
        }

        onReady?.();
      });

      // Cleanup on unmount
      return () => {
        if (gameRef.current) {
          gameRef.current.destroy(true);
          gameRef.current = null;
        }
      };
    }, [getMainScene, initialAudioSettings, onReady]);

    // Expose game methods via data attribute for parent access
    useEffect(() => {
      if (gameContainerRef.current) {
        const container = gameContainerRef.current as HTMLDivElement & { gameMethods?: HodlKongGameMethods };
        container.gameMethods = {
          pauseGame: () => getMainScene()?.pauseGame(),
          resumeGame: () => getMainScene()?.resumeGame(),
          restartGame: () => getMainScene()?.restartGame(),
          toggleMute: () => getMainScene()?.toggleMute(),
        };
      }
    }, [getMainScene]);

    return (
      <div
        ref={gameContainerRef}
        className="relative w-full h-full flex items-center justify-center"
        style={{
          maxWidth: '100%',
          maxHeight: '100%',
          aspectRatio: `${CANVAS_WIDTH} / ${CANVAS_HEIGHT}`,
        }}
      />
    );
  }
);
