/**
 * BootScene
 * Handles asset preloading for the Terminal Pong game.
 */

import Phaser from 'phaser';
import { THEME } from '../config';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    // Create loading bar
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // Loading text with brand color
    const loadingText = this.add.text(width / 2, height / 2 - 50, 'LOADING...', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '16px',
      color: THEME.bitcoinOrange,
    });
    loadingText.setOrigin(0.5);

    // Progress bar background with brand colors
    const progressBarBg = this.add.rectangle(width / 2, height / 2, 320, 20, 0x292524);
    progressBarBg.setStrokeStyle(2, 0xf7931a);

    // Progress bar fill with bitcoin orange
    const progressBar = this.add.rectangle(width / 2 - 155, height / 2, 0, 16, 0xf7931a);
    progressBar.setOrigin(0, 0.5);

    // Update progress bar
    this.load.on('progress', (value: number) => {
      progressBar.width = 310 * value;
    });

    // Load character sprites - Hodl (honeybadger)
    this.load.image('hodl_idle', '/assets/characters/heroes/honeybadger/honeybadger_01_idle.png');
    this.load.image('hodl_attack', '/assets/characters/heroes/honeybadger/honeybadger_09_attack1.png');

    // Load character sprites - Terminal
    this.load.image('terminal_idle', '/assets/characters/enemies/terminal/terminal_05_neutral.png');
    this.load.image('terminal_attack', '/assets/characters/enemies/terminal/terminal_09_attack_electric.png');

    // Load audio assets from the shared assets folder
    // SFX
    this.load.audio('sfx_paddle_hit', '/assets/audio/sfx/player/attack.mp3');
    this.load.audio('sfx_wall_bounce', '/assets/audio/sfx/player/land.mp3');
    this.load.audio('sfx_player_score', '/assets/audio/sfx/ui/victory.mp3');
    this.load.audio('sfx_opponent_score', '/assets/audio/sfx/ui/game_over.mp3');
    this.load.audio('sfx_powerup_collect', '/assets/audio/sfx/items/collect_powerup.mp3');
    this.load.audio('sfx_powerup_expire', '/assets/audio/sfx/ui/pause.mp3');
    this.load.audio('sfx_game_win', '/assets/audio/music/victory.mp3');
    this.load.audio('sfx_game_lose', '/assets/audio/music/game_over.mp3');
    this.load.audio('music_background', '/assets/audio/music/level_01.mp3');
  }

  create(): void {
    // Transition to MainScene
    this.scene.start('MainScene');
  }
}
