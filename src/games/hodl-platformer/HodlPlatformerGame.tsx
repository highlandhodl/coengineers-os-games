/**
 * HodlPlatformerGame
 * React wrapper component for the Phaser game instance.
 * Handles Phaser lifecycle and event communication with React.
 */

import { useEffect, useRef, useCallback } from 'react';
import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { MainScene } from './scenes/MainScene';
import { UIScene } from './scenes/UIScene';
import { CANVAS_WIDTH, CANVAS_HEIGHT, THEME, hexToNumber, getPhysicsGravity } from './config';
import type { HodlPlatformerGameProps } from './types';

export interface HodlPlatformerGameMethods {
  pauseGame: () => void;
  resumeGame: () => void;
  restartGame: () => void;
  toggleMute: () => void;
  getMainScene: () => MainScene | null;
}

export function HodlPlatformerGame({
  eventHandlers,
  initialAudioSettings,
  onReady,
}: HodlPlatformerGameProps) {
  const gameRef = useRef<Phaser.Game | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Get MainScene instance
  const getMainScene = useCallback((): MainScene | null => {
    if (!gameRef.current) return null;
    return gameRef.current.scene.getScene('MainScene') as MainScene | null;
  }, []);

  // Initialize Phaser game
  useEffect(() => {
    if (!containerRef.current || gameRef.current) return;

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
      parent: containerRef.current,
      backgroundColor: hexToNumber(THEME.background),
      pixelArt: true,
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
    };

    gameRef.current = new Phaser.Game(config);

    // Pass event handlers to MainScene when it starts
    gameRef.current.events.on('ready', () => {
      const mainScene = getMainScene();
      if (mainScene) {
        mainScene.setEventHandlers(eventHandlers);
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
  }, []);

  // Update event handlers when they change
  useEffect(() => {
    const mainScene = getMainScene();
    if (mainScene) {
      mainScene.setEventHandlers(eventHandlers);
    }
  }, [eventHandlers, getMainScene]);

  // Handle window blur (auto-pause)
  useEffect(() => {
    const handleBlur = () => {
      const mainScene = getMainScene();
      const phase = mainScene?.getCurrentPhase();
      if (mainScene && (phase === 'playing' || phase === 'boss_fight')) {
        mainScene.pauseGame();
      }
    };

    window.addEventListener('blur', handleBlur);
    return () => window.removeEventListener('blur', handleBlur);
  }, [getMainScene]);

  // Public methods exposed via ref or callbacks
  const pauseGame = useCallback(() => {
    getMainScene()?.pauseGame();
  }, [getMainScene]);

  const resumeGame = useCallback(() => {
    getMainScene()?.resumeGame();
  }, [getMainScene]);

  const restartGame = useCallback(() => {
    getMainScene()?.restartGame();
  }, [getMainScene]);

  const toggleMute = useCallback(() => {
    getMainScene()?.toggleMute();
  }, [getMainScene]);

  // Expose methods to parent via custom property on container
  useEffect(() => {
    const methods: HodlPlatformerGameMethods = {
      pauseGame,
      resumeGame,
      restartGame,
      toggleMute,
      getMainScene,
    };

    // Store methods on container for parent access
    if (containerRef.current) {
      (containerRef.current as unknown as { gameMethods: HodlPlatformerGameMethods }).gameMethods = methods;
    }
  }, [pauseGame, resumeGame, restartGame, toggleMute, getMainScene]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full flex items-center justify-center"
      style={{ touchAction: 'none' }}
    />
  );
}
