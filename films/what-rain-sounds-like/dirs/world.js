// The film's world. ?shot=<name>&u=0..1 (how far along its camera move) draws one frame of a shot in shots.js.
import { layerStack } from '../engine/pixelcore.js'; import { Stage } from '../art/stage.js'; import { SHOTS } from '../art/shots.js';
export function create({ W, H, Q }) {
  const stack = layerStack({ planes: 1, sky: true }), S = new Stage(W, H), shot = SHOTS[Q.get('shot') ?? 'wide'], u = +(Q.get('u') ?? 0); let L;
  for (const l of Array.isArray(stack.layers) ? stack.layers : Object.values(stack.layers)) l.finish = false;   // the picture arrives finished: the join pass would eat every 1 px streak
  return { palette: false, layers: stack.layers, depth: stack.depth, stages: [{ name: 'ground', paint(ctx) { L = ctx.layers.surface; L.brush({ z: 0.42, mat: { unlit: true }, ztest: false }); shot.draw(S, u, W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) L.put(x, y, S.c[y * W + x]); } }],
    env: { ambient: { near: [1, 1, 1], far: [1, 1, 1] }, sun: { enabled: false }, bloom: { enabled: false }, grade: { shoulder: 0.99 } },
    render() {}, ui(ui) { shot.ui?.((x, y, w, h, c, a) => ui.rect(x, y, w, h, c, a), u); } };
}
