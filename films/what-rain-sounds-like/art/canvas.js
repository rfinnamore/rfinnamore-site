// A small colour + alpha canvas the characters are drawn on, px by px. It is copied into a lit layer or into r.fx.
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const hash = (a, b = 0, c = 0) => { let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const mix = (a, b, t) => { const f = (s) => Math.round(lerp((a >> s) & 255, (b >> s) & 255, t)); return (f(16) << 16) | (f(8) << 8) | f(0); };
export class Canvas {
  constructor(w, h) { this.w = w; this.h = h; this.c = new Int32Array(w * h).fill(-1); this.a = new Float32Array(w * h); this.e = new Uint8Array(w * h); this.emis = 0; }
  clear() { this.c.fill(-1); this.a.fill(0); this.e.fill(0); }
  put(x, y, c, a = 1) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = y * this.w + x; this.c[i] = c; this.a[i] = a; this.e[i] = this.emis; }
  get(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? -1 : this.c[y * this.w + x]; }
  /** visit runs of equal colour and alpha: fn(x, y, w, c, a, e) */
  runs(fn) { const { w, h, c, a, e } = this; for (let y = 0; y < h; y++) for (let x = 0; x < w;) { const i = y * w + x; if (c[i] < 0) { x++; continue; } let n = 1; while (x + n < w && c[i + n] === c[i] && a[i + n] === a[i] && e[i + n] === e[i]) n++; fn(x, y, n, c[i], a[i], e[i]); x += n; } }
  /** dark line round everything drawn */
  outline(color, where = () => true) { const { w, h, c } = this, m = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (c[y * w + x] < 0 && (this.get(x - 1, y) >= 0 || this.get(x + 1, y) >= 0 || this.get(x, y - 1) >= 0 || this.get(x, y + 1) >= 0) && where(x, y)) m.push(x, y); for (let i = 0; i < m.length; i += 2) this.put(m[i], m[i + 1], color); }
}
/** a ramp step, clamped */
export const step = (ramp, t) => ramp[clamp(Math.round(t), 0, ramp.length - 1)];
