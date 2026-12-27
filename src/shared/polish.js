import dive from '../../data/questions/pl/dive.txt';
import wordle from '../../data/questions/pl/wordle.txt';
import groups from '../../data/questions/pl/groups.txt';
import ranks from '../../data/questions/pl/ranks.txt';
import emoji from '../../data/questions/pl/emoji.txt';
import clues from '../../data/questions/pl/clues.txt';
import quick from '../../data/questions/pl/quick.txt';
import shell from '../../data/questions/pl/shell.txt';
import pixel from '../../data/questions/pl/pixel.txt';
import year from '../../data/questions/pl/year.txt';
import typing from '../../data/questions/pl/typing.txt';
import words from '../../data/words-pl.txt';
// Everything Polish that the games need. It is big, so only gifts with Polish questions load it (see ready() in content.js).
export default { questions: { wordle, dive, groups, ranks, emoji, clues, quick, shell, pixel, year }, typing, words };
