// Curated classic pigments for the Mixing Lab.
//
// Names, Color Index codes, and hex values are taken from the existing
// pigment database in src/ColorMixingMasterGuide.jsx (which is not
// importable without refactoring the monolith), so the Lab stays
// consistent with the rest of the guide. Hex values are the guide's
// representative masstone colors — see the approximation note in
// src/color/mixing.js: a hex is not a measured spectral reflectance.
export const LAB_PIGMENTS = [
  { name: 'Ultramarine Blue', code: 'PB29', hex: '#4166F5' },
  { name: 'Cobalt Blue', code: 'PB28', hex: '#0047AB' },
  { name: 'Cerulean Blue', code: 'PB35', hex: '#2A52BE' },
  { name: 'Phthalo Blue (GS)', code: 'PB15:3', hex: '#000F89' },
  { name: 'Cadmium Yellow Medium', code: 'PY37', hex: '#FFD300' },
  { name: 'Hansa Yellow Light', code: 'PY3', hex: '#FFEB3B' },
  { name: 'Yellow Ochre', code: 'PY43', hex: '#CB9D06' },
  { name: 'Cadmium Red Medium', code: 'PR108', hex: '#E21A1A' },
  { name: 'Alizarin Crimson', code: 'PR83', hex: '#E32636' },
  { name: 'Quinacridone Magenta', code: 'PR122', hex: '#A50B5E' },
  { name: 'Viridian', code: 'PG18', hex: '#40826D' },
  { name: 'Phthalo Green (YS)', code: 'PG36', hex: '#00755E' },
  { name: 'Burnt Umber', code: 'PBr7', hex: '#8A3324' },
  { name: 'Titanium White', code: 'PW6', hex: '#FFFFFF' },
  { name: 'Ivory Black', code: 'PBk9', hex: '#231F20' },
];

export const pigmentByName = (name) =>
  LAB_PIGMENTS.find((p) => p.name === name) ?? LAB_PIGMENTS[0];
