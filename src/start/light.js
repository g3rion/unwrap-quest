// Colours in the light of the hour
import { stage } from './stage.js';
import { TIMES } from './season.js';
import { blend } from './paint.js';
export const NIGHT = '#0d1226';
export const time = () => TIMES[stage.time];
export const dark = () => stage.time !== 'day';
// A colour in this light, and through this much air
export const lit = (c, far = 0) => blend(blend(c, NIGHT, time().dark), time().haze, far);
// Snow and paper keep some of their light in the dark.
export const pale = (c, far = 0) => blend(blend(c, '#33406e', time().dark * 0.62), time().haze, far);
// Small things that somebody should still see at night
export const dim = (c, k = 0.55) => blend(c, NIGHT, time().dark * k);
export function halo(px, py, r, c, o) {
  if (o < 0.01) return;
  const { x } = stage,
    q = x.createRadialGradient(px, py, 0, px, py, r);
  q.addColorStop(0, `rgba(${c},${o})`);
  q.addColorStop(1, `rgba(${c},0)`);
  x.fillStyle = q;
  x.fillRect(px - r, py - r, r * 2, r * 2);
}
