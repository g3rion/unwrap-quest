import { GAMES } from '../shared/games.ts';
// Ready-made choices of games. `plain` ones need no English.
export const PLAIN =
  'code memory crit cable simon pairs mines sums picross pest chess sudoku parking pour snake merge spot jigsaw tower common golf lights stroke slide beat bricks blocks bubbles maze ships four hanoi riddle shade tones cards'.split(
    ' ',
  );
// Games a child of about six to ten can play, without long words and hard facts
export const KIDS =
  'memory simon pairs spot common jigsaw tower pest crit snake parking pour cable sums quick odd emoji pixel scramble search know golf stroke bricks bubbles maze ships four hanoi shade tones'.split(
    ' ',
  );
export const SETS: Record<string, string[]> = {
  All: Object.keys(GAMES),
  'Short, six games': 'wordle flags pairs crit quick code'.split(' '),
  'Without words': PLAIN,
  'Logic and memory':
    'code memory cable simon pairs mines sums picross order chess sudoku parking pour jigsaw lights stroke slide ships four hanoi riddle tones cards'.split(
      ' ',
    ),
  'Words and knowledge':
    'wordle dive groups flags cipher ranks order emoji clues scramble quick odd search typing place outline year cross'.split(
      ' ',
    ),
  'Quick hands':
    'crit pest snake merge spot typing sums simon memory tower common golf beat bricks blocks bubbles maze'.split(' '),
  None: [],
};
