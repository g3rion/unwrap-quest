import type { Ui } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h, btn } from '../../shared/dom.ts';
import { sensible, draw, fitting } from '../state.ts';
import { read, was, start, names } from '../match.ts';
import { about } from '../category.ts';
import { move } from '../fx.ts';

export default async function pixel(u: Ui) {
  const p = draw('pixel', 1, fitting('pixel', 'pixel', 1))[0],
    RES = u.by([9, 14, 20, 30, 45, 80], [5, 8, 12, 18, 28, 60], [3, 5, 7, 10, 15, 24]),
    STEP = u.by([100, 95, 85, 75, 60, 40], [100, 90, 80, 65, 50, 30], [100, 85, 70, 50, 35, 20]);
  let r = 0,
    cost = 0;
  const cv = h('canvas', { className: 'px', width: 240, height: 240 }),
    src = h('canvas', { width: 240, height: 240 }),
    sx = src.getContext('2d');
  cv.setAttribute('role', 'img');
  cv.setAttribute('aria-label', tr('Pixelated picture'));
  const paint = () => {
    const n = RES[r],
      t = h('canvas', { width: n, height: n }),
      x = t.getContext('2d'),
      c = cv.getContext('2d');
    x!.drawImage(src, 0, 0, n, n);
    c!.imageSmoothingEnabled = false;
    c!.clearRect(0, 0, 240, 240);
    c!.drawImage(t, 0, 0, 240, 240);
  };
  // The whole picture comes out before the result.
  const finish = (v: number) => {
    cv.getContext('2d')!.drawImage(src, 0, 0);
    cv.classList.add('sharp');
    move(
      cv,
      [
        { filter: 'blur(12px)', scale: 0.94 },
        { filter: 'none', scale: 1 },
      ],
      { duration: 450, easing: 'ease-out' },
    );
    // Says it at once and in green, or an earlier wrong guess would still stand there in red.
    if (v) u.say(tr`Correct, it’s ${p.n[0]}.`, 'ok');
    else u.say('');
    u.end(v, v ? tr`Correct, it’s ${p.n[0]}.` : tr`It was: ${p.n[0]}.`, 500);
  };
  const miss = (t: string) => {
    if (++r > 5) return finish(0);
    paint();
    u.slip();
    u.set(STEP[r] - cost);
    move(cv, [{ filter: 'blur(9px)' }, { filter: 'none' }], 260);
    u.say(t, 'bad');
  };
  u.about(about(p, p.n[0]));
  u.set(100);
  u.body.append(
    cv,
    u.ask(tr('What is it?'), (g) => {
      const x = read(g, p.n, names());
      x.ok
        ? finish(STEP[r] - cost)
        : x.name
          ? miss(tr`${was(g, x)}Not that.`)
          : sensible(g)
            ? miss(tr`Not ${g}.`)
            : u.say(tr`“${g}” isn’t in my dictionary. That was free.`, 'bad');
    }),
    h(
      'div',
      { className: 'row', style: 'margin-top:12px' },
      btn(tr('Sharpen'), () => miss(tr('A bit sharper.'))),
      u.hint(
        10,
        () => p.hint || start(p.n[0], u.tried()),
        () => {
          cost = 10;
          u.set(STEP[r] - 10);
        },
      ),
    ),
  );
  if (p.img) {
    const im = new Image();
    im.src = p.img;
    try {
      await im.decode();
    } catch (e) {}
    const s = Math.min(im.width, im.height);
    sx!.drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, 240, 240);
  } else {
    sx!.fillStyle = '#eaf0e8';
    sx!.fillRect(0, 0, 240, 240);
    sx!.fillStyle = '#000';
    sx!.font = '180px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
    sx!.textAlign = 'center';
    sx!.textBaseline = 'middle';
    sx!.fillText(p.e!, 120, 130);
  }
  paint();
}
