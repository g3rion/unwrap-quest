import type { Entry } from '../shared/types.ts';
import { tr } from '../shared/i18n.ts';
import { norm } from '../shared/text.ts';
import { TOPICS, SUBS } from '../shared/content.ts';
// What a question is about, for whoever has missed a few times. Most questions know their topic. Those from “A bit of
// everything” and for children are of all sorts, so their answers are sorted here, in both languages.
const SORTS = {
  films:
    'Titanic|Spider-Man|Finding Nemo|Jurassic Park|The Lord of the Rings|Harry Potter|Up|Ratatouille|Jaws|Toy Story|Król Lew|The Lion King|Frozen|Władca Pierścieni|Pogromcy duchów|Kevin sam w domu|Kraina lodu|Gdzie jest Nemo',
  cartoons:
    'Snow White|SpongeBob|Little Red Riding Hood|The Three Little Pigs|Tooth Fairy|Cinderella|Hansel and Gretel|Królewna Śnieżka|Czerwony Kapturek|Trzy świnki|Zębowa wróżka|Kopciuszek|Jaś i Małgosia|Smok wawelski|wizard|ghost|witch|dragon|Skull|Alien|bajka|smok|queen|magic|Dagger|Shield|Crown|sword|cloak|Korona|robot',
  gaming: 'Controller|Joystick|Wiedźmin|quest',
  nature:
    'slime|tiger|ocean|storm|camel|summer|winter|cloud|grass|horse|mouse|sheep|snake|zebra|flower|forest|kitten|monkey|rabbit|spider|turtle|chicken|dolphin|giraffe|penguin|rainbow|dinosaur|elephant|Rainbow trout|Queen bee|Butterfly|Night|Snail|Hedgehog|Owl|Bee|Crab|Octopus|Clover|Ladybug|Scorpion|Worm|Fox|Cactus|Wolf|Bat|Dog|Cat|Frog|Lion|Pig|Panda|chmura|wiosna|wyspa|burza|bocian|deszcz|drzewo|foka|grzyb|jeżyk|kaczka|konik|kotek|krowa|królik|kurczak|kwiat|małpa|motyl|myszka|osioł|piesek|plaża|ryba|sowa|śnieg|tęcza|tygrys|wiatr|wilk|wróbel|żaba|żyrafa|noc|Pingwin|Ślimak|Słoń|Dinozaur|Jeż|Pszczoła|Koniczyna|Pies|Kot|Lew|Świnia',
  science: 'lunar|rocket|planet|Moon|Moonwalk|Magnet|Test tube|Star|Bomb|rakieta|gwiazda|Księżyc|Bomba|purity',
  christmas: 'Santa Claus|Święty Mikołaj',
  food: 'sweet|infusion|lemon|bread|honey|juice|sugar|coffee|onion|apple|candy|pizza|banana|cheese|orange|pancake|sandwich|water|Green tea|Hot dog|Piece of cake|Chocolate|Mushroom|Burger|Strawberry|Ice cream|Cupcake|chleb|cukier|gruszka|jabłko|jogurt|kakao|lizak|mleko|naleśnik|owoce|serek|Miód|Kawa|Czekolada|Truskawka|Banan|Lody|Babeczka',
  music: 'ukulele|piano|violin|guitar|music|dance|Bell|Fortepian',
  books: 'Sherlock Holmes|książka',
  travel:
    'captain|scout|gasoline|train|plane|pirate|Pirates|treasure|Bicycle|Anchor|Fire engine|rower|domek|pilot|pirat|piraci|pociąg|sanki|Wóz strażacki',
  home: 'clock|ladder|mirror|candle|pillow|umbrella|chair|phone|window|house|light|table|spoon|pencil|Toothbrush|Key|Lock|kubek|klucz|parasol|lampa|zegar|poduszka|obraz|drabina|telefon|dywan|komin|okno|Lustro|Zapałka|Szczoteczka do zębów|Budzik',
  fashion: 'Sock|kapelusz|okulary|kieszeń|torba',
  history: 'zamek|Złotówka',
  sayings:
    'Raining cats and dogs|Cold turkey|Time bomb|Keep a secret|Mysia dziura|Słoń w składzie porcelany|Kupić kota w worku|Bułka z masłem|Bujać w obłokach|Wilk w owczej skórze|Czas to pieniądz|Mowa jest srebrem a milczenie złotem|Niedaleko pada jabłko od jabłoni|Kto rano wstaje temu Pan Bóg daje|Z deszczu pod rynnę',
  play: 'squad|picnic|puzzle|chess|circus|school|snowman|balloon|party|Birthday|Present|Teddy|Trophy|farmer|friend|karta|balon|piłka|prezent|klocki|kółko|lalka|latawiec|szkoła|Urodziny|Bałwan|Miś',
  mind: 'heart|smile|dream|happy|lucky|sleep|sekret|Sen|Pomysł|radio|stack|green|sunny',
  art: 'Mona Lisa',
};
export const NAMES: Record<string, string> = {
  sayings: 'Sayings',
  play: 'Fun and games',
  mind: 'Feelings, ideas and words from every day',
  art: 'Art',
};
let sorted: Map<string, string> | undefined;
const find = (word: string) => {
  sorted ||= new Map(
    Object.entries(SORTS).flatMap(([k, v]) => v.split('|').map((w) => [norm(w), k] as [string, string])),
  );
  return sorted.get(norm(word));
};
// `e` is a question, `word` its answer.
export function about(e: Entry, word: string) {
  if (e.mine || !e.topic) return '';
  const loose = e.topic === 'general' || e.topic === 'kids',
    id = (loose && find(word)) || (e.topic === 'general' ? '' : e.topic),
    name = NAMES[id] || TOPICS[id],
    part = !loose && SUBS[id]?.[e.sub!];
  return name ? tr`Category: ${tr(name) + (part ? ', ' + tr(part) : '')}.` : '';
}
