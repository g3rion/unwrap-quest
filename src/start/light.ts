// Colours in the light of the hour
import { stage } from './stage.ts';
import type { Ctx } from './paint.ts';
import { TIMES } from './season.ts';
import { blend } from './paint.ts';
export const NIGHT = '#0d1226';
export const time = () => TIMES[stage.time];
export const dark = () => stage.time !== 'day';
// A colour in this light, and through this much air
export const lit = (c: string, far = 0) => blend(blend(c, NIGHT, time().dark), time().haze, far);
// Snow and paper keep some of their light in the dark.
export const pale = (c: string, far = 0) => blend(blend(c, '#33406e', time().dark * 0.62), time().haze, far);
// Small things that somebody should still see at night
export const dim = (c: string, k = 0.55) => blend(c, NIGHT, time().dark * k);
export function halo(px: number, py: number, r: number, c: string, o: number) {
  if (o < 0.01) return;
  const { x } = stage,
    q = x.createRadialGradient(px, py, 0, px, py, r);
  q.addColorStop(0, `rgba(${c},${o})`);
  q.addColorStop(1, `rgba(${c},0)`);
  x.fillStyle = q;
  x.fillRect(px - r, py - r, r * 2, r * 2);
}
// What the sun or the moon throws into a room through a window at x, y: two soft shafts below the sill, and two bright
// panes where they meet the floor. `way` is -1 when the light falls to the left. Drawn small and stretched, so that it
// has no hard edges. The panes lie under the furniture, so the scene draws the two parts apart: first `true` for the
// floor, later `false` for the air.
const SMALL = 14;
const drawn: Record<string, { shaft: HTMLCanvasElement; key?: string }> = {};
export function beam(
  px: number,
  py: number,
  w: number,
  h: number,
  floor: number,
  way: number,
  base: number,
  flat: boolean,
) {
  const { x, W, H, time: t } = stage,
    key = [px, py, w, h, floor, way, base, t, W, H].join(),
    kept = (drawn[flat as unknown as string] ||= { shaft: document.createElement('canvas') }),
    { shaft } = kept;
  if (kept.key !== key) {
    kept.key = key;
    shaft.width = Math.ceil(W / SMALL) + 1;
    shaft.height = Math.ceil(H / SMALL) + 1;
    const q = shaft.getContext('2d')!,
      [c, o, lean] = (
        {
          night: ['150,175,255', 0.13, 0.5],
          dawn: ['255,190,150', 0.24, 1.05],
          day: ['255,250,215', 0.22, 0.42],
          dusk: ['255,150,95', 0.26, 0.95],
        } as Record<string, [string, number, number]>
      )[t],
      sill = py + h,
      at = (y: number) => (y - sill) * lean * way,
      // Where the panes lie on the floor
      top = base + (floor - base) * 0.16,
      low = base + (floor - base) * 0.8;
    q.setTransform(1 / SMALL, 0, 0, 1 / SMALL, 0, 0);
    const pane = (a: number, b: number, y0: number, y1: number, wide: number) => {
      q.beginPath();
      q.moveTo(a + at(y0), y0);
      q.lineTo(b + at(y0), y0);
      q.lineTo(b + at(y1) + wide, y1);
      q.lineTo(a + at(y1) - wide, y1);
      q.fill();
    };
    for (const k of [0, 1]) {
      const a = px + (k * w) / 2 + w * 0.05,
        b = a + w * 0.4;
      // A few on top of each other, each a bit wider: that is the soft edge.
      for (let i = 0; i < 5 && !flat; i++) {
        const g = q.createLinearGradient(0, sill, 0, low);
        g.addColorStop(0, `rgba(${c},0)`);
        g.addColorStop(0.3, `rgba(${c},${o * 0.12})`);
        g.addColorStop(1, `rgba(${c},${o * 0.03})`);
        q.fillStyle = g;
        pane(a - i * w * 0.03, b + i * w * 0.03, sill, low, w * 0.04);
      }
      if (!flat) continue;
      // At night the dark that comes on top takes some of it away.
      q.fillStyle = `rgba(${c},${o * (dark() ? 2 : 1.15)})`;
      pane(a, b, top, low, w * 0.05);
    }
  }
  x.save();
  x.globalCompositeOperation = 'lighter';
  x.imageSmoothingEnabled = true;
  x.imageSmoothingQuality = 'high';
  x.drawImage(shaft, 0, 0, shaft.width * SMALL, shaft.height * SMALL);
  x.restore();
}
// Light under a shade: it goes down and to the sides, never up through the shade. `half` is half the width of the
// shade, and the canvas already stands at the middle of its rim.
export function cone(q: Ctx, half: number, r: number, paint: (g: CanvasGradient) => void) {
  for (let i = 0; i < 12; i++) {
    const wide = half + r * (0.5 + i * 0.065);
    q.beginPath();
    q.moveTo(-half, 0);
    q.lineTo(half, 0);
    q.lineTo(wide, r);
    q.lineTo(-wide, r);
    q.closePath();
    const g = q.createRadialGradient(0, 0, 0, 0, 0, r);
    paint(g);
    q.fillStyle = g;
    q.fill();
  }
}
