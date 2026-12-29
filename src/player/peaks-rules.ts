import type { XY } from '../shared/types.ts';
import { shuffle, rnd } from '../shared/dom.ts';
// A short solitaire: three peaks of cards. A card that nothing lies on can go onto the pile when it is one higher or one
// lower than the top one there. Aces fit onto kings.
export const ROWS = [3, 6, 9, 10];
const SEATS: XY[] = [];
[
  [3, 9, 15],
  [2, 4, 8, 10, 14, 16],
  [1, 3, 5, 7, 9, 11, 13, 15, 17],
  [0, 2, 4, 6, 8, 10, 12, 14, 16, 18],
].forEach((r, y) => r.forEach((x) => SEATS.push([x, y])));
export { SEATS };
// The cards that lie on each one
export const OVER = SEATS.map(([x, y]) =>
  SEATS.flatMap(([a, b], i) => (b === y + 1 && Math.abs(a - x) === 1 ? [i] : [])),
);
export const free = (gone: number[], i: number) => !gone.includes(i) && OVER[i].every((k) => gone.includes(k));
export const fits = (a: number, b: number) => [1, 12].includes(Math.abs((a % 13) - (b % 13)));
// Plays by itself: a card to clear when there is one, the one that opens the most, and otherwise a new one from the stock.
function attempt(cards: number[], stock: number[]) {
  const gone: number[] = [],
    way: number[] = [];
  let top = stock[0],
    s = 1;
  for (;;) {
    const can = SEATS.map((_, i) => i).filter((i) => free(gone, i) && fits(cards[i], top));
    if (can.length) {
      const i = can[rnd(can.length)];
      gone.push(i);
      way.push(i);
      top = cards[i];
      if (gone.length === SEATS.length) return way;
    } else if (s < stock.length) {
      top = stock[s++];
      way.push(-1);
    } else return null;
  }
}
// A deal that can be won, and one way to do it: numbers of cards, and -1 for a new card.
export function deal() {
  for (;;) {
    const all = shuffle(Array.from({ length: 52 }, (_, i) => i)),
      cards = all.slice(0, SEATS.length),
      stock = all.slice(SEATS.length);
    for (let k = 0; k < 40; k++) {
      const way = attempt(cards, stock);
      if (way) return { cards, stock, way };
    }
  }
}
