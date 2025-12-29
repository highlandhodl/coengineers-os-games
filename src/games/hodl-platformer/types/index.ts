/**
 * Type Definitions Barrel Export
 * Hodl's Ultimate Challenge Platformer
 */

// Entity types
export type {
  Vector2,
  Rectangle,
  PlayerAnimation,
  FacingDirection,
  PowerUpType,
  PlayerState,
  EnemyType,
  MovementPattern,
  EnemyState,
  BossState,
  BossAttack,
  GiantFudBossState,
  HazardType,
  HazardEffect,
  HazardState,
  PlatformType,
  CollectibleType,
  CollectibleEffect,
  CollectibleState,
  PowerUpState,
  CheckpointState,
  ProjectileOwner,
  ProjectileState,
  InputState,
} from './entities';

// Level types
export type {
  LevelTheme,
  BackgroundConfig,
  MovementPath,
  PlatformConfig,
  EnemySpawnConfig,
  HazardConfig,
  CollectibleConfig,
  CheckpointConfig,
  PowerUpConfig as PowerUpSpawnConfig,
  ExitType,
  ExitConfig,
  BossAttackConfig,
  BossConfig,
  LevelConfig,
  LevelCompleteStats,
} from './levels';

// Event types
export type {
  GamePhase,
  PhaseChangeEvent,
  HealthChangeEvent,
  ScoreChangeEvent,
  LevelProgressEvent,
  CheckpointEvent,
  PowerUpEvent,
  BossEvent,
  LevelCompleteEvent,
  VictoryEvent,
  GameOverEvent,
  GameEvent,
  GameEventHandlers,
  HUDState,
  HodlPlatformerGameProps,
  GameContainerProps,
  EndScreenProps,
  PauseMenuProps,
} from './events';

// Config types
export type {
  PhysicsConfig,
  ScoreConfig,
  TimingConfig,
  PowerUpConfig,
  AudioConfig,
  VisualConfig,
  ThemeColors,
  CanvasConfig,
  GameConfig,
  PersistentData,
  GameSessionState,
} from './config';
