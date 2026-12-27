// @ts-check
// WHAT RAIN SOUNDS LIKE. ?dir=a|b|c picks the art direction; a direction is dirs/<x>.js. Hand-drawn px (art/) in pixelcore's lit layers.
import { createApp, setFrame, setStyle, withUrlEnv, bakeScene, registerPalette, buildPalette } from './engine/pixelcore.js';
const Q = new URLSearchParams(globalThis.location?.search ?? ''), dir = Q.get('dir') ?? 'a', W = 270, H = 480;
setFrame(W, H); setStyle({ seed: 7 });
const D = await import(`./dirs/${dir}.js`).then((m) => m.create({ W, H, Q }));
let env = D.env; const FIT = Q.get('raw') === '1' || D.palette === false ? null : await import(`./dirs/palette_${dir}.js`).then((m) => m.PALETTE).catch(() => null);   // tone.mjs fit --params "dir=a&raw=1"
if (FIT) { registerPalette('look', FIT); env = { ...env, palette: 'look', grade: { ...env.grade, dither: 0.05, ditherFar: 0.05 } }; }
const ENV = withUrlEnv(env), TEXT = Q.get('text') !== '0', SAFE = Q.get('safe') === '1';
/** @param {any} app */
const scene = (app) => { let t = 0; return {
  camera: { x: 0, y: 0 },
  enter() { const baked = bakeScene({ layers: D.layers, stages: D.stages, view: [W, H], size: [W, H], seed: 7 }); app.renderer.setEnvironment(ENV); if (FIT) app.renderer.preloadPalette('look'); app.setLayers(baked); D.enter?.(app, baked); },
  update() { t += 1 / 60; }, time(/** @type {number} */ s) { t = s; },
  render(/** @type {any} */ r) { D.render(r, t); },
  drawUi(/** @type {any} */ ui) {
    if (TEXT) D.ui?.(ui, t);
    if (SAFE) { ui.rect(0, 0, W, 38, 0xff0000, 0.3); ui.rect(0, 382, W, 98, 0xff0000, 0.3); ui.rect(232, 200, 38, 182, 0xff0000, 0.3); }   // the Shorts interface, for checks
  },
  boxes: () => D.boxes ?? [],
}; };
const app = await createApp({ canvas: /** @type {HTMLCanvasElement} */ (document.getElementById('view')), width: W, height: H, seed: 7,
  rendererOptions: { depth: D.depth }, scenes: { main: scene }, initial: 'main' });
app.start();
