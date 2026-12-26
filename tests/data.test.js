// Data-validation tests for Palette Lab.
//
// The catalog data lives as literals at the top of
// src/ColorMixingMasterGuide.jsx (there is no data module yet), so these
// tests read that file, evaluate just the data-literal section, and validate
// it. That keeps the guardrail honest without forcing a monolith refactor:
// if non-literal code is added to the data section, evaluation fails loudly
// here instead of silently passing.
//
// Purpose: the README once claimed "250+ pigments / 80+ recipes" when the
// data held 224 / 77. These tests pin the real counts and fail if the docs
// drift from the data again. When you intentionally change the data, update
// the expected counts below AND README.md / CLAUDE.md in the same commit.
//
// Run with: npm test   (node --test tests/*.test.js, zero extra deps)

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = readFileSync(join(root, 'src/ColorMixingMasterGuide.jsx'), 'utf8');
const readme = readFileSync(join(root, 'README.md'), 'utf8');
const claudeMd = readFileSync(join(root, 'CLAUDE.md'), 'utf8');
const packageJson = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

const dataStart = source.indexOf('const pigmentData');
const dataEnd = source.indexOf('// ==========================================\n// HELPER FUNCTIONS');
assert.ok(dataStart >= 0 && dataEnd > dataStart, 'data literal section not found in monolith');

const data = new Function(
  source.slice(dataStart, dataEnd) +
    '; return { pigmentData, brandData, mixingDatabase, themePalettes,' +
    ' artistPalettes, brushTypes, paperTypes, canvasTypes, brushHairTypes };'
)();

const {
  pigmentData, brandData, mixingDatabase, themePalettes,
  artistPalettes, brushTypes, paperTypes, canvasTypes, brushHairTypes,
} = data;

const allColors = Object.values(pigmentData).flat();
const allMixes = Object.values(mixingDatabase).flatMap((cat) => cat.mixes);
const HEX = /^#[0-9A-Fa-f]{6}$/;
// Color Index codes: PY37, PBr7, PBk9, PB15:3, mixtures like PG7/PY42,
// plus natural-pigment codes NY24, NR4, BV10.
const PIGMENT_CODE = /^[A-Z][A-Za-z]{0,2}\d+(:\d+)?(\/[A-Z][A-Za-z]{0,2}\d+(:\d+)?)*$/;

test('color database has the documented counts', () => {
  assert.deepEqual(
    Object.fromEntries(Object.entries(pigmentData).map(([k, v]) => [k, v.length])),
    {
      Yellows: 24, Oranges: 17, Reds: 27, 'Pinks & Magentas': 19,
      'Violets & Purples': 21, Blues: 30, Greens: 28, 'Earth Tones': 24,
      'Blacks & Grays': 19, Whites: 13,
    }
  );
  assert.equal(allColors.length, 222);
  assert.equal(allColors.filter((c) => c.code).length, 113, 'colors with Color Index codes');
});

test('no duplicate color names, within a category or overall', () => {
  for (const [category, colors] of Object.entries(pigmentData)) {
    const names = colors.map((c) => c.name);
    assert.equal(new Set(names).size, names.length, `duplicate name in ${category}`);
  }
  const names = allColors.map((c) => c.name);
  assert.equal(new Set(names).size, names.length, 'duplicate color name across categories');
});

test('every color hex is a valid #RRGGBB value', () => {
  for (const color of allColors) {
    assert.match(color.hex, HEX, `${color.name}: ${color.hex}`);
  }
});

test('every pigment code, where present, is Color Index format', () => {
  for (const color of allColors) {
    if (color.code !== undefined) {
      assert.match(color.code, PIGMENT_CODE, `${color.name}: ${color.code}`);
    }
  }
});

test('mixing database has the documented counts and complete entries', () => {
  assert.equal(Object.keys(mixingDatabase).length, 11, 'recipe categories');
  assert.equal(allMixes.length, 77, 'recipes');
  for (const mix of allMixes) {
    assert.ok(Array.isArray(mix.ingredients) && mix.ingredients.length >= 2, JSON.stringify(mix));
    assert.ok(mix.result && mix.ratio && mix.tip, JSON.stringify(mix));
    for (const key of ['hex1', 'hex2', 'hexResult']) {
      assert.match(mix[key], HEX, `${mix.result} ${key}: ${mix[key]}`);
    }
  }
});

test('mixing results are not indefensible neon web colors', () => {
  // Subtractive paint mixing cannot reach these chromas; they were the
  // hand-picked results called out in the 2026-12 audit. Result swatches
  // are illustrative approximations and must stay paint-plausible.
  const banned = new Set(['#00FF7F', '#98FF98', '#32CD32']);
  for (const mix of allMixes) {
    assert.ok(!banned.has(mix.hexResult.toUpperCase()),
      `${mix.result} result ${mix.hexResult} is not a plausible paint mix`);
  }
});

test('artist, theme, and materials counts match the docs', () => {
  assert.equal(artistPalettes.length, 8);
  assert.deepEqual(artistPalettes.map((p) => p.colors.length), [12, 12, 11, 11, 11, 12, 4, 8]);
  assert.equal(themePalettes.length, 8);
  assert.equal(brushTypes.length, 8);
  assert.equal(brushHairTypes.length, 7);
  assert.equal(paperTypes.length, 6);
  assert.equal(canvasTypes.length, 4);
});

test('artist reference images are honestly captioned', () => {
  const byName = Object.fromEntries(artistPalettes.map((p) => [p.name, p]));
  // O'Keeffe's own work is in copyright; the card shows Van Gogh and must say so.
  assert.match(byName["Georgia O'Keeffe"].referenceTitle, /van Gogh/i);
  assert.match(byName["Georgia O'Keeffe"].referenceTitle, /copyright/);
  // Bob Ross card shows Bierstadt, not Ross.
  assert.match(byName['Bob Ross'].referenceTitle, /Bierstadt/);
  assert.match(byName['Bob Ross'].referenceTitle, /not a Bob Ross/);
  // Zorn card shows an actual Zorn painting.
  assert.match(byName['Zorn Palette'].referenceTitle, /Anders Zorn/);
  assert.match(byName['Zorn Palette'].referenceImage, /Anders_Zorn/);
  // The old upload.wikimedia.org thumbnail URLs returned HTTP 400.
  assert.ok(!source.includes('upload.wikimedia.org'),
    'broken upload.wikimedia.org thumbnail URL present; use Special:FilePath');
});

test('brand database is the 6 documented brands with 150 entries', () => {
  assert.deepEqual(Object.keys(brandData),
    ['Winsor & Newton', 'Golden', 'Liquitex', 'Daniel Smith', 'Gamblin', 'Holbein']);
  const entries = Object.values(brandData)
    .reduce((sum, brand) => sum + Object.keys(brand.colors).length, 0);
  assert.equal(entries, 150);
});

test('app has 10 tabs', () => {
  const labels = [...source.matchAll(/fullLabel: '([^']+)'/g)].map((m) => m[1]);
  assert.deepEqual(labels, [
    'Mixing Recipes', 'Mixing Lab', 'Artist Palettes', 'All Colors', 'By Brand',
    'Theme Palettes', 'Brush Guide', 'Paper & Canvas', 'Brush Strokes',
    'Activity Sheet',
  ]);
});

test('README counts match the data', () => {
  for (const [category, colors] of Object.entries(pigmentData)) {
    assert.ok(readme.includes(`| ${category} | ${colors.length} |`),
      `README category table missing/wrong for ${category} (${colors.length})`);
  }
  assert.ok(readme.includes(`| **Total** | **${allColors.length}** |`));
  assert.ok(readme.includes(`${allColors.length} colors`));
  assert.ok(readme.includes(`${allColors.filter((c) => c.code).length} of them carry Color Index`));
  assert.ok(readme.includes(`${allMixes.length} mixing recipes`));
  assert.ok(readme.includes('10 tabs'));
  for (const brand of Object.keys(brandData)) {
    assert.ok(readme.includes(brand), `README missing brand ${brand}`);
  }
});

test('CLAUDE.md counts match the data', () => {
  assert.ok(claudeMd.includes(`${allColors.length} colors in 10 categories`));
  assert.ok(claudeMd.includes(`${allColors.filter((c) => c.code).length} carry Color Index`));
  assert.ok(claudeMd.includes(`${allMixes.length} mixing recipes across 11 categories`));
  assert.ok(claudeMd.includes('10 tabs'));
});

test('docs do not repeat the old inflated claims', () => {
  for (const [name, doc] of [['README.md', readme], ['CLAUDE.md', claudeMd]]) {
    assert.ok(!doc.includes('250+'), `${name} still claims 250+`);
    assert.ok(!doc.includes('80+'), `${name} still claims 80+`);
    assert.ok(!/shop links/i.test(doc) || /do not re-add/i.test(doc),
      `${name} advertises shop links that are not rendered`);
  }
});

test('dead code stays deleted', () => {
  for (const identifier of ['shopLinks', 'paintMediaBrands', 'PrintableGrid']) {
    assert.ok(!source.includes(identifier), `${identifier} is back in the source`);
  }
  assert.ok(!existsSync(join(root, 'reference')), 'reference/ is back; it was unreferenced');
  assert.ok(!existsSync(join(root, 'tailwind.config.js')),
    'tailwind.config.js is inert under Tailwind v4 without an @config directive');
});

test('Expand/Collapse-all reaches already-mounted categories', () => {
  // Regression guard: MixingCategory used to initialize useState(defaultOpen)
  // and never react to later prop changes, so Expand did nothing.
  assert.match(source, /useEffect\(\(\) => \{ setIsOpen\(defaultOpen\); \}, \[defaultOpen\]\)/);
});

test('LICENSE file matches the ISC license in package.json', () => {
  assert.equal(packageJson.license, 'ISC');
  const license = readFileSync(join(root, 'LICENSE'), 'utf8');
  assert.match(license, /ISC License/);
  assert.match(license, /Copyright \(c\) \d{4} Punit Mishra/);
  assert.match(license, /Permission to use, copy, modify, and\/or distribute/);
});
