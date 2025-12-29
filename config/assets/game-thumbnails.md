# CoEngineers Games - Asset Generation Prompts

## Brand Reference

### Colours
- **Orange (Primary):** #f7931a
- **Purple (Secondary):** #8B5CF6
- **Green (Accent):** #22C55E
- **Dark Background:** #1a1a2e to #16213e gradient

### Character Reference
- **Hodl:** Orange/brown honey badger with cream/white stripe on head, determined expression
- **Terminal:** Green-faced angry CRT monitor (Game 1 enemy)
- **Time:** Grey alarm clock with red angry eyes (Game 2 enemy)
- **FUD:** Red exclamation mark creature with angry yellow eyes (Game 3 enemy)

### Style Guide
- 16-bit pixel art aesthetic
- Clean, sharp pixels (no anti-aliasing blur)
- Transparent backgrounds where noted
- Match existing CoEngineers sprite style

---

## FAVICONS

### favicon-16x16.png
**Dimensions:** 16x16px | **Aspect Ratio:** 1:1 | **Format:** PNG (transparent)

```
Pixel art honey badger face icon, 16x16 pixels, front-facing head only, orange and brown fur, white/cream stripe on forehead, simple black dot eyes, tiny black nose, transparent background, extremely minimal detail, clean sharp pixels, no anti-aliasing
```

### favicon-32x32.png
**Dimensions:** 32x32px | **Aspect Ratio:** 1:1 | **Format:** PNG (transparent)

```
Pixel art honey badger face icon, 32x32 pixels, front-facing head and small shoulders visible, orange (#f7931a) and brown fur, white/cream stripe running over head, determined black eyes, small black nose, transparent background, clean 16-bit pixel art style, no blur or anti-aliasing
```

### apple-touch-icon.png
**Dimensions:** 180x180px | **Aspect Ratio:** 1:1 | **Format:** PNG (solid background)

```
Pixel art honey badger head icon on dark blue background (#1a1a2e), 180x180 pixels, centered honey badger face and upper body, orange (#f7931a) and brown fur with cream stripe on head, determined heroic expression, subtle purple (#8B5CF6) glow around character, 16-bit retro game style, clean sharp pixels scaled up, suitable for iOS app icon
```

---

## SOCIAL MEDIA CARDS

### og-image.png (Facebook, LinkedIn, Discord, Telegram, iMessage)
**Dimensions:** 1200x630px | **Aspect Ratio:** 1.91:1 | **Format:** PNG or JPG

```
16-bit pixel art banner, 1200x630 pixels, dark gradient background (#1a1a2e left to #16213e right), large "COENGINEERS" text in orange (#f7931a) pixel font top center with purple (#8B5CF6) drop shadow, "GAMES" text below in white pixel font, Hodl the honey badger character standing heroically on left third (orange/brown with cream head stripe), four enemy silhouettes faded in background right side (green CRT monitor, grey alarm clock, red exclamation mark, dark shadow boss), subtle pixel grid overlay, small tagline "Featuring Hodl the Honey Badger" in grey pixel text bottom center, retro arcade game cover aesthetic
```

### twitter-card.png (Twitter/X)
**Dimensions:** 1200x600px | **Aspect Ratio:** 2:1 | **Format:** PNG or JPG

```
16-bit pixel art banner, 1200x600 pixels, dark background (#1a1a2e), "COENGINEERS GAMES" in large orange (#f7931a) pixel font centered horizontally in upper third, Hodl the honey badger in heroic jumping pose center below title, orange and purple (#8B5CF6) pixel sparkle effects around character, five small game icons in a row at bottom (terminal, clock, exclamation, snake, platform), clean retro arcade aesthetic, high contrast for Twitter preview
```

---

## GAME THUMBNAILS

**Dimensions:** 640x360px | **Aspect Ratio:** 16:9 | **Format:** WebP or PNG

All thumbnails should have consistent framing: character on one side, enemy/theme on other, game title implied through composition.

### pong.webp - "Hodl vs The Terminal"
**Theme:** Technology fear, command line anxiety

```
16-bit pixel art game thumbnail, 640x360 pixels, dark tech environment background with subtle green (#22C55E) vertical code/matrix lines, Hodl the honey badger (orange/brown, cream stripe) on left side in ready stance holding orange glowing paddle, angry green-faced CRT terminal monitor enemy on right side with menacing expression, white glowing pixel ball in center between them, classic Pong court lines on floor, dramatic green and orange lighting contrast, retro arcade game card style
```

### duck-hunt.webp - "Hodl vs Time"
**Theme:** Time constraints, "I don't have time" excuse

```
16-bit pixel art game thumbnail, 640x360 pixels, gradient sky background from purple (#8B5CF6) top to orange (#f7931a) horizon, Hodl the honey badger at bottom center aiming upward with confident pose, three angry alarm clock enemies (grey with red eyes) flying at different heights as targets, white crosshair reticle on one clock, pixel art clouds scattered, grassy ground at bottom, Duck Hunt inspired composition, retro arcade game card style
```

### space-invaders.webp - "Hodl Battles FUD"
**Theme:** Fear, uncertainty, doubt

```
16-bit pixel art game thumbnail, 640x360 pixels, black space background with small white pixel stars, Hodl the honey badger piloting small orange spaceship at bottom center, four rows of red exclamation mark FUD enemies (angry yellow eyes) in classic invader formation descending from top, green (#22C55E) laser beam shooting upward from ship, purple (#8B5CF6) pixel shield barriers at bottom, Space Invaders inspired composition, retro arcade game card style
```

### snake.webp - "Hodl Gets Smarter"
**Theme:** Knowledge gaps, learning compounds

```
16-bit pixel art game thumbnail, 640x360 pixels, dark background with purple (#8B5CF6) grid lines, Hodl the honey badger head as snake head in center-left, trailing snake body made of connected orange (#f7931a) glowing orbs/gems curving across screen, scattered lightbulb and book collectible items on grid, green (#22C55E) bonus items, classic Snake game winding S-curve composition, retro arcade game card style
```

### platformer.webp - "Hodl's Ultimate Challenge"
**Theme:** Integration, all barriers combined

```
16-bit pixel art game thumbnail, 640x360 pixels, epic multi-layer platform level background with dark sky, Hodl the honey badger mid-jump in heroic pose center, orange (#f7931a) floating platforms below and above, all four enemies visible smaller: green terminal bottom-left, alarm clock top-right, red FUD creature mid-right, large shadowy boss silhouette in background, purple (#8B5CF6) and green (#22C55E) accent lighting, pixel particle effects, dramatic "final boss" composition, retro platformer game card style
```

---

## FILE LOCATIONS

Once generated, place files in:

```
public/
├── favicon-16x16.png
├── favicon-32x32.png
├── favicon.ico (optional, multi-size)
├── apple-touch-icon.png
├── og-image.png
└── twitter-card.png

assets/thumbnails/
├── pong.webp
├── duck-hunt.webp
├── space-invaders.webp
├── snake.webp
└── platformer.webp
```

---

## GENERATION TIPS

1. **Use image upscaling** - Generate at 2x size then downscale for sharper pixels
2. **Check contrast** - Thumbnails must be readable at small sizes
3. **Consistent style** - Reference existing sprites in `assets/characters/`
4. **Test at actual size** - Preview thumbnails at 200x112px (card size)
5. **WebP format** - Convert final thumbnails to WebP for smaller file size
