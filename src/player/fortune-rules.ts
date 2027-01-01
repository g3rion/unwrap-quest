import { tr } from '../shared/i18n.ts';
import { D, S, line, resting } from './state.ts';
// The wheel of fortune turns once for every few different games with points. All turns together add about a twentieth of
// what the last reward needs, however many games and rewards there are, so it helps along but doesn't play for anybody.
const many = () => D.games.length,
  every = () => (many() <= 5 ? 2 : many() <= 12 ? 3 : many() <= 30 ? 4 : 5),
  most = () => Math.floor(many() / every()),
  scored = () => D.games.filter((id) => S.best[id]! > 0).length;
export const turns = () => (D.wheel ? Math.min(most(), Math.floor(scored() / every())) - (S.spun || 0) : 0);
// How many games are left to the next turn, or 0 when there won't be another one
export const until = () => (Math.floor(scored() / every()) < most() ? every() - (scored() % every()) : 0);
export type Prize = { say: string; n?: number; text?: string; pic?: string; hint?: boolean; wake?: boolean };
export function prizes(): Prize[] {
  const unit = (0.05 * (line().at(-1)?.need || 0)) / most(),
    a = Math.max(1, Math.round(unit / 2)),
    b = Math.max(a + 1, Math.round(unit)),
    c = Math.max(b + 2, Math.round(unit * 2.5)),
    points = (n: number) => ({ n, text: '+' + n, say: n === 1 ? tr('One more point!') : tr`${n} more points!` }),
    // A free hint is worth something only where hints cost points, and waking the games only while some rest.
    hint = D.hints === 'normal' && { hint: true, pic: 'Light bulb', say: tr('Your next hint is free.') },
    wake = D.games.some(resting) && {
      wake: true,
      pic: 'Bell',
      say: tr('All games are awake. Nothing rests now.'),
    };
  return [
    points(a),
    hint || points(b),
    points(b),
    wake || points(a),
    points(c),
    hint || points(a),
    points(b),
    points(a),
  ];
}
export { most };
