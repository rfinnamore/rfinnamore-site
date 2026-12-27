// @ts-check
// Fitted by pixelcore's tone.mjs: do not edit it. After a change of paint or light, fit again:
//   node $S/scripts/tone.mjs fit main.js --params dir=c --t 0 --colors 96 --out dirs/palette_c.js
// t = 0 s, drawn without a browser (bounce light in one pass). Moved by the snap (Oklab distance x 100): mean 0.20, p95 0.85, 0.0 % of the px change hue.
// Flat steps in smooth gradients: none (--smooth 0.03, from the picture).
export const KEPT = {};
/** the light on everything else, by hue, dark to light (_1, _2 … from dull to vivid) */
export const FITTED = {
  neutral: [0xada5b4, 0xb9b6c1, 0xc4b5ad, 0xc9c7cc, 0xddd6d4, 0xe4e3e5, 0xfffaec, 0xfffefc], // CL 73 %, the sky 16 %
  lime: [0xe4fccc], // the sky 100 %
  teal: [0x0c3434, 0x14504a, 0x125458, 0x1e7060, 0x187868, 0x2c7c69, 0x4f8ca5, 0x46a07c, 0x34a888, 0x70a2b4, 0x3cb090, 0x8dddb0], // GREEN 83 %, the sky 12 %
  blue_1: [0x626895, 0x9485ba, 0x8f94c0, 0x9e97af, 0x9aa4d6, 0x83b0cc, 0xa2b6e0, 0xafb6d1, 0xa5c2ed, 0xafcef4, 0xbecdea, 0xc8ddf5, 0xd4e8fd], // CL 77 %
  blue_2: [0x1c3c9c, 0x2c4ca8, 0x444ea2, 0x5a539f, 0x4366ad, 0x6770b2, 0x547ece, 0x5f82ba, 0x6d81c9, 0x7590d2, 0x76a1e4, 0x89a6e1, 0x90b1ea], // the sky 53 %, CL 40 %
  purple: [0x8a6aa8], // RED 71 %, paints in no ramp by name 29 %
  red_1: [0x2a1424, 0x976157, 0x9c6367, 0xa76c69, 0xa28a91, 0xd29988, 0xd8b09e, 0xf2b39f, 0xf9cfbb], // CL 47 %, the sky 45 %
  red_2: [0x6c3428, 0x8c4c34, 0xb8302c, 0x94535c, 0xc85c44, 0xdc4d35, 0xdc7c78, 0xf07c54, 0xdf9285, 0xf4a898], // the sky 37 %, CL 33 %, paints in no ramp by name 21 %
  orange_1: [0x7a4a18, 0xa76d38, 0x9f7455, 0xb88c65, 0xbda07c, 0xc8a27b, 0xc9b295, 0xe6c27b, 0xe0c498, 0xdbc5b6, 0xe6d0aa, 0xf0dcb8, 0xf6e9cd, 0xfce8d8], // paints in no ramp by name 74 %, the sky 18 %
  orange_2: [0x9a5c18, 0xb57a45, 0xb87c20, 0xbf8937, 0xc89841, 0xd09830, 0xef8c3b, 0xdda23a, 0xdaaf5a, 0xe3b145, 0xe9b648, 0xf0ba4b, 0xf1c762, 0xfdd368, 0xfee38c], // the sky 98 %
};
/** the whole palette: env.palette = PALETTE, or registerPalette(name, PALETTE) */
export const PALETTE = [...new Set([...Object.values(KEPT), ...Object.values(FITTED)].flat())];
