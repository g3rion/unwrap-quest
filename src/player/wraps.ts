import type { Reward, XY } from '../shared/types.ts';
import { art } from '../shared/art.ts';
import { tr } from '../shared/i18n.ts';
import { type Child, h, btn, rnd, shuffle } from '../shared/dom.ts';
import { fx, move, calm } from './fx.ts';
import { later } from './loop.ts';
// What a reward is wrapped in. Each one takes a few taps and works from the keyboard too, because the thing to tap is a
// button. `done` shows what was inside.

// A drawing in a button
const thing = (kind: string, name: string, box: string, inner: string, onclick: (e: MouseEvent) => void) => {
  const b = h('button', { type: 'button', className: 'parcel ' + kind, ariaLabel: name, onclick });
  b.innerHTML = `<svg viewBox="${box}">${inner}</svg>`;
  return b;
};
const shown = (b: HTMLElement, tip: string) =>
  h('div', { className: 'center' }, b, h('p', { className: 'mut small', textContent: tip }));
const wobble = (e: Element, by = 9) =>
  move(
    e,
    [0, -by, by - 1, 3 - by, 4, 0].map((d) => ({ transform: `rotate(${d}deg)` })),
    300,
  );
// Pieces that fly apart
const burst = (b: HTMLElement, all: string, reach = 70) =>
  b.querySelectorAll(all).forEach((e) => {
    const a = (rnd(360) * Math.PI) / 180;
    move(
      e,
      [
        { transform: 'none', opacity: 1 },
        {
          transform: `translate(${Math.cos(a) * reach}px, ${Math.sin(a) * reach + 40}px) rotate(${rnd(300) - 150}deg)`,
          opacity: 0,
        },
      ],
      { duration: 520, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' },
    );
  });

function box(r: Reward, done: () => void) {
  let knocks = 0;
  const b = h('button', {
    type: 'button',
    className: 'box',
    ariaLabel: tr('Unwrap ') + r.name,
    onclick: () => {
      fx('tick');
      if (++knocks >= 4) return done();
      b.style.fontSize = 74 + knocks * 14 + 'px';
      wobble(b);
    },
  });
  b.append(art('Present'));
  return shown(b, tr('Knock on it a few times.'));
}

// The seal breaks in two, the flap goes up and the letter comes out.
function envelope(r: Reward, done: () => void) {
  let taps = 0;
  const b = thing(
    'envelope',
    tr('Unwrap ') + r.name,
    '0 -14 200 184',
    `<path class="in" d="M20 60h160v90a8 8 0 0 1-8 8H28a8 8 0 0 1-8-8z"/>
     <g class="sheet"><rect x="34" y="63" width="132" height="84" rx="4"/><path d="M50 80h100M50 95h100M50 110h64"/></g>
     <path class="front" d="M20 60l80 58 80-58v90a8 8 0 0 1-8 8H28a8 8 0 0 1-8-8z"/><path class="fold" d="M22 156l58-52M178 156l-58-52"/>
     <path class="flap" d="M20 60h160l-74 62q-6 5-12 0z"/>
     <g class="wax"><path class="half" d="M100 98c-9-3-20 2-20 12s-1 21 20 22l-4-9 6-8-5-8z"/><path class="half" d="M100 98c9-3 20 2 20 12s1 21-20 22l-4-9 6-8-5-8z"/></g>`,
    () => {
      if (++taps > 2) return;
      const [p, q] = b.querySelectorAll('.half');
      if (taps === 1) {
        fx('tick');
        b.classList.add('split');
        return void wobble(b, 5);
      }
      fx('tick');
      for (const [e, d] of [
        [p, -1],
        [q, 1],
      ] as const)
        move(
          e,
          [
            { transform: 'none', opacity: 1 },
            { transform: `translate(${d * 34}px, 60px) rotate(${d * 80}deg)`, opacity: 0 },
          ],
          { duration: 420, easing: 'ease-in', fill: 'forwards' },
        );
      b.classList.add('open');
      later(done, calm ? 0 : 1250);
    },
  );
  return shown(b, tr('Break the seal.'));
}

// Every tap blows it up a little more, until it bursts.
function balloon(r: Reward, done: () => void) {
  let air = 0;
  const b = thing(
    'balloon',
    tr('Unwrap ') + r.name,
    '0 -46 200 276',
    `<path class="string" d="M100 142c-10 22 12 34 0 60"/><g class="tag"><rect x="82" y="196" width="36" height="26" rx="4"/><path d="M100 196v26M82 209h36"/></g>
     <g class="air">${[
       'M100 140C66 126 46 96 52 64l48 14z',
       'M52 64c4-28 24-46 48-46v60z',
       'M100 18c24 0 44 18 48 46l-48 14z',
       'M148 64c6 32-14 62-48 76V78z',
     ]
       .map((d) => `<path class="shard" d="${d}"/>`)
       .join('')}<path class="shard" d="M92 148l8-10 8 10z"/><path class="shine" d="M70 50c4-10 10-15 18-18"/></g>`,
    () => {
      if (air > 4) return;
      const g = b.querySelector<SVGElement>('.air')!;
      if (++air > 4) {
        fx('bad');
        b.classList.add('gone');
        burst(b, '.shard');
        return void later(done, calm ? 0 : 560);
      }
      fx('tick');
      g.style.scale = (1 + air * 0.09) as unknown as string;
      move(g, [{ transform: 'scale(1)' }, { transform: 'scale(1.09, .95)' }, { transform: 'scale(1)' }], 260);
    },
  );
  return shown(b, tr('Blow it up until it bursts.'));
}

// The label shows three signs, and the wheels of the lock have to show the same.
const SIGNS = ['★', '♥', '◆', '●'];
function chest(r: Reward, done: () => void) {
  const want = shuffle(SIGNS).slice(0, 3),
    at = want.map((s) => (SIGNS.indexOf(s) + 1 + rnd(3)) % 4),
    pic = h('div', { className: 'parcel chest', ariaHidden: 'true' });
  pic.innerHTML = `<svg viewBox="0 -22 220 192"><path class="gold" d="M40 80h140v20H40z"/><g class="lid"><path class="wood" d="M24 84V66c0-26 18-42 40-42h92c22 0 40 16 40 42v18z"/><path class="iron" d="M24 72h172v12H24zM56 25h14v59H56zM150 25h14v59h-14z"/></g>
    <path class="wood" d="M24 84h172v66a8 8 0 0 1-8 8H32a8 8 0 0 1-8-8z"/><path class="iron" d="M24 84h172v10H24zM56 84h14v74H56zM150 84h14v74h-14z"/></svg>`;
  let open = false;
  const wheels = want.map((_, i) => {
    const b = btn(
      SIGNS[at[i]],
      () => {
        if (open) return;
        at[i] = (at[i] + 1) % 4;
        b.textContent = SIGNS[at[i]];
        fx('tick');
        move(b, [{ transform: 'rotateX(70deg)' }, { transform: 'none' }], 160);
        if (!want.every((s, k) => SIGNS[at[k]] === s)) return;
        open = true;
        fx('ok');
        lock.classList.add('off');
        later(() => pic.classList.add('open'), calm ? 0 : 320);
        later(done, calm ? 0 : 1150);
      },
      { className: 'wheel' },
    );
    return b;
  });
  const lock = h('div', { className: 'lock', role: 'group', ariaLabel: tr('The lock') }, ...wheels);
  return shown(
    h(
      'div',
      { className: 'chested' },
      pic,
      lock,
      h('p', { className: 'code' }, h('span', { textContent: want.join(' ') })),
    ),
    tr('Turn the wheels until they show the same signs as the label.'),
  );
}

// Cracks run from where it was hit. After a few hits the ice falls apart.
const CUBE = [
  'M40 60l60-30 14 44-40 16z',
  'M100 30l60 30-20 28-26-14z',
  'M40 60l34 30-10 44-24-6z',
  'M74 90l40-16 8 46-58 14z',
  'M114 74l26 14 20-28v68l-38-8z',
  'M40 128l24 6 36 26v0L40 130z',
  'M64 134l58-14-22 40z',
  'M122 120l38 8-60 32z',
];
function ice(r: Reward, done: () => void) {
  let hits = 0;
  const b = thing(
    'ice',
    tr('Unwrap ') + r.name,
    '0 0 200 185',
    `<ellipse class="pool" cx="100" cy="164" rx="76" ry="11"/><g class="gift"><rect x="76" y="84" width="48" height="40" rx="4"/><path d="M100 84v40M76 100h48M100 84c-6-14-22-14-20-4 1 5 12 5 20 4 8 1 19 1 20-4 2-10-14-10-20 4"/></g>
     ${CUBE.map((d) => `<path class="shard" d="${d}"/>`).join('')}<path class="shine" d="M52 66l40-20M52 78l18-9"/><g class="cracks"></g>`,
    (e) => {
      if (hits > 4) return;
      const svg = b.firstChild as Element,
        q = svg.getBoundingClientRect(),
        // From the keyboard there is no place, so any will do.
        [x, y] = e.detail
          ? [((e.clientX - q.x) / q.width) * 200, ((e.clientY - q.y) / q.height) * 185]
          : [70 + rnd(60), 60 + rnd(60)];
      if (++hits > 4) {
        fx('ok');
        b.classList.add('gone');
        burst(b, '.shard', 60);
        return void later(done, calm ? 0 : 700);
      }
      fx('tick');
      const from = [Math.max(52, Math.min(148, x)), Math.max(56, Math.min(134, y))];
      let d = '';
      for (let i = 0, a = rnd(360); i < 4; i++, a += 70 + rnd(40)) {
        let [u, v] = from;
        d += `M${u} ${v}`;
        for (let k = 0; k < 3; k++) {
          const t = ((a + rnd(50) - 25) * Math.PI) / 180;
          [u, v] = [
            Math.max(44, Math.min(156, u + Math.cos(t) * 13)),
            Math.max(50, Math.min(140, v + Math.sin(t) * 13)),
          ];
          d += `L${u.toFixed(1)} ${v.toFixed(1)}`;
        }
      }
      b.querySelector('.cracks')!.insertAdjacentHTML('beforeend', `<path d="${d}"/>`);
      wobble(b, 4);
    },
  );
  return shown(b, tr('Break the ice.'));
}

// The foil comes off under a finger. There is a plain button too, for keyboards and shaky hands.
function scratch(r: Reward, contents: (r: Reward) => Child, done: () => void) {
  const under = h('div', { inert: true }, contents(r)),
    c = h('canvas', { ariaHidden: 'true' }),
    x = c.getContext('2d', { willReadFrequently: true })!;
  let begun = false,
    last: number[] | null = null;
  const cover = new ResizeObserver(() => {
    if (begun || !under.offsetWidth) return;
    c.width = under.offsetWidth;
    c.height = under.offsetHeight;
    x.fillStyle = '#9aa3b2';
    x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = '#c3cad6';
    x.font = '600 18px sans-serif';
    for (let y = 22; y < c.height + 20; y += 34)
      for (let k = (y % 68) - 60; k < c.width; k += 130) x.fillText(tr('scratch me'), k, y);
  });
  cover.observe(under);
  c.onpointerdown = (e) => {
    c.setPointerCapture(e.pointerId);
    begun = true;
    last = null;
    c.onpointermove!(e);
  };
  c.onpointermove = (e) => {
    if (!e.buttons) return;
    const at = [e.offsetX, e.offsetY];
    x.globalCompositeOperation = 'destination-out';
    x.lineWidth = 38;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(...((last || at) as XY));
    x.lineTo(at[0] + 0.1, at[1]);
    x.stroke();
    last = at;
  };
  c.onpointerup = () => {
    const d = x.getImageData(0, 0, c.width, c.height).data;
    let clear = 0,
      n = 0;
    for (let i = 3; i < d.length; i += 40) {
      n++;
      if (!d[i]) clear++;
    }
    if (clear > n * 0.5) {
      cover.disconnect();
      done();
    }
  };
  return h(
    'div',
    {},
    h('div', { className: 'scratch' }, under, c),
    h(
      'p',
      {},
      btn(
        tr('Just show me'),
        () => {
          cover.disconnect();
          done();
        },
        { className: 'quiet' },
      ),
    ),
  );
}

const WRAPS: Record<string, (r: Reward, done: () => void) => HTMLElement> = { box, envelope, balloon, chest, ice };
export const wrapped = (r: Reward, contents: (r: Reward) => Child, done: () => void) =>
  Object.hasOwn(WRAPS, r.wrap!) ? WRAPS[r.wrap!](r, done) : scratch(r, contents, done);
