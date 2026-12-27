// @ts-check
// Fitted by pixelcore's tone.mjs: do not edit it. After a change of paint or light, fit again:
//   node $S/scripts/tone.mjs fit main.js --params dir=a --t 0 --colors 96 --out dirs/palette_a.js
// t = 0 s, drawn without a browser (bounce light in one pass). Moved by the snap (Oklab distance x 100): mean 0.45, p95 1.30, 0.0 % of the px change hue.
// Flat steps in smooth gradients: 1.3 % of the px, the widest 38 px down the column at 180,341 (--smooth 0.38, from the picture).
export const KEPT = {};
/** the light on everything else, by hue, dark to light (_1, _2 … from dull to vivid) */
export const FITTED = {
  neutral: [0x9493a3, 0xa59393, 0xa39da0, 0xbcb8c8, 0xc4bdc8, 0xc7c2d0, 0xcec6d1, 0xd4c9d2, 0xd9ccd4, 0xdfced4, 0xd8d1e1, 0xe5dddb, 0xdce9f1, 0xe2f4ff, 0xfef9ec, 0xfcfdf9], // the sky 41 %, paints in no ramp by name 34 %, CLOUD 25 %
  purple_1: [0x837792, 0x87839e, 0x918798, 0x9298b4, 0xa2a4c0, 0xaeacc2, 0xaaaecc, 0xb4b3c7, 0xb2b9d8, 0xbfbdcf, 0xbcc0da, 0xc4c5dc, 0xc4d9ee], // the sky 54 %, paints in no ramp by name 44 %
  purple_2: [0x736d95, 0x8085a7, 0x7f8bb5, 0x9a95c2, 0x9c9ac0, 0xa29dc1, 0x94a0ce, 0xa8a1c2, 0x9fabd3, 0xc2a9d4, 0xc5b7e3, 0xacc3e4, 0xd0bee7, 0xabd1f5], // the sky 79 %, CLOUD 15 %
  purple_3: [0x231a44, 0x6d6492, 0x817ba9, 0x8c76ac, 0x8486c2, 0x8390c7, 0x9390c2, 0xa18dc5, 0x8b97ca, 0xb193c2, 0xbc9ac9, 0xb89fcc, 0xadafe4, 0xb2b3e5], // the sky 84 %
  purple_4: [0x1c2458, 0x25357e, 0x555790, 0x685a93, 0x436bbd, 0x636ab3, 0x7271b4, 0x7c7fc0, 0x5f86d0, 0x9581bd, 0x6892d8, 0x7997db, 0x93a7e4, 0x83b3ea], // the sky 98 %
  pink: [0x5a2f3e, 0x96818d, 0xc6a9ca, 0xd2b0cd, 0xdcbddf, 0xddc3ce, 0xe2c2e0, 0xe9c3d6, 0xecccd2, 0xedcae4, 0xf4cadb, 0xf9cfce, 0xfed5e0], // the sky 71 %, paints in no ramp by name 14 %, CLOUD 11 %
  orange: [0x8c4a3c, 0xbd7436, 0xe3a23c, 0xf7cb5c, 0xffdbc8, 0xfbddd0, 0xf8e2d6, 0xffe89a, 0xffe8c4, 0xffefcb, 0xfef0d9, 0xfff8d7], // the sky 67 %, CLOUD 33 %
};
/** the whole palette: env.palette = PALETTE, or registerPalette(name, PALETTE) */
export const PALETTE = [...new Set([...Object.values(KEPT), ...Object.values(FITTED)].flat())];
