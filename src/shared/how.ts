// How each game is played, in a few short steps. Shown before the first try and behind the question mark.
export const HOW = {
  wordle: [
    'Type a word with as many letters as there are squares, and press Enter.',
    'Green: right letter, right place. Yellow: the letter is in the word, but somewhere else. Grey: not in the word.',
    'Use the colours for your next guess. The sooner you get it, the more points.',
  ],
  dive: [
    'You get a question with many right answers. Type one and press Enter.',
    'An obvious answer gives few points. A rare one that hardly anybody thinks of gives a lot.',
    'There are five questions, each with its own clock. All your answers add up.',
  ],
  tunes: [
    'Press play and listen to a tiny piece of a song.',
    'Know it? Type the title. If not, let it play a bit longer. The longer the piece, the fewer the points.',
  ],
  groups: [
    'Among the 16 tiles there are four groups of four that belong together.',
    'Tap four tiles you think are a group, then check them.',
    'Some tiles seem to fit in two groups. You have a few mistakes to spare.',
  ],
  flags: [
    'You see a small piece of a flag. Type the name of the country.',
    'Show more pieces if you need them. Each one makes the answer worth less.',
  ],
  shell: [
    'You get a task for a Linux computer. Type the command that does it.',
    'Any command that really does the job counts.',
  ],
  cipher: [
    'The word on the screen was turned into a code. Work out the original and type it in.',
    'Take it letter by letter, with pen and paper if you like. A hint or a skip is always there.',
  ],
  ranks: [
    'Two things, one question: is the second one higher or lower than the first?',
    'Pick your answer. The more right ones, the more each of them gives.',
  ],
  order: [
    'Put the things in the order the question asks for.',
    'Move them up and down with the arrows, then press Check.',
    'What is already right stays marked, so you can fix the rest.',
  ],
  emoji: [
    'The little pictures together stand for one thing: a film, a saying, a place or something else.',
    'Type what it is. Small typing mistakes are fine.',
  ],
  clues: [
    'You read a clue about a person, a thing or a place. The first is the hardest.',
    'Type who or what it is, or ask for the next clue. Fewer clues, more points.',
  ],
  scramble: [
    'The letters of a word are mixed up. Put them back in order and type the word.',
    'A few words, and the clock is running. Skip one if you are stuck.',
  ],
  pixel: [
    'The picture is made of big blocks. Every miss makes it sharper, and so does the button.',
    'Type what it shows as soon as you know. There is no clock, but every step costs points.',
  ],
  quick: [
    'Every question has its own short clock. Pick an answer before it runs out.',
    'A wrong answer gives nothing. On the hard level it also takes away half a question.',
  ],
  code: [
    'A few colours are hidden in a row. No colour appears twice.',
    'Fill the row and check it. You learn how many colours are in the right place, and how many are right but in another place.',
    'Use that for the next try until you have the whole row.',
  ],
  memory: [
    'Numbers appear on the grid. Look where they are.',
    'Tap the squares in order: 1, 2, 3 and so on. The numbers disappear after your first tap.',
    'Every round has more numbers.',
  ],
  crit: [
    'A marker runs back and forth. Stop it with the button or the space bar.',
    'The gold middle gives full points, the red part half.',
    'It gets faster and the zone gets smaller.',
  ],
  odd: ['Four things, and three of them have something in common.', 'Tap the one that does not belong.'],
  cable: [
    'Every tile holds a piece of the line. Tap a tile to turn it.',
    'Join the pieces so that everything is connected to the start in the middle.',
    'Lit pieces are already connected. Begin next to the start and work outwards.',
  ],
  simon: [
    'Coloured fields light up one after another. Watch and remember.',
    'Then tap them in the same order.',
    'Every round adds one more.',
  ],
  pairs: [
    'Turn over two cards. If they match, they stay open.',
    'Remember what you have seen, and find all the pairs in as few turns as you can.',
  ],
  mines: [
    'Tap a square to open it. A number tells you how many mines touch that square, corners included.',
    'Think you know where a mine is? Mark it with a flag, by the flag button or a right click.',
    'Open every square without a mine to win.',
  ],
  search: [
    'The words under the grid are hidden among the letters.',
    'Drag across a word from its first letter to its last, or tap both ends.',
  ],
  typing: [
    'Type the sentence right where it stands. What is right lights up, and mistakes turn red.',
    'The clock starts with your first letter. Speed counts, and every mistake you leave in costs points.',
  ],
  sums: ['Solve the sum, type the answer and press Enter.', 'You have one minute. Do as many as you can.'],
  picross: [
    'Fill squares to make a picture. The numbers say how many squares in a row belong together.',
    '“3 1” means three filled squares, a gap, then one more. Numbers at the side are for the row, numbers on top for the column.',
    'Start with the biggest numbers. They leave the least choice.',
  ],
  chess: [
    'You play White. Tap a piece, and the squares it can go to light up. Tap one of them.',
    'Mate means that the black king is attacked and has no way out.',
    'Look at checks first. You have three tries for each puzzle.',
  ],
  sudoku: [
    'Fill the grid with the numbers 1 to 6.',
    'No number may repeat in a row, in a column or in a box with thick borders.',
    'Tap an empty square, then a number. Look for the row or box with the fewest gaps.',
  ],
  parking: [
    'The car with the present has to leave through the gap on the right.',
    'Cars only move forwards and backwards. Drag the ones in the way.',
    'The number of free moves stands under the car park. After that each one costs a little, and undoing gives it back.',
  ],
  pour: [
    'Tap a glass to lift it, then tap another to pour.',
    'You can pour onto the same colour or into an empty glass, as long as there is room.',
    'Finish when every glass holds a single colour. You can undo as often as you like.',
  ],
  snake: [
    'Steer the snake with the arrows on the keyboard or on the screen, or by swiping.',
    'Eat to grow and collect points.',
    'Do not run into the walls or into yourself. You have three lives.',
  ],
  merge: [
    'Swipe or press an arrow, and all tiles slide that way.',
    'Two equal numbers that meet become one, twice as big.',
    'Keep the biggest tile in a corner, and make the target number.',
  ],
  spot: [
    'The two pictures look the same, but five things are different.',
    'Tap a difference in either picture. Wrong taps cost points.',
  ],
  pest: ['Tap the monsters as soon as they pop up.', 'Leave the presents alone, they cost you points.'],
  know: [
    'These questions come from the person who made this gift, and they are about the two of you.',
    'Pick an answer. The first one counts most, and another try, if there is one, gives fewer points.',
  ],
  place: [
    'You get the name of a city or a country, and a map.',
    'Tap where you think it is. You can move the pin until you press Here!',
    'The closer you are, the more points you get.',
  ],
  outline: [
    'You see the shape of a country. Type its name.',
    'After a wrong guess you learn how far away that country is, and in which direction the right one lies.',
    'Six tries for each shape. The sooner, the more points.',
  ],
  year: [
    'You read what happened. Slide to the year you think it was.',
    'The buttons move it by one year or by ten.',
    'You don’t have to hit it exactly. Every year off costs a little.',
  ],
  jigsaw: [
    'The picture is cut into pieces that lie in the wrong places.',
    'Drag a piece onto another one, or tap both. They change places.',
    'Pieces that belong together lose the line between them. The fewer moves, the better.',
  ],
  tower: [
    'A box slides from side to side. Tap or press space to drop it.',
    'What sticks out over the edge is cut off, so the next box gets narrower.',
    'Three in a row exactly on top, and it grows back a little.',
  ],
  common: [
    'There are always two round cards, and exactly one picture is on both.',
    'Find it and tap it on either card. The pictures can be turned and in another size.',
    'A wrong tap costs a few points.',
  ],
  cross: [
    'Pick a square or a clue and type the word. Tap a square again to switch between across and down.',
    'A word that fits turns green and stays. Its letters help you with the ones that cross it.',
    'Accents and capitals don’t matter. One letter can be revealed for a few points.',
  ],
  golf: [
    'Pull back from the ball like with a slingshot and let go. The longer the arrow, the harder the shot.',
    'Sand slows the ball down, water costs a stroke, and arrows on the grass show where it slopes.',
    'Every hole has a par. Stay within it for full points. Each stroke more costs a little.',
  ],
  lights: [
    'Tap a window and its light changes. The windows above, below, left and right of it change as well.',
    'Turn off every light in the house.',
    'Pressing the same window twice changes nothing, and the order doesn’t matter.',
  ],
  stroke: [
    'Put your finger or the mouse on a corner and follow the lines without letting go. Tapping one corner after another works, too.',
    'Go along every line exactly once. You may cross a corner as often as you like.',
    'Stuck? Corners where an odd number of lines meet are good places to start.',
  ],
  slide: [
    'Tap a tile next to the gap and it slides over. You can move a whole row at once.',
    'Put the numbers in order from the top left, with the gap at the end.',
    'Finish the top row first, then the one below.',
  ],
  beat: [
    'Notes fall down four lanes. Press a lane just when its note reaches the line.',
    'On a keyboard these are the keys D, F, J and K, or the four arrows.',
    'It works without sound as well. Pressing at nothing costs a little.',
  ],
  bricks: [
    'Slide the bar with your finger, the mouse or the arrow keys, and tap to send the ball off.',
    'The ball leaves the bar towards the side where it hit it, so you can aim.',
    'Every brick gives points. You have three balls.',
  ],
  blocks: [
    'Shapes fall one by one. Swipe to move them, tap to turn them, or use the buttons and arrow keys.',
    'A row without a gap disappears.',
    'Clear enough rows before the pile reaches the top.',
  ],
  bubbles: [
    'Aim with your finger or the mouse and let go to shoot. The bubble can bounce off the walls.',
    'Three or more of one colour next to each other pop.',
    'Whatever hangs on nothing falls down with them, so aim high.',
  ],
  maze: [
    'Your lamp shows only what is near. Walk with the arrows or by swiping.',
    'Paths you have already seen stay faintly visible.',
    'There is a present somewhere in each of the two mazes. The first few seconds are free, so take a look around.',
  ],
  ships: [
    'Ships of different lengths hide under the water. Tap a square to look there.',
    'When you hit one, try the squares next to it. Ships lie straight and never touch each other.',
    'A number of misses is free. After that each one costs a little.',
  ],
  four: [
    'You and the computer take turns to drop a disc into a column. You begin.',
    'Four of your own in a row win: across, down or slanted.',
    'Look at what the computer could do next, too.',
  ],
  hanoi: [
    'Tap a peg to pick up its top disc, and another peg to put it down.',
    'A larger disc never goes on a smaller one.',
    'Move the whole tower to the last peg. To get the biggest disc over, everything else has to wait in the middle.',
  ],
  riddle: [
    'Each house has one thing from every shelf. The clues tell you where they belong.',
    'Tap a picture below, then its place in a house. Tap it in the house to take it back.',
    'A clue turns green when it’s true and red when it isn’t.',
  ],
  shade: [
    'The left half shows a colour. Mix the same one on the right with the sliders.',
    'Begin with the kind of colour, then its strength and brightness.',
    'It doesn’t have to be exact. What looks the same counts as the same.',
  ],
  tones: [
    'Every card hides a sound. Tap two cards that sound the same.',
    'Pairs you have found stay open, and you can listen to them again.',
    'Can’t listen right now? The button below shows a sign for every sound.',
  ],
  cards: [
    'Take any open card that is one higher or one lower than the card on the pile. Suits don’t matter, and an ace goes with a two and a king.',
    'A card opens when nothing lies on it any more.',
    'Nothing fits? Turn over a new card. There is always a way to clear the table, and you can undo moves.',
  ],
};
