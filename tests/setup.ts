import '@testing-library/jest-dom'

// Mock Phaser module to prevent "Cannot find module 'phaser'" errors
vi.mock('phaser', () => ({
  default: {
    Scene: class MockScene {
      constructor() {}
    },
    Game: class MockGame {
      constructor() {}
    },
    AUTO: 'AUTO',
    Physics: {
      Arcade: {
        Sprite: class MockSprite {},
        Body: class MockBody {},
        StaticGroup: class MockStaticGroup {},
        Group: class MockGroup {},
      },
    },
    Input: {
      Keyboard: {
        KeyCodes: {
          W: 87,
          A: 65,
          S: 83,
          D: 68,
          SPACE: 32,
          ESC: 27,
          P: 80,
          X: 88,
        },
      },
    },
    Math: {
      RND: {
        pick: vi.fn((arr: unknown[]) => arr[0]),
      },
      Between: vi.fn((min: number, max: number) => min),
    },
    Types: {},
    GameObjects: {
      Sprite: class MockSprite {},
      Text: class MockText {},
      Zone: class MockZone {},
      TileSprite: class MockTileSprite {},
    },
  },
  Scene: class MockScene {
    constructor() {}
  },
  Game: class MockGame {
    constructor() {}
  },
  AUTO: 'AUTO',
}))

// Mock localStorage for tests
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
  length: 0,
  key: vi.fn(),
}

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
})

// Mock matchMedia for responsive tests
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
})

// Mock HTMLMediaElement.prototype.play for audio tests
Object.defineProperty(HTMLMediaElement.prototype, 'play', {
  configurable: true,
  value: vi.fn().mockImplementation(() => Promise.resolve()),
})

Object.defineProperty(HTMLMediaElement.prototype, 'pause', {
  configurable: true,
  value: vi.fn(),
})

// Reset mocks between tests
beforeEach(() => {
  localStorageMock.getItem.mockClear()
  localStorageMock.setItem.mockClear()
  localStorageMock.removeItem.mockClear()
  localStorageMock.clear.mockClear()
})
