import { GAMES } from '../shared/games.js';
// Ready-made choices of games. `plain` ones need no English.
export const PLAIN =
  'code memory crit cable simon pairs mines sums picross pest chess sudoku parking pour snake merge spot jigsaw tower common golf'.split(
    ' ',
  );
// Games a child of about six to ten can play, without long words and hard facts
export const KIDS =
  'memory simon pairs spot common jigsaw tower pest crit snake parking pour cable sums quick odd emoji pixel scramble search know golf'.split(
    ' ',
  );
export const SETS = {
  All: Object.keys(GAMES),
  'Short, six games': 'wordle flags pairs crit quick code'.split(' '),
  'Without words': PLAIN,
  'Logic and memory': 'code memory cable simon pairs mines sums picross order chess sudoku parking pour jigsaw'.split(
    ' ',
  ),
  'Words and knowledge':
    'wordle dive groups flags cipher ranks order emoji clues scramble quick odd search typing place outline year cross'.split(
      ' ',
    ),
  'Quick hands': 'crit pest snake merge spot typing sums simon memory tower common golf'.split(' '),
  None: [],
};
