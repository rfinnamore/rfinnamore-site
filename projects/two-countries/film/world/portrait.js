// The thumbnail's face, drawn by code: one frightened head, half of it Asta (Ostrel) and half Cora (Calder), split by the border.
// A height map of skull, brow, nose, cheeks and lips is lit from each half's own side and cut to a few tones, so it sits with the film's pixels.
const mix = (a, b, k) => a + (b - a) * k, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), g = (x, y, cx, cy, rx, ry) => Math.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2));
const curve = (K) => (v) => { if (v <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (v <= K[i][0]) { const [a, p] = K[i - 1], [b, q] = K[i], k = (v - a) / (b - a); return mix(p, q, k * k * (3 - 2 * k) * .5 + k * .5); } return K[K.length - 1][1]; };
const FACE = curve([[-100, 0], [-97, 22], [-90, 38], [-76, 53], [-50, 63], [-14, 66], [14, 63], [30, 58], [48, 50], [66, 40], [80, 29], [89, 17], [94, 0]]);
const HAIR = curve([[-116, 0], [-113, 26], [-104, 46], [-88, 64], [-60, 78], [-20, 84], [30, 86], [80, 92], [130, 98]]);
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const noise = (x, s) => { const i = Math.floor(x), f = x - i, h = (n) => { const q = Math.sin(n * 127.1 + s * 311.7) * 43758.5453; return q - Math.floor(q); }; return mix(h(i), h(i + 1), f * f * (3 - 2 * f)); };
const SIDE = {
  O: { skin: [0x4a2420, 0x7c4234, 0xac6a4e, 0xd09070, 0xecb890, 0xfcdcb4], hair: [0x5c3c14, 0x8c6420, 0xbc9030, 0xe4bc50, 0xfce08c], top: [0x0c3440, 0x14505c, 0x1f7078, 0x309490, 0x50b8a8], iris: [0x145c64, 0x38b0a8], brow: 0x6c4818, lip: [0x74302c, 0xb0584c] },
  C: { skin: [0x28120e, 0x4c2418, 0x783e26, 0xa25e38, 0xc88450, 0xe8ac74], hair: [0x0c080c, 0x1c1214, 0x30201e, 0x4c342c, 0x745040], top: [0x480c14, 0x70141c, 0x9c2024, 0xc83830, 0xe86444], iris: [0x4c2010, 0xb8642c], brow: 0x140c0c, lip: [0x481818, 0x88382c] },
};
/** the head's height above the picture at u (sideways, from the middle) and v (down, from the bridge of the nose) */
const skull = (u, v) => { const a = Math.abs(u), w = FACE(v), d = w > 0 ? Math.sqrt(Math.max(0, 1 - (a / w) ** 2)) : 0;
  return 46 * d ** .8 * (1 - .22 * (v / 100) ** 2) + 15 * g(a, v, 0, 12, 7, 22) + 9 * g(a, v, 0, 29, 9, 8) + 6 * g(a, v, 11, 31, 5, 5) + 8 * g(a, v, 25, -19, 22, 8) - 11 * g(a, v, 27, 0, 17, 11) + 8 * g(a, v, 41, 17, 13, 8) - 12 * g(a, v, 38, 46, 13, 19) + 5 * g(a, v, 0, 53, 15, 4) + 6 * g(a, v, 0, 67, 13, 5) - 4 * g(a, v, 0, 74, 14, 3) + 7 * g(a, v, 0, 83, 13, 8) - 5 * g(a, v, 20, 44, 4, 12); };
/** paints it into a list of runs [x, y, length, colour]. k: size, (cx, cy): the bridge of the nose, wide: how far the eyes stand open */
export function portrait({ cx = 240, cy = 92, k = 1, W = 480, H = 270, wide = 1.15, line = true } = {}) {
  const P = new Int32Array(W * H).fill(-1), put = (x, y, c) => { if (x >= 0 && y >= 0 && x < W && y < H) P[y * W + x] = c; };
  const tone = (T, l, x, y) => T[cl(Math.floor(l * T.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - .5) * .28), 0, T.length - 1)];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = (x + .5 - cx) / k, v = (y + .5 - cy) / k, a = Math.abs(u), S = SIDE[u < 0 ? 'O' : 'C'];
    // shoulders, then the neck, then the hair behind, then the face, then the hair before it
    const sh = 104 + 24 * (a / 120) ** 2 + 70 * Math.max(0, (a - 104) / 40) ** 2; if (v > sh) { const f = noise(a * .09 + v * .02, 3); put(x, y, tone(S.top, .32 + .5 * (a / 130) * (1 - (v - sh) / 160) + (f - .5) * .4, x, y)); }
    const hw = HAIR(v) + 3 * (noise(v * .12, u < 0 ? 1 : 2) - .5), low = 128 + 14 * noise(a * .22, 5); if (a < hw && v < low && v > -116) { const s = noise(a * .42 + v * .05, u < 0 ? 7 : 8), r = 1 - Math.abs(a / hw - .72) * 1.6; put(x, y, tone(S.hair, .1 + .34 * r + .42 * (s - .35), x, y)); }
    if (a < 27 + Math.max(0, v - 92) * .5 && v > 60 && v < 112) put(x, y, tone(S.skin, .12 + .3 * (a / 30) + (v > 98 ? .1 : 0), x, y));
    const w = FACE(v); if (a < w && v > -97 && v < 94) {
      const e = 1.2, zx = (skull(a + e, v) - skull(Math.max(0, a - e), v)) / (2 * e), zy = (skull(u, v + e) - skull(u, v - e)) / (2 * e), n = 1 / Math.hypot(zx, zy, 1);
      const l = .12 + .86 * Math.max(0, (-zx * .48 - zy * .42 + .74) * n) - .1 * g(a, v, 0, 0, 10, 90);
      let q = l - .26 * g(a, v, 27, 11, 15, 5) - .12 * g(a, v, 27, -9, 17, 5); if (v > 84) q -= (v - 84) * .03; if (v < -50) q -= (-50 - v) * .006;
      for (const [n, h] of [[-52, 24], [-60, 19]]) q -= .2 * g(a, v, 0, n + 3 * (a / h) ** 2, h, 1.3); // a frightened forehead
      put(x, y, tone(S.skin, cl(q, 0, .999), x, y)); }
    // the fringe: parted in the middle, falling to the cheeks
    const part = -72 + 58 * Math.min(1, a / 62) ** 1.7, side = a > 58 - 8 * cl((v + 20) / 70) + 3 * noise(v * .14, 4); if (v > -116 && a < hw && (v < part + 5 * (noise(a * .5, 9) - .5) || (side && v < 104))) { const s = noise(a * .5 - v * .035, u < 0 ? 17 : 18), r = 1 - Math.abs((v + 92) / 60 + a * .008) * .8; put(x, y, tone(S.hair, .2 + .36 * cl(r) + .5 * (s - .4), x, y)); }
  }
  // eyes, brows, nose and mouth: drawn, not lit
  for (const m of [-1, 1]) { const S = SIDE[m < 0 ? 'O' : 'C'], X = (u) => cx + m * u * k, each = (u0, u1, v0, v1, f) => { for (let y = Math.floor(cy + v0 * k); y <= cy + v1 * k; y++) for (let x = Math.floor(Math.min(X(u0), X(u1))); x <= Math.max(X(u0), X(u1)); x++) { const u = (x + .5 - cx) * m / k, v = (y + .5 - cy) / k; if (u < 0) continue; const c = f(u, v, x, y); if (c !== undefined) put(x, y, c); } };
    each(8, 48, -20, 18, (u, v) => { const t = (u - 27) / 17; if (Math.abs(t) > 1) return; const top = -10.5 * wide * (1 - Math.abs(t) ** 2.3) + 1.5 * t - 0, bot = 8.5 * wide * (1 - Math.abs(t) ** 2) + 1.5 * t; if (v < top - 3.2 || v > bot + 1.6) return; if (v < top) return S.skin[0]; if (v > bot) return S.skin[1];
      const d = Math.hypot(u - 26, v + .4); if (Math.hypot(u - 26 + m * 3.4, v + 4) < 2.5) return 0xffffff; if (d < 3.9) return 0x08060a; if (d < 8.2) return d > 7 ? S.iris[0] : v > 1 ? S.iris[1] : S.iris[0]; return v < top + 2.6 ? 0xb0a8a8 : Math.abs(t) > .8 ? 0xd0c0b8 : 0xf8f4ec; });
    each(6, 52, -46, -14, (u, v) => { const t = (u - 9) / 40; if (t < 0 || t > 1) return; const mid = -37 + 19 * t ** .9 - 3 * Math.sin(t * 3.1), h = 4.6 * (1 - t) ** .5 + 1.2; if (Math.abs(v - mid) < h) return S.brow; });
    each(0, 16, 26, 40, (u, v) => { if (((u - 7.5) / 4) ** 2 + ((v - 35) / 2) ** 2 < 1) return S.skin[0]; });
    each(0, 26, 46, 76, (u, v) => { const t = u / 21; if (t > 1) return; const mid = 58 + 7 * t ** 2, op = 5.5 * (1 - t ** 2), up = 5.2 * (1 - t ** 1.6) * (1 - .28 * g(u, 0, 0, 0, 3, 1)), lo = 7 * (1 - t ** 1.8); if (v > mid - op * .5 && v < mid + op * .7 + .8) return v < mid - op * .5 + 2.4 && t < .62 ? 0xe8dcd0 : 0x1c080c; if (v <= mid - op * .5 && v > mid - op * .5 - up) return S.lip[0]; if (v >= mid + op * .7 && v < mid + op * .7 + lo) return S.lip[1]; });
  }
  // two rings round it all, dark then pale, so that it stands off any ground
  const src = P.slice(), near = (x, y, r) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const X = x + i, Y = y + j; if (i * i + j * j <= r * r + 1 && X >= 0 && Y >= 0 && X < W && Y < H && src[Y * W + X] >= 0) return true; } return false; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (src[y * W + x] < 0) { if (near(x, y, 2)) P[y * W + x] = 0x14101c; else if (near(x, y, 4)) P[y * W + x] = 0xf8ecd0; }
  if (line) crack(H, (x, y, c) => put(cx + x, y, c));
  const runs = []; for (let y = 0; y < H; y++) for (let x = 0; x < W;) { const c = P[y * W + x]; let n = 1; while (x + n < W && P[y * W + x + n] === c) n++; if (c >= 0) runs.push([x, y, n, c]); x += n; } return runs;
}
/** the border as a red crack down the picture */
export function crack(H, put) { for (let y = 0; y < H; y++) { const q = (y / 13) % 2, z = Math.round((q < 1 ? q : 2 - q) * 7 - 3.5); for (let i = -4; i <= 4; i++) { const a = Math.abs(i); put(z + i, y, a > 3 ? 0x500c10 : a > 1 ? 0xf03828 : 0xfff0d0); } } }
