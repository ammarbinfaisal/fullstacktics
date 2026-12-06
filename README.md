# fullstacktics

Static one-page site for Fullstacktics, an SEO, PPC, web development and design agency. It is the landing page for outbound audit emails from `../ads_audit`, so the client work sits right after the hero.

Content spec lives in [JOURNEY.md](JOURNEY.md); the visual tokens are the `:root` block in `styles.css`.

## 3D stage

The page runs over a fixed three.js canvas (`assets/js/scene.js`). Each section carries a
`data-station` attribute; the camera glides to that station's model as the section scrolls into view.

- **Models** (`assets/models/*.glb`): clay assets exported from the Blender scene used for the
  Fullstacktics Meta ad, compressed with meshopt via `npx @gltf-transform/cli optimize`.
- **three.js** (r187) is vendored and minified in `assets/vendor/three`, loaded through the import map
  in `index.html` — no build step.
- Palette: cream `#FFF6EC`, terracotta `#E4572E`, amber `#F4A340`, espresso `#2B1D14` (matches
  `assets/brand/ft-mark.svg`).
- Falls back to the static logo if WebGL is unavailable; respects `prefers-reduced-motion`.

## Local preview

```bash
python3 -m http.server 4173
```
