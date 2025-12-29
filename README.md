# CoEngineers Games

**Build your own video games with AI. No coding skills required.**

This is a collection of retro arcade games featuring Hodl the Honey Badger - and more importantly, it's a launchpad for you to create your own games using Claude Code.

Whether you're a parent wanting to build something fun with your kids, or just curious about what's possible with AI - this project proves that anyone can make real, playable games by having a conversation with Claude.

---

## What's Inside

### 5 Playable Games

| Game | What It Is |
|------|------------|
| **Terminal Pong** | Classic Pong with power-ups against an AI opponent |
| **Time Shooter** | Duck Hunt-style shooting gallery with steampunk clocks |
| **FUD Invaders** | Space Invaders where you battle Fear, Uncertainty, and Doubt |
| **Hodl Snake** | Snake game collecting AI prompts to grow smarter |
| **Hodl Platformer** | Mario-style platformer with boss fights |

### 2 Secret Easter Egg Games

**Hodl Kong** - Click on Hodl the Honey Badger on the title screen to unlock this Donkey Kong-style arcade game!

**Hodl Tetris** - Enter the **Konami Code** on the title screen to unlock classic block-stacking action:

**Up, Up, Down, Down, Left, Right, Left, Right, B, A**

---

## Getting Started

### What You'll Need

1. **A Claude subscription** - Get one at [claude.ai](https://claude.ai) (Pro or Max)
2. **Claude Code installed** - The command-line tool that lets Claude work on your computer

### Step 1: Install Claude Code

Open your computer's Terminal (Mac) or Command Prompt (Windows) and run:

```bash
npm install -g @anthropic-ai/claude-code
```

Don't have npm? No worries - just ask Claude in the chat: *"How do I install Node.js on my computer?"* and it'll guide you through it.

### Step 2: Download This Project

In your Terminal, run:

```bash
curl -L https://github.com/highlandhodl/coengineers-os-games/archive/refs/heads/main.zip -o coengineers-games.zip
unzip coengineers-games.zip
cd coengineers-os-games-main
```

Or just ask Claude Code: *"Download the coengineers-os-games project from highlandhodl on GitHub for me"*

### Step 3: Start Claude Code

From inside the project folder, run:

```bash
claude
```

This opens Claude Code. Now you're ready to chat with Claude about building games!

### Step 4: Run the Games

Ask Claude:

> "Can you install the dependencies and start the development server so I can play the games?"

Claude will run the commands for you. Open your browser to http://localhost:5173 and start playing!

---

## Building Your Own Game

This is where the magic happens. You don't need to know how to code - you just need to describe what you want.

### The SpecKit Workflow

We use a simple 4-step process called SpecKit:

| Step | Command | What Happens |
|------|---------|--------------|
| 1. **Specify** | `/speckit.specify` | Describe your game idea |
| 2. **Plan** | `/speckit.plan` | Claude figures out how to build it |
| 3. **Tasks** | `/speckit.tasks` | Break it into small, doable steps |
| 4. **Implement** | `/speckit.implement` | Claude builds it while you watch |

### Your First Game in 5 Minutes

**Step 1: Tell Claude your idea**

```
/speckit.specify A breakout game where Hodl smashes through walls of excuses like "too busy" and "too hard"
```

Claude will create a plan and might ask you questions like "How many lives should the player have?" Just answer naturally.

**Step 2: Let Claude plan**

```
/speckit.plan I am building with TypeScript, React, and Phaser 3
```

**Step 3: Create the to-do list**

```
/speckit.tasks
```

**Step 4: Watch it get built**

```
/speckit.implement
```

Now sit back. Claude will create files, write code, and check off tasks. Refresh your browser occasionally to see your game taking shape!

### It Might Take a Few Cycles

Your game probably won't be perfect on the first try - and that's totally normal! Building software is iterative. If something doesn't work:

1. **Tell Claude what's wrong**: *"The paddle isn't moving when I press the arrow keys"*
2. **Let Claude fix it**: It'll investigate and make changes
3. **Test again**: Refresh your browser and try it

For tricky bugs, try Claude's **plan mode**:

```
/plan The ball goes through the paddle sometimes - can you investigate and fix this?
```

Claude will think through the problem carefully before making changes.

### Game Ideas to Try

Not sure what to build? Start with one of these:

- **A rhythm game** where Hodl taps to the beat
- **A puzzle game** where Hodl matches coding concepts together
- **A racing game** where Hodl dodges procrastination obstacles
- **An asteroids game** where Hodl destroys floating distractions
- **A whack-a-mole game** where Hodl bonks negative thoughts

### Tips for Success

**Start simple.** One main mechanic, nothing fancy. You'll finish it and learn loads.

**Play the existing games first.** Try Terminal Pong or FUD Invaders to see what's possible.

**Don't worry about breaking anything.** If something goes wrong, ask Claude to help fix it.

**Ask Claude anything.** Confused? Just ask "What does this mean?" or "What should I do next?"

---

## Quick Reference

### Commands

| What You Want | What to Type |
|---------------|--------------|
| Install and run | Ask Claude: *"Install dependencies and start the dev server"* |
| Describe a new game | `/speckit.specify` + your idea |
| Refine your idea | `/speckit.clarify` |
| Plan the build | `/speckit.plan I am building with TypeScript, React, and Phaser 3` |
| Create task list | `/speckit.tasks` |
| Build it | `/speckit.implement` |
| Run tests | Ask Claude: *"Run the tests"* |
| Fix a problem | Ask Claude: *"This isn't working - can you help?"* |

### Game Controls

All games work with keyboard and touch:

| Game | Keyboard | Touch |
|------|----------|-------|
| Terminal Pong | Arrow keys | Tap left/right sides |
| Time Shooter | Mouse click | Tap to shoot |
| FUD Invaders | Arrows + Space | Tap sides to move, center to shoot |
| Hodl Snake | Arrow keys | Swipe to turn |
| Hodl Platformer | Arrows + Z | On-screen controls |

---

## Project Structure

```
src/
├── components/     # React UI wrappers for each game
├── games/          # Phaser game logic
├── hooks/          # Shared functionality
├── assets/         # Images, sprites, audio
└── App.tsx         # Main router

tests/              # 691 tests to make sure everything works
```

---

## For Developers

### Tech Stack

- React 18.3 + TypeScript 5.6
- Phaser 3.90 (game engine)
- Vite 6.0 (build tool)
- Tailwind CSS 3.4
- Vitest + Playwright (testing)

### Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm test             # Run tests
npm run test:e2e     # Run end-to-end tests
```

### Adding a New Game

Games are registered in `src/data/games.ts`. Each game needs:
- A React component wrapper in `src/components/`
- Phaser scenes in `src/games/`
- A route in `src/App.tsx`

---

## Contributing

This is an open source project! If you build something cool, we'd love to see it.

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Open a Pull Request

---

## License

MIT License - see [LICENSE](LICENSE) file for details.

Built with Claude Code. The future of building is having a conversation.
