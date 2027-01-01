import type { Task } from './types.ts';
import { tr } from './i18n.ts';
// What a reward for a task asks for, in words
const NAMES: Record<Task['what'], (n: number) => string> = {
  games: (n) => (n === 1 ? tr('Score points in one game') : tr`Score points in ${n} different games`),
  stars: (n) =>
    n === 1 ? tr('Get three stars in one game (80 points)') : tr`Get three stars in ${n} games (80 points in each)`,
  full: (n) => (n === 1 ? tr('Get all 100 points in one game') : tr`Get all 100 points in ${n} games`),
};
export const taskName = (r: { task?: Task }, n = r.task!.n) => NAMES[r.task!.what](n);
