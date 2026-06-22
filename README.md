# SOULBLADE: Chronicles of the Shattered Realm

A side-scrolling action RPG built with vanilla JavaScript and HTML5 Canvas. No frameworks — just raw canvas rendering, procedural audio, and hand-coded physics.

## Play

```bash
npm install
npm run dev
```

Opens at `http://localhost:5173`.

## Controls

| Key | Action |
|-----|--------|
| `A` / `D` | Move left / right |
| `W` / `Space` | Jump (double jump supported) |
| `Z` / `J` | Attack |
| `X` / `K` | Special ability |
| `C` / `L` | Block |
| `Shift` | Dash (or double-tap `A`/`D`) |
| `1` - `4` | Switch weapons |

## Features

- **3 zones** with unique themes, enemies, and a boss each
- **4 weapons** — Soulblade (sword), Shadow Bow, Void Staff, Bomb Pouch
- **9 enemy types** with AI state machines (patrol, chase, melee/ranged attack)
- **3 multi-phase bosses** with rage modes and minion summons
- **RPG systems** — HP, MP, stamina, XP, leveling, combo counter
- **Procedural audio** — all SFX generated via Web Audio API oscillators (no audio files)
- **Parallax background** — stars, mountain ranges, fog, decorative elements
- **Particle system** — object-pooled, up to 500 concurrent particles
- **Full HUD** — health/mana/stamina bars, weapon slots, score, combo display

## Project Structure

```
soulblade/
├── index.html                  # Entry HTML (canvas, HUD, overlays)
├── style.css                   # UI stylesheet (HUD, menus, overlays)
├── package.json                # Vite config
├── vite.config.js              # Vite build config
└── src/
    ├── main.js                 # Entry point — bootstraps canvas + game
    │
    ├── engine/                 # Core systems
    │   ├── game.js             # Main loop, state machine, orchestrator
    │   ├── camera.js           # Smooth-follow camera with screen shake
    │   ├── collision.js        # AABB detection + platform resolution
    │   ├── input.js            # Keyboard input manager
    │   ├── particles.js        # Object-pooled particle system
    │   └── audio.js            # Procedural Web Audio SFX engine
    │
    ├── entities/               # Game objects
    │   ├── player.js           # Hero — movement, combat, stats, leveling
    │   ├── enemy.js            # 9 enemy types with AI state machines
    │   ├── boss.js             # 3 multi-phase bosses
    │   ├── projectiles.js      # Arrows, orbs, bombs, slash arcs
    │   └── weapons.js          # Weapon definitions (stats, colors, specials)
    │
    ├── rendering/
    │   └── sprites.js          # All procedural character drawing (canvas paths)
    │
    ├── world/                  # Level data and environment
    │   ├── levels.js           # Zone configs, platform layouts, enemy spawns
    │   ├── tiles.js            # Platform rendering with zone-specific details
    │   ├── background.js       # Multi-layer parallax (sky, mountains, fog, trees)
    │   ├── items.js            # HP/Mana/XP pickup orbs
    │   └── portal.js           # Level exit portal
    │
    └── ui/                     # Interface
        ├── hud.js              # Health/mana/stamina bars, score, combo
        ├── screens.js          # Menu, Game Over, Victory overlays
        └── messages.js         # Canvas-rendered floating damage numbers
```

## Architecture

### Game Loop (`engine/game.js`)

Fixed-timestep loop at 60fps. Uses delta-time accumulator so physics stay consistent across 60Hz–240Hz displays.

```
requestAnimationFrame → accumulator += dt → while (accumulator >= 16.67ms) { update(); time++; } → draw()
```

### State Machine

```
MENU → PLAYING → GAMEOVER → MENU
                 → TRANSITION → PLAYING (next zone)
                 → VICTORY → MENU
```

### Rendering Pipeline

All graphics are procedural — drawn with Canvas 2D paths every frame. No sprites, no image assets.

```
clearRect → background (sky, mountains, fog, decorations, ground)
         → platforms (per-zone styled)
         → portal → items → enemies → boss → player → projectiles
         → particles → floating messages
         → HUD (DOM overlay)
```

### Camera

Smooth-follow with lerp (8% horizontal, 6% vertical). Player offset left of center for forward-scrolling feel. Hard-clamped to world bounds. Optional screen shake via random translation.

### Physics

Gravity: `0.55` per frame. Max fall speed: `14`. Platform collision is one-way (top only) with 18px tolerance. Ground is a single 4200px-wide rectangle.

### Combat

- **Melee**: AABB overlap check between weapon arc and enemy hitbox. One hit per swing per enemy (`_hitThisSwing` flag, 250ms cooldown).
- **Ranged**: Projectile entities with lifetime, gravity, and collision against all enemies + boss.
- **Damage**: Player `invincible` frames (45 frames). Blocking reduces damage to 0 for hits < 50.

### Audio

All sound effects are generated in real-time using Web Audio API oscillators (sawtooth, sine, triangle, square waves) with frequency ramps and gain envelopes. Zero audio files.

### Performance

Key optimizations:
- **Fixed timestep** — game speed independent of display refresh rate
- **Active particle list** — only iterates live particles, not the full 500-slot pool
- **Cached DOM references** — `getElementById` called once per element, not per frame
- **Cached gradients** — sky/ground gradients stored by zone+size key
- **Canvas-rendered messages** — damage numbers drawn on canvas, no DOM create/destroy
- **Minimal shadow usage** — `shadowBlur` removed from enemy sprites and projectiles
- **Cheap hit flash** — white overlay instead of `ctx.filter: brightness()`
- **Reduced path resolution** — mountain paths at 12px step instead of 4px

## Tech Stack

- **Rendering**: HTML5 Canvas 2D (no WebGL, no PixiJS)
- **Audio**: Web Audio API (procedural oscillator-based)
- **Physics**: Custom AABB collision + gravity
- **Build**: Vite 6
- **Language**: ES Modules, vanilla JS (no TypeScript, no React)

## License

MIT
