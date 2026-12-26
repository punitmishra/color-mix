# Claude Code Context - Palette Lab (Color Mixing Master Guide)

## Project Overview

React + Vite + Tailwind CSS v4 web app for artists: color mixing recipes, artist palettes, a searchable color database, brand product codes, and brush/paper/canvas guides. Almost everything lives in one monolith, `src/ColorMixingMasterGuide.jsx` (4,446 lines: data literals at the top, then helper/subcomponents, then the main view). Splitting it into `src/data/`, `src/components/`, and `src/lib/` is a known follow-up; until then, expect merge conflicts in that file and keep edits surgical.

## Key Files

- `src/ColorMixingMasterGuide.jsx` - All data, components, and the 9 tab views (4,446 lines)
- `src/App.jsx` - Wrapper that renders the main component + Vercel Analytics (13 lines)
- `src/main.jsx` - React entry point (10 lines)
- `src/index.css` - Tailwind v4 import only: `@import "tailwindcss"` (1 line). There is no `tailwind.config.js` (inert under v4; deleted)
- `tests/data.test.js` - Data-validation tests, Node's built-in runner, zero extra deps. They evaluate the data literals from the monolith and check counts, hex/code formats, duplicate names, and that README/CLAUDE.md counts match the data. If you change data or counts, update the docs and run `npm test`
- `.github/workflows/ci.yml` - CI: `npm ci`, `npm test`, `npm run build` on PRs and pushes to `main` (push to `main` auto-deploys to Vercel, so CI is the only gate)
- `LICENSE` - ISC, matching `package.json`

## Current State (verified counts — tests enforce these)

- [x] 222 colors in 10 categories; 113 carry Color Index pigment codes, 109 are generic color names
- [x] 77 mixing recipes across 11 categories; result swatches are illustrative approximations, labeled as such in the UI — not measured mixes
- [x] 10 tabs: Mixing Recipes, Mixing Lab, Artist Palettes, All Colors, By Brand, Theme Palettes, Brush Guide, Paper & Canvas, Brush Strokes, Activity Sheet
- [x] 8 artist palettes (Bob Ross 12, Van Gogh 12, Monet 11, Vermeer 11, Rembrandt 11, O'Keeffe 12, Zorn 4, Split Primary 8 colors)
- [x] 8 theme palettes; 8 brush shapes; 7 brush hair types; 6 paper types; 4 canvas types
- [x] Brand product codes: 6 brands (Winsor & Newton, Golden, Liquitex, Daniel Smith, Gamblin, Holbein), 150 entries. Hand-compiled; UI/README tell users to verify with the manufacturer
- [x] Interactive color wheel, warm/cool guide, color detail modal (HEX/RGB/HSL), search/filter by name/hex/pigment code
- [x] Print styles for the current view only (other tabs are unmounted and do not print)
- [x] Deployed to Vercel; Vercel Analytics enabled in `src/App.jsx`

### Data honesty notes

- Hex values are approximate screen colors, not measured paint values; some distinct pigments share a swatch.
- Reference images are public-domain works via Wikimedia Commons `Special:FilePath` URLs (the old `upload.wikimedia.org/.../thumb/...` URLs returned 400), plus one Met Museum image. Bob Ross and O'Keeffe cards picture other artists' work (theirs is in copyright) and the captions disclose that. Zorn's card shows an actual Zorn painting.
- Dead code removed 2026-12: `shopLinks`, `paintMediaBrands`, `PrintableGrid`, and the unreferenced `reference/` folder (in git history). Do not re-add feature claims for things that are not rendered.

### Data Structures (all top-of-file literals in the monolith)

**pigmentData** - Object with 10 color categories ("Yellows" 24, "Oranges" 17, "Reds" 27, "Pinks & Magentas" 19, "Violets & Purples" 21, "Blues" 30, "Greens" 28, "Earth Tones" 24, "Blacks & Grays" 19, "Whites" 13); values are arrays of `{ name, hex, code? }`. Names are unique across the whole database (enforced by tests).

**brandData** - 6 brands; each `{ abbr, type, colors: { [colorName]: { code, series? } } }`.

**mixingDatabase** - 11 recipe categories; values `{ description, mixes: [{ ingredients, result, hex1, hex2, hexResult, ratio, tip }] }`.

**themePalettes** - 8 palettes, `{ name, colors: [{ name, hex }] }`.

**warmCoolGuide** - `{ warm: [...], cool: [...] }`.

**artistPalettes** - 8 palettes, `{ name, subtitle, description, image, referenceImage, referenceTitle, colors: [{ name, hex, code, note }], tips }`.

**brushTypes** (8), **paperTypes** (6), **canvasTypes** (4), **brushHairTypes** (7), **brushReferenceImages**, **paintingReferences** - material/reference data.

### Key Components

1. **ColorSwatch** - Color tile with name visible below
2. **RealisticBrushDemo** / **InteractiveBrushCanvas** - Canvas brush rendering / drawing toy
3. **ColorDetailModal** - HEX/RGB/HSL detail
4. **MixRow** - One mixing recipe (color1 + color2 = result)
5. **ArtistPaletteCard** / **ArtistPaletteModal** - Artist palette grid + detail
6. **MixingCategory** - Collapsible recipe category; syncs open state from `defaultOpen` via `useEffect` so Expand/Collapse-all works after mount
7. **ColorWheelSection**, **WarmCoolSection**, **QuickReferenceCard**, **PaletteCard**, **ActivityWorksheet**

### Helper Functions

- `getContrastColor(hex)` - Black or white text for a swatch
- `hexToRgb(hex)`, `rgbToHsl(r, g, b)` - Color conversions (note: duplicate local copies exist inside canvas components)

## Potential Future Enhancements

- [ ] Split the monolith into `src/data/`, `src/components/`, `src/lib/color.js`
- [ ] Real subtractive mixing model (Kubelka-Munk / spectral) instead of illustrative result swatches
- [ ] Keyboard/screen-reader accessibility (swatches and cards are clickable divs; modals lack dialog semantics)
- [ ] SEO/OG meta, per-tab URLs (hash routing)
- [ ] Color blindness simulation, favorite colors, export palette as CSS/JSON
- [ ] Sourced pigment data (opacity, lightfastness, temperature) with provenance

## URLs

- **GitHub:** https://github.com/punitmishra/color-mix
- **Vercel:** https://color-mix-three.vercel.app

## Commands

```bash
npm run dev      # Start dev server
npm test         # Data-validation tests (node --test tests/*.test.js)
npm run build    # Build for production
npm run preview  # Preview production build
vercel --prod    # Deploy to Vercel (main auto-deploys on push)
```

## Notes

- Tailwind CSS v4 via `@import "tailwindcss"`; PostCSS config loads only `@tailwindcss/postcss`
- Print styles hide `.no-print`, avoid breaks inside `.print-card`, force collapsed recipe categories visible; only the mounted tab prints
- Color names are always visible below swatches (not just on hover)
- Header counts are computed from the data (`{totalPigments} colors • {totalMixes} recipes`), so the app and docs should agree — tests check the docs side
