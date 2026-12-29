// A small 3D stage for pixel art: spheres, triangles and marks in world space, one z-buffer, light computed per px and
// snapped to a material's ramp. x right, y up, z away from the first camera. No textures, no scaling: every frame is drawn at 270 x 480.
import { clamp, hash, mix } from './canvas.js';
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export class Stage {
  constructor(W, H) { this.W = W; this.H = H; this.c = new Int32Array(W * H); this.z = new Float32Array(W * H); this.light = { lamp: [0, 20, 24], glow: 1, reach: 26, day: 1, dir: norm([0.25, 0.8, 0.45]), haze: 0xf09a64, near: 60, far: 300, most: 0.5 }; }
  /** cam: { p, at | yaw, pitch, f, cx, cy, roll } */
  look(cam) {
    const { W, H } = this; this.p = cam.p; this.f = cam.f ?? 300; this.cx = cam.cx ?? W / 2; this.cy = cam.cy ?? H / 2;
    const F = cam.at ? norm(sub(cam.at, cam.p)) : [Math.sin(cam.yaw) * Math.cos(cam.pitch), Math.sin(cam.pitch), Math.cos(cam.yaw) * Math.cos(cam.pitch)];
    let R = norm([F[2], 0, -F[0]]), U = cross(F, R); if (cam.roll) { const c = Math.cos(cam.roll), s = Math.sin(cam.roll), r = R; R = [r[0] * c + U[0] * s, r[1] * c + U[1] * s, r[2] * c + U[2] * s]; U = cross(F, R); }
    this.F = F; this.R = R; this.U = U; this.z.fill(1e9);
  }
  project(P) { const d = sub(P, this.p), Z = dot(d, this.F), k = this.f / Math.max(0.01, Z); return [this.cx + dot(d, this.R) * k, this.cy - dot(d, this.U) * k, Z, k]; }
  /** direction of the ray through a px: for the sky */
  ray(x, y) { const a = (x + 0.5 - this.cx) / this.f, b = (this.cy - y - 0.5) / this.f, { F, R, U } = this; return norm([F[0] + R[0] * a + U[0] * b, F[1] + R[1] * a + U[1] * b, F[2] + R[2] * a + U[2] * b]); }
  /** the light on a point, 0..1 and over */
  lit(px, py, pz, nx, ny, nz, m) {
    const L = this.light, dx = L.lamp[0] - px, dy = L.lamp[1] - py, dz = L.lamp[2] - pz, d = Math.hypot(dx, dy, dz) || 1, wrap = m.wrap ?? 0.35;
    const a = Math.max(0, (nx * dx + ny * dy + nz * dz) / d * (1 - wrap) + wrap), q = d / L.reach;
    const s = nx * L.dir[0] + ny * L.dir[1] + nz * L.dir[2];
    return (m.amb ?? 0.12) * (0.45 + 0.55 * L.day) + (m.lamp ?? 1) * L.glow * 1.05 * a / (1 + q * q * q) + (m.day ?? 0.5) * L.day * Math.max(0, s * 0.75 + 0.25);
  }
  tone(m, t, Z) {
    const R = m.ramp, c = R[clamp(Math.round(t), 0, R.length - 1)], L = this.light; if (Z <= L.near || m.clear) return c;
    const h = Math.floor(clamp((Z - L.near) / (L.far - L.near), 0, 1) ** 0.75 * 7) / 7 * L.most; return h ? mix(c, L.haze, h) : c;
  }
  put(x, y, Z, c) { if (x < 0 || y < 0 || x >= this.W || y >= this.H) return; const i = y * this.W + x; if (Z < this.z[i]) { this.z[i] = Z; this.c[i] = c; } }
  blend(x, y, Z, c, a, solid = false) { if (x < 0 || y < 0 || x >= this.W || y >= this.H) return; const i = y * this.W + x; if (Z < this.z[i]) { this.c[i] = mix(this.c[i], c, a); if (solid) this.z[i] = Z; } }
  /** a ball. o: { group: [nx,ny,nz] the form it belongs to, own: share of its own normal, off: tone offset, leaf: broken into leaves, seed, squash } */
  ball(P, r, m, o = {}) {
    const [sx, sy, Z, k] = this.project(P), R = r * k; if (Z < 0.6 || R < 0.6) return; const { W, H, R: rr, U, F } = this, sq = o.squash ?? 1;
    const x0 = Math.max(0, Math.floor(sx - R - 1)), x1 = Math.min(W - 1, Math.ceil(sx + R + 1)), y0 = Math.max(0, Math.floor(sy - R * sq - 1)), y1 = Math.min(H - 1, Math.ceil(sy + R * sq + 1)); if (x0 > x1 || y0 > y1) return;
    const own = o.own ?? 1, g = o.group, n = m.ramp.length - 1, sd = o.seed ?? 0, leaf = o.leaf, ls = leaf ? Math.max(2, Math.min(5, Math.round(k * 0.32))) : 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * W + x; let vx = (x + 0.5 - sx) / R, vy = -(y + 0.5 - sy) / (R * sq), q = vx * vx + vy * vy; if (Z - r > this.z[i]) continue; let h = 0;
      if (leaf) { const a = Math.floor((x - Math.round(sx)) / ls + ((Math.floor((y - Math.round(sy)) / ls) & 1) ? 0.5 : 0)), b = Math.floor((y - Math.round(sy)) / ls); h = hash(a, b, sd); if (q > 0.5 + h * 0.62) continue; if (q > 1) q = 1; } else if (q > 1) continue;
      const vz = -Math.sqrt(1 - q), D = Z + vz * r; if (D >= this.z[i]) continue;
      let nx = vx * rr[0] + vy * U[0] + vz * F[0], ny = vx * rr[1] + vy * U[1] + vz * F[1], nz = vx * rr[2] + vy * U[2] + vz * F[2]; const px = P[0] + nx * r, py = P[1] + ny * r, pz = P[2] + nz * r;
      if (g) { nx = nx * own + g[0] * (1 - own); ny = ny * own + g[1] * (1 - own); nz = nz * own + g[2] * (1 - own); }
      let t = this.lit(px, py, pz, nx, ny, nz, m) * n + (o.off ?? 0); if (leaf) t += (h - 0.5) * (m.rough ?? 1.7);
      const M = o.paint?.(px, py, pz) || m; this.z[i] = D; this.c[i] = this.tone(M, t, D);
    }
  }
  /** a triangle; m.tex(P, N, x, y) adds tone, returns null for a hole, or { c } for a colour of its own */
  tri(A, B, C, m, N) {
    const a = this.project(A), b = this.project(B), c = this.project(C); if (a[2] < 0.8 || b[2] < 0.8 || c[2] < 0.8) return; const { W, H } = this;
    N ??= norm(cross(sub(B, A), sub(C, A))); const mid = sub(A, this.p); if (!m.keep && dot(N, mid) > 0) { if (m.cull) return; N = [-N[0], -N[1], -N[2]]; }
    const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(W - 1, Math.ceil(Math.max(a[0], b[0], c[0]))), y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(H - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
    const ar = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (Math.abs(ar) < 1e-6) return; const n = m.ramp.length - 1, ia = 1 / a[2], ib = 1 / b[2], ic = 1 / c[2];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5, py = y + 0.5, wc = ((b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0])) / ar, wb = ((px - a[0]) * (c[1] - a[1]) - (py - a[1]) * (c[0] - a[0])) / ar, wa = 1 - wb - wc; if (wa < -1e-4 || wb < -1e-4 || wc < -1e-4) continue;
      const Z = 1 / (wa * ia + wb * ib + wc * ic), i = y * W + x; if (Z >= this.z[i]) continue; const qa = wa * ia * Z, qb = wb * ib * Z, qc = wc * ic * Z;
      const X = A[0] * qa + B[0] * qb + C[0] * qc, Y = A[1] * qa + B[1] * qb + C[1] * qc, V = A[2] * qa + B[2] * qb + C[2] * qc, e = m.tex ? m.tex(X, Y, V, N, Z) : 0; if (e === null) continue; if (e.c !== undefined) { this.z[i] = Z; this.c[i] = e.c; continue; }
      this.z[i] = Z; this.c[i] = this.tone(m, this.lit(X, Y, V, N[0], N[1], N[2], m) * n + e, Z);
    }
  }
  quad(A, B, C, D, m, N) { this.tri(A, B, C, m, N); this.tri(A, C, D, m, N); }
  /** a tapered limb as a row of balls */
  limb(A, B, ra, rb, m, o) { const d = Math.hypot(...sub(B, A)), n = Math.max(2, Math.ceil(d / (Math.min(ra, rb) * 0.45 + 0.05))); for (let i = 0; i <= n; i++) { const t = i / n; this.ball([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t], ra + (rb - ra) * t, m, o); } }
  /** light added on top: falls off from a place on the picture, only on what lies behind depth `from` (what is nearer keeps `front` of it) */
  glow(x, y, r, color, k, { from = 0, front = 0, steps = 14, squash = 1 } = {}) {
    const { W, H } = this, cr = (color >> 16) & 255, cg = (color >> 8) & 255, cb = color & 255;
    for (let j = Math.max(0, Math.floor(y - r)); j < Math.min(H, y + r); j++) for (let i = Math.max(0, Math.floor(x - r)); i < Math.min(W, x + r); i++) { const d = Math.hypot(i + 0.5 - x, (j + 0.5 - y) / squash) / r; if (d >= 1) continue; const q = j * W + i, w = Math.round((1 - d) ** 1.7 * steps) / steps * k * (this.z[q] > from ? 1 : front); if (w <= 0) continue; const c = this.c[q]; this.c[q] = (Math.min(255, ((c >> 16) & 255) + cr * w) << 16) | (Math.min(255, ((c >> 8) & 255) + cg * w) << 8) | Math.min(255, (c & 255) + cb * w); }
  }
  /** a darker px wherever something nearer stands in front: keeps small figures readable against a busy room */
  contour(k = 0.5, gap = 0.55, far = 1e9, ink = 0x1a1030) {
    const { W, H, z, c } = this, hit = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x, d = z[i] - gap; const n = Math.min(z[i - 1], z[i + 1], z[i - W], z[i + W]); if (n < d && n < far) hit.push(i); }
    for (const i of hit) c[i] = mix(c[i], ink, k);
  }
  /** copy a character's canvas onto the stage at one depth */
  stamp(C, Z) { C.runs((x, y, w, c, a) => { for (let i = 0; i < w; i++) a >= 1 ? this.put(x + i, y, Z, c) : this.blend(x + i, y, Z, c, a, a > 0.4); }); }
}
