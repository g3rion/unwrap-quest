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
// What the sun or the moon throws into a room through a window at x, y. `way` is -1 when it falls to the left.
export function beam(px, py, w, h, floor, way) {
  const { x, time: t } = stage,
    [c, o, lean] = {
      night: ['150,175,255', 0.07, 0.5],
      dawn: ['255,190,150', 0.2, 1.15],
      day: ['255,250,215', 0.2, 0.42],
      dusk: ['255,150,95', 0.22, 1.05],
    }[t],
    slide = (floor - py) * lean * way,
    low = (floor - py - h) * lean * way,
    g = x.createLinearGradient(0, py, 0, floor);
  g.addColorStop(0, `rgba(${c},0)`);
  g.addColorStop(h / (floor - py), `rgba(${c},${o})`);
  g.addColorStop(1, `rgba(${c},${o * 0.35})`);
  x.save();
  x.globalCompositeOperation = 'lighter';
  x.fillStyle = g;
  for (const k of [0, 1]) {
    // Two panes, with the bar between them
    const a = px + (k * w) / 2 + w * 0.02,
      b = a + w * 0.46;
    x.beginPath();
    x.moveTo(a, py + h * 0.05);
    x.lineTo(b, py + h * 0.05);
    x.lineTo(b + (way > 0 ? slide : low), floor);
    x.lineTo(a + (way > 0 ? low : slide), floor);
    x.fill();
  }
  x.restore();
}
