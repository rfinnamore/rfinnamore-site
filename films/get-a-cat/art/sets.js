// The places. Home: a floating slab of world with a house cut open on it. The village: the same slab after ten people moved in. The Nether.
import { hash } from './canvas.js'; import { World, Node, cube, plain, M, mat, puff } from './blocks.js'; import { C } from './cast.js';
const { floor, sin, cos, abs, PI } = Math;
/** ground from x0..x1, z0..z1, with its layers showing at the cut */
export function ground(w, x0, x1, z0, z1, { top = 'grass', under = ['dirt', 'dirt', 'stone', 'deep', 'deep'], ragged = 1 } = {}) {
  for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { w.set(x, -1, z, top); const edge = Math.min(x - x0, x1 - x, z1 - z), n = under.length - (ragged && edge < 3 ? Math.max(0, 3 - edge - floor(hash(x, z) * 2)) : 0); for (let i = 0; i < n; i++) { const q = under[i]; w.set(x, -2 - i, z, q !== 'dirt' && hash(x, i, z) > 0.88 ? 'ore' : q); } } return w;
}
/** YOUR HOUSE: x -4..3, z 0..5, open at the front, the front half of the roof lifted off. The door is in the right wall */
export const HOUSE = { x0: -4, x1: 3, z0: 0, z1: 5, bed: [-2.4, 0, 3.4], chest: [1.0, 0, 3.6], door: [3, 0, 2] };
export function house(w, { x = 0, z = 0, roof = true } = {}) {
  const { x0, x1, z0, z1 } = HOUSE, s = (a, b, c, k) => w.set(a + x, b, c + z, k);
  for (let a = x0; a <= x1; a++) for (let c = z0; c <= z1; c++) s(a, -1, c, 'floor');
  for (let y = 0; y < 3; y++) { for (let a = x0; a <= x1; a++) s(a, y, z1, y === 0 ? 'cobble' : 'plank'); for (let c = z0; c <= z1; c++) { s(x0, y, c, y === 0 ? 'cobble' : 'plank'); s(x1, y, c, y === 0 ? 'cobble' : 'plank'); } for (const [a, c] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) s(a, y, c, 'log'); }
  s(-1, 1, z1, 'glass'); s(0, 1, z1, 'glass'); s(x0, 1, 2, 'glass'); s(x0, 1, 3, 'glass'); s(x1, 0, 2, null); s(x1, 1, 2, null);
  if (roof) { for (let a = x0 - 1; a <= x1 + 1; a++) { s(a, 3, z1 + 1, 'roof'); s(a, 4, z1, 'roof'); s(a, 5, z1 - 1, 'roof'); s(a, 5, z1 - 2, 'roof'); } for (const a of [x0, x1]) { for (let c = 0; c <= z1; c++) s(a, 3, c, 'plank'); for (let c = 1; c <= z1 - 1; c++) s(a, 4, c, 'plank'); } for (let a = x0; a <= x1; a++) { s(a, 3, z1, 'plank'); s(a, 4, z1 - 1, 'plank'); } }
  return w;
}
export function tree(w, x, z, h = 4, k = 'leaf') { for (let y = 0; y < h; y++) w.set(x, y, z, 'log'); for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) for (let y = h - 1; y <= h + 1; y++) if (!(y === h + 1 && a && c) && !(a === 0 && c === 0 && y < h)) w.set(x + a, y, z + c, k); return w; }
/** a hut for one: 3 x 3, in somebody's colour */
export function hut(w, x, z, wall = 'plank', h = 2) { for (let y = 0; y < h; y++) for (let a = 0; a < 3; a++) for (let c = 0; c < 3; c++) if (a !== 1 || c !== 1) w.set(x + a, y, z + c, (a + c) % 2 ? wall : 'log'); w.set(x + 1, 0, z, null); w.set(x + 1, 1, z, null); for (let a = -1; a < 4; a++) for (let c = 0; c < 3; c++) w.set(x + a, h + (c === 1 ? 1 : 0), z + c, 'roof'); return w; }
export const flowers = (S, list) => { for (const [x, z, c] of list) { const n = new Node([x, 0, z]); cube(S, n, -0.04, 0, -0.04, 0.04, 0.26, 0.04, plain(C.moss)); cube(S, n, -0.12, 0.24, -0.12, 0.12, 0.42, 0.12, plain(c ?? C.petal, 0.4)); } };
/** a chest. open 0..1 */
export function chest(S, at, { yaw = 0, open = 0, glow = 0 } = {}) { const n = new Node(at).at(0, 0, 0, { yaw }), sk = (f, u, v, w, h) => (u < 0.09 || v < 0.09 || u > w - 0.09 || v > h - 0.09 ? [M.log, 0.2] : [M.plank, floor(u * 8) % 3 ? 0.3 : -0.4]); cube(S, n, -0.44, 0, -0.4, 0.44, 0.52, 0.4, (f, ...r) => (f === 't' && open ? (glow ? 0xfff0a0 : [M.dark, 0]) : sk(f, ...r))); const l = n.at(0, 0.52, -0.4, { nod: -open * 1.5 }); cube(S, l, -0.44, 0, 0, 0.44, 0.26, 0.8, sk); cube(S, l, -0.08, -0.12, 0.8, 0.08, 0.1, 0.88, plain(M.gold, 1)); }
export function bed(S, at, m = C.red, { yaw = 0, s = 1 } = {}) { const n = new Node(at, s).at(0, 0, 0, { yaw }); for (const x of [-0.42, 0.42]) for (const z of [-0.9, 0.9]) cube(S, n, x - 0.08, 0, z - 0.08, x + 0.08, 0.24, z + 0.08, plain(M.log)); cube(S, n, -0.5, 0.16, -1, 0.5, 0.32, 1, plain(M.plank, -0.4)); cube(S, n, -0.48, 0.32, -0.98, 0.48, 0.5, 0.98, (f, u, v, w, h) => { const d = f === 't' ? v : f === 'l' ? u : f === 'r' ? w - u : 0; return f === 't' || f === 'l' || f === 'r' ? (f === 't' ? d > 1.3 : f === 'l' ? d < 0.62 : d < 0.62) ? C.white : d > 1.16 && f === 't' ? [C.white, 0.6] : [m, f === 't' && (floor(u * 4) + floor(v * 4)) % 2 ? 0.4 : 0] : f === 'f' ? m : C.white; }); cube(S, n, -0.36, 0.5, -0.92, 0.36, 0.64, -0.5, plain(C.white, 0.6)); }
export function torch(S, x, y, z) { const n = new Node([x, y, z]); cube(S, n, -0.06, 0, -0.06, 0.06, 0.42, 0.06, plain(M.log, 0.6)); cube(S, n, -0.09, 0.42, -0.09, 0.09, 0.6, 0.09, () => 0xfff0a0); cube(S, n, -0.05, 0.6, -0.05, 0.05, 0.72, 0.05, () => 0xffa840); }
export const halo = (S, P, r, c, k) => { const [x, y, Z] = S.project(P); S.glow(x, y, r, c, k, { from: Z - 3, front: 0.4, steps: 8 }); };
export function door(S, { x = 0, z = 0, open = 0 } = {}) { const n = new Node([3.92 + x, 0, 2 + z], 1, [0, 0, 1], [0, 1, 0], [1, 0, 0]).at(0, 0, 0, { yaw: -open * 1.5 }); cube(S, n, 0, 0, -0.1, 1, 1.96, 0.1, (f, u, v) => (u < 0.12 || u > 0.88 || v < 0.12 || v > 1.84 || abs(v - 1) < 0.08 ? [M.log, 0.4] : v > 1.1 && floor(u * 8) % 4 === 0 ? [M.log, 0.6] : [M.plank, -0.2])); }
/** the slab your house stands on */
export const home = (o = {}) => { const w = ground(new World(), -7, 7, -4, 7); if (o.house !== false) house(w, o); for (let z = -4; z < 2; z++) w.set(5 + (z < -1 ? 0 : 0), -1, z, 'path'); w.set(4, -1, 2, 'path').set(5, -1, 2, 'path'); tree(w, 6, 5, 4); tree(w, -6, 6, 3, 'bloom'); return w; };
