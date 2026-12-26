import React, { useMemo, useState } from 'react';
import { MIX_MODELS, gradientHexes, mixAll } from '../color/mixing.js';
import { LAB_PIGMENTS, pigmentByName } from '../color/pigments.js';

// Mixing Lab: the same two pigments mixed three ways — naive sRGB lerp
// (light), OKLab lerp (perceptual appearance), and a Kubelka–Munk-inspired
// subtractive approximation (paint). Math lives in src/color/mixing.js.

const PRESETS = [
  { label: 'Blue + Yellow → green?', a: 'Ultramarine Blue', b: 'Cadmium Yellow Medium' },
  { label: 'Blue + Red → purple?', a: 'Ultramarine Blue', b: 'Alizarin Crimson' },
  { label: 'Red + Yellow → orange?', a: 'Cadmium Red Medium', b: 'Cadmium Yellow Medium' },
  { label: 'White + Red → pink tint?', a: 'Titanium White', b: 'Cadmium Red Medium' },
  { label: 'Magenta + Yellow → red?', a: 'Quinacridone Magenta', b: 'Hansa Yellow Light' },
];

const MODEL_NOTES = {
  rgb: 'Averages the red/green/blue numbers a screen uses. Blue and yellow average to a muddy gray-khaki, because screens add light — paint does the opposite.',
  oklab:
    'Averages in OKLab, a space built so equal steps look equal to the eye. Gradients are smoother and lightness behaves, but it still models appearance, not absorption — so it still is not paint.',
  'kubelka-munk':
    'Subtractive: each pigment absorbs part of the spectrum, and absorptions add (Kubelka–Munk K/S per band). Blue reflects blue+green, yellow reflects green+red, so green is what survives — and mixtures darken, like real paint.',
};

function PigmentPicker({ label, value, onChange }) {
  const pigment = pigmentByName(value);
  return (
    <label className="flex-1 min-w-[150px]">
      <span className="block text-xs sm:text-sm font-medium text-gray-600 mb-1.5">
        {label}
      </span>
      <span className="flex items-center gap-2.5 bg-white border border-gray-200 rounded-xl px-3 py-2.5">
        <span
          aria-hidden="true"
          className="w-9 h-9 rounded-lg shadow flex-shrink-0 border border-gray-200"
          style={{ backgroundColor: pigment.hex }}
        />
        <span className="min-w-0 flex-1">
          <select
            aria-label={label}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full bg-transparent font-medium text-sm text-gray-800 focus:outline-none cursor-pointer"
          >
            {LAB_PIGMENTS.map((p) => (
              <option key={p.name} value={p.name}>
                {p.name} ({p.code})
              </option>
            ))}
          </select>
          <span className="block text-[11px] text-gray-500">
            {pigment.code} · {pigment.hex}
          </span>
        </span>
      </span>
    </label>
  );
}

export default function MixingLab() {
  const [nameA, setNameA] = useState('Ultramarine Blue');
  const [nameB, setNameB] = useState('Cadmium Yellow Medium');
  const [percentB, setPercentB] = useState(50);

  const pigmentA = pigmentByName(nameA);
  const pigmentB = pigmentByName(nameB);
  const t = percentB / 100;

  const results = useMemo(
    () => mixAll(pigmentA.hex, pigmentB.hex, t),
    [pigmentA.hex, pigmentB.hex, t],
  );
  const gradients = useMemo(
    () =>
      MIX_MODELS.map((model) => ({
        id: model.id,
        hexes: gradientHexes(model.mix, pigmentA.hex, pigmentB.hex, 25),
      })),
    [pigmentA.hex, pigmentB.hex],
  );

  const swap = () => {
    setNameA(nameB);
    setNameB(nameA);
    setPercentB(100 - percentB);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="text-center mb-2 sm:mb-4 no-print">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-2">
          Mixing Lab: why blue + yellow makes green
        </h2>
        <p className="text-sm sm:text-base text-gray-500 max-w-2xl mx-auto">
          Pick two pigments and mix them three ways. Only one of these models
          behaves like paint — can you spot which, and why the others fail?
        </p>
      </div>

      {/* Presets */}
      <div className="flex gap-1.5 sm:gap-2 overflow-x-auto hide-scrollbar pb-1 -mx-3 px-3 sm:mx-0 sm:px-0 no-print">
        {PRESETS.map((preset) => (
          <button
            key={preset.label}
            onClick={() => {
              setNameA(preset.a);
              setNameB(preset.b);
              setPercentB(50);
            }}
            className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap bg-white text-gray-600 border border-gray-200 hover:border-blue-400 hover:text-blue-700 transition-all flex-shrink-0 active:scale-95"
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Pickers + ratio */}
      <section className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 print-card">
        <div className="flex flex-col sm:flex-row sm:items-end gap-3 sm:gap-4">
          <PigmentPicker label="Pigment A" value={nameA} onChange={setNameA} />
          <button
            onClick={swap}
            aria-label="Swap pigments"
            className="self-center px-3 py-2 bg-gray-100 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-200 transition-colors active:scale-95"
          >
            ⇄ Swap
          </button>
          <PigmentPicker label="Pigment B" value={nameB} onChange={setNameB} />
        </div>

        <div className="mt-5">
          <div className="flex justify-between text-xs sm:text-sm font-medium text-gray-600 mb-1.5">
            <span>
              {100 - percentB}% {pigmentA.name}
            </span>
            <span>
              {percentB}% {pigmentB.name}
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={percentB}
            onChange={(e) => setPercentB(Number(e.target.value))}
            aria-label={`Percentage of ${pigmentB.name}`}
            className="w-full accent-blue-600 cursor-pointer"
          />
          <div
            aria-hidden="true"
            className="flex h-3 rounded-full overflow-hidden border border-gray-200 mt-1"
          >
            <div style={{ width: `${100 - percentB}%`, backgroundColor: pigmentA.hex }} />
            <div style={{ width: `${percentB}%`, backgroundColor: pigmentB.hex }} />
          </div>
        </div>
      </section>

      {/* Three models */}
      <div className="grid md:grid-cols-3 gap-4 sm:gap-6">
        {results.map((result) => {
          const gradient = gradients.find((g) => g.id === result.id);
          return (
            <article
              key={result.id}
              className="bg-white rounded-2xl border border-gray-200 overflow-hidden print-card"
            >
              <div
                className="h-28 sm:h-36 flex items-end p-3"
                style={{ backgroundColor: result.hex }}
              >
                <span className="bg-white/85 backdrop-blur px-2 py-0.5 rounded-md text-xs font-mono font-semibold text-gray-800">
                  {result.hex}
                </span>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-gray-800">{result.name}</h3>
                <p className="text-xs font-medium text-blue-700 mb-2">{result.tagline}</p>
                <p className="text-xs sm:text-sm text-gray-600 mb-3">
                  {MODEL_NOTES[result.id]}
                </p>
                <p className="text-[11px] font-mono text-gray-500 mb-2">
                  rgb({result.rgb.r}, {result.rgb.g}, {result.rgb.b})
                </p>
                <div
                  aria-label={`${result.name} gradient from ${pigmentA.name} to ${pigmentB.name}`}
                  className="flex h-6 rounded-lg overflow-hidden border border-gray-200"
                >
                  {gradient.hexes.map((hex, i) => (
                    <div
                      key={i}
                      title={`${Math.round((i / (gradient.hexes.length - 1)) * 100)}% ${pigmentB.name}: ${hex}`}
                      style={{ flex: 1, backgroundColor: hex }}
                    />
                  ))}
                </div>
                <div className="flex justify-between text-[10px] text-gray-500 mt-1">
                  <span>{pigmentA.name}</span>
                  <span>{pigmentB.name}</span>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Explainer + honesty label */}
      <section className="p-4 sm:p-6 rounded-2xl bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 print-card">
        <h3 className="text-base sm:text-lg font-bold text-blue-800 mb-2">
          The color science, briefly
        </h3>
        <ul className="text-xs sm:text-sm text-blue-900 space-y-1.5">
          <li>
            • <strong>Screens add light; paint subtracts it.</strong> Each
            pigment absorbs some wavelengths and reflects the rest. Mixing
            pigments stacks their absorptions, so the result is the overlap
            of what both reflect — and usually darker than either.
          </li>
          <li>
            • <strong>OKLab</strong> (Björn Ottosson, 2020) fixes how uneven
            RGB gradients look, but averaging appearance still cannot create
            the green that absorption creates.
          </li>
          <li>
            • <strong>Kubelka–Munk</strong> (1931) models a paint layer by
            absorption/scattering per wavelength band: K/S = (1 − R)² / 2R,
            where R is reflectance. K/S adds with pigment concentration,
            which is exactly the subtractive behaviour above.
          </li>
        </ul>
        <p className="mt-3 text-xs sm:text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
          <strong>Approximation — read before trusting a swatch:</strong> real
          pigments need measured spectral reflectance (and tinting-strength
          calibration) for accurate Kubelka–Munk prediction. This Lab only
          has each pigment&rsquo;s hex color, so it approximates reflectance
          in three broad bands. The direction of mixes (green from blue +
          yellow, darkening, muted purples) is physically meaningful; the
          exact hex is a teaching estimate, not a recipe. Always swatch real
          paint.
        </p>
      </section>
    </div>
  );
}
