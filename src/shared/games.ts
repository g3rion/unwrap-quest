import type { GameId, Gift } from './types.ts';
// Every game: its name, and what it is about
export const GAMES = {
  wordle: ['Word guess', 'A few tries at a word. Like Wordle.'],
  dive: ['Deep dive', 'Name the most obscure answer you can. Like Krillion.'],
  tunes: ['Name that tune', 'Guess the song from as little as possible. Like Songless.'],
  groups: ['Four groups', 'Sort 16 tiles into four groups. Like Connections.'],
  flags: ['Flag peek', 'Name the country from a piece of its flag.'],
  shell: ['Shell shock', 'Type the right Linux command.'],
  cipher: ['Decrypt', 'Work out what the scrambled word says.'],
  ranks: ['Higher or lower', 'More or less? Keep the streak going.'],
  order: ['In order', 'Put things in the right order.'],
  emoji: ['Emoji talk', 'What do these emojis stand for?'],
  clues: ['Who or what am I', 'Fewer clues, more points.'],
  scramble: ['Unscramble', 'Jumbled words, and the clock is running.'],
  pixel: ['Pixelated', 'Name the picture before it gets sharp.'],
  quick: ['Quickfire', 'Quick questions, a few seconds each.'],
  code: ['Colour code', 'Crack the code of colours. Like Mastermind.'],
  memory: ['Memory grid', 'Click the numbers in order, once they vanish.'],
  crit: ['Crit check', 'Stop the marker in the gold zone.'],
  odd: ['Odd one out', 'Three belong together. Find the fourth.'],
  cable: ['Fix the network', 'Turn the cables until everyone is online.'],
  simon: ['Repeat after me', 'Watch the lights, then play them back.'],
  pairs: ['Pairs', 'Find the pairs in as few turns as you can.'],
  mines: ['Minefield', 'Clear the field without stepping on a mine.'],
  search: ['Word search', 'Six words are hiding in the letters.'],
  typing: ['Speed typing', 'Type a silly sentence, fast and without mistakes.'],
  sums: ['Quick sums', 'One minute of mental arithmetic.'],
  picross: ['Picture logic', 'Fill the grid so that every number is right.'],
  chess: ['Chess puzzle', 'Find the move that ends the game.'],
  sudoku: ['Small sudoku', 'Numbers 1 to 6, each once in every row, column and box.'],
  parking: ['Parking', 'Get the car with the present out of the car park.'],
  pour: ['Pour the colours', 'Sort the colours, one to a glass.'],
  snake: ['Snake', 'Eat, grow, and don’t bite yourself.'],
  merge: ['Join the tiles', 'Join equal numbers. Like 2048.'],
  spot: ['Spot the difference', 'Two pictures, five differences.'],
  pest: ['Pest control', 'Hit the monsters, not the presents.'],
  know: ['How well do you know me?', 'Questions from the one who sent you this.'],
  place: ['Where is it?', 'Find cities and countries on the map.'],
  outline: ['Shape of a country', 'Name the country from its outline.'],
  year: ['Which year?', 'When did it happen? The closer, the better.'],
  jigsaw: ['Jigsaw', 'Put the picture back together.'],
  tower: ['Tower', 'Stack the boxes, one on top of the other.'],
  common: ['Shared picture', 'Two cards, one picture in common. Be quick.'],
  cross: ['Mini crossword', 'Seven words that cross each other.'],
  golf: ['Mini golf', 'Five holes, as few strokes as you can.'],
  lights: ['Lights out', 'Get the whole house dark. Every window turns its neighbours, too.'],
  stroke: ['One stroke', 'Draw the figure without lifting the pen.'],
  slide: ['Sliding tiles', 'Put the numbers in order with the help of one gap.'],
  beat: ['Keep the beat', 'Press the lanes in time with the drum.'],
  bricks: ['Brick breaker', 'Keep the ball in the air until every brick is gone.'],
  blocks: ['Falling blocks', 'Fill whole rows with the shapes that fall.'],
  bubbles: ['Bubbles', 'Shoot at bubbles of the same colour, and they pop.'],
  maze: ['Dark maze', 'You only see a few steps ahead. Find the present.'],
  ships: ['Ships', 'Find the fleet that hides under the water.'],
  four: ['Four in a row', 'Against the computer. Who gets four in a row first?'],
  hanoi: ['Tower of discs', 'Move the tower, one disc at a time.'],
  riddle: ['Who lives where?', 'A few clues, and everything finds its house.'],
  shade: ['Match the colour', 'Mix the same colour with three sliders.'],
  tones: ['Pairs by ear', 'Find the cards that sound the same.'],
  cards: ['Three peaks', 'A short card game for one. Clear the table.'],
} satisfies Record<string, [string, string]>;

// On a page with many games they stand in groups. Every game is in exactly one.
export const GROUPS = {
  words: ['Words', 'wordle groups scramble cipher search emoji typing cross'.split(' ')],
  facts: ['Knowledge', 'dive tunes flags shell ranks order clues pixel quick odd know place outline year'.split(' ')],
  logic: [
    'Logic',
    'code cable mines picross chess sudoku parking pour merge jigsaw lights stroke slide ships four hanoi riddle cards'.split(
      ' ',
    ),
  ],
  quick: [
    'Quick hands and memory',
    'memory crit simon pairs sums snake spot pest tower common golf beat bricks blocks bubbles maze shade tones'.split(
      ' ',
    ),
  ],
};
export const groupOf = (id: string) =>
  (Object.keys(GROUPS) as (keyof typeof GROUPS)[]).find((g) => (GROUPS[g][1] as string[]).includes(id));
// The groups that have any of these games: [[group, name, games], ...]. A handful of games needs no headings.
export const grouped = (ids: GameId[]): [string, string, GameId[]][] => {
  const all = (Object.entries(GROUPS) as [string, [string, GameId[]]][])
    .map(([g, [name, on]]): [string, string, GameId[]] => [g, name, on.filter((id) => ids.includes(id))])
    .filter((x) => x[2].length);
  return ids.length > 8 ? all : [['', '', all.flatMap((x) => x[2])]];
};

// Some games wear other clothes for people who don't share the topic the game was first made for.
export const LOOKS: Partial<Record<GameId, Record<string, [string, string]>>> = {
  cable: {
    garden: ['Water the garden', 'Turn the pipes until every flower gets water.'],
    lights: ['Light the tree', 'Turn the wires until every bulb is on.'],
  },
  crit: { plain: ['Bullseye', 'Stop the marker in the gold zone.'] },
  cipher: { plain: ['Secret writing', 'Work out what the hidden word is.'] },
};
export const lookOf = (id: GameId, { topics, theme }: Pick<Gift, 'topics' | 'theme'>) =>
  id === 'cable'
    ? theme === 'christmas'
      ? 'lights'
      : topics.includes('tech')
        ? ''
        : 'garden'
    : (id === 'crit' && !topics.includes('gaming')) || (id === 'cipher' && !topics.includes('tech'))
      ? 'plain'
      : '';
// Name and description of a game, as this gift shows it. Its icon is in icons.ts.
export const face = (id: GameId, gift: Pick<Gift, 'topics' | 'theme'>) => LOOKS[id]?.[lookOf(id, gift)] || GAMES[id];
// About how many minutes one try takes. A try gives about 60 points.
const MINUTES: Record<GameId, number> = {
  wordle: 3,
  dive: 2,
  tunes: 3,
  groups: 4,
  flags: 2,
  shell: 3,
  cipher: 3,
  ranks: 1.5,
  order: 2,
  emoji: 2,
  clues: 3,
  scramble: 1.5,
  pixel: 2,
  quick: 1.5,
  code: 3,
  memory: 2,
  crit: 1,
  odd: 2,
  cable: 2,
  simon: 2,
  pairs: 2,
  mines: 3,
  search: 3,
  typing: 1,
  sums: 1,
  picross: 5,
  chess: 2,
  sudoku: 5,
  parking: 3,
  pour: 3,
  snake: 3,
  merge: 4,
  spot: 2,
  pest: 1,
  know: 2,
  place: 2,
  outline: 3,
  year: 2,
  jigsaw: 4,
  tower: 1.5,
  common: 1.5,
  cross: 4,
  golf: 3,
  lights: 2,
  stroke: 2,
  slide: 3,
  beat: 1,
  bricks: 2,
  blocks: 4,
  bubbles: 3,
  maze: 2,
  ships: 3,
  four: 2,
  hanoi: 2,
  riddle: 3,
  shade: 2,
  tones: 2,
  cards: 3,
};
const pace = (ids: GameId[]) => ids.reduce((a, id) => a + (MINUTES[id] || 2.5), 0) / (ids.length || 1) / 60;
export const minutesOf = (ids: GameId[], points: number) => points * pace(ids);
export const pointsIn = (ids: GameId[], minutes: number) => minutes / (pace(ids) || 1);
// After a try a game rests, so that the others get their turn: ten seconds for every game in the gift, unless the giver
// chose a time. In seconds.
export const restOf = (games: number, own?: number | string) =>
  own === undefined || own === '' ? Math.max(30, games * 10) : +own;
export const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
