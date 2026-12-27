// C. GOLD LEAF. A page of an old book that stands up like a paper stage: gold ground, ink line, flat colour, no sun anywhere.
import { layerStack, hash2, mixHex } from '../engine/pixelcore.js';
import { Canvas, clamp } from '../art/canvas.js'; import { angelC, INK } from '../art/angel_c.js'; import { ghost } from '../art/ghost.js'; import { drawLines, widthOf } from '../art/text.js';
const LEAF = [0x9c6418, 0xb87c20, 0xd09830, 0xe2b044, 0xf0c662, 0xfadc8c], LAPIS = [0x101c58, 0x1c3080, 0x2c4ca8, 0x5078cc, 0x94b4ec, 0xd4e4fc], IVORY = [0xc8a47c, 0xe6d0aa, 0xf6e8cc, 0xfffaec], CL = [0x8c3c4c, 0xdc8478, 0xf0ac98, 0xf8ccb8, 0xfce8d8, 0xffffff], RED = [0x7c1c28, 0xb8302c, 0xdc5038], GREEN = [0x0c3434, 0x14504a, 0x1e7060, 0x46a07c, 0x8ccc98];
export const BLUE = [0x1c3080, 0x2c4ca8, 0x4c7cd0, 0x74a4e8, 0xa4ccf8, 0xd0e8ff, 0xffffff];
export function create({ W, H }) {
  const AX = 160, AY = 170, FLOOR = 304, stack = layerStack({ planes: 3, near: 1, sky: true, haze: { color: 0xfff0e0, to: 0.1 } }), Zs = Object.fromEntries(stack.planes.map((p) => [p.name, p.z]));
  const angel = new Canvas(W, H), gh = new Canvas(W, H);
  const lay = (L, C, z, behind) => { const off = Math.round((L.w - W) / 2);
    if (behind) { const o2 = Math.round((behind.w - W) / 2); behind.brush({ mat: { unlit: true }, ztest: false }); C.runs((x, y, w) => { for (let i = 0; i < w; i++) { const X = x + i + 3, Y = y + 4; if (C.get(X, Y) >= 0) continue; const b = behind.colorAt(X + o2, Y); if (behind.has(X + o2, Y)) behind.tint(X + o2, Y, mixHex(b, 0x5a1c30, 0.34)); } }); behind.brush({ ztest: true }); }
    L.brush({ z, mat: { unlit: true } }); C.runs((x, y, w, c) => L.rect(x + off, y, w, 1, c)); };
  /** a cloud as old painters draw one: a scallop in rings, white to rose */
  const scallop = (C, x, y, r) => { for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) { const d = Math.hypot(i, j); if (d > r + 0.6) continue; C.put(x + i, y + j, d > r - 0.5 ? CL[0] : d > r - 3.4 ? CL[5] : d > r - 6 ? CL[4] : d > r - 8.6 ? CL[3] : d > r - 11 ? CL[2] : CL[1]); } };
  const tree = (C, x, y) => {
    for (let k = 0; k < 74; k++) { const w = 3 + (k < 8 ? (8 - k) >> 1 : 0), cx = Math.round(x + Math.sin(k * 0.09) * 3); for (let i = -w; i <= w; i++) C.put(cx + i, y - k, Math.abs(i) >= w - 0.5 ? INK : i < -1 ? 0xb87848 : i > 1 ? 0x6c3428 : 0x8c4c34); }
    for (const [a, b, r] of [[0, -92, 25], [-19, -78, 17], [19, -80, 17], [0, -112, 17]]) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j) + (hash2(i >> 2, j >> 2, 5) - 0.5) * 3; if (d < r) C.put(x + a + i, y + b + j, d > r - 1.4 ? GREEN[0] : GREEN[1]); }
    for (let k = 0; k < 150; k++) { const a = hash2(k, 1, 4) * 6.28, r = Math.sqrt(hash2(k, 2, 4)) * 33, px = Math.round(x + Math.cos(a) * r), py = Math.round(y - 92 + Math.sin(a) * r * 0.98); if (C.get(px, py) !== GREEN[1] && C.get(px, py) !== GREEN[2]) continue; const u = k % 3 ? GREEN[2] : GREEN[3]; for (const [i, j] of [[0, 0], [1, 0], [2, 0], [1, -1], [0, 1]]) if (C.get(px + i, py + j) > 0 && C.get(px + i, py + j) !== GREEN[0]) C.put(px + i, py + j, u); }
    for (const [i, j] of [[-20, -76], [-4, -100], [14, -84], [4, -118], [22, -74], [-10, -84], [8, -68]]) { for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const d = Math.hypot(a, b); if (d < 3.5) C.put(x + i + a, y + j + b, d > 2.6 ? INK : a + b < -1 ? 0xffe48c : 0xe88c2c); } }
  };
  const stages = [{ name: 'leaf', paint(ctx) {
    const S = ctx.layers.sky, off = Math.round((S.w - W) / 2); S.brush({ mat: { unlit: true } });
    for (let y = 0; y < H; y++) for (let x = 0; x < S.w; x++) { const X = x - off, a = (((X + y) % 24) + 24) % 24, b = (((X - y) % 24) + 24) % 24, line = a === 0 || b === 0, ux = a - 12, uy = b - 12, dot = Math.abs(ux) + Math.abs(uy), sheet = hash2(Math.floor(X / 54), Math.floor((y + 20) / 54), 3);
      let t = 4.2 - Math.hypot(X - AX, y - AY) / 88 + (sheet - 0.5) * 0.16; t = Math.floor(t + 0.5); if (line) t -= 1; else if (dot < 2) t += 2; else if (dot < 7 && (ux === 0 || uy === 0)) t += 1; S.put(x, y, LEAF[clamp(t, 0, 5)]); }
  } }, { name: 'clouds', paint(ctx) {
    const c3 = new Canvas(W, H), c2 = new Canvas(W, H);
    for (const [y, r, st, o] of [[262, 13, 21, 4], [276, 15, 24, -6], [292, 16, 26, 7]]) for (let x = o - 20; x < W + 30; x += st) { const e = Math.abs(x - 126) / 135; scallop(c3, x, Math.round(y - e * e * 44 + hash2(x, y) * 4), r); }
    c3.runs((x, y, w, c) => 0); lay(ctx.layers.bg3, c3, Zs.bg3, ctx.layers.sky);
    for (const [y, r, st, o] of [[300, 14, 23, 0], [313, 15, 25, 12]]) for (let x = o - 20; x < W + 30; x += st) scallop(c2, x, Math.round(y - Math.max(0, (x - 190) / 6)), r);
    lay(ctx.layers.bg2, c2, Zs.bg2, ctx.layers.bg3);
  } }, { name: 'terrace', paint(ctx) {
    const C = new Canvas(W, H), hor = 226;
    for (let y = FLOOR; y < H; y++) for (let x = 0; x < W; x++) { const z = 3400 / (y - hor), u = ((x - 120) * z) / 46 / 14, v = z / 4.3, iu = Math.floor(u), iv = Math.floor(v), fu = u - iu, fv = v - iv, lineU = Math.min(fu, 1 - fu) * 14 * 46 / z, odd = (iu + iv) & 1, d = Math.abs(fu - 0.5) + Math.abs(fv - 0.5);
      let c = odd ? 0xf0dcb8 : 0xe0c498; if (d < 0.17) c = odd ? 0xc85c44 : 0x2e7c68; else if (odd && d < 0.5 && d > 0.43) c = 0xe0c498; if (lineU < 0.6 || fv < 0.05) c = 0xb88c64; C.put(x, y, y < FLOOR + 1 ? INK : c); }
    for (let x = 0; x < W; x++) for (let j = 1; j < 7; j++) C.put(x, FLOOR - 1 + j, j === 6 ? INK : j < 3 ? IVORY[3] : (x % 14 < 7) === j < 5 ? RED[1] : LEAF[4]);
    lay(ctx.layers.surface, C, 0.44, ctx.layers.bg2);
    const T = new Canvas(W, H); tree(T, 14, 322); lay(ctx.layers.surface, T, 0.42, null);
  } }, { name: 'meadow', paint(ctx) {
    const C = new Canvas(W, H);
    for (let x = 0; x < W; x++) { const top = Math.round(424 + 14 * Math.abs(Math.sin(x * 0.031 + 1)) - 12 * Math.sin(x * 0.0116) + ((x >> 1) % 3) * 2 - (x % 7 === 0 ? 3 : 0)); for (let y = top; y < H; y++) C.put(x, y, y < top + 1 ? INK : GREEN[y < top + 3 ? 2 : 0]); }
    for (let k = 0; k < 130; k++) { const x = Math.floor(hash2(k, 1, 9) * W), y = 440 + Math.floor(hash2(k, 2, 9) * 42), g = GREEN[2 + (k % 2)]; for (const [i, j] of [[0, 0], [-1, -1], [1, -1], [-2, -2], [2, -2], [0, -1], [0, -2]]) if (C.get(x + i, y + j) >= 0) C.put(x + i, y + j, g); }
    for (let k = 0; k < 30; k++) { const x = 6 + Math.floor(((k * 0.618) % 1) * 258), y = 436 + Math.floor(hash2(k, 4, 9) * 40), c = [RED[2], 0xffffff, 0xf0c662, LAPIS[4]][k % 4]; for (const [i, j] of [[0, -2], [0, 2], [-2, 0], [2, 0], [-1, -1], [1, 1], [-1, 1], [1, -1], [0, -1], [0, 1], [-1, 0], [1, 0], [2, 1], [-2, -1], [1, -2], [-1, 2]]) C.put(x + i, y + j, c); C.put(x, y, c === 0xf0c662 ? RED[1] : LEAF[4]); }
    lay(ctx.layers.fore, C, 0.14, ctx.layers.surface);
  } }];
  const env = stack.apply({ ambient: { near: [1, 1, 1], far: [1, 1, 1] }, sun: { enabled: false }, fog: { density: 0 }, bloom: { enabled: false }, grade: { shoulder: 0.99 } });
  return { layers: stack.layers, depth: stack.depth, stages, env, boxes: [{ name: 'angel', x: 70, y: 90, w: 190, h: 170, hero: true }, { name: 'ghost', x: 30, y: 230, w: 70, h: 90 }],
    render(r) {
      angel.clear(); angelC(angel, { cx: AX, cy: AY, look: [-6, 4], reflect: [0x2c4ca8, 0x74a4e8] });
      gh.clear(); ghost(gh, { x: 72, y: 262, s: 1.4, turn: 1, up: 0.8, mouth: 'flat', BLUE, WARM: null, INK, light: [0.8, -0.7], hands: [[-9, 6], [11, -1]] }); gh.outline(INK, (x, y) => y < 310);
      const fx = r.fx; fx.style({ blend: 'alpha', lit: false, gain: 1, z: 0.6 });
      fx.style({ blend: 'add' }); fx.glow(AX, AY, 120, 0xffc060, 0.42, 1.5); fx.style({ blend: 'alpha' });
      angel.runs((x, y, w) => fx.rect(x + 4, y + 6, w, 1, 0x5a1c30, 0.34)); fx.style({ z: 0.3 });
      angel.runs((x, y, w, c) => fx.rect(x, y, w, 1, c, 1));
      for (let k = 0; k < 3; k++) fx.rect(56 + k * 3, 325 + k, 36 - k * 6, 1, 0x6c3c34, 0.4);
      gh.runs((x, y, w, c, a) => fx.rect(x, y, w, 1, c, Math.min(1, a * 1.2)));
    },
    ui(ui) {
      const L = ['How could I desire', 'more than this?'], w = Math.max(...L.map(widthOf)) + 26, x = 135 - (w >> 1), y = 38, h = 40, R = (a, b, c, d, e) => ui.rect(a, b, c, d, e);
      R(x + 3, y + 4, w, h, 0x7a4a18); for (const s of [0, 1]) { const X = s ? x + w - 4 : x - 8; R(X, y + 5, 12, h, INK); R(X + 1, y + 6, 10, h - 2, IVORY[0]); R(X + 1, y + 6, 10, 2, IVORY[1]); }
      R(x, y, w, h, INK); R(x + 1, y + 1, w - 2, h - 2, IVORY[2]); R(x + 1, y + 1, w - 2, 2, IVORY[3]); R(x + 1, y + h - 3, w - 2, 2, IVORY[1]);
      drawLines(R, L, 135, y + 17, { color: 0x1c3c9c, lead: 15 });
    },
  };
}
