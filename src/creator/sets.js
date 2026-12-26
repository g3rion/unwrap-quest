import { GAMES } from '../shared/games.js';
// Ready-made choices of games. `plain` ones need no English.
export const PLAIN =
  'code memory crit cable simon pairs mines sums picross pest chess sudoku parking pour snake merge spot'.split(' ');
export const SETS = {
  All: Object.keys(GAMES),
  'Short, six games': 'wordle flags pairs crit quick code'.split(' '),
  'No English needed': PLAIN,
  'Logic and memory': 'code memory cable simon pairs mines sums picross order chess sudoku parking pour'.split(' '),
  'Words and knowledge':
    'wordle dive groups flags cipher ranks order emoji clues scramble quick odd search typing'.split(' '),
  'Quick hands': 'crit pest snake merge spot typing sums simon memory'.split(' '),
  None: [],
};
