# Sprites Folder

This folder contains player sprites for PlatCoin.

## How to Create Your Own Sprite

### Option 1: Use the Sprite Editor (Recommended)

1. Open `editor.html` in your browser
2. Draw your pixel art character
3. Create multiple frames for animation (Idle, Run, Jump)
4. Click "Export Sprite" to download
5. Save the downloaded file as `player.png` in this folder
6. Refresh the game to see your sprite!

### Option 2: Use Default Sprite Generator

1. Open `create-default-sprite.html` in your browser
2. Preview the default sprite frames
3. Click "Download player.png"
4. Save the file in this folder
5. Then you can edit it in any image editor

## Sprite Format

- **Size per frame**: 12x16 pixels (recommended) or custom size
- **Frames**: 4 horizontal frames (Idle, Run 1, Run 2, Jump)
- **Total size**: 48x16 pixels for a 4-frame sprite sheet
- **Format**: PNG with transparency

## Frame Layout

```
| Idle | Run 1 | Run 2 | Jump |
| 12x16 | 12x16 | 12x16 | 12x16 |
```

## File Location

Place your `player.png` file here:
```
public/assets/sprites/player.png
```

## Tips

- Use a pixel art editor like Aseprite, Piskel, or the built-in editor
- Keep the sprite small for best retro look
- Use transparent background
- Test in-game frequently!

## Current Files

- `player.png` - Your custom player sprite (create this!)
- `editor.html` - Pixel art sprite editor
- `create-default-sprite.html` - Default sprite generator
