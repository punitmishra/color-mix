# Palette Lab

<div align="center">

**An Interactive Color Mixing Reference for Artists**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Visit%20Site-blue?style=for-the-badge)](https://color-mix-three.vercel.app)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=flat-square&logo=vite)](https://vitejs.dev)
[![Tailwind](https://img.shields.io/badge/Tailwind-4-06B6D4?style=flat-square&logo=tailwindcss)](https://tailwindcss.com)

*Explore color mixing recipes, famous artist palettes, and paint materials.*

</div>

---

## What is Palette Lab?

Palette Lab is an interactive color mixing reference for artists of all skill levels — mixing recipes, artist palettes, a searchable color database, brand product codes, and brush/paper/canvas guides in 10 tabs.

**Live Demo:** https://color-mix-three.vercel.app

## Features

### Color & Mixing
- **222 colors** — 113 of them carry Color Index pigment codes (PY, PR, PB, etc.); the rest are generic color names (Saffron, Coral, Sky Blue, …)
- **77 mixing recipes** across 11 categories — greens, oranges, purples, browns, chromatic blacks, grays, skin tones, tints, and shades. Result swatches are illustrative approximations, not measured mixes
- **Interactive Color Wheel** - Visual guide to primary, secondary, and tertiary colors
- **Warm vs Cool Colors** - Understand color temperature for better paintings
- **Color Detail Modal** - Click any color to see HEX, RGB, and HSL values

### Artist Resources
- **8 artist palettes** - Bob Ross, Van Gogh, Monet, Vermeer, Rembrandt, O'Keeffe, Zorn, Split Primary
- **Reference paintings** - Public-domain images via Wikimedia Commons (and the Met Museum for the Bob Ross card). Where the pictured work is by a different artist than the palette — Bob Ross and Georgia O'Keeffe, whose own work remains in copyright — the caption says so
- **Paint brand product codes** - 150 product-code entries across 6 brands (see below). Codes and series change; verify with the manufacturer before ordering

### Materials Guide
- **Brush Types** - 8 brush shapes with stroke previews
- **Brush Hair Types** - 7 hair types (Kolinsky Sable, Hog Bristle, Synthetic & more)
- **Paper Types** - 6 paper types with GSM reference
- **Canvas Guide** - 4 canvas types (Cotton, Linen, Polyester, Jute) with weight options

### Tools & Learning
- **8 theme palettes** - Rainbow, Sunset, Ocean, Spring Garden, Autumn, Winter, Impressionist, Rembrandt
- **Activity Worksheets** - Printable worksheets for learning color mixing
- **Search & Filter** - Find colors by name, hex code, or pigment code
- **Mobile Responsive** - Optimized for phones and tablets
- **Print-Friendly** - Print the current view as a reference chart (switch tabs to print another view)

## Views

The app has 10 tabs:

| Tab | Description |
|------|-------------|
| **Mixing Recipes** | Color wheel, quick reference, warm/cool guide, and all 77 mixing recipes |
| **Mixing Lab** | Mix two pigments three ways — RGB vs OKLab vs Kubelka-Munk — and see why paint mixing is subtractive |
| **Artist Palettes** | 8 artist palettes with reference paintings and tips |
| **All Colors** | Browse all 222 colors organized by category |
| **By Brand** | Product codes for 6 paint brands |
| **Theme Palettes** | 8 pre-made color palettes |
| **Brush Guide** | 8 brush shapes and 7 brush hair types |
| **Paper & Canvas** | 6 paper types and 4 canvas types |
| **Brush Strokes** | Interactive brush canvas |
| **Activity Sheet** | Worksheets for kids and beginners |

## A note on the data

Hex values are approximate screen colors, not measurements of physical paint, and several distinct pigments share a similar swatch. Mixing-recipe result swatches are illustrative approximations of what the mix looks like — actual results vary by brand, pigment load, and medium. Brand product codes and series were compiled by hand and can go stale; check the manufacturer's current chart before ordering.

## Tech Stack

- **React 19** - UI framework
- **Vite 7** - Build tool
- **Tailwind CSS v4** - Styling
- **Vercel** - Deployment
- **Vercel Analytics** - Usage tracking

## Quick Start

```bash
# Clone the repository
git clone https://github.com/punitmishra/color-mix.git
cd color-mix

# Install dependencies
npm install

# Start development server
npm run dev

# Run the data-validation tests (Node's built-in test runner, no extra deps)
npm test

# Build for production
npm run build
```

CI (GitHub Actions) runs `npm ci`, `npm test`, and `npm run build` on every pull request and on pushes to `main`.

## Project Structure

```
palette-lab/
├── src/
│   ├── App.jsx                    # Main app with Analytics (13 lines)
│   ├── ColorMixingMasterGuide.jsx # All data, components, and 9 views (4,446 lines)
│   ├── index.css                  # Tailwind import (1 line)
│   └── main.jsx                   # React entry point (10 lines)
├── tests/
│   └── data.test.js               # Data-validation tests (counts, hex/code format, doc drift)
├── .github/workflows/
│   └── ci.yml                     # CI: install, test, build
├── public/
│   ├── favicon.svg                # Favicon
│   └── og.svg                     # Social share image
├── index.html                     # HTML template
├── LICENSE                        # ISC license text
├── package.json                   # Dependencies
└── vite.config.js                 # Vite configuration
```

## Color Database

222 colors in 10 categories; 113 have Color Index pigment codes.

| Category | Count |
|----------|-------|
| Yellows | 24 |
| Oranges | 17 |
| Reds | 27 |
| Pinks & Magentas | 19 |
| Violets & Purples | 21 |
| Blues | 30 |
| Greens | 28 |
| Earth Tones | 24 |
| Blacks & Grays | 19 |
| Whites | 13 |
| **Total** | **222** |

## Famous Artist Palettes

| Artist | Style | Colors |
|--------|-------|--------|
| Bob Ross | Wet-on-wet landscapes | 12 |
| Vincent van Gogh | Post-Impressionist | 12 |
| Claude Monet | Impressionist | 11 |
| Johannes Vermeer | Dutch Golden Age | 11 |
| Rembrandt | Chiaroscuro | 11 |
| Georgia O'Keeffe | Southwestern Modernist | 12 |
| Anders Zorn | Limited palette | 4 |
| Split Primary | Color theory | 8 |

## Paint Brands Covered

Product codes for 6 brands, 150 entries total:

- Winsor & Newton (24 colors)
- Golden (26 colors)
- Liquitex (23 colors)
- Daniel Smith (27 colors)
- Gamblin (26 colors)
- Holbein (24 colors)

## Deployment

Auto-deploys to Vercel on push to `main`.

```bash
# Manual deploy
vercel --prod
```

## Contributing

Contributions are welcome! Feel free to:
- Add new color recipes
- Suggest artist palettes
- Report bugs
- Improve documentation

If you change the data, run `npm test` — the tests check that the counts in this README and CLAUDE.md still match the data.

## License

ISC — see [LICENSE](LICENSE).

---

<div align="center">

**Made with paint and pixels**

[View Live Demo](https://color-mix-three.vercel.app)

</div>
