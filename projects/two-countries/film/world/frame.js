import { setFrame } from './engine/pixelcore.js';
// the film is 480x270; shots whose id starts with v are the upright Short, 270x480
export const TALL = (new URLSearchParams(globalThis.location?.search ?? '').get('shot') ?? '')[0] === 'v', W = TALL ? 270 : 480, H = TALL ? 480 : 270;
setFrame(W, H);
