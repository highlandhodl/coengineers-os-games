/**
 * BootScene
 * Handles asset preloading for the Time Shooter game.
 */

import Phaser from 'phaser';
import { THEME } from '../config';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // Loading text with bronze color
    const loadingText = this.add.text(width / 2, height / 2 - 50, 'LOADING...', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '16px',
      color: THEME.primary,
    });
    loadingText.setOrigin(0.5);

    // Progress bar background
    const progressBarBg = this.add.rectangle(width / 2, height / 2, 320, 20, 0x292524);
    progressBarBg.setStrokeStyle(2, parseInt(THEME.primary.replace('#', ''), 16));

    // Progress bar fill with bronze
    const progressBar = this.add.rectangle(width / 2 - 155, height / 2, 0, 16, parseInt(THEME.primary.replace('#', ''), 16));
    progressBar.setOrigin(0, 0.5);

    // Update progress bar
    this.load.on('progress', (value: number) => {
      progressBar.width = 310 * value;
    });

    // Load character sprites - Hodl (honeybadger) for win screen
    this.load.image('hodl_idle', '/assets/characters/heroes/honeybadger/honeybadger_01_idle.png');
    this.load.image('hodl_victory', '/assets/characters/heroes/honeybadger/honeybadger_09_attack1.png');

    // Load audio assets from the shared assets folder
    // SFX - using existing audio assets
    this.load.audio('sfx_shoot', '/assets/audio/sfx/player/attack.mp3');
    this.load.audio('sfx_clock_hit', '/assets/audio/sfx/items/collect_powerup.mp3');
    this.load.audio('sfx_clock_escape', '/assets/audio/sfx/ui/game_over.mp3');
    this.load.audio('sfx_life_lost', '/assets/audio/sfx/ui/pause.mp3');
    this.load.audio('sfx_level_complete', '/assets/audio/sfx/ui/victory.mp3');
    this.load.audio('sfx_game_win', '/assets/audio/music/victory.mp3');
    this.load.audio('sfx_game_lose', '/assets/audio/music/game_over.mp3');
    this.load.audio('music_background', '/assets/audio/music/level_01.mp3');
  }

  create(): void {
    // Transition to MainScene
    this.scene.start('MainScene');
  }
}
