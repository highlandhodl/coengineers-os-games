/**
 * Type Definitions Barrel Export
 * HODL Kong - Donkey Kong-style Arcade Platformer
 */

// Entity types
export type {
  Vector2,
  Rectangle,
  FacingDirection,
  PlayerAnimation,
  ClimbingState,
  PlayerState,
  BarrelState,
  FireballState,
  ApeAnimation,
  GiantApeState,
  HammerPickup,
  OilDrumState,
  CapturedFriendState,
  RivetState,
  ConveyorBeltState,
  ElevatorState,
  SpringState,
  InputState,
  CombinedInputState,
} from './entities';

// Level types
export type {
  LevelTheme,
  PlatformType,
  SlopeDirection,
  PlatformConfig,
  LadderConfig,
  BarrelSpawnConfig,
  OilDrumConfig,
  HammerSpawnConfig,
  RivetConfig,
  SpringSpawnConfig,
  LevelConfig,
  LevelWinCondition,
  LevelCompleteStats,
  DifficultyConfig,
} from './levels';

// Event types
export type {
  GamePhase,
  PhaseChangeEvent,
  LivesChangeEvent,
  ScoreChangeEvent,
  BonusTimerEvent,
  LevelProgressEvent,
  HammerEvent,
  LevelCompleteEvent,
  VictoryEvent,
  GameOverEvent,
  GameEvent,
  GameEventHandlers,
  HUDState,
  HodlKongGameProps,
  GameContainerProps,
  EndScreenProps,
  PauseMenuProps,
} from './events';

// Config types
export type {
  PhysicsConfig,
  ScoreConfig,
  TimingConfig,
  BarrelConfig,
  HammerConfig,
  AudioConfig,
  VisualConfig,
  ThemeColors,
  CanvasConfig,
  PersistentData,
  GameSessionState,
} from './config';
