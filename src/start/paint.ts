// The small pictures the three scenes share. Each one is drawn around 0,0, so the caller moves the canvas first.
export type Ctx = CanvasRenderingContext2D;
// A place on the canvas
export type Point = [number, number];
export const TAU = Math.PI * 2;
export const rnd = (a: number, b: number) => a + Math.random() * (b - a);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const one = <T>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];
const parts = (c: string) =>
  c[0] === '#' ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : c.match(/[\d.]+/g)!.map(Number);
export const blend = (a: string, b: string, t: number) => {
  const p = parts(a),
    q = parts(b);
  return `rgb(${p.map((v, i) => Math.round(mix(v, q[i], t))).join(',')})`;
};
export const alpha = (c: string, a: number) => `rgba(${parts(c).slice(0, 3).join(',')},${a})`;
export const RAINBOW = ['#f2c14e', '#f0736a', '#58c9c9', '#a58bf2', '#7fd48a'];

export function disc(x: Ctx, px: number, py: number, r: number) {
  x.beginPath();
  x.arc(px, py, r, 0, TAU);
  x.fill();
}
export function heart(x: Ctx, s: number) {
  x.beginPath();
  x.moveTo(0, s * 0.8);
  x.bezierCurveTo(-s * 1.5, -s * 0.2, -s * 0.7, -s * 1.15, 0, -s * 0.4);
  x.bezierCurveTo(s * 0.7, -s * 1.15, s * 1.5, -s * 0.2, 0, s * 0.8);
  x.fill();
}
export function star(x: Ctx, s: number) {
  x.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * TAU) / 10 - TAU / 4,
      q = i % 2 ? s * 0.45 : s;
    x.lineTo(Math.cos(a) * q, Math.sin(a) * q);
  }
  x.closePath();
  x.fill();
}
function key(x: Ctx, s: number) {
  x.beginPath();
  x.arc(-s * 0.55, 0, s * 0.45, 0, TAU);
  x.moveTo(-s * 0.37, 0);
  x.arc(-s * 0.55, 0, s * 0.18, 0, TAU, true);
  x.fill();
  x.fillRect(-s * 0.15, -s * 0.12, s * 1.15, s * 0.24);
  x.fillRect(s * 0.45, 0, s * 0.18, s * 0.42);
  x.fillRect(s * 0.78, 0, s * 0.18, s * 0.34);
}
function pad(x: Ctx, s: number) {
  x.beginPath();
  x.roundRect(-s, -s * 0.5, s * 2, s, s * 0.45);
  x.fill();
  x.fillStyle = '#10131a';
  x.fillRect(-s * 0.7, -s * 0.08, s * 0.5, s * 0.16);
  x.fillRect(-s * 0.53, -s * 0.25, s * 0.16, s * 0.5);
  disc(x, s * 0.4, -s * 0.12, s * 0.11);
  disc(x, s * 0.65, s * 0.1, s * 0.11);
}
export const PRIZES: Record<string, (x: Ctx, s: number) => void> = { heart, star, key, pad };

// Snowflakes, petals, leaves and bats. `t` makes the ones with wings flap.
export function piece(x: Ctx, kind: string, r: number, colour: string, t = 0) {
  x.fillStyle = colour;
  if (kind === 'heart') return heart(x, r * 1.5);
  if (kind === 'bat') {
    const f = Math.sin(t * 13) * r * 0.9;
    x.beginPath();
    x.moveTo(0, r * 0.7);
    x.quadraticCurveTo(-r, -r * 0.1, -r * 2.6, r * 0.3 - f);
    x.quadraticCurveTo(-r * 1.7, -r * 0.8 - f, -r * 0.5, -r * 0.4);
    x.lineTo(-r * 0.35, -r);
    x.lineTo(0, -r * 0.6);
    x.lineTo(r * 0.35, -r);
    x.lineTo(r * 0.5, -r * 0.4);
    x.quadraticCurveTo(r * 1.7, -r * 0.8 - f, r * 2.6, r * 0.3 - f);
    x.quadraticCurveTo(r, -r * 0.1, 0, r * 0.7);
    return x.fill();
  }
  if (kind === 'bird') {
    const f = Math.sin(t * 11) * r;
    x.strokeStyle = colour;
    x.lineWidth = r * 0.42;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(-r * 1.8, -f);
    x.quadraticCurveTo(-r * 0.8, -r * 0.7, 0, 0);
    x.quadraticCurveTo(r * 0.8, -r * 0.7, r * 1.8, -f);
    return x.stroke();
  }
  if (kind === 'needle') return x.fillRect(-r * 1.8, -r * 0.35, r * 3.6, r * 0.7);
  if (kind === 'petal' || kind === 'leaf') {
    const s = kind === 'leaf' ? r * 1.9 : r * 1.4;
    x.beginPath();
    x.moveTo(-s, 0);
    x.quadraticCurveTo(0, -s * 0.95, s, 0);
    x.quadraticCurveTo(0, s * 0.95, -s, 0);
    x.fill();
    if (kind === 'leaf') {
      x.strokeStyle = '#00000038';
      x.lineWidth = 1;
      x.beginPath();
      x.moveTo(-s * 1.3, 0);
      x.lineTo(s * 0.7, 0);
      x.stroke();
    }
    return;
  }
  disc(x, 0, 0, r);
}
export const COLOURS: Record<string, string[]> = {
  snow: ['#ffffff', '#e3ecff'],
  heart: ['#ff6f91', '#ff9fb4', '#ffd0da'],
  petal: ['#f7b8cd', '#fbdbe4', '#ffffff'],
  leaf: ['#d9772e', '#e8a93a', '#b8473d'],
  bat: ['#1a1024'],
  bird: ['#eef1fb', '#c9d0e4'],
  firefly: ['#ffe88a'],
};

const RIBBONS: Record<string, string> = {
  '#f2c14e': '#c8443f',
  '#f0736a': '#ffe9c2',
  '#a58bf2': '#f2c14e',
  '#d9534a': '#ffe9c2',
  '#f4ead6': '#d9534a',
  '#fff0ea': '#e8607f',
  '#f7a8b8': '#ffffff',
  '#f7d774': '#a58bf2',
  '#e8dcc0': '#8b5fd0',
  '#33293f': '#f08a2c',
  '#8b5fd0': '#f2c14e',
};
export const ribbon = (c: string) => RIBBONS[c] || '#fff4d6';
// A present, seen from the front. `s` is its width, `lid` goes from 0 to 1 while somebody points at it.
export function gift(x: Ctx, s: number, c: string, lid = 0) {
  const q = s / 2,
    d = blend(c, '#1a1030', 0.35),
    r = ribbon(c);
  x.fillStyle = c;
  x.beginPath();
  x.roundRect(-q * 0.9, -q * 0.45, s * 0.9, s * 0.93, q * 0.12);
  x.fill();
  x.fillStyle = '#0000001c';
  x.fillRect(-q * 0.9, -q * 0.45, s * 0.9, q * 0.2);
  x.fillRect(q * 0.45, -q * 0.45, q * 0.45, s * 0.93);
  x.fillStyle = r;
  x.fillRect(-q * 0.17, -q * 0.45, q * 0.34, s * 0.93);
  x.save();
  x.translate(0, -lid * q * 0.35);
  x.rotate(-lid * 0.09);
  x.fillStyle = c;
  x.beginPath();
  x.roundRect(-q, -q * 0.82, s, q * 0.44, q * 0.1);
  x.fill();
  x.fillStyle = '#ffffff2e';
  x.fillRect(-q * 0.94, -q * 0.79, s * 0.94, q * 0.08);
  x.fillStyle = r;
  x.fillRect(-q * 0.17, -q * 0.82, q * 0.34, q * 0.44);
  for (const f of [-1, 1]) {
    x.beginPath();
    x.moveTo(0, -q * 0.82);
    x.bezierCurveTo(f * q * 0.2, -q * 1.5, f * q * 0.85, -q * 1.4, f * q * 0.62, -q);
    x.bezierCurveTo(f * q * 0.5, -q * 0.82, f * q * 0.2, -q * 0.8, 0, -q * 0.82);
    x.fill();
  }
  x.fillStyle = d;
  disc(x, 0, -q * 0.88, q * 0.14);
  x.restore();
}
function balloon(x: Ctx, px: number, py: number, r: number, c: string) {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(px, py, r * 0.86, r, 0, 0, TAU);
  x.fill();
  x.beginPath();
  x.moveTo(px - r * 0.16, py + r * 1.13);
  x.lineTo(px, py + r * 0.92);
  x.lineTo(px + r * 0.16, py + r * 1.13);
  x.fill();
  x.fillStyle = '#ffffff66';
  x.beginPath();
  x.ellipse(px - r * 0.32, py - r * 0.38, r * 0.14, r * 0.27, 0.5, 0, TAU);
  x.fill();
}
function strings(x: Ctx, s: number, ends: Point[]) {
  x.strokeStyle = '#e9ecf890';
  x.lineWidth = 1.2;
  x.beginPath();
  for (const [a, b] of ends) {
    x.moveTo(0, -s * 0.45);
    x.lineTo(a * s, b * s);
  }
  x.stroke();
}
// What a present of the width `s` flies with
export const CARRIERS: Record<string, (x: Ctx, s: number, c: string, t: number) => void> = {
  chute(x: Ctx, s: number, c: string) {
    strings(
      x,
      s,
      [-0.86, -0.3, 0.3, 0.86].map((u) => [u, -1.42]),
    );
    for (let i = 0; i < 4; i++) {
      const u = -1 + i * 0.5,
        w = u + 0.5;
      x.fillStyle = i % 2 ? '#f6efe0' : blend(c, '#f0736a', c === '#f4ead6' ? 1 : 0);
      x.beginPath();
      x.moveTo(u * s * 0.86, -s * 1.42);
      x.bezierCurveTo(u * s * 0.92, -s * 2, u * s * 0.4, -s * 2.2, 0, -s * 2.2);
      x.bezierCurveTo(w * s * 0.4, -s * 2.2, w * s * 0.92, -s * 2, w * s * 0.86, -s * 1.42);
      x.quadraticCurveTo(((u + w) / 2) * s * 0.86, -s * 1.56, u * s * 0.86, -s * 1.42);
      x.fill();
    }
  },
  balloons(x: Ctx, s: number, c: string, t: number) {
    const at = [
      [-0.55, -1.5],
      [0.55, -1.55],
      [0, -1.95],
    ].map(([a, b], i): Point => [a + Math.sin(t * 1.3 + i * 2) * 0.05, b]);
    strings(
      x,
      s,
      at.map(([a, b]) => [a, b + 0.4]),
    );
    at.forEach(([a, b], i) => balloon(x, a * s, b * s, s * 0.42, [ribbon(c), '#8fd3d8', '#f0736a'][i]));
  },
  heart(x: Ctx, s: number, c: string, t: number) {
    const a = Math.sin(t * 1.2) * 0.06;
    strings(x, s, [[a, -1.2]]);
    x.save();
    x.translate(a * s, -s * 1.7);
    x.fillStyle = '#ff5f86';
    heart(x, s * 0.72);
    x.fillStyle = '#ffffff70';
    x.rotate(-0.6);
    x.beginPath();
    x.ellipse(-s * 0.12, -s * 0.46, s * 0.07, s * 0.15, 0.9, 0, TAU);
    x.fill();
    x.restore();
  },
  basket(x: Ctx, s: number, c: string) {
    strings(x, s, [
      [-0.3, -1.05],
      [0.3, -1.05],
    ]);
    const R = s * 0.95;
    x.save();
    x.translate(0, -s * 1.85);
    x.beginPath();
    x.moveTo(-R * 0.32, R * 0.86);
    x.bezierCurveTo(-R * 1.1, R * 0.3, -R * 1.15, -R, 0, -R);
    x.bezierCurveTo(R * 1.15, -R, R * 1.1, R * 0.3, R * 0.32, R * 0.86);
    x.closePath();
    x.fillStyle = '#f6efe0';
    x.fill();
    x.clip();
    x.fillStyle = c === '#f4ead6' ? '#58c9c9' : c;
    for (const u of [-0.95, -0.2, 0.55]) x.fillRect(u * R, -R, R * 0.4, R * 2);
    x.fillStyle = '#00000018';
    x.fillRect(R * 0.3, -R, R, R * 2);
    x.restore();
  },
  umbrella(x: Ctx, s: number, c: string) {
    x.strokeStyle = '#3a2c33';
    x.lineWidth = Math.max(1.6, s * 0.045);
    x.beginPath();
    x.moveTo(0, -s * 0.45);
    x.lineTo(0, -s * 1.95);
    x.stroke();
    for (let i = 0; i < 4; i++) {
      const u = -1 + i * 0.5,
        w = u + 0.5;
      x.fillStyle = i % 2 ? blend(c, '#ffffff', 0.35) : c;
      x.beginPath();
      x.moveTo(u * s, -s * 1.3);
      x.quadraticCurveTo(u * s * 0.8, -s * 1.95, 0, -s * 1.95);
      x.quadraticCurveTo(w * s * 0.8, -s * 1.95, w * s, -s * 1.3);
      x.quadraticCurveTo(((u + w) / 2) * s, -s * 1.46, u * s, -s * 1.3);
      x.fill();
    }
  },
  bat(x: Ctx, s: number, c: string, t: number) {
    strings(x, s, [
      [-0.12, -1.05],
      [0.12, -1.05],
    ]);
    x.save();
    x.translate(0, -s * 1.2 + Math.sin(t * 13) * s * 0.05);
    piece(x, 'bat', s * 0.48, '#1c1128', t);
    x.fillStyle = '#ffd34d';
    disc(x, -s * 0.1, -s * 0.1, s * 0.045);
    disc(x, s * 0.1, -s * 0.1, s * 0.045);
    x.restore();
  },
};
export function pumpkin(x: Ctx, s: number, lit = 1) {
  x.fillStyle = '#4d7a3a';
  x.fillRect(-s * 0.09, -s * 0.98, s * 0.18, s * 0.34);
  for (const [px, w, c] of [
    [-0.5, 0.5, '#d96f1c'],
    [0.5, 0.5, '#d96f1c'],
    [0, 0.55, '#f08a2c'],
  ] as const) {
    x.fillStyle = c;
    x.beginPath();
    x.ellipse(px * s, 0, w * s, s * 0.78, 0, 0, TAU);
    x.fill();
  }
  x.fillStyle = blend('#3a1c10', '#ffe37a', lit);
  for (const f of [-1, 1]) {
    x.beginPath();
    x.moveTo(f * s * 0.2, -s * 0.05);
    x.lineTo(f * s * 0.36, -s * 0.36);
    x.lineTo(f * s * 0.56, -s * 0.05);
    x.fill();
  }
  x.beginPath();
  x.moveTo(-s * 0.6, s * 0.16);
  for (const [a, b] of [
    [-0.36, 0.28],
    [-0.24, 0.16],
    [-0.08, 0.3],
    [0.08, 0.3],
    [0.24, 0.16],
    [0.36, 0.28],
    [0.6, 0.16],
    [0.36, 0.52],
    [0, 0.6],
    [-0.36, 0.52],
  ])
    x.lineTo(a * s, b * s);
  x.fill();
}
export function egg(x: Ctx, s: number, c: string, band = '#ffffff') {
  x.save();
  x.beginPath();
  x.moveTo(0, -s);
  x.bezierCurveTo(s * 0.75, -s, s, s * 0.9, 0, s * 0.9);
  x.bezierCurveTo(-s, s * 0.9, -s * 0.75, -s, 0, -s);
  x.fillStyle = c;
  x.fill();
  x.clip();
  x.fillStyle = band;
  x.fillRect(-s, -s * 0.16, s * 2, s * 0.16);
  for (let i = -3; i < 4; i++) disc(x, i * s * 0.26, s * 0.26, s * 0.09);
  x.fillStyle = '#00000014';
  x.fillRect(s * 0.25, -s, s, s * 2);
  x.restore();
}
export function chick(x: Ctx, s: number) {
  x.fillStyle = '#ffd84d';
  disc(x, 0, 0, s * 0.62);
  disc(x, s * 0.3, -s * 0.58, s * 0.42);
  x.fillStyle = '#ee8a2c';
  x.beginPath();
  x.moveTo(s * 0.68, -s * 0.7);
  x.lineTo(s * 1.02, -s * 0.55);
  x.lineTo(s * 0.68, -s * 0.42);
  x.fill();
  x.fillRect(-s * 0.18, s * 0.5, s * 0.1, s * 0.35);
  x.fillRect(s * 0.12, s * 0.5, s * 0.1, s * 0.35);
  x.fillStyle = '#2a1c10';
  disc(x, s * 0.42, -s * 0.66, s * 0.07);
}
export function snowman(x: Ctx, s: number, hat = 0) {
  x.fillStyle = '#f7faff';
  disc(x, 0, -s * 0.42, s * 0.5);
  disc(x, 0, -s * 1.1, s * 0.35);
  x.fillStyle = '#9fb2d855';
  x.beginPath();
  x.arc(0, -s * 0.42, s * 0.5, -0.6, 1.9);
  x.arc(-s * 0.16, -s * 0.5, s * 0.5, 1.7, -0.4, true);
  x.fill();
  x.fillStyle = '#d9534a';
  x.fillRect(-s * 0.3, -s * 0.9, s * 0.6, s * 0.13);
  x.fillRect(s * 0.1, -s * 0.88, s * 0.14, s * 0.4);
  x.fillStyle = '#242838';
  for (const [a, b] of [
    [-0.13, -1.18],
    [0.13, -1.18],
    [0, -0.52],
    [0, -0.32],
  ])
    disc(x, a * s, b * s, s * 0.045);
  x.fillStyle = '#ee8a2c';
  x.beginPath();
  x.moveTo(0, -s * 1.12);
  x.lineTo(s * 0.34, -s * 1.05);
  x.lineTo(0, -s * 1.0);
  x.fill();
  x.save();
  x.translate(0, -s * 1.37 - hat);
  x.rotate(hat * 0.02);
  x.fillStyle = '#2b3147';
  x.fillRect(-s * 0.36, -s * 0.06, s * 0.72, s * 0.1);
  x.fillRect(-s * 0.23, -s * 0.46, s * 0.46, s * 0.42);
  x.fillStyle = '#d9534a';
  x.fillRect(-s * 0.23, -s * 0.16, s * 0.46, s * 0.1);
  x.restore();
}
// The round things in the heap, `r` is the radius
type Toy = (x: Ctx, r: number, c?: string, lit?: number, t?: number) => void;
export const TOYS: Record<string, Toy> = {
  ball(x, r, c) {
    x.fillStyle = c!;
    disc(x, 0, 0, r);
    x.fillStyle = '#ffffff';
    x.save();
    x.rotate(0.4);
    x.fillRect(-r * 0.98, -r * 0.16, r * 1.96, r * 0.32);
    x.fillStyle = blend(c!, '#ffffff', 0.35);
    star(x, r * 0.55);
    x.restore();
  },
  beachball(x, r) {
    ['#f0736a', '#fff6e4', '#58c9c9', '#fff6e4', '#f2c14e', '#fff6e4'].forEach((c, i) => {
      x.fillStyle = c!;
      x.beginPath();
      x.moveTo(0, 0);
      x.arc(0, 0, r, (i * TAU) / 6, ((i + 1) * TAU) / 6 + 0.02);
      x.fill();
    });
    x.fillStyle = '#ffffff';
    disc(x, 0, 0, r * 0.18);
  },
  snowball(x, r) {
    x.fillStyle = '#eef4ff';
    disc(x, 0, 0, r);
    x.fillStyle = '#b9c9ea80';
    disc(x, r * 0.3, r * 0.3, r * 0.42);
    disc(x, -r * 0.42, r * 0.05, r * 0.16);
    disc(x, r * 0.05, -r * 0.5, r * 0.13);
  },
  bauble(x, r, c) {
    x.fillStyle = '#d8b45a';
    x.fillRect(-r * 0.2, -r * 1.12, r * 0.4, r * 0.3);
    x.fillStyle = c!;
    disc(x, 0, 0, r * 0.94);
    x.fillStyle = '#ffffff4d';
    x.fillRect(-r * 0.92, -r * 0.1, r * 1.84, r * 0.2);
    x.fillStyle = '#ffffff90';
    disc(x, -r * 0.36, -r * 0.42, r * 0.16);
  },
  heart(x, r) {
    x.fillStyle = '#ff5f86';
    heart(x, r * 1.12);
    x.fillStyle = '#ffffff70';
    disc(x, -r * 0.46, -r * 0.34, r * 0.13);
  },
  apple(x, r) {
    x.fillStyle = '#c8443f';
    disc(x, -r * 0.32, 0, r * 0.7);
    disc(x, r * 0.32, 0, r * 0.7);
    disc(x, 0, r * 0.26, r * 0.72);
    x.fillStyle = '#5a3a22';
    x.fillRect(-r * 0.06, -r * 1.02, r * 0.12, r * 0.5);
    x.save();
    x.translate(r * 0.34, -r * 0.82);
    x.rotate(-0.5);
    piece(x, 'petal', r * 0.24, '#7fae4a');
    x.restore();
    x.fillStyle = '#ffffff55';
    disc(x, -r * 0.52, -r * 0.24, r * 0.15);
  },
  rocket(x, r, c) {
    x.fillStyle = '#c9b48a';
    x.fillRect(-r * 0.06, 0, r * 0.12, r * 1.3);
    x.fillStyle = c!;
    x.fillRect(-r * 0.32, -r * 0.5, r * 0.64, r * 1.15);
    x.fillStyle = '#ffffff';
    x.fillRect(-r * 0.32, -r * 0.1, r * 0.64, r * 0.18);
    x.fillStyle = '#d9534a';
    x.beginPath();
    x.moveTo(-r * 0.46, -r * 0.5);
    x.lineTo(0, -r * 1.15);
    x.lineTo(r * 0.46, -r * 0.5);
    x.fill();
  },
  egg: (x, r, c) => egg(x, r * 1.05, c!),
  pumpkin: (x, r, c, lit) => pumpkin(x, r, lit),
  bomb(x, r, c, lit, t) {
    x.strokeStyle = '#c9b48a';
    x.lineWidth = r * 0.14;
    x.beginPath();
    x.moveTo(0, -r * 0.8);
    x.quadraticCurveTo(r * 0.1, -r * 1.4, r * 0.55, -r * 1.35);
    x.stroke();
    x.fillStyle = '#262c40';
    disc(x, 0, 0, r * 0.94);
    x.fillStyle = blend('#262c40', '#ff6a4a', 0.5 + 0.5 * Math.sin(t! * 22));
    disc(x, 0, 0, r * 0.4);
    x.fillStyle = '#ffd34d';
    disc(x, r * 0.55, -r * 1.35, r * (0.16 + 0.1 * Math.sin(t! * 40)));
  },
  balloon(x, r, c) {
    x.strokeStyle = '#e9ecf890';
    x.lineWidth = 1.2;
    x.beginPath();
    x.moveTo(0, r);
    x.quadraticCurveTo(r * 0.3, r * 1.6, 0, r * 2.2);
    x.stroke();
    balloon(x, 0, 0, r * 0.95, c!);
  },
};
export function box(
  x: Ctx,
  c: string | CanvasGradient,
  a: number,
  b: number,
  w: number,
  h: number,
  r: number | number[] = 0,
) {
  x.fillStyle = c;
  if (!r) return x.fillRect(a, b, w, h);
  x.beginPath();
  x.roundRect(a, b, w, h, r);
  x.fill();
}
export function shape(x: Ctx, c: string | CanvasGradient, ...points: Point[]) {
  x.fillStyle = c;
  x.beginPath();
  points.forEach(([a, b]) => x.lineTo(a, b));
  x.closePath();
  x.fill();
}
