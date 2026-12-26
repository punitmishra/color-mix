// Pure color-mixing math for the Mixing Lab. No dependencies.
//
// Three models are compared for the same pair of colors:
//
// 1. Naive sRGB interpolation ("mixing light") — lerp the gamma-encoded
//    channel values. This is what most software does by default, and it is
//    why blue + yellow comes out muddy gray/khaki instead of green.
//
// 2. OKLab interpolation — lerp in Björn Ottosson's perceptually uniform
//    OKLab space. Steps look even to the eye, but it still models light /
//    appearance, not pigment absorption, so it is not how paint mixes.
//    Matrices: B. Ottosson, "A perceptual color space for image
//    processing" (2020, matrices updated 2021),
//    https://bottosson.github.io/posts/oklab/
//    (also documented at https://en.wikipedia.org/wiki/Oklab).
//
// 3. Kubelka–Munk-inspired pigment mixing ("mixing paint") — single-
//    constant Kubelka–Munk over three broad spectral bands. For an opaque
//    scattering layer, reflectance R in a band maps to an absorption /
//    scattering ratio
//        K/S = (1 - R)^2 / (2R)
//    K/S (unlike R) adds linearly with pigment concentration, so the mix
//    is the concentration-weighted mean of K/S per band, inverted via
//        R = 1 + K/S - sqrt((K/S)^2 + 2(K/S)).
//    P. Kubelka & F. Munk, "Ein Beitrag zur Optik der Farbanstriche",
//    Zeitschrift für technische Physik 12 (1931) 593–601; single-constant
//    form and Duncan's concentration mixing law as summarised at
//    https://en.wikipedia.org/wiki/Kubelka-Munk_theory
//
//    HONEST APPROXIMATION: real Kubelka–Munk needs each pigment's measured
//    spectral reflectance R(λ) (typically 31+ bands from a
//    spectrophotometer) plus tinting-strength calibration. We only have an
//    sRGB hex per pigment, so reflectance is approximated in three broad
//    bands (roughly the blue / green / red thirds of the visible spectrum)
//    from the linear-sRGB channels, with a small cross-band overlap
//    (real reflectance curves are smooth, not box-shaped) and a small
//    reflectance floor (real pigments never reflect exactly zero). The
//    band-to-RGB projection is the exact inverse of that approximation, so
//    a pure pigment round-trips to itself. This captures the subtractive
//    behaviour that matters pedagogically — blue + yellow → green because
//    the green band is the one both pigments reflect, mixtures darken,
//    blue + red → muted purple — but it cannot know a pigment's true
//    spectrum, masstone-vs-tint behaviour, or tinting strength, so treat
//    results as a teaching approximation, not a paint recipe. No Mixbox
//    code or data is used; this is an independent implementation of the
//    published formulas above.
//
// All mix functions take hex strings ("#RRGGBB") and t = fraction of the
// second color (0 = pure A, 1 = pure B), and return { r, g, b } with
// integer channels in 0–255. Endpoints return the pure input color
// exactly for every model.

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const clampT = (t) => clamp01(Number.isFinite(t) ? t : 0);

export function hexToRgb(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex).trim());
  if (!m) throw new Error(`Invalid hex color: ${hex}`);
  const n = parseInt(m[1], 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export function rgbToHex({ r, g, b }) {
  const part = (v) =>
    Math.round(Math.min(255, Math.max(0, v)))
      .toString(16)
      .padStart(2, '0')
      .toUpperCase();
  return `#${part(r)}${part(g)}${part(b)}`;
}

// --- sRGB transfer function (IEC 61966-2-1) -------------------------------

export function srgbChannelToLinear(v) {
  // v in 0–1, gamma-encoded -> linear light
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

export function linearChannelToSrgb(v) {
  // v linear -> gamma-encoded 0–1 (clamped to gamut)
  const c = clamp01(v);
  return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
}

function rgbToLinear({ r, g, b }) {
  return [r, g, b].map((v) => srgbChannelToLinear(v / 255));
}

function linearToRgb([r, g, b]) {
  return {
    r: Math.round(linearChannelToSrgb(r) * 255),
    g: Math.round(linearChannelToSrgb(g) * 255),
    b: Math.round(linearChannelToSrgb(b) * 255),
  };
}

// --- Model 1: naive sRGB interpolation ------------------------------------

export function mixRgb(hexA, hexB, t) {
  const k = clampT(t);
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  if (k === 0) return a;
  if (k === 1) return b;
  return {
    r: Math.round(a.r + (b.r - a.r) * k),
    g: Math.round(a.g + (b.g - a.g) * k),
    b: Math.round(a.b + (b.b - a.b) * k),
  };
}

// --- Model 2: OKLab interpolation -----------------------------------------
// Ottosson's matrices (see header). Input/output here are sRGB hex /
// 0–255 channels; OKLab coordinates are { L, a, b } with L in 0–1.

export function srgbToOklab(hex) {
  const [r, g, b] = rgbToLinear(hexToRgb(hex));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return {
    L: 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s,
  };
}

export function oklabToSrgb({ L, a, b }) {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.2914855480 * b;
  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;
  // Out-of-gamut results are clamped per channel (simple gamut clipping;
  // interpolating between two in-gamut sRGB colors rarely leaves gamut
  // by much, and clipping keeps the Lab dependency-free).
  return linearToRgb([
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s,
  ]);
}

export function mixOklab(hexA, hexB, t) {
  const k = clampT(t);
  if (k === 0) return hexToRgb(hexA);
  if (k === 1) return hexToRgb(hexB);
  const a = srgbToOklab(hexA);
  const b = srgbToOklab(hexB);
  return oklabToSrgb({
    L: a.L + (b.L - a.L) * k,
    a: a.a + (b.a - a.a) * k,
    b: a.b + (b.b - a.b) * k,
  });
}

// --- Model 3: Kubelka–Munk-inspired pigment mixing ------------------------

// Reflectance floor: no real pigment reflects exactly zero in a band, and
// K/S diverges as R -> 0, so a floor keeps one pigment's dead band from
// annihilating the mix entirely.
export const KM_REFLECTANCE_FLOOR = 0.02;
// Cross-band overlap: each broad band's reflectance borrows this fraction
// from each neighbouring channel, modelling smooth reflectance curves.
export const KM_BAND_OVERLAP = 0.03;

// Band reflectance (order: red, green, blue thirds of the spectrum) from
// linear sRGB:  R_band = floor + (1 - floor) * smoothed channel.
export function reflectanceBands(hex) {
  const lin = rgbToLinear(hexToRgb(hex));
  const o = KM_BAND_OVERLAP;
  return lin.map((v, i) => {
    const smoothed =
      (1 - 2 * o) * v + o * lin[(i + 1) % 3] + o * lin[(i + 2) % 3];
    return KM_REFLECTANCE_FLOOR + (1 - KM_REFLECTANCE_FLOOR) * smoothed;
  });
}

export function ksFromReflectance(r) {
  const c = Math.min(1, Math.max(1e-6, r));
  return ((1 - c) * (1 - c)) / (2 * c);
}

export function reflectanceFromKs(ks) {
  const k = Math.max(0, ks);
  return 1 + k - Math.sqrt(k * k + 2 * k);
}

// Exact inverse of the smoothing in reflectanceBands (circulant matrix),
// so pure pigments and near-endpoint mixes are continuous with the input.
function invert3(m) {
  const [[a, b, c], [d, e, f], [g, h, i]] = m;
  const A = e * i - f * h;
  const B = -(d * i - f * g);
  const C = d * h - e * g;
  const det = a * A + b * B + c * C;
  return [
    [A / det, -(b * i - c * h) / det, (b * f - c * e) / det],
    [B / det, (a * i - c * g) / det, -(a * f - c * d) / det],
    [C / det, -(a * h - b * g) / det, (a * e - b * d) / det],
  ];
}

const o = KM_BAND_OVERLAP;
const UNSMOOTH = invert3([
  [1 - 2 * o, o, o],
  [o, 1 - 2 * o, o],
  [o, o, 1 - 2 * o],
]);

function bandsToRgb(bands) {
  const y = bands.map(
    (r) => (r - KM_REFLECTANCE_FLOOR) / (1 - KM_REFLECTANCE_FLOOR),
  );
  return linearToRgb(
    UNSMOOTH.map((row) => row[0] * y[0] + row[1] * y[1] + row[2] * y[2]),
  );
}

export function mixKubelkaMunk(hexA, hexB, t) {
  const k = clampT(t);
  if (k === 0) return hexToRgb(hexA);
  if (k === 1) return hexToRgb(hexB);
  const bandsA = reflectanceBands(hexA);
  const bandsB = reflectanceBands(hexB);
  // Single-constant KM / Duncan: K/S mixes linearly with concentration.
  const mixed = bandsA.map((r, i) =>
    reflectanceFromKs(
      (1 - k) * ksFromReflectance(r) + k * ksFromReflectance(bandsB[i]),
    ),
  );
  return bandsToRgb(mixed);
}

// --- All three, for the Lab UI ---------------------------------------------

export const MIX_MODELS = [
  {
    id: 'rgb',
    name: 'Naive RGB',
    tagline: 'Mixing light (screens)',
    mix: mixRgb,
  },
  {
    id: 'oklab',
    name: 'OKLab',
    tagline: 'Perceptually uniform (appearance)',
    mix: mixOklab,
  },
  {
    id: 'kubelka-munk',
    name: 'Kubelka–Munk pigment',
    tagline: 'Subtractive approximation (paint)',
    mix: mixKubelkaMunk,
  },
];

export function mixAll(hexA, hexB, t) {
  return MIX_MODELS.map((model) => {
    const rgb = model.mix(hexA, hexB, t);
    return { id: model.id, name: model.name, tagline: model.tagline, rgb, hex: rgbToHex(rgb) };
  });
}

// Gradient strip of `steps` hex colors from pure A to pure B (inclusive).
export function gradientHexes(mixFn, hexA, hexB, steps = 21) {
  const n = Math.max(2, Math.floor(steps));
  return Array.from({ length: n }, (_, i) =>
    rgbToHex(mixFn(hexA, hexB, i / (n - 1))),
  );
}
