import type { Draft, Song } from './draft.ts';
import { drop as takeOff } from './undo.ts';
import { watch, toggle, refit, tell } from '../shared/unfold.ts';
import { tr } from '../shared/i18n.ts';
import { h, btn } from '../shared/dom.ts';
import { un } from '../shared/bytes.ts';
import { norm } from '../shared/text.ts';
import { suggest } from './analyze.ts';
import { mono, clip, nameOf, record, canRecord, RATE } from './audio.ts';
import { bind, field } from './form.ts';
import { spot } from './checks.ts';

// The full sound of files added in this visit, so the clip can still be moved. Only the last one is kept decoded.
const SOURCE = new WeakMap<Song, Blob>();
let last: { s?: Song; d?: Float32Array } = {};
const samples = async (s: Song) => {
  if (last.s !== s) last = { s, d: await mono(await SOURCE.get(s)!.arrayBuffer()) };
  return last.d!;
};
let playing: { c: AudioContext; b: HTMLElement } | null = null;
// Songs have no id of their own, so they get a number for as long as the page is open.
const keys = new WeakMap<Song, string>();
let count = 0;
const keyOf = (s: Song) => {
  if (!keys.has(s)) keys.set(s, `song-${++count}`);
  return keys.get(s);
};
// A copy of a song for undo keeps its number and its full sound.
export const carry = (from: Song, to: Song) => {
  if (SOURCE.has(from)) SOURCE.set(to, SOURCE.get(from)!);
  if (keys.has(from)) keys.set(to, keys.get(from)!);
};
export const hush = () => {
  playing?.c.close();
  if (playing) playing.b.textContent = '▶';
  playing = null;
};
async function listen(s: Song, i: number, b: HTMLElement) {
  const again = playing?.b === b;
  hush();
  if (again) return;
  const c = new AudioContext(),
    me = (playing = { c, b }),
    x = await c.decodeAudioData(un(s.clips![i]).buffer),
    o = c.createBufferSource();
  if (playing !== me) return;
  o.buffer = x;
  o.connect(c.destination);
  o.onended = () => playing === me && hush();
  o.start();
  b.textContent = '■';
}
async function prepare(s: Song, blob: Blob) {
  SOURCE.set(s, blob);
  const d = await samples(s);
  if (d.length < RATE * 3) throw Error(tr('That’s too short. A clip needs at least three seconds.'));
  const picks = suggest(d, RATE);
  Object.assign(s, {
    picks,
    clips: picks.map((p) => clip(d, p.at)),
    pick: Math.max(
      0,
      picks.findIndex((p) => p.name === 'Chorus'),
    ),
    length: d.length / RATE,
  });
}
const time = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

export function songs(st: Draft, touch: () => void) {
  const box = h('div'),
    msg = h('p', { className: 'msg', role: 'status' });
  const say = (t: string, bad?: boolean) => {
    msg.className = 'msg' + (bad ? ' bad' : '');
    tell(msg, t);
  };
  let busy = false;
  const work = async (f: () => Promise<void>) => {
    if (busy) return;
    busy = true;
    try {
      await f();
    } catch (e) {
      say(e.message, true);
    }
    busy = false;
    draw();
    touch();
  };
  const addFiles = (files: FileList) =>
    work(async () => {
      const failed: string[] = [];
      for (const [i, f] of [...files].entries()) {
        say(tr`Listening to ${f.name}, ${i + 1} of ${files.length}…`);
        await new Promise((r) => setTimeout(r));
        const { title, artist } = nameOf(f.name, await f.arrayBuffer()),
          t = norm(title);
        const s = st.songs.find((x) => !x.clips && t && norm(x.n.split('|')[0]) === t) || {
          n: title,
          hint: artist && tr`it’s by ${artist}`,
        };
        try {
          await prepare(s, f);
          if (!st.songs.includes(s)) st.songs.push(s);
        } catch (e) {
          failed.push(f.name);
        }
      }
      say(
        failed.length
          ? tr`Couldn’t read ${failed.join(', ')}. Try MP3, OGG, M4A or WAV.`
          : tr('Done. Listen to the suggestions and keep the one you like.'),
        failed.length > 0,
      );
    });
  const row = (s: Song, i: number) => {
    const pickRow = h(
      'div',
      { className: 'row picks' },
      ...(s.picks || []).map((p, j) => {
        const play = btn('▶', () => listen(s, j, play).catch(() => say(tr('That clip can’t be played.'), true)), {
          ariaLabel: tr`Listen: ${tr(p.name)}`,
        });
        const choose = btn(
          tr(p.name) + (p.name === 'Saved clip' ? '' : `, ${time(p.at)}`),
          () => {
            s.pick = j;
            touch();
            draw();
          },
          { className: s.pick === j ? 'on' : '' },
        );
        choose.setAttribute('aria-pressed', s.pick === j);
        const both = h('span', { className: 'pick' }, play, choose);
        both.dataset.key = `${keyOf(s)}-${p.name}`;
        both.dataset.pop = '';
        return both;
      }),
    );
    let move: HTMLElement | null = null;
    if (SOURCE.has(s)) {
      const at = s.picks![s.pick!].at,
        out = h('span', { className: 'mut small', textContent: time(at) });
      const range = h('input', {
        type: 'range',
        min: 0,
        max: Math.max(0, s.length! - 4),
        step: 0.5,
        ariaLabel: tr('Move the clip'),
        oninput: () => (out.textContent = time(+range.value)),
        onchange: () =>
          work(async () => {
            const v = +range.value,
              c = clip(await samples(s), v);
            let j = s.picks!.findIndex((p) => p.name === 'My choice');
            if (j < 0) j = s.picks!.push({} as { name: string; at: number }) - 1;
            s.picks![j] = { name: 'My choice', at: v };
            s.clips![j] = c;
            s.pick = j;
            say('');
          }),
      });
      range.value = at as unknown as string;
      move = h('label', { className: 'row move' }, tr('Or move it'), range, out);
    }
    const file = h('input', {
      type: 'file',
      accept: 'audio/*',
      hidden: true,
      onchange: () =>
        file.files![0] &&
        work(async () => {
          say(tr('Listening…'));
          await prepare(s, file.files![0]);
          say('');
        }),
    });
    const rec = btn(tr('Record a tab'), () => guide(s));
    const item = h(
      'div',
      { className: 'item' + (s.clips ? ' ready' : '') },
      h(
        'div',
        { className: 'two' },
        spot(
          'song-' + i,
          h(
            'div',
            {},
            bind(s, 'n', touch, { ariaLabel: tr('Song title'), placeholder: tr('Title | other accepted title') }),
          ),
        ),
        bind(s, 'hint', touch, { ariaLabel: tr('Hint'), placeholder: tr('Hint (optional)') }),
      ),
      s.clips
        ? pickRow
        : h('p', {
            className: 'mut small',
            style: 'margin:8px 0 0',
            textContent: tr('No sound yet, so the game skips this one.'),
          }),
      move,
      h(
        'div',
        { className: 'row', style: 'margin-top:8px' },
        btn(s.clips ? tr('Replace the file') : tr('Add a file'), () => file.click()),
        rec,
        file,
        btn(tr('Remove'), () => {
          takeOff(st.songs, i, s.n || tr('Song title'), () => {
            touch();
            draw();
          });
        }),
      ),
    );
    item.dataset.key = keyOf(s);
    return item;
  };
  // Recording step by step. `song` is the one that gets the clip, or none for a new song.
  const studio = h('div', { className: 'studio', hidden: true });
  const guide: { (song?: Song): void; again?: [Song | undefined, string] | null } = (song) => {
    if (busy) return;
    const title = h('input', { value: song?.n || '', placeholder: tr('Title | other accepted title') }),
      close = btn(tr('Close'), () => toggle(studio, false));
    const steps = canRecord()
      ? [
          [tr('Open the song in another tab'), tr('Any player will do. Stop it just before the part you want.')],
          [
            tr('Press “Start recording” and pick that tab'),
            tr('Your browser asks what to share. Choose the tab with the song and leave “Also share tab audio” on.'),
          ],
          [tr('Press play'), tr('Recording starts with the first sound and stops by itself after 20 seconds.')],
        ]
      : [];
    const go = btn(tr('Start recording'), () => listenIn(song, title.value.trim()), { className: 'main' });
    studio.replaceChildren(
      h('h3', { textContent: tr('Record a song from a tab') }),
      steps.length
        ? h(
            'ol',
            {},
            ...steps.map(([a, b]) =>
              h('li', {}, h('b', { textContent: a }), h('span', { className: 'mut', textContent: b })),
            ),
          )
        : h('p', {
            textContent: tr('This needs Chrome or Edge on a computer. Here you can add music files instead.'),
          }),
      ...(steps.length
        ? [
            field(tr('Song title'), '', title),
            h('div', { className: 'row' }, go, close),
            h('p', {
              className: 'mut small',
              textContent: tr('Record only what you are allowed to use. Some services forbid recording.'),
            }),
          ]
        : [close]),
    );
    toggle(studio, true);
    studio.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  const listenIn = (song: Song | undefined, name: string) => {
    let stop = false;
    const page = document.title,
      text = h('b', { textContent: tr('Pick the tab with the song') }),
      bar = h('i'),
      meter = h('div', { className: 'meter', ariaHidden: 'true' }, bar);
    refit(studio, () =>
      studio.replaceChildren(
        h('div', { className: 'live', role: 'status' }, h('span', { className: 'dot', ariaHidden: 'true' }), text),
        meter,
        btn(tr('Stop'), () => (stop = true)),
      ),
    );
    work(async () => {
      const s = song || { n: name, hint: '' };
      if (name) s.n = name;
      try {
        const b = await record(
          (left, loud) => {
            const t = left === null ? tr('Press play on the song') : tr`Recording, ${left}s left`;
            if (text.textContent !== t) {
              text.textContent = t;
              // The tab with the song is in front, so the countdown is in the name of this one too.
              document.title = left === null ? '▶ …' : `● ${left}`;
            }
            studio.classList.toggle('on', left !== null);
            bar.style.scale = `${Math.min(1, loud * 1.4)} 1`;
          },
          () => stop,
        );
        text.textContent = tr('Finding the best part…');
        await prepare(s, b);
        if (!st.songs.includes(s)) st.songs.push(s);
        toggle(studio, false);
        say(
          s.n
            ? tr`Recorded “${s.n.split('|')[0].trim()}”. Listen to the suggestions and keep the one you like.`
            : tr('Recorded. Now type the title of the song below.'),
        );
      } catch (e) {
        guide.again = [song, name];
        throw e;
      } finally {
        studio.classList.remove('on');
        document.title = page;
      }
    }).then(() => {
      if (!guide.again) return;
      const [a, n] = guide.again;
      guide.again = null;
      guide(a);
      if (n) studio.querySelector('input')!.value = n;
    });
  };
  const all = h('input', {
    type: 'file',
    accept: 'audio/*',
    multiple: true,
    hidden: true,
    onchange: () => {
      addFiles(all.files!);
    },
  });
  const drop = h(
    'div',
    { className: 'drop' },
    btn(tr('Record a song'), () => guide(), { className: 'main' }),
    btn(tr('Add music files'), () => all.click(), { className: 'main' }),
    h('span', { className: 'mut', textContent: tr('You can also drop files here, several at once.') }),
    all,
  );
  drop.ondragover = (e) => {
    e.preventDefault();
    drop.classList.add('over');
  };
  drop.ondragleave = () => drop.classList.remove('over');
  drop.ondrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    drop.classList.remove('over');
    addFiles(e.dataTransfer!.files);
  };
  const draw = () => {
    const moved = watch(box);
    hush();
    const n = st.songs.filter((s) => s.clips).length;
    box.replaceChildren(
      drop,
      studio,
      msg,
      h('p', {
        className: n && n < 5 ? 'few' : 'mut',
        textContent: n
          ? tr`${n} ${n === 1 ? 'song is' : 'songs are'} ready.${n < 5 ? tr(' Add at least 5, or songs repeat too soon.') : ''}`
          : tr('No songs yet, so Name that tune isn’t in the gift.'),
      }),
      ...st.songs.map(row),
      btn(tr('Add a song without a file'), () => {
        st.songs.push({ n: '', hint: '' });
        touch();
        draw();
      }),
    );
    moved();
  };
  draw();
  return box;
}
