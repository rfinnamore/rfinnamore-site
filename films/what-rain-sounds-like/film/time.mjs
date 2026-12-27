// time.mjs t…: how long a frame takes, ms
import { Stage } from '../art/stage.js'; import { frame } from './film.js'; const S = new Stage(270, 480); for (const t of process.argv.slice(2).map(Number)) { const a = Date.now(); frame(S, t); console.log(t, Date.now() - a, 'ms'); }
