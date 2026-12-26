# TSUE Virtual Museum — TDIU 3D Virtual Museum

Official **Tashkent State University of Economics (TSUE / TDIU) 3D Virtual Museum** —
a luxury modern-classical gallery ("Grand Hall of Economic History") built with
**Vite + React + Three.js + Tailwind CSS + Lucide Icons**.

## Quick start

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build → dist/ (Cloudflare Pages ready)
npm run preview  # preview the production build
```

## The 4 zones

| Zone | Theme | Location in hall |
|------|-------|------------------|
| 1 | Origins & Founding Era (1931) | North wall — central monument + vintage frames |
| 2 | Rectors & Academic Leadership | West wall — golden portrait gallery |
| 3 | Modern Transformation & Digital Economics | Center — glass pedestals, holographic objects |
| 4 | International Achievements & Trophy Hall | South wall — illuminated trophy cases |

## Controls

- **Guided Tour (default):** use the bottom pill dock to fly between zones.
- **Free Roam:** drag to look, `WASD` / arrow keys to walk (wall collision on).
- **Click any exhibit** to zoom in and open the detail drawer (UZ/EN).
- **Auto-Tour** cycles through all 4 zones every 8 seconds.

## Adding real museum photos (no 3D changes needed)

1. Drop images into `public/assets/exhibits/` (WebP preferred — see the README there).
2. Set `imageUrl` in `src/data/exhibits.json`, e.g. `"/assets/exhibits/ex-001.webp"`.
3. `TextureHelper.js` loads the photo, fits it to the frame's `aspectRatio`
   without stretching, and adds a subtle emissive boost so it stays crisp.

Until then, every exhibit shows a procedural placeholder with title, year and
frame dimensions — so the museum renders cleanly out of the box.

## Project structure

```
public/assets/exhibits/   real museum photos (reserved)
src/data/exhibits.json    all exhibit content (UZ/EN, year, aspectRatio, imageUrl)
src/scene/
  MuseumScene.js          renderer, hall architecture, lights, raycasting
  ExhibitsBuilder.js      frames, pedestals, holograms, trophy cases
  TextureHelper.js        procedural textures + smart texture loader
  CameraController.js     guided tour tweens + free-roam WASD
src/components/
  TopBar.jsx              title, UZ/EN toggle, sound, fullscreen
  NavigationDock.jsx      4 zone buttons, mode switch, auto-tour
  ExhibitDrawer.jsx       exhibit details + audio guide placeholder
  LoadingScreen.jsx       loading overlay
```

## Deployment (Cloudflare Pages)

Build command: `npm run build` · Output directory: `dist`. No server config needed.
