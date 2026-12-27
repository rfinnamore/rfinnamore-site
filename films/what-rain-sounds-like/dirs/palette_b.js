// @ts-check
// Fitted by pixelcore's tone.mjs: do not edit it. After a change of paint or light, fit again:
//   node $S/scripts/tone.mjs fit main.js --params dir=b --t 0 --colors 96 --out dirs/palette_b.js
// t = 0 s, drawn without a browser (bounce light in one pass). Moved by the snap (Oklab distance x 100): mean 0.55, p95 1.55, 0.0 % of the px change hue.
// Flat steps in smooth gradients: 5.4 % of the px, the widest 46 px along the row at 105,86 (--smooth 0.45, from the picture).
export const KEPT = {};
/** the light on everything else, by hue, dark to light (_1, _2 … from dull to vivid) */
export const FITTED = {
  neutral: [0xe9e7dd, 0xfcfbfd], // the sky 49 %, FLOOR 46 %
  blue_1: [0x080922, 0x0f0a22, 0x0c0c2a, 0x16143f, 0x758ac8, 0xb3b1cf, 0x94b8e5, 0x96c1f9, 0xc8d0e1, 0xacdbff, 0xcceeff], // MIDC 43 %, the sky 40 %, FLOOR 15 %
  blue_2: [0x231d57, 0x3c276f, 0x2652b1, 0x5b4d90, 0x4c63ca, 0x6770bf, 0x5c79d3, 0x5582ea, 0x7395da, 0x9d8fd2, 0x71a0ef, 0x68abf7], // MIDC 50 %, the sky 25 %, FLOOR 24 %
  magenta_1: [0x1a0d24, 0x231024, 0x2a1226, 0x261430, 0x311526, 0x321831, 0x391d3f, 0x3e1d33, 0x482135, 0x542f36, 0x563348, 0x79505c, 0x845972, 0xd2b8be, 0xebe1fe], // the sky 80 %, MIDC 12 %
  magenta_2: [0x2e183d, 0x341e4e, 0x482341, 0x432350, 0x532637, 0x57284f, 0x5e2a39, 0x5e2b45, 0x6a3147, 0x5e395c, 0x75364a, 0x5f3f72, 0x815a81, 0x965f7b, 0xb26a74], // the sky 68 %, MIDC 27 %
  magenta_3: [0x5e1c34, 0x492c6d, 0x502d6d, 0x6b3460, 0x6a3478, 0x6f437b, 0x764372, 0x823d70, 0x874670, 0x914e6a, 0x984e75, 0xa84a68, 0xa25276, 0x83629e, 0x905e91, 0xb86a7e], // MIDC 55 %, FLOOR 25 %, the sky 18 %
  orange_1: [0x9c6057, 0xb8685e, 0xc45e63, 0xd27d63, 0xcda784, 0xe5b29e, 0xfaaf73, 0xfabe76, 0xe2d0c1, 0xf7d7b2, 0xffe8af], // FLOOR 71 %, MIDC 24 %
  orange_2: [0xa33f35, 0xd66b69, 0xdf6e28, 0xe37e50, 0xea7f72, 0xe58a3c, 0xf89a60, 0xf9a63a, 0xffa268, 0xf8b854, 0xffc860], // MIDC 54 %, the sky 46 %
  yellow: [0xffd86c, 0xffe497, 0xfff5db], // the sky 53 %, MIDC 46 %
};
/** the whole palette: env.palette = PALETTE, or registerPalette(name, PALETTE) */
export const PALETTE = [...new Set([...Object.values(KEPT), ...Object.values(FITTED)].flat())];
