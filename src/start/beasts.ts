// The animals that cross the hill. They walk to the right, with their feet at 0,0. `day` dims a colour for the night.
import { TAU, disc } from './paint.ts';
import type { Ctx } from './paint.ts';
type Beast = { step: number; go?: number; ball?: unknown };
type Dim = (colour: string) => string;
const oval = (x: Ctx, a: number, b: number, w: number, h: number, turn = 0) => {
  x.beginPath();
  x.ellipse(a, b, w, h, turn, 0, TAU);
  x.fill();
};
function legs(x: Ctx, at: number[], from: number, long: number, step: number, c: string, thick = 3) {
  x.strokeStyle = c;
  x.lineWidth = thick;
  x.lineCap = 'round';
  x.beginPath();
  at.forEach((a, i) => {
    const s = Math.sin(step + i * 2.4) * long * 0.38;
    x.moveTo(a, from);
    x.lineTo(a + s, from + long - Math.max(0, Math.cos(step + i * 2.4)) * 3);
  });
  x.stroke();
}
function deer(x: Ctx, b: Beast, day: Dim, now: number, nose: boolean) {
  const body = day('#a9774e'),
    deep = day('#8a5d3c');
  legs(x, [-11, 9], -19, 18, b.step + 1.6, deep);
  x.fillStyle = body;
  oval(x, 0, -24, 16, 8);
  legs(x, [-9, 11], -19, 18, b.step, body);
  x.fillStyle = day('#fff1dc');
  oval(x, -15, -26, 3, 4);
  x.fillStyle = body;
  x.beginPath();
  x.moveTo(8, -28);
  x.lineTo(17, -43);
  x.lineTo(24, -40);
  x.lineTo(16, -20);
  x.fill();
  oval(x, 23, -43, 7.5, 4.4, 0.25);
  oval(x, 15, -47, 4.4, 2, -0.5);
  x.strokeStyle = day('#6a4a34');
  x.lineWidth = 2;
  x.beginPath();
  for (const f of [0, 4]) {
    x.moveTo(18 + f, -46);
    x.quadraticCurveTo(12 + f * 2, -56, 17 + f * 2.4, -64);
    x.moveTo(15 + f * 1.8, -55);
    x.lineTo(8 + f * 3.6, -60);
  }
  x.stroke();
  x.fillStyle = '#1a1220';
  disc(x, 22, -44.5, 1.2);
  if (!nose) return disc(x, 30, -41.5, 1.7);
  x.fillStyle = `rgba(255,80,70,${0.25 + 0.15 * Math.sin(now * 4)})`;
  disc(x, 30, -41.5, 9);
  x.fillStyle = '#ff5548';
  disc(x, 30, -41.5, 2.9);
}
export const BEASTS: Record<string, (x: Ctx, b: Beast, day: Dim, now: number) => void> = {
  fox(x, b, day, now) {
    const c = day('#e0772f'),
      w = day('#fff3e4');
    legs(x, [-8, 9], -9, 9, b.step + 1.6, day('#5a3524'));
    x.fillStyle = c;
    x.save();
    x.translate(-13, -13);
    x.rotate(Math.sin(now * 3) * 0.12 - 0.1);
    oval(x, -11, 0, 13, 5.4, 0.15);
    x.fillStyle = w;
    oval(x, -21, -1.6, 4, 3.2, 0.15);
    x.restore();
    x.fillStyle = c;
    oval(x, 0, -13, 15, 6.6);
    legs(x, [-10, 11], -9, 9, b.step, day('#6a3f2a'));
    x.beginPath();
    x.moveTo(9, -16);
    x.lineTo(12, -29);
    x.lineTo(16.5, -23);
    x.lineTo(20, -29);
    x.lineTo(22, -21);
    x.lineTo(31, -14.5);
    x.lineTo(18, -10);
    x.fill();
    x.fillStyle = w;
    x.beginPath();
    x.moveTo(31, -14.5);
    x.lineTo(18, -10);
    x.lineTo(17, -14.5);
    x.fill();
    x.fillStyle = '#1a1220';
    disc(x, 31, -14.7, 1.6);
    disc(x, 21, -18.4, 1.3);
  },
  bunny(x, b, day) {
    const hop = Math.abs(Math.sin(b.step * 0.6)) * 9 * (b.go ?? 1),
      c = day('#d9cbbd');
    x.translate(0, -hop);
    x.fillStyle = day('#ffffff');
    disc(x, -13, -9, 4);
    x.fillStyle = c;
    oval(x, -1, -9.5, 12.5, 8.6);
    oval(x, -5, -2, 7, 2.6, hop * 0.03);
    oval(x, 9, -2, 4, 2.2);
    disc(x, 11.5, -17, 6.8);
    oval(x, 7, -29, 2.5, 8.4, -0.28 - hop * 0.05);
    x.fillStyle = day('#c6b5a6');
    oval(x, 11.5, -29.5, 2.5, 8.4, 0.02 - hop * 0.05);
    x.fillStyle = '#1a1220';
    disc(x, 14, -18, 1.3);
    x.fillStyle = day('#f0899a');
    disc(x, 18, -16, 1.4);
  },
  hedgehog(x, b, day) {
    const c = day('#6f5342'),
      f = day('#d8b48c');
    if (b.ball) {
      x.translate(0, -10);
      x.rotate(b.step * 0.8);
      spikes(x, 0, TAU, 10, 14, c);
      return;
    }
    legs(x, [-6, 6], -4, 4, b.step * 1.6, f, 2.6);
    x.save();
    x.translate(-1, -4);
    spikes(x, Math.PI, TAU, 13, 17, c);
    x.restore();
    x.fillStyle = f;
    x.beginPath();
    x.moveTo(7, -12);
    x.quadraticCurveTo(15, -12, 21, -5);
    x.lineTo(7, -3);
    x.fill();
    x.fillStyle = '#1a1220';
    disc(x, 21, -5.6, 1.8);
    disc(x, 14, -8.6, 1.2);
    // It carries an apple.
    x.fillStyle = day('#c8443f');
    disc(x, -3, -21, 4.4);
    x.fillStyle = day('#7fae4a');
    oval(x, -1, -26, 2.6, 1.3, -0.5);
  },
  cat(x, b, day, now) {
    // Black, but it has to show against the night.
    const c = day('#3f3558');
    legs(x, [-8, 8], -9, 9, b.step + 1.6, day('#352c4b'));
    x.strokeStyle = c;
    x.lineWidth = 4;
    x.beginPath();
    x.moveTo(-12, -14);
    x.quadraticCurveTo(-24, -14, -21 + Math.sin(now * 2.4) * 4, -31);
    x.stroke();
    x.fillStyle = c;
    oval(x, 0, -13, 14.5, 6.4);
    legs(x, [-10, 10], -9, 9, b.step, c);
    disc(x, 15.5, -21, 7);
    x.beginPath();
    x.moveTo(9.6, -24);
    x.lineTo(10, -33);
    x.lineTo(15, -27);
    x.lineTo(20, -33);
    x.lineTo(22, -23);
    x.fill();
    x.fillStyle = '#ffd34d';
    oval(x, 14.5, -22, 1.6, 2);
    oval(x, 19.4, -22, 1.6, 2);
  },
  deer: (x, b, day, now) => deer(x, b, day, now, false),
  reindeer: (x, b, day, now) => deer(x, b, day, now, true),
};
function spikes(x: Ctx, from: number, to: number, r: number, R: number, c: string) {
  const n = Math.round((to - from) / 0.22);
  x.fillStyle = c;
  x.beginPath();
  for (let i = 0; i <= n * 2; i++) {
    const a = from + ((to - from) * i) / (n * 2);
    x.lineTo(Math.cos(a) * (i % 2 ? R : r), Math.sin(a) * (i % 2 ? R : r));
  }
  x.fill();
}
