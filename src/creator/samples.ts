import type { GameId, Level } from '../shared/types.ts';
import type { Draft, DraftReward } from './draft.ts';
import { tr, getLang } from '../shared/i18n.ts';
import { h, btn } from '../shared/dom.ts';
import { art, artUrl } from '../shared/art.ts';
import { GAMES } from '../shared/games.ts';
import { b64 } from '../shared/bytes.ts';
import { fresh, newReward, filled } from './draft.ts';
// Three finished gifts to play before making one. Whoever likes one can start from the same shape, with their own things
// inside. `rewards` holds the shape, and `inside` what is only in the sample.
type Sample = {
  alone?: boolean;
  pic?: string;
  name?: string;
  about?: string;
  theme: string;
  title: string;
  intro: string;
  finale: string;
  games: string;
  plays?: string;
  final?: boolean;
  levels?: Partial<Record<GameId, Level>>;
  rewards: (Partial<DraftReward> & { name: string })[];
  inside: { text?: string; url?: string; file?: boolean }[];
  need?: number;
};
export const SAMPLES: Record<string, Sample> = {
  // The one behind "Try it" on the start page: a single short game and a single present. It isn't on a card.
  first: {
    alone: true,
    theme: 'birthday',
    title: 'Happy birthday!',
    intro: 'Your presents are locked. Play for points to open them.',
    finale: 'Happy birthday once more. May all your wishes come true.',
    games: 'pairs spot place jigsaw common quick',
    plays: 'pairs',
    final: false,
    levels: { pairs: 'easy' },
    rewards: [{ type: 'coupon', name: 'Something from me', wrap: 'chest' }],
    inside: [{ text: 'One dinner, cooked by me' }],
    need: 10,
  },
  key: {
    pic: 'Key',
    name: 'A game key',
    about: 'The code shows itself sign by sign, and three locks guard it.',
    theme: 'arcade',
    title: 'Insert coin',
    intro: 'Beat the games, bank the points, take the loot.',
    finale: 'Game over, and you won.',
    games: 'crit pest snake tower code golf',
    rewards: [{ type: 'text', name: 'Game key', slow: true }],
    inside: [{ text: 'DEMO7-GAMEK-EY123' }],
  },
  trip: {
    pic: 'Boat',
    name: 'A trip and a coupon',
    about: 'A link in a sealed envelope and a coupon in a chest.',
    theme: 'birthday',
    title: 'Happy birthday!',
    intro: 'Your presents are locked. Play for points to open them.',
    finale: 'Happy birthday once more. May all your wishes come true.',
    games: 'pairs spot place jigsaw common quick',
    rewards: [
      { type: 'coupon', name: 'Something from me', wrap: 'chest' },
      { type: 'link', name: 'The big one', wrap: 'envelope' },
    ],
    inside: [{ text: 'One dinner, cooked by me' }, { url: 'https://example.com/weekend-by-the-sea' }],
  },
  letter: {
    pic: 'Letter',
    name: 'A letter and a picture',
    about: 'A few kind words to scratch off, and a file in a block of ice.',
    theme: 'love',
    title: 'This one is for you',
    intro: 'A few games stand between you and a little something from me.',
    finale: 'You found everything. Enjoy it!',
    games: 'memory simon emoji pairs cable parking',
    rewards: [
      { type: 'text', name: 'A letter', wrap: 'scratch' },
      { type: 'file', name: 'A picture', wrap: 'ice' },
    ],
    inside: [{ text: 'You make ordinary days better. Thank you for being here!' }, { file: true }],
  },
};
// The sample needs a file, so here is a small postcard, painted on the spot.
async function postcard() {
  const c = h('canvas', { width: 640, height: 420 }),
    x = c.getContext('2d')!,
    sky = x.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, '#ffb3c4');
  sky.addColorStop(1, '#ffe7c9');
  x.fillStyle = sky;
  x.fillRect(0, 0, 640, 420);
  for (const [name, a, b, q] of [
    ['Heart', 70, 50, 70],
    ['Heart', 500, 70, 54],
    ['Butterfly', 440, 190, 80],
    ['Bouquet', 210, 90, 250],
    ['Teddy', 60, 220, 160],
  ] as const) {
    const i = h('img', { src: artUrl(name) });
    await i.decode();
    x.drawImage(i, a, b, q, q);
  }
  const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, 'image/png'));
  return { file: 'postcard.png', mime: 'image/png', data: b64(await blob!.arrayBuffer()) };
}
const off = (games: string) => (Object.keys(GAMES) as GameId[]).filter((g) => !games.split(' ').includes(g)),
  texts = (s: Sample) => ({ theme: s.theme, title: tr(s.title), intro: tr(s.intro), finale: tr(s.finale) }),
  shape = (r: Sample['rewards'][number]): DraftReward => ({ ...newReward(), ...r, name: tr(r.name) });
export async function sample(id: string): Promise<Draft> {
  const s = SAMPLES[id],
    rewards: DraftReward[] = [];
  for (const [i, r] of s.rewards.entries()) {
    const x = s.inside[i];
    rewards.push({
      ...shape(r),
      ...(x.file
        ? await postcard()
        : x.text
          ? { text: x.url || /^DEMO/.test(x.text) ? x.text : tr(x.text) }
          : (x as { url: string })),
      need: s.need || 60 + i * 90,
      own: true,
    });
  }
  return {
    ...fresh(),
    lang: getLang(),
    ...texts(s),
    off: off(s.plays || s.games),
    levels: s.levels || {},
    final: s.final ?? true,
    wheel: s.final ?? true,
    rewards,
  };
}
// Turns the draft into one like the sample. What the giver has already put in stays.
export function like(st: Draft, id: string) {
  const s = SAMPLES[id],
    full = st.rewards.filter(filled);
  Object.assign(st, texts(s), { off: off(s.games), minutes: 0, final: true, view: 'map' });
  const rest = s.rewards.filter((r) => {
    const f = full.find((f) => f.type === r.type);
    if (f) Object.assign(f, { wrap: f.wrap || r.wrap || '', slow: f.slow || !!r.slow });
    return !f;
  });
  st.rewards = [...full, ...rest.map(shape)];
}
// The cards. `last` is the sample played last: that one offers to start from it.
let last = '';
export const samples = (play: (st: Draft) => void, use: (id: string) => void) =>
  h(
    'div',
    { className: 'samples' },
    ...Object.entries(SAMPLES)
      .filter(([, s]) => !s.alone)
      .map(([id, s]) =>
        h(
          'div',
          { className: 'sample' + (last === id ? ' seen' : '') },
          art(s.pic!),
          h('b', { textContent: tr(s.name!) }),
          h('p', { textContent: tr(s.about!) }),
          btn(last === id ? tr('Play again') : tr('Play it'), async (e) => {
            (e.target as HTMLButtonElement).disabled = true;
            last = id;
            play(await sample(id));
          }),
          last === id ? btn(tr('Make one like it'), () => use(id), { className: 'main' }) : null,
        ),
      ),
  );
