// Tests for src/color/mixing.js — run with `npm test` (node --test, no deps).
// Assertions check published reference values and physical relationships
// (green-dominant, darker, muted), not brittle exact hexes for the
// Kubelka–Munk approximation.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  MIX_MODELS,
  gradientHexes,
  hexToRgb,
  ksFromReflectance,
  mixAll,
  mixKubelkaMunk,
  mixOklab,
  mixRgb,
  oklabToSrgb,
  reflectanceFromKs,
  rgbToHex,
  srgbToOklab,
} from '../src/color/mixing.js';
import { LAB_PIGMENTS } from '../src/color/pigments.js';

const ULTRAMARINE = '#4166F5'; // PB29, as in the guide's pigment data
const CADMIUM_YELLOW = '#FFD300'; // PY37
const ALIZARIN = '#E32636'; // PR83
const CADMIUM_RED = '#E21A1A'; // PR108
const WHITE = '#FFFFFF';
const BLACK = '#231F20'; // Ivory Black PBk9

const close = (actual, expected, tol, label) =>
  assert.ok(
    Math.abs(actual - expected) <= tol,
    `${label}: expected ${expected} ± ${tol}, got ${actual}`,
  );
const spread = ({ r, g, b }) => Math.max(r, g, b) - Math.min(r, g, b);
const luminance = ({ r, g, b }) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

test('hex <-> rgb round-trips and validates input', () => {
  assert.deepEqual(hexToRgb('#4166F5'), { r: 65, g: 102, b: 245 });
  assert.equal(rgbToHex({ r: 65, g: 102, b: 245 }), '#4166F5');
  assert.throws(() => hexToRgb('not-a-color'), /Invalid hex/);
});

test('OKLab matches Ottosson reference values', () => {
  // Published values: sRGB red -> OKLab (0.627955, 0.224863, 0.125846);
  // white -> (1, 0, 0); black -> (0, 0, 0).
  const red = srgbToOklab('#FF0000');
  close(red.L, 0.627955, 1e-4, 'red L');
  close(red.a, 0.224863, 1e-4, 'red a');
  close(red.b, 0.125846, 1e-4, 'red b');

  const white = srgbToOklab('#FFFFFF');
  close(white.L, 1, 1e-6, 'white L');
  close(white.a, 0, 1e-6, 'white a');
  close(white.b, 0, 1e-6, 'white b');

  const black = srgbToOklab('#000000');
  close(black.L, 0, 1e-9, 'black L');
  close(black.a, 0, 1e-9, 'black a');
  close(black.b, 0, 1e-9, 'black b');
});

test('sRGB -> OKLab -> sRGB round-trips within 1 channel step', () => {
  const samples = [
    ...LAB_PIGMENTS.map((p) => p.hex),
    '#FF0000',
    '#00FF00',
    '#0000FF',
    '#808080',
    '#123456',
  ];
  for (const hex of samples) {
    const back = oklabToSrgb(srgbToOklab(hex));
    const orig = hexToRgb(hex);
    for (const ch of ['r', 'g', 'b']) {
      assert.ok(
        Math.abs(back[ch] - orig[ch]) <= 1,
        `${hex} channel ${ch}: ${orig[ch]} -> ${back[ch]}`,
      );
    }
  }
});

test('K/S and reflectance are mutual inverses', () => {
  for (const r of [0.02, 0.1, 0.25, 0.5, 0.75, 0.9, 1]) {
    close(reflectanceFromKs(ksFromReflectance(r)), r, 1e-9, `R=${r}`);
  }
  // Darker (lower reflectance) means more absorption relative to scattering.
  assert.ok(ksFromReflectance(0.1) > ksFromReflectance(0.5));
  assert.ok(ksFromReflectance(0.5) > ksFromReflectance(0.9));
});

test('ratio endpoints return the pure pigments for every model', () => {
  for (const model of MIX_MODELS) {
    assert.deepEqual(model.mix(ULTRAMARINE, CADMIUM_YELLOW, 0), hexToRgb(ULTRAMARINE), model.id);
    assert.deepEqual(model.mix(ULTRAMARINE, CADMIUM_YELLOW, 1), hexToRgb(CADMIUM_YELLOW), model.id);
    // Out-of-range ratios clamp to the endpoints.
    assert.deepEqual(model.mix(ULTRAMARINE, CADMIUM_YELLOW, -0.5), hexToRgb(ULTRAMARINE), model.id);
    assert.deepEqual(model.mix(ULTRAMARINE, CADMIUM_YELLOW, 1.5), hexToRgb(CADMIUM_YELLOW), model.id);
  }
});

test('blue + yellow: RGB lerp is near-gray, Kubelka–Munk is green-dominant', () => {
  const rgb = mixRgb(ULTRAMARINE, CADMIUM_YELLOW, 0.5);
  const oklab = mixOklab(ULTRAMARINE, CADMIUM_YELLOW, 0.5);
  const km = mixKubelkaMunk(ULTRAMARINE, CADMIUM_YELLOW, 0.5);

  // Naive RGB: channels nearly equal => muddy gray/khaki, not green.
  assert.ok(spread(rgb) < 45, `RGB spread ${spread(rgb)} should be small (near-gray)`);
  assert.ok(!(rgb.g > rgb.r + 15 && rgb.g > rgb.b + 15), 'RGB mix should not be clearly green');

  // Kubelka–Munk: green channel clearly dominates both others.
  assert.ok(km.g > km.r + 15, `KM green ${km.g} should exceed red ${km.r}`);
  assert.ok(km.g > km.b + 15, `KM green ${km.g} should exceed blue ${km.b}`);

  // OKLab sits between: perceptually even, but not paint-like green either.
  assert.ok(!(oklab.g > oklab.r + 15 && oklab.g > oklab.b + 15), 'OKLab mix should not be clearly green');

  // Subtractive mixing darkens relative to the naive average.
  assert.ok(luminance(km) < luminance(rgb), 'KM mix should be darker than RGB average');
});

test('blue + red: Kubelka–Munk gives a muted purple, darker than RGB lerp', () => {
  const rgb = mixRgb(ULTRAMARINE, ALIZARIN, 0.5);
  const km = mixKubelkaMunk(ULTRAMARINE, ALIZARIN, 0.5);
  // Purple family: red and blue both above green.
  assert.ok(km.r > km.g && km.b > km.g, `KM ${JSON.stringify(km)} should be purple-family`);
  assert.ok(luminance(km) < luminance(rgb), 'pigment mix should darken vs RGB average');
});

test('red + yellow: all models land in the orange family', () => {
  for (const model of MIX_MODELS) {
    const c = model.mix(CADMIUM_RED, CADMIUM_YELLOW, 0.5);
    assert.ok(c.r > c.g && c.g > c.b, `${model.id} ${JSON.stringify(c)} should be orange-family`);
  }
});

test('tinting and shading move in the right direction', () => {
  // Adding white lightens; adding black darkens — under every model.
  for (const model of MIX_MODELS) {
    const tint = model.mix(CADMIUM_RED, WHITE, 0.5);
    assert.ok(luminance(tint) > luminance(hexToRgb(CADMIUM_RED)), `${model.id} tint`);
    const shade = model.mix(CADMIUM_YELLOW, BLACK, 0.5);
    assert.ok(luminance(shade) < luminance(hexToRgb(CADMIUM_YELLOW)), `${model.id} shade`);
  }
});

test('mixing a pigment with itself returns that pigment (KM identity)', () => {
  for (const t of [0.25, 0.5, 0.75]) {
    const c = mixKubelkaMunk(ULTRAMARINE, ULTRAMARINE, t);
    const orig = hexToRgb(ULTRAMARINE);
    for (const ch of ['r', 'g', 'b']) {
      assert.ok(Math.abs(c[ch] - orig[ch]) <= 1, `t=${t} channel ${ch}`);
    }
  }
});

test('mixAll and gradients agree with the individual models', () => {
  const all = mixAll(ULTRAMARINE, CADMIUM_YELLOW, 0.5);
  assert.equal(all.length, 3);
  assert.deepEqual(
    all.map((r) => r.id),
    ['rgb', 'oklab', 'kubelka-munk'],
  );
  for (const r of all) assert.match(r.hex, /^#[0-9A-F]{6}$/);

  const strip = gradientHexes(mixKubelkaMunk, ULTRAMARINE, CADMIUM_YELLOW, 11);
  assert.equal(strip.length, 11);
  assert.equal(strip[0], ULTRAMARINE);
  assert.equal(strip[10], CADMIUM_YELLOW);
  assert.equal(strip[5], rgbToHex(mixKubelkaMunk(ULTRAMARINE, CADMIUM_YELLOW, 0.5)));
});

test('lab pigment list is well-formed', () => {
  assert.ok(LAB_PIGMENTS.length >= 12);
  const names = new Set(LAB_PIGMENTS.map((p) => p.name));
  assert.equal(names.size, LAB_PIGMENTS.length, 'pigment names unique');
  for (const p of LAB_PIGMENTS) {
    assert.match(p.hex, /^#[0-9A-F]{6}$/, p.name);
    assert.ok(p.code.length > 0, `${p.name} has a Color Index code`);
  }
});
