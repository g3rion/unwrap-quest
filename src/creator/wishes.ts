import { THEMES } from '../shared/theme.ts';
// Ready texts for every occasion, for whoever stares at an empty field. They fit anyone, and the giver can change them.
const ANY = {
  intro: [
    'I hid something for you. Win enough points and it’s yours.',
    'No wrapping paper this time. You have to play for it.',
  ],
  finale: [
    'That’s all of it. I hope you had as much fun as I had hiding it.',
    'You found everything. Enjoy it!',
    'Well played. Now go and use what you’ve won.',
  ],
};
type Texts = { intro: string[]; finale: string[] };
const SETS: Record<string, Texts> = {
  arcade: {
    intro: ['Player one, are you ready? The loot is waiting.', 'Every game brings you closer to the final chest.'],
    finale: ['Game over, and you won.', 'All loot collected. Good game!', 'New high score. The prize is yours.'],
  },
  birthday: {
    intro: [
      'One more year, a few more games. Your present is at the end.',
      'Cake is easy to get. This present you have to win.',
    ],
    finale: [
      'All the best! I hope this year brings you many good surprises.',
      'Happy birthday once more. May all your wishes come true.',
      'That was the last present. Now it’s time for cake!',
    ],
  },
  love: {
    intro: ['I could just say it, but this is more fun.', 'Something small for the most important person I know.'],
    finale: [
      'Thank you for being with me. I love you.',
      'Every day with you is a good one. This is a small thank you.',
      'You had my heart before the first game.',
    ],
  },
  christmas: {
    intro: ['Your present isn’t under the tree. It’s in here.', 'Santa left this one locked. Play to get it out.'],
    finale: [
      'Merry Christmas! Rest, eat well and enjoy the time together.',
      'All the best for Christmas and the New Year.',
      'That was the last present. Leave some gingerbread for me!',
    ],
  },
  halloween: {
    intro: ['Something is rattling behind this door. Do you dare?', 'No tricks. Well, maybe a few.'],
    finale: [
      'You made it out alive. Here is your treat.',
      'The ghosts are impressed. Happy Halloween!',
      'All the sweets are yours. Share a few with me.',
    ],
  },
  spring: {
    intro: ['The best egg is hidden in here.', 'Spring is here, and so is a little surprise for you.'],
    finale: [
      'You found them all. Happy Easter!',
      'Have a sunny spring and a lot of rest.',
      'The basket is full. Enjoy!',
    ],
  },
  thanks: {
    intro: ['A plain thank you seemed too small.', 'You helped me a lot. Now it’s my turn.'],
    finale: [
      'Thank you for everything. It means a lot to me.',
      'I won’t forget what you did. Thank you!',
      'The world needs more people like you.',
    ],
  },
  graduation: {
    intro: ['The hard part is behind you. This part is for fun.', 'All that work deserves a reward.'],
    finale: [
      'Congratulations! I’m proud of you.',
      'You earned this, and not only by playing.',
      'Next stop: whatever you want. Good luck!',
    ],
  },
};
Object.assign(SETS, {
  wedding: {
    intro: ['Two people, one present. Help each other!', 'A small test of how well you play together.'],
    finale: [
      'All the best on your new path together!',
      'May every day be as good as your wedding day.',
      'Be good to each other, and laugh a lot.',
    ],
  },
  anniversary: {
    intro: ['Do you remember how it all began?', 'One more year, one more reason to celebrate.'],
    finale: [
      'Thank you for all these years. Here’s to the next ones.',
      'I would choose you again, every time.',
      'To us, and to everything still ahead.',
    ],
  },
  baby: {
    intro: [
      'Congratulations! This one is for the new parents.',
      'Something to play with one hand, while the other one rocks the cradle.',
    ],
    finale: [
      'All the best to the whole family, and many quiet nights.',
      'Welcome to the world! We can’t wait to meet you.',
      'Enjoy every moment. They grow so fast.',
    ],
  },
  parents: {
    intro: ['You taught me how to play. Show me you still can.', 'For everything you do, here’s a little something.'],
    finale: [
      'Thank you for everything. I love you.',
      'You’re the best. Today you have it in writing.',
      'Put your feet up today. You’ve earned it.',
    ],
  },
  home: {
    intro: ['New keys, new walls, and something hidden inside.', 'A new home needs a present. Can you find it?'],
    finale: [
      'May it always be warm, loud and full of friends here.',
      'All the best in your new place. When is the party?',
      'Lots of good days between these walls!',
    ],
  },
});
const NOTES = [
  'I thought of you when I saw this.',
  'Use it soon and tell me how it was.',
  'You’ve wanted this for a while, haven’t you?',
  'This one is my favourite.',
];
export const allTexts = [ANY, ...Object.values(SETS)].flatMap((x) => [...x.intro, ...x.finale]).concat(NOTES);
export const texts = (theme: string, field: string) =>
  field === 'note'
    ? NOTES
    : [...(field === 'intro' ? [THEMES[theme].intro] : []), ...(SETS[theme] || ANY)[field as keyof Texts]];
