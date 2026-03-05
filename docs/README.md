# PlatCoin - Retro 2D Platformer Game

A classic 2D platformer game inspired by Mario Bros, featuring pixel art graphics, time-limited gameplay, coin collection, custom character creation, and a local leaderboard system.

> **✨ Standalone Game** - No server, no installation, no dependencies! Just open `public/index.html` and play.

## Table of Contents

- [Game Overview](#game-overview)
- [Features](#features)
- [Architecture](#architecture)
- [Setup Instructions](#setup-instructions)
- [Game Controls](#game-controls)
- [Creating Custom Characters](#creating-custom-characters)
- [Leaderboard System](#leaderboard-system)
- [Extension Ideas](#extension-ideas)

## Game Overview

PlatCoin is a browser-based 2D platformer where players must collect all coins within a time limit while jumping across platforms. The game features:

- **Pixel Art Retro Style**: 8-bit/16-bit aesthetic with procedural sprites OR custom pixel art
- **Sprite Editor**: Built-in pixel art editor to create your own character!
- **Time Challenge**: 60 seconds to complete the level
- **Coin Collection**: Collect coins to increase your score
- **Local Leaderboard**: Compete against fake AI scores and your own best runs
- **Browser Storage**: All progress saved in localStorage (no server needed!)

## Features

### Core Gameplay
- Smooth platform jumping with variable jump height
- Coin collection with score tracking
- Countdown timer with visual warning effects
- Victory and game over conditions
- Collision detection for platforms, coins, and hazards

### Customization
- **Built-in Sprite Editor**: Create your own 12x16 pixel character
- **Instant Apply**: Click "Use in Game" to see your character immediately
- **Animation Frames**: Create idle, run, and jump poses
- **Reset Option**: Return to default sprite anytime

### Technical Features
- **Pure JavaScript** - No frameworks, no build process
- **Zero Dependencies** - Runs in any modern browser
- **Local Storage** - All data saved in browser
- **Canvas 2D Rendering** - Pixel-perfect graphics
- **CRT Scanline Effect** - Retro visual feel
- **Works Offline** - No server required

## Architecture

### System Architecture

```mermaid
graph TB
    subgraph Frontend["Frontend (Browser)"]
        HTML["index.html"]
        CSS["style.css"]
        JS["Game Modules"]
        Canvas["Canvas Element"]

        HTML --> CSS
        HTML --> JS
        JS --> Canvas
    end

    subgraph Game["Game Modules"]
        Game["game.js - Game Loop"]
        Input["input.js - Keyboard"]
        Player["player.js - Physics"]
        Level["level.js - Level Data"]
        Collision["collision.js - Detection"]
        Renderer["renderer.js - Drawing"]
        UI["ui.js - Interface"]
        Leaderboard["leaderboard.js - Local Scores"]

        Game --> Input
        Game --> Player
        Game --> Level
        Game --> Collision
        Game --> Renderer
        Game --> UI
        Game --> Leaderboard
        Player --> Collision
        Renderer --> Level
        UI --> Leaderboard
    end

    subgraph Storage["Browser Storage"]
        LocalStorage["localStorage"]
        SpriteData["platcoin_player_sprite"]
        ScoreData["platcoin_leaderboard"]
    end

    Leaderboard --> LocalStorage
    Player --> SpriteData
```

### Game State Flow

```mermaid
stateDiagram-v2
    [*] --> Menu: Game Load
    Menu --> SpriteEditor: Click Create Character
    SpriteEditor --> Menu: Back to Game
    SpriteEditor --> Game: Use in Game
    Menu --> Countdown: Start Game
    Countdown --> Playing: 3-2-1-GO!
    Playing --> GameOver: Fall Off Screen
    Playing --> GameOver: Time Expires
    Playing --> Victory: Reach Goal Flag
    Playing --> Playing: Collect Coins
    Victory --> Menu: Play Again
    Victory --> Leaderboard: High Score!
    GameOver --> Menu: Play Again
    GameOver --> Leaderboard: High Score!
    Leaderboard --> Menu
```

### Directory Structure

```
platcoin/
├── index.html                # ⭐ Main entry point (GitHub Pages ready!)
├── README.md                 # Project info (for GitHub)
│
├── public/                   # All game assets
│   ├── css/
│   │   └── style.css         # Retro styling & effects
│   ├── js/
│   │   ├── game.js           # Main game loop & state
│   │   ├── renderer.js       # Canvas rendering
│   │   ├── input.js          # Keyboard handling
│   │   ├── player.js         # Player physics & sprite loading
│   │   ├── level.js          # Level layout & data
│   │   ├── collision.js      # AABB collision detection
│   │   ├── leaderboard.js    # Local score management
│   │   └── ui.js             # HUD, menus, screens
│   └── assets/
│       └── sprites/
│           ├── editor.html            # Sprite editor tool
│           ├── create-default-sprite.html
│           └── README.md              # Sprite creation guide
│
├── docs/
│   └── README.md             # This documentation
│
└── backend/                  # ❌ Not needed (can delete)
```

## Setup Instructions

### Quick Start

Just open `index.html` in any modern browser - **no server required!**

The game runs entirely in the browser with:
- ✅ No installation needed
- ✅ No dependencies
- ✅ No backend server
- ✅ Works offline after first load
- ✅ Ready for GitHub Pages!

### Opening the Game

**Locally:**
- Navigate to the project folder
- Double-click `index.html`

**On GitHub Pages:**
- Push to GitHub
- Enable GitHub Pages on the repository
- Game will be live at `https://username.github.io/repo-name`

**With a local server (Optional):**
```bash
# Using Python
python -m http.server 8000

# Using Node.js npx
npx serve

# Then open: http://localhost:8000
```

### Folder Structure

```
platcoin/
├── index.html        # ⭐ Main entry point - open this!
├── public/           # All game assets
│   ├── css/          # Styles
│   ├── js/           # Game code
│   └── assets/sprites/   # Sprite editor tools
└── docs/             # Documentation
```

## Game Controls

| Action | Key |
|--------|-----|
| Move Left | ← Arrow / A |
| Move Right | → Arrow / D |
| Jump | ↑ Arrow / W / Space |
| Start Game | Space / Enter |

### Scoring

- **Coin Points**: Each coin = 10 points
- **Time Bonus**: 10 points per second remaining
- **Final Score** = (Coins × 10) + (Time Left × 10)

### Tips

- **Variable Jump**: Hold jump longer to jump higher
- **Platform Spacing**: Vertical gaps are wider for easier climbing
- **Speed Running**: Faster completion = more time bonus!

## Creating Custom Characters

### Using the Sprite Editor

1. **Click "🎨 CREATE CHARACTER"** on the main menu
2. **Draw your sprite** in the pixel editor (12x16 pixels recommended)
3. **Create animation frames:**
   - Frame 1: Idle pose
   - Frame 2: Run pose 1
   - Frame 3: Run pose 2
   - Frame 4: Jump pose
4. **Click "🎮 Use in Game"** to apply instantly!

### Editor Controls

| Action | How |
|--------|-----|
| Paint | Left-click |
| Erase | Right-click |
| Change Color | Click color palette |
| Add Custom Color | Use color picker + Add button |
| Resize Canvas | Change width/height values |
| Clear Frame | Click "Clear Frame" |
| Export PNG | Click "💾 Export Sprite" |

### Sprite Storage

- Custom sprites are saved in **browser localStorage**
- Persists between sessions
- Click "🔄 Reset Sprite" on main menu to restore default
- Maximum one custom sprite at a time

### Sprite Format

```
┌─────────────────────────────────────┐
│  Frame 1   │ Frame 2  │ Frame 3  │ Frame 4  │
│  (Idle)    │ (Run 1)  │ (Run 2)  │ (Jump)   │
│  12×16px   │ 12×16px  │ 12×16px  │ 12×16px  │
└─────────────────────────────────────┘
    Total: 48×16 pixels (4 frames)
```

## Leaderboard System

### Overview

The leaderboard is stored entirely in your browser's **localStorage** - no server required!

### Default Fake Players

| Rank | Name | Score |
|------|------|-------|
| 1 | COINMASTER | 850 |
| 2 | PIXELJUMPER | 720 |
| 3 | RETROKING | 680 |
| 4 | SPRITESTAR | 590 |
| 5 | PLATFORMPRO | 510 |
| 6 | JUMPMASTER | 450 |
| 7 | COINHUNTER | 380 |
| 8 | PIXELNINJA | 320 |
| 9 | RETROFAN | 250 |
| 10 | NEWBIE | 150 |

### How Scores Work

- Beat the #10 score to get on the leaderboard
- Your score replaces the lowest score if you rank higher
- Maximum 10 scores stored
- Sorted by score (highest first)

### Managing Scores

```javascript
// In browser console:
Leaderboard.clearScores()      // Clear all scores
Leaderboard.resetToDefaults()  // Reset to fake players
```

### Clearing Your Data

To reset everything:
1. Open browser DevTools (F12)
2. Go to Application → Local Storage
3. Delete items starting with `platcoin_`

## Extension Ideas

### Gameplay Features
- [ ] Multiple levels with increasing difficulty
- [ ] Moving platforms
- [ ] Enemies and power-ups
- [ ] Double jump ability
- [ ] Checkpoint system
- [ ] Endless runner mode

### Technical Enhancements
- [ ] Touch controls for mobile
- [ ] Sound effects and background music
- [ ] Particle effects for coin collection
- [ ] More animation frames
- [ ] Multiple character save slots

### Level Design
- [ ] In-game level editor
- [ ] Level import/export (share with friends!)
- [ ] Level themes (ice, fire, desert, etc.)
- [ ] Secret areas and hidden collectibles
- [ ] Boss battles

## Technical Details

### Game Resolution

- **Internal**: 320×180 pixels (16:9 aspect ratio)
- **Display**: Scaled up 3x to 960×540 pixels
- Authentic pixel art aesthetics through integer scaling

### Physics System

- **Gravity**: 0.5 px/frame²
- **Friction**: 0.85 (velocity decay)
- **Move Speed**: 0.5 px/frame² (acceleration)
- **Max Speed**: 3 px/frame
- **Jump Force**: -7 px/frame (initial velocity)

### Collision Detection

- AABB (Axis-Aligned Bounding Box) algorithm
- Platform collision with side resolution
- Coin collection with generous hitbox
- Boundary clamping for screen edges

### Browser Compatibility

- Chrome/Edge: ✅ Full support
- Firefox: ✅ Full support
- Safari: ✅ Full support
- Mobile: ⚠️ Requires touch controls (future feature)

## License

MIT License - Feel free to use and modify for your own projects!

---

**Enjoy playing PlatCoin! 🎮🪙🎨**
