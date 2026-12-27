// Polish texts. The left side is the English text from the code, see i18n.js. Keep {0}, {1}… and spaces at the ends.
// Where a word changes with a number, the text is a function: many(5, 'gra', 'gry', 'gier') gives 'gier'.
const many = (n, one, few, more) =>
  +n === 1 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : more;
const pts = (n) => `${n} ${many(n, 'punkt', 'punkty', 'punktów')}`;
const letters = (n) => `${n} ${many(n, 'literę', 'litery', 'liter')}`;
const chars = (n) => `${n} ${many(n, 'znak', 'znaki', 'znaków')}`;
const lives = (n) => `${many(n, 'Zostało', 'Zostały', 'Zostało')} ${n} ${many(n, 'życie', 'życia', 'żyć')}.`;
const state = (s) =>
  ({
    flagged: 'oznaczone',
    closed: 'zakryte',
    empty: 'puste',
    filled: 'zamalowane',
    'crossed out': 'skreślone',
  })[s] ?? (/nearby/.test(s) ? `min obok: ${parseInt(s)}` : String(s));

export default {
  // Creator
  'Make a gift': 'Zrób prezent',
  'This page needs a secure address (https) and a current browser.':
    'Ta strona wymaga bezpiecznego adresu (https) i aktualnej przeglądarki.',
  'Kept in this browser': 'Zapisane w tej przeglądarce',
  'This browser won’t keep your work. Save your copy.':
    'Ta przeglądarka nie zapamięta Twojej pracy. Zapisz swoją kopię.',

  Rewards: 'Nagrody',
  'They open in this order. Each game gives up to 100 points for the best try, and the score carries over. The points adjust to the games you pick below, and you can type your own.':
    'Otwierają się w tej kolejności. Każda gra daje do 100 punktów za najlepszą próbę, a punkty przechodzą na kolejną nagrodę. Progi dopasowują się do gier wybranych niżej, możesz też wpisać własne.',
  '{0} {1} up to {2} points. Recommended: {3}.': (n, _, max, best) =>
    `${n} ${many(n, 'gra daje', 'gry dają', 'gier daje')} najwyżej ${pts(max)}. Zalecane progi: ${best}.`,
  'Add a reward': 'Dodaj nagrodę',
  'Use the recommended points': 'Przywróć zalecane progi',
  'Reward {0}': 'Nagroda {0}',
  'Code or message': 'Kod lub wiadomość',
  Link: 'Link',
  File: 'Plik',
  'Kind of reward': 'Rodzaj nagrody',
  'What’s inside': 'Co jest w środku',
  'a game key, voucher code, password, letter…': 'klucz do gry, kod z bonu, hasło, list…',
  'an e-ticket, album, video, gift page…': 'e-bilet, album, film, strona z prezentem…',
  '{0} is {1}. Files can be up to 15 MB, so put it online and use a link instead.':
    '{0} ma {1}. Plik może mieć najwyżej 15 MB, więc wrzuć go do sieci i użyj linku.',
  Name: 'Nazwa',
  'they see this': 'widoczna w grze',
  Kind: 'Rodzaj',
  Points: 'Punkty',
  'Your message': 'Twoja wiadomość',
  'optional, shown with the reward': 'opcjonalna, pokaże się przy nagrodzie',
  Wrapping: 'Opakowanie',
  None: 'Brak',
  'Scratch card': 'Zdrapka',
  'Box to unwrap': 'Pudełko do rozpakowania',
  Remove: 'Usuń',
  Occasion: 'Okazja',
  Look: 'Wygląd',
  Title: 'Tytuł',
  'Opening message': 'Wiadomość na start',
  optional: 'opcjonalna',
  'The hidden way out': 'Ukryte wyjście',
  'A gift shouldn’t be a chore. When they’ve had enough, tell them how: double-click or double-tap an empty spot on the page with the games, type this word and press Enter. Everything opens at once. The game never mentions it. Leave it empty to switch it off.':
    'Prezent nie ma być przykrym obowiązkiem. Gdy ta osoba będzie miała dość, powiedz jej, co zrobić: kliknąć lub stuknąć dwa razy w puste miejsce na stronie z grami, wpisać to słowo i nacisnąć Enter. Wszystko otworzy się od razu. Gra nigdzie o tym nie wspomina. Zostaw puste, żeby to wyłączyć.',
  'Way-out word': 'Słowo wyjścia',
  'Another word': 'Inne słowo',
  'Quiet help: after 20 tries without a reward, the points they need slowly drop, down to 70%':
    'Cicha pomoc: po 20 próbach bez nagrody próg powoli spada, najniżej do 70%',
  Lock: 'Zabezpieczenia',
  'Both are optional. The password is real protection. The date is for a surprise you send early: until that day and time they only see a countdown and can’t play, then the games open by themselves. It goes by the clock on their device.':
    'Oba są opcjonalne. Hasło naprawdę chroni prezent. Data przydaje się, gdy wysyłasz niespodziankę wcześniej: do wybranego dnia i godziny ta osoba widzi tylko odliczanie i nie może grać, a potem gry otwierają się same. Liczy się zegar na jej urządzeniu.',
  'Password to open it': 'Hasło do otwarcia',
  'six characters or more': 'co najmniej sześć znaków',
  'Opening date': 'Data otwarcia',
  Games: 'Gry',
  Difficulty: 'Trudność',
  Pace: 'Tempo',
  'Relaxed: longer timers': 'Spokojne: więcej czasu',
  Normal: 'Zwykłe',
  'Tough: shorter timers': 'Ostre: mniej czasu',
  Hints: 'Podpowiedzi',
  Free: 'Za darmo',
  'Cost points': 'Kosztują punkty',
  Topics: 'Tematy',

  'Countries and flags': 'Kraje i flagi',
  'Video games': 'Gry komputerowe',
  'Computers and Linux': 'Komputery i Linux',
  Christmas: 'Boże Narodzenie',
  'Songs for Name that tune': 'Piosenki do gry „Co to za piosenka”',
  Questions: 'Pytania',
  Finish: 'Gotowe',

  'Make the link': 'Zrób link',
  'Try it': 'Wypróbuj',
  'Save my copy': 'Zapisz moją kopię',
  'Saved. Keep it to yourself: it shows the rewards.':
    'Zapisane. Zachowaj ten plik dla siebie, bo widać w nim nagrody.',
  'Load a copy or old songs': 'Wczytaj kopię lub stare piosenki',
  'Saved {0}, {1}. Upload it to the folder docs/gifts in your repository. The link works a minute or two later.':
    'Zapisano {0}, {1}. Wgraj ten plik do folderu docs/gifts w swoim repozytorium. Link zadziała po minucie lub dwóch.',
  'Ready. The whole gift is in this link.': 'Gotowe. Cały prezent jest w tym linku.',
  'Link to send': 'Link do wysłania',
  'Copy the link': 'Skopiuj link',
  Copied: 'Skopiowane',
  'Press Ctrl+C': 'Naciśnij Ctrl+C',
  'This page is open from your disk, so the link only works on this computer. Use the published page to make the link you send.':
    'Ta strona jest otwarta z dysku, więc link działa tylko na tym komputerze. Link do wysłania zrób na opublikowanej stronie.',
  'The link has {0} characters. Some chats cut messages at 2000, so send it by e-mail or shorten your texts.': (n) =>
    `Link ma ${chars(n)}. Niektóre komunikatory ucinają wiadomości po 2000, więc wyślij go mailem albo skróć teksty.`,
  'Tell them the password some other way than the link.': 'Hasło przekaż inną drogą niż link.',
  'Anyone with the link can open the gift, so send it only to them.':
    'Każdy, kto ma link, może otworzyć prezent, więc wyślij go tylko tej osobie.',
  'Reading…': 'Wczytuję…',

  'You changed something, so make the link again.': 'Coś się zmieniło, więc zrób link jeszcze raz.',
  'Your gifts': 'Twoje prezenty',
  'Who is it for': 'Dla kogo',

  New: 'Nowy',
  Duplicate: 'Powiel',
  'one more': 'brakuje jednego',
  '{0} more': 'brakuje {0}',
  'At least {0} characters, {1}.': 'Co najmniej {0} znaków, {1}.',
  '✓ Long enough': '✓ Wystarczająco długie',
  'It’s still empty. Write what they get.': 'Tu jest jeszcze pusto. Wpisz, co dostaną.',
  'Paste the whole address. It starts with https://.': 'Wklej cały adres. Zaczyna się od https://.',
  'There is no file yet.': 'Nie ma jeszcze pliku.',
  'Set the points.': 'Ustaw punkty.',
  'At least {0}, like the reward before.': 'Co najmniej {0}, jak w poprzedniej nagrodzie.',
  'Too many. At most {0}.': 'Za dużo. Najwyżej {0}.',
  'Something here needs a fix': 'Coś tu wymaga poprawki',
  'One thing to fix:': 'Jedna rzecz do poprawy:',
  '{0} things to fix:': 'Rzeczy do poprawy: {0}',
  'All fixed. You can send it now.': 'Wszystko poprawione. Możesz już wysłać.',
  'And {0} more.': 'I jeszcze {0}.',
  'The whole list as text': 'Cała lista jako tekst',
  More: 'Więcej',
  'How long should they play?': 'Ile ma trwać granie?',
  'Everything is filled in already. Open a block to add questions of your own.':
    'Wszystko jest już wypełnione. Otwórz blok, żeby dodać własne pytania.',
  'A gift in a minute': 'Prezent w minutę',
  'Answer four questions, and the gift is ready to send. You can change everything afterwards.':
    'Odpowiedz na cztery pytania i prezent jest gotowy do wysłania. Potem możesz wszystko zmienić.',
  'What are you giving?': 'Co dajesz?',
  'Who is it for?': 'Dla kogo?',
  'What’s the occasion?': 'Jaka to okazja?',
  'Set everything myself': 'Ustawię wszystko po swojemu',
  'My gift is ready': 'Prezent gotowy',
  'Use only my questions here': 'Używaj tu tylko moich pytań',
  Add: 'Dodaj',
  'Add this question': 'Dodaj to pytanie',
  'Yours come up first, mixed with the ready ones.': 'Twoje pojawią się najpierw, wymieszane z gotowymi.',
  'More than 3 hours': 'Ponad 3 godziny',
  'How long it should take': 'Ile ma to trwać',
  'These games don’t give more. Add some for a longer play.':
    'Te gry nie dadzą więcej. Dodaj kolejne, żeby grać dłużej.',
  'a rough guess': 'w przybliżeniu',
  'Suggest a text': 'Podsuń tekst',
  'Your text was replaced.': 'Twój tekst został podmieniony.',
  'About 10 minutes': 'Około 10 minut',
  'About a quarter of an hour': 'Około kwadransa',
  'About 20 minutes': 'Około 20 minut',
  'About half an hour': 'Około pół godziny',
  'About 45 minutes': 'Około 45 minut',
  'About an hour': 'Około godziny',
  'About an hour and a half': 'Około półtorej godziny',
  'About 2 hours': 'Około 2 godzin',
  'About 3 hours': 'Około 3 godzin',
  Word: 'Słowo',
  '4 to 10 letters': 'od 4 do 10 liter',
  'One word with 4 to 10 letters.': 'Jedno słowo, od 4 do 10 liter.',
  'other spellings after a |': 'inne wersje po znaku |',
  Question: 'Pytanie',
  'Right answer': 'Dobra odpowiedź',
  'Wrong answer': 'Zła odpowiedź',
  Emojis: 'Emoji',
  'Who or what is it?': 'Kto lub co to jest?',
  'Hardest clue': 'Najtrudniejsza wskazówka',
  'Easier clue': 'Łatwiejsza wskazówka',
  Giveaway: 'Wskazówka, która prawie zdradza',
  'What they have in common': 'Co je łączy',
  First: 'Pierwsze',
  Second: 'Drugie',
  Third: 'Trzecie',
  Fourth: 'Czwarte',
  Emoji: 'Emoji',
  Task: 'Zadanie',
  'other commands after a |': 'inne polecenia po znaku |',
  'Fill in the fields that aren’t optional.': 'Wypełnij pola, które nie są opcjonalne.',
  'I hid something for you. Win enough points and it’s yours.':
    'Jest tu coś dla Ciebie. Zdobądź dość punktów i będzie Twoje.',
  'No wrapping paper this time. You have to play for it.': 'Tym razem bez papieru ozdobnego. Trzeba to wygrać.',
  'That’s all of it. I hope you had as much fun as I had hiding it.':
    'To już wszystko. Mam nadzieję, że granie było tak samo przyjemne jak chowanie.',
  'You found everything. Enjoy it!': 'Wszystko odkryte. Miłego korzystania!',
  'Well played. Now go and use what you’ve won.': 'Świetna gra. A teraz pora skorzystać z wygranej.',
  'Player one, are you ready? The loot is waiting.': 'Graczu pierwszy, gotowość? Łup czeka.',
  'Every game brings you closer to the final chest.': 'Każda gra przybliża Cię do ostatniej skrzyni.',
  'Game over, and you won.': 'Koniec gry i wygrana jest Twoja.',
  'All loot collected. Good game!': 'Cały łup zebrany. Dobra gra!',
  'New high score. The prize is yours.': 'Nowy rekord. Nagroda jest Twoja.',
  'One more year, a few more games. Your present is at the end.':
    'Jeszcze jeden rok, jeszcze kilka gier. Prezent czeka na końcu.',
  'Cake is easy to get. This present you have to win.': 'Tort dostaje się za darmo. Ten prezent trzeba wygrać.',
  'All the best! I hope this year brings you many good surprises.':
    'Wszystkiego najlepszego! Niech ten rok przyniesie Ci dużo dobrych niespodzianek.',
  'Happy birthday once more. May all your wishes come true.':
    'Jeszcze raz sto lat. Niech spełnią się wszystkie Twoje marzenia.',
  'That was the last present. Now it’s time for cake!': 'To był ostatni prezent. Teraz czas na tort!',
  'I could just say it, but this is more fun.': 'Można to po prostu powiedzieć, ale tak jest ciekawiej.',
  'Something small for the most important person I know.': 'Coś małego dla najważniejszej osoby, jaką znam.',
  'Thank you for being with me. I love you.': 'Dziękuję, że jesteś. Kocham Cię.',
  'Every day with you is a good one. This is a small thank you.':
    'Każdy dzień z Tobą jest dobry. To małe podziękowanie.',
  'You had my heart before the first game.': 'Moje serce było Twoje jeszcze przed pierwszą grą.',
  'Your present isn’t under the tree. It’s in here.': 'Twój prezent nie leży pod choinką. Jest tutaj.',
  'Santa left this one locked. Play to get it out.':
    'Mikołaj zostawił ten prezent zamknięty. Zagraj, żeby go wydostać.',
  'Merry Christmas! Rest, eat well and enjoy the time together.':
    'Wesołych Świąt! Odpoczynku, dobrego jedzenia i miłego czasu razem.',
  'All the best for Christmas and the New Year.': 'Wszystkiego dobrego na Święta i Nowy Rok.',
  'That was the last present. Leave some gingerbread for me!': 'To był ostatni prezent. Zostaw mi trochę pierników!',
  'Something is rattling behind this door. Do you dare?': 'Coś szeleści za tymi drzwiami. Starczy Ci odwagi?',
  'No tricks. Well, maybe a few.': 'Żadnych psikusów. No, może kilka.',
  'You made it out alive. Here is your treat.': 'Udało się wyjść cało. Oto cukierek.',
  'The ghosts are impressed. Happy Halloween!': 'Duchy są pod wrażeniem. Wesołego Halloween!',
  'All the sweets are yours. Share a few with me.': 'Wszystkie słodycze są Twoje. Podziel się ze mną.',
  'The best egg is hidden in here.': 'Najlepsza pisanka jest schowana tutaj.',
  'Spring is here, and so is a little surprise for you.': 'Przyszła wiosna, a z nią mała niespodzianka dla Ciebie.',
  'You found them all. Happy Easter!': 'Wszystkie znalezione. Wesołych Świąt Wielkanocnych!',
  'Have a sunny spring and a lot of rest.': 'Słonecznej wiosny i dużo odpoczynku.',
  'The basket is full. Enjoy!': 'Koszyk jest pełny. Smacznego!',
  'A plain thank you seemed too small.': 'Zwykłe „dziękuję” to za mało.',
  'You helped me a lot. Now it’s my turn.': 'Twoja pomoc wiele dla mnie znaczy. Teraz moja kolej.',
  'Thank you for everything. It means a lot to me.': 'Dziękuję za wszystko. To dla mnie bardzo ważne.',
  'I won’t forget what you did. Thank you!': 'Nie zapomnę tego. Dziękuję!',
  'The world needs more people like you.': 'Świat potrzebuje więcej takich osób jak Ty.',
  'The hard part is behind you. This part is for fun.': 'Najtrudniejsze już za Tobą. Teraz czysta przyjemność.',
  'All that work deserves a reward.': 'Tyle pracy zasługuje na nagrodę.',
  'Congratulations! I’m proud of you.': 'Gratulacje! Rozpiera mnie duma.',
  'You earned this, and not only by playing.': 'Należy Ci się, i to nie tylko za granie.',
  'Next stop: whatever you want. Good luck!': 'Następny przystanek: co tylko zechcesz. Powodzenia!',
  'I thought of you when I saw this.': 'To od razu skojarzyło mi się z Tobą.',
  'Use it soon and tell me how it was.': 'Skorzystaj szybko i opowiedz, jak było.',
  'You’ve wanted this for a while, haven’t you?': 'To chodziło za Tobą od dawna, prawda?',
  'This one is my favourite.': 'Ten prezent lubię najbardziej.',
  '{0} {1}, {2} {3}. {4} of play.': (n, _, r, __, time) =>
    `${n} ${many(n, 'gra', 'gry', 'gier')}, ${r} ${many(r, 'nagroda', 'nagrody', 'nagród')}. ${time} grania.`,
  Cancel: 'Anuluj',
  'Replace it': 'Zastąp',
  'Delete gift': 'Usuń prezent',
  'Delete “{0}” from this browser? Links you already sent keep working.':
    'Usunąć „{0}” z tej przeglądarki? Wysłane już linki nadal będą działać.',
  'This gift is already here. Replace it with the copy?': 'Ten prezent już tu jest. Zastąpić go kopią?',
  'Removed: {0}': 'Usunięte: {0}',
  Steps: 'Kroki',
  'Questions and music': 'Pytania i muzyka',
  Safety: 'Zabezpieczenia',
  Send: 'Wysyłka',
  Previous: 'Wstecz',
  Next: 'Dalej',
  'This is how it will look:': 'Tak to będzie wyglądać:',
  All: 'Wszystkie',
  'Short, six games': 'Krótki, sześć gier',
  'Without words': 'Bez słów',
  'Logic and memory': 'Logika i pamięć',
  'Words and knowledge': 'Słowa i wiedza',
  'Quick hands': 'Zręczność i refleks',

  // Creator: pictures and questions
  'Your own pictures': 'Twoje obrazki',
  'The middle square is used. The name is the answer.': 'Używany jest środkowy kwadrat. Nazwa to odpowiedź.',
  Answer: 'Odpowiedź',
  'Add pictures': 'Dodaj obrazki',
  'Can’t read {0}.': 'Nie da się odczytać pliku {0}.',
  'Use only my pictures': 'Używaj tylko moich obrazków',
  ' End a line with ?? and a hint.': ' Na końcu wiersza możesz dać ?? i podpowiedź.',
  'Restore the original': 'Przywróć oryginał',
  'Restore the original “{0}”?': 'Przywrócić oryginalną treść bloku „{0}”?',
  'Words for Word guess, Unscramble and Decrypt': 'Słowa do gier słownych, szyfrów i wykreślanki',
  'One word per line, 4 to 10 letters. Word guess only uses the 5-letter ones.':
    'Jedno słowo w wierszu, od 4 do 10 liter. „Zgadnij słowo” używa tylko słów z 5 liter.',
  'Deep dive prompts': 'Pytania do nurkowania',
  'Prompt: 10-point answers / 30 / 60 / 85 / the one 100-point answer. Commas between answers, | between spellings.':
    'Pytanie: odpowiedzi za 10 punktów / 30 / 60 / 85 / jedna odpowiedź za 100. Przecinek między odpowiedziami, | między wersjami zapisu.',
  'Group name: four, things, that, fit. The game mixes four random groups.':
    'Nazwa grupy: cztery, pasujące, do niej, rzeczy. Gra miesza cztery losowe grupy.',
  'Higher or lower, and In order': 'Wyżej czy niżej oraz Po kolei',
  'Start a set with # question ; word for higher ; word for lower ; sorting instruction. Then one Name = number per line, at least six different numbers.':
    'Zestaw zaczyna się od # pytanie ; słowo na więcej ; słowo na mniej ; polecenie sortowania. Potem w każdym wierszu Nazwa = liczba, co najmniej sześć różnych liczb.',
  'Emojis = answer | other accepted answer': 'Emoji = odpowiedź | inna dobra odpowiedź',
  'Answer | other spelling = hardest clue | easier | easier | giveaway':
    'Odpowiedź | inny zapis = najtrudniejsza wskazówka | łatwiejsza | łatwiejsza | oczywista',
  'Question = right answer | wrong | wrong | wrong': 'Pytanie = dobra odpowiedź | zła | zła | zła',
  'Task = command | other accepted command': 'Zadanie = komenda | inna dobra komenda',
  'Emoji = answer | other accepted answer. You can add your own pictures below.':
    'Emoji = odpowiedź | inna dobra odpowiedź. Niżej możesz dodać własne obrazki.',
  '{0}, line {1}: can’t read “{2}”.': '{0}, wiersz {1}: nie rozumiem „{2}”.',
  '{0}: “{1}” needs six different numbers.': '{0}: „{1}” wymaga sześciu różnych liczb.',
  '{0}: needs at least {1} entries.': (label, n) =>
    `${label}: ${many(n, 'potrzebny', 'potrzebne', 'potrzeba')} co najmniej ${n} ${many(n, 'wpis', 'wpisy', 'wpisów')}.`,

  // Creator: what is wrong
  'Pick at least one game.': 'Wybierz co najmniej jedną grę.',
  'Pick at least one topic.': 'Wybierz co najmniej jeden temat.',
  'Add at least one reward.': 'Dodaj co najmniej jedną nagrodę.',
  '{0}: the text is empty.': '{0}: brakuje treści.',
  '{0}: the link has to start with https://.': '{0}: link musi zaczynać się od https://.',
  '{0}: no file was added.': '{0}: brakuje pliku.',
  '{0}: set the points.': '{0}: ustaw próg punktów.',
  '{0}: it needs fewer points than the reward before it. The score carries over, so targets should go up.':
    '{0}: ma niższy próg niż poprzednia nagroda. Punkty przechodzą dalej, więc progi powinny rosnąć.',
  '{0}: {1} points is too many. {2} {3} {4} at most, so stay under {5}.': (name, need, n, _, max, top) =>
    `${name}: ${pts(need)} to za dużo. ${n} ${many(n, 'gra daje', 'gry dają', 'gier daje')} najwyżej ${max}, więc ustaw najwyżej ${top}.`,
  'The password needs at least six characters.': 'Hasło musi mieć co najmniej sześć znaków.',
  'The opening date has already passed.': 'Data otwarcia już minęła.',
  'The way-out word needs at least four letters.': 'Słowo wyjścia musi mieć co najmniej cztery litery.',
  'One of your songs has no title.': 'Jedna z Twoich piosenek nie ma tytułu.',
  'One of your pictures has no answer.': 'Jeden z Twoich obrazków nie ma odpowiedzi.',
  '{0}: Word search needs six words of up to 8 letters.':
    '{0}: wykreślanka potrzebuje sześciu słów, które mają najwyżej 8 liter.',
  'That file can’t be read.': 'Nie da się odczytać tego pliku.',
  'That’s a finished gift. To change it, load your own copy instead.':
    'To gotowy prezent. Żeby coś w nim zmienić, wczytaj swoją kopię.',
  'Your copy is loaded.': 'Twoja kopia jest wczytana.',
  'That isn’t a copy from this app.': 'To nie jest kopia z tej aplikacji.',
  'Reading songs, {0} of {1}…': 'Wczytuję piosenki, {0} z {1}…',
  '{0} songs added, {1} with sound. Nothing else changed.':
    'Dodane piosenki: {0}, w tym z dźwiękiem: {1}. Reszta bez zmian.',
  'Draft from the first version loaded.': 'Szkic z pierwszej wersji jest wczytany.',

  // Creator: songs
  Start: 'Początek',
  Chorus: 'Refren',
  'Big moment': 'Mocny moment',
  'Saved clip': 'Zapisany fragment',
  'My choice': 'Mój wybór',
  'This browser can’t record. Use Chrome or Edge on a computer, or add a file.':
    'Ta przeglądarka nie potrafi nagrywać. Użyj Chrome lub Edge na komputerze albo dodaj plik.',
  'Nothing was shared, so nothing was recorded.': 'Nic nie zostało udostępnione, więc nic się nie nagrało.',
  'Recording didn’t start: ': 'Nagrywanie nie ruszyło: ',
  'That share had no sound. Pick the tab with the song and turn on “Also share tab audio”.':
    'Udostępniona karta nie miała dźwięku. Wybierz kartę z piosenką i włącz udostępnianie jej dźwięku.',
  'Recording, {0}s left': 'Nagrywam, zostało {0} s',
  'I didn’t hear anything.': 'Nic nie było słychać.',
  'That’s too short. A clip needs at least three seconds.': 'Za krótko. Fragment musi mieć co najmniej trzy sekundy.',
  'Listening to {0}, {1} of {2}…': 'Słucham pliku {0}, {1} z {2}…',
  'it’s by {0}': 'wykonuje {0}',
  'Couldn’t read {0}. Try MP3, OGG, M4A or WAV.': 'Nie udało się odczytać: {0}. Spróbuj MP3, OGG, M4A lub WAV.',
  'Done. Listen to the suggestions and keep the one you like.':
    'Gotowe. Przesłuchaj propozycje i zostaw tę, która Ci pasuje.',
  'That clip can’t be played.': 'Nie da się odtworzyć tego fragmentu.',
  'Listen: {0}': 'Posłuchaj: {0}',
  'Move the clip': 'Przesuń fragment',
  'Or move it': 'Albo przesuń',
  'Listening…': 'Słucham…',
  'Record a tab': 'Nagraj kartę',
  Stop: 'Zatrzymaj',
  'Song title': 'Tytuł piosenki',
  'Title | other accepted title': 'Tytuł | inny dobry tytuł',
  Hint: 'Podpowiedź',
  'Hint (optional)': 'Podpowiedź (opcjonalna)',
  'No sound yet, so the game skips this one.': 'Nie ma jeszcze dźwięku, więc gra ją pomija.',
  'Replace the file': 'Podmień plik',
  'Add a file': 'Dodaj plik',
  'Add music files': 'Dodaj pliki z muzyką',
  ' Add at least 5, or songs repeat too soon.': ' Dodaj co najmniej 5, inaczej szybko zaczną się powtarzać.',
  '{0} {1} ready.{2}': (n, _, more) => `Gotowe piosenki: ${n}.${more}`,
  'Add a song without a file': 'Dodaj piosenkę bez pliku',

  // Looks
  Midnight: 'Północ',
  'Something is hidden here': 'Coś się tu ukrywa',
  'Play small games, collect points and open what’s inside.':
    'Graj w mini-gry, zbieraj punkty i otwórz to, co jest w środku.',
  'Paper, light': 'Papier, jasny',
  Arcade: 'Salon gier',
  'Insert coin': 'Wrzuć monetę',
  'Beat the games, bank the points, take the loot.': 'Pokonaj gry, zgarnij punkty, zabierz łup.',
  Birthday: 'Urodziny',
  'Happy birthday!': 'Wszystkiego najlepszego!',
  'Your presents are locked. Play for points to open them.':
    'Twoje prezenty są zamknięte. Zbieraj punkty w grach, żeby je otworzyć.',
  'For someone you love': 'Dla kogoś bliskiego',
  'This one is for you': 'To dla Ciebie',
  'A few games stand between you and a little something from me.': 'Od drobiazgu ode mnie dzieli Cię kilka gier.',
  'Merry Christmas!': 'Wesołych Świąt!',
  'Play the games, light up the string, open your presents.': 'Graj, zapalaj lampki i otwieraj prezenty.',
  Halloween: 'Halloween',
  'Trick or treat?': 'Cukierek albo psikus?',
  'The treats are locked away. Win the games to get them out.':
    'Cukierki są pod kluczem. Wygrywaj w gry, żeby je wydostać.',
  'Easter and spring': 'Wielkanoc i wiosna',
  'The hunt is on': 'Czas na poszukiwania',
  'Something is hidden in the grass. Collect points to find it.':
    'Coś się kryje w trawie. Zbieraj punkty, żeby to znaleźć.',
  'Thank you': 'Podziękowania',
  'Thank you!': 'Dziękuję!',
  'You did something kind, so here is something for you. Play for points to open it.':
    'Należy Ci się coś miłego. Zagraj, zdobądź punkty i otwórz.',
  'Well done': 'Gratulacje',
  'You did it!': 'Udało się!',
  'One last test, and this one is fun. Win points to open your reward.':
    'Ostatni egzamin, tym razem przyjemny. Zdobądź punkty i otwórz nagrodę.',

  // Opening a gift
  Password: 'Hasło',
  Open: 'Otwórz',
  'Checking…': 'Sprawdzam…',
  'This gift has a password': 'Ten prezent ma hasło',
  'The person who sent it knows it.': 'Zna je osoba, która go wysłała.',
  'That isn’t the password.': 'To nie to hasło.',
  '{0} {1} ': (n) => `${n} ${many(n, 'dzień', 'dni', 'dni')} `,
  'Opening…': 'Otwieram…',

  'Carry on': 'Graj dalej',
  Forget: 'Zapomnij',

  'This link isn’t complete. Copy the whole link and open it again.':
    'Ten link jest niepełny. Skopiuj go w całości i otwórz jeszcze raz.',
  'This link and its gift don’t fit together. Ask for the link again.':
    'Ten link nie pasuje do prezentu. Poproś o link jeszcze raz.',

  // The page with the games
  'Save ': 'Zapisz ',
  Copy: 'Kopiuj',
  'Select it and press Ctrl+C': 'Zaznacz i naciśnij Ctrl+C',
  'Unwrap ': 'Rozpakuj: ',
  'Knock on it a few times.': 'Zapukaj kilka razy.',
  'scratch me': 'zdrap mnie',
  'Just show me': 'Po prostu pokaż',
  'Back to the creator': 'Wróć do kreatora',
  ' Opened': ' Otwarta',
  ' {0} of {1} points': ' {0} z {1} punktów',
  'Open ': 'Otwórz: ',
  'You’re trying it out. Points aren’t kept. ': 'To tylko próba. Punkty się nie zapisują. ',
  'Give me 100 points': 'Daj mi 100 punktów',
  'Pick a game': 'Wybierz grę',
  'Play on, just for fun': 'Graj dalej dla zabawy',
  'Each game gives up to 100 points, and only your best score counts. Points carry over to the next reward.':
    'Każda gra daje do 100 punktów i liczy się tylko najlepszy wynik. Punkty przechodzą na kolejną nagrodę.',
  'The questions and answers are in English.': 'Pytania i odpowiedzi są po angielsku.',
  'The questions and answers are in Polish.': 'Pytania i odpowiedzi są po polsku.',
  'Language of the questions': 'Język pytań',
  'the page itself follows the flags at the top': 'sama strona idzie za flagami u góry',
  'Like the rest of the gift': 'Taki jak reszta prezentu',
  Polish: 'Polski',
  English: 'Angielski',
  'Polish signs are left out here: ł is l, ż is z.': 'Tu słowo jest bez polskich znaków: ł to l, ż to z.',
  'Start over': 'Zacznij od nowa',
  'Erase your points and start over?': 'Skasować punkty i zacząć od nowa?',
  'Turn sounds on': 'Włącz dźwięki',
  'Turn sounds off': 'Wyłącz dźwięki',

  // Names and descriptions of the games
  'Word guess': 'Zgadnij słowo',
  'Six tries at a word. Like Wordle.': 'Sześć prób na jedno słowo. Jak Wordle.',
  'Deep dive': 'Głębokie nurkowanie',
  'Name the most obscure answer you can. Like Krillion.': 'Podaj jak najrzadszą odpowiedź. Jak Krillion.',
  'Name that tune': 'Co to za piosenka',
  'Guess the song from as little as possible. Like Songless.': 'Zgadnij po jak najkrótszym fragmencie. Jak Songless.',
  'Four groups': 'Cztery grupy',
  'Sort 16 tiles into four groups. Like Connections.': 'Podziel 16 pól na cztery grupy. Jak Connections.',
  'Flag peek': 'Kawałek flagi',
  'Name the country from a piece of its flag.': 'Poznaj kraj po kawałku flagi.',
  'Shell shock': 'Komendy Linuksa',
  'Type the right Linux command.': 'Wpisz właściwą komendę.',
  Decrypt: 'Szyfry',
  'Work out what the scrambled word says.': 'Odczytaj zaszyfrowane słowo.',
  'Higher or lower': 'Wyżej czy niżej',
  'Eight calls. Keep the streak going.': 'Osiem pytań. Więcej czy mniej?',
  'In order': 'Po kolei',
  'Put six things in the right order.': 'Ustaw sześć rzeczy we właściwej kolejności.',
  'Emoji talk': 'Mowa emoji',
  'What do these emojis stand for?': 'Co znaczą te emoji?',
  'Who or what am I': 'Kim lub czym jestem',
  'Fewer clues, more points.': 'Im mniej wskazówek, tym więcej punktów.',
  Unscramble: 'Rozsypanka',
  'Four jumbled words, 90 seconds.': 'Cztery pomieszane słowa, 90 sekund.',
  Pixelated: 'Piksele',
  'Name the picture before it gets sharp.': 'Poznaj obrazek, zanim się wyostrzy.',
  Quickfire: 'Szybkie pytania',
  'Ten questions, ten seconds each.': 'Dziesięć pytań, po dziesięć sekund.',
  'Colour code': 'Kod kolorów',
  'Crack the four-colour code. Like Mastermind.': 'Złam kod z czterech kolorów. Jak Mastermind.',
  'Memory grid': 'Siatka pamięci',
  'Click the numbers in order, once they vanish.': 'Klikaj liczby po kolei, gdy już znikną.',
  'Crit check': 'Trafienie krytyczne',
  'Stop the marker in the gold zone.': 'Zatrzymaj znacznik w złotym polu.',
  'Odd one out': 'Znajdź intruza',
  'Three belong together. Find the fourth.': 'Trzy rzeczy pasują do siebie. Wskaż czwartą.',
  'Fix the network': 'Napraw sieć',
  'Turn the cables until everyone is online.': 'Obracaj kable, aż wszyscy będą w sieci.',
  'Repeat after me': 'Powtórz za mną',
  'Watch the lights, then play them back.': 'Zapamiętaj światła i powtórz je.',
  Pairs: 'Pary',
  'Find eight pairs in as few turns as you can.': 'Znajdź osiem par w jak najmniejszej liczbie ruchów.',
  Minefield: 'Pole minowe',
  'Clear the field without stepping on a mine.': 'Oczyść pole i nie wejdź na minę.',
  'Word search': 'Wykreślanka',
  'Six words are hiding in the letters.': 'Wśród liter kryje się sześć słów.',
  'Speed typing': 'Szybkie pisanie',
  'Type a silly sentence, fast and without mistakes.': 'Przepisz zabawne zdanie, szybko i bez błędów.',
  'Quick sums': 'Szybkie rachunki',
  'One minute of mental arithmetic.': 'Minuta liczenia w głowie.',
  'Picture logic': 'Obrazek logiczny',
  'Fill the grid so that every number is right.': 'Zamaluj pola tak, żeby zgadzała się każda liczba.',
  'Chess puzzle': 'Zagadka szachowa',
  'Find the move that ends the game.': 'Znajdź ruch, który kończy partię.',
  'Small sudoku': 'Małe sudoku',
  'Numbers 1 to 6, each once in every row, column and box.': 'Cyfry od 1 do 6, każda raz w rzędzie, kolumnie i polu.',
  Parking: 'Parking',
  'Get the car with the present out of the car park.': 'Wyprowadź z parkingu auto z prezentem.',
  'Pour the colours': 'Przelewanie kolorów',
  'Sort the colours, one to a glass.': 'Posortuj kolory, po jednym w szklance.',
  Snake: 'Wąż',
  'Eat, grow, and don’t bite yourself.': 'Jedz, rośnij i nie ugryź się w ogon.',
  'Join the tiles': 'Łączenie liczb',
  'Join equal numbers. Like 2048.': 'Łącz równe liczby. Jak 2048.',
  'Spot the difference': 'Znajdź różnice',
  'Two pictures, five differences.': 'Dwa obrazki, pięć różnic.',
  'Pest control': 'Łap potwory',
  'Hit the monsters, not the presents.': 'Trafiaj potwory, nie prezenty.',

  // All games
  'Score ': 'Wynik ',
  'Worth ': 'Stawka ',
  'Give up': 'Poddaj się',
  Continue: 'Dalej',
  'Back to the games': 'Wróć do gier',
  'Your best is still {0}. ': 'Twój najlepszy wynik to nadal {0}. ',
  'You have enough points to open a reward.': 'Masz dość punktów, żeby otworzyć nagrodę.',
  '{0} points to go.': (n) => `Do nagrody ${many(n, 'brakuje', 'brakują', 'brakuje')} ${pts(n)}.`,
  'Hint (costs {0})': 'Podpowiedź (−{0} pkt)',
  '💡 {0} No charge.': '💡 {0} Za darmo.',
  Enter: 'Enter',
  Delete: 'Usuń',
  Skip: 'Pomiń',
  Check: 'Sprawdź',
  Undo: 'Cofnij',
  'Correct.': 'Dobrze.',
  'Correct. One more.': 'Dobrze. Jeszcze jeden.',
  'Right.': 'Dobrze.',
  'Right. One more.': 'Dobrze. Jeszcze raz.',
  Yes: 'Tak',
  No: 'Nie',
  'Yes.': 'Tak.',
  'No.': 'Nie.',
  'No. ': 'Nie. ',
  'Too slow.': 'Za wolno.',
  'Out of time.': 'Koniec czasu.',
  'Out of time.\n': 'Koniec czasu.\n',
  'Your answer': 'Twoja odpowiedź',
  '{0} of {1}': '{0} z {1}',
  '{0} of {1} right.': 'Dobre odpowiedzi: {0} z {1}.',
  'It starts with {0}, and it has {1} letters.': (a, n) => `Zaczyna się na ${a} i ma ${letters(n)}.`,
  'It has {0} letters.': (n) => `Ma ${letters(n)}.`,
  'It starts with {0}.': 'Zaczyna się na {0}.',
  'Read “{0}” as {1}. ': 'Odczytuję „{0}” jako {1}. ',
  '“{0}” isn’t in my dictionary. That was free.': 'Nie znam słowa „{0}”. Ta próba nic nie kosztuje.',
  '{0}: {1} (skipped)': '{0}: {1} (pominięte)',
  '{0} (skipped)': '{0} (pominięte)',
  '{0} (missed)': '{0} (bez odpowiedzi)',
  '{0}: {1} (missed)': '{0}: {1} (nie tym razem)',
  'It was {0}.': 'To było: {0}.',
  'It was: {0}.': 'To było: {0}.',
  'It was: {0}': 'To było: {0}',
  '{0}Not {1}.': '{0}Nie, to nie {1}.',
  'Not {0}.': 'Nie, to nie {0}.',

  // Fix the network
  '{0} of {1} tiles online': 'Pola w sieci: {0} z {1}',
  'Everything is online.': 'Wszystko jest w sieci.',
  'The network is back up.': 'Sieć znowu działa.',
  'Tile {0}, {1}{2}': (x, y, what) =>
    `Pole ${x}, ${y}${{ ', router': ', router', ', computer': ', komputer' }[what] || ''}`,
  'Click tiles to turn the cables until every computer reaches the router. Full points in the first minute.':
    'Klikaj pola, żeby obracać kable, aż każdy komputer połączy się z routerem. W pierwszej minucie dostajesz komplet punktów.',
  // Decrypt
  'Caesar shift': 'Szyfr Cezara',
  'Hexadecimal ASCII': 'ASCII szesnastkowo',
  'Binary ASCII': 'ASCII binarnie',
  'Decimal ASCII': 'ASCII dziesiętnie',
  'Atbash, the alphabet mirrored': 'Atbasz, czyli alfabet od końca',
  'Morse code': 'Alfabet Morse’a',
  'Rail fence with two rails': 'Płotek z dwoma rzędami',
  'Name the cipher (costs 10)': 'Pokaż nazwę szyfru (−10 pkt)',
  'Message {0} of {1}. Each hides one word.': 'Wiadomość {0} z {1}. W każdej kryje się jedno słowo.',
  'Decrypted word': 'Odszyfrowane słowo',
  'No. Wrong guesses cost 3.': 'Nie. Zła odpowiedź kosztuje 3.',
  // Who or what am I
  'Mystery {0} of {1}': 'Zagadka {0} z {1}',
  'Your guess': 'Twój typ',
  'Next clue': 'Następna wskazówka',
  'Here’s another clue.': 'Oto kolejna wskazówka.',
  // Colour code. The letters are the first ones of the colours.
  R: 'C',
  G: 'Z',
  B: 'N',
  Y: 'Ż',
  W: 'B',
  P: 'F',
  Red: 'Czerwony',
  Green: 'Zielony',
  Blue: 'Niebieski',
  Yellow: 'Żółty',
  White: 'Biały',
  Purple: 'Fioletowy',
  'Four different colours, no repeats. You get eight tries.': 'Cztery różne kolory, bez powtórek. Masz osiem prób.',
  '{0} in place, {1} misplaced': 'na miejscu: {0}, nie na miejscu: {1}',
  'The code was ': 'Kod to ',
  // Crit check
  'Shot {0} of {1}. Press space or the button. Gold is a crit, red is half.':
    'Strzał {0} z {1}. Naciśnij spację lub przycisk. Złote pole to trafienie krytyczne, czerwone daje połowę.',
  'Miss.': 'Pudło.',
  'Hit.': 'Trafienie.',
  'Crit!': 'Krytyk!',
  '{0} of {1} damage.': 'Obrażenia: {0} z {1}.',
  Fire: 'Strzał',
  // Deep dive
  Shallow: 'Płycizna',
  Reef: 'Rafa',
  Deep: 'Głębia',
  Abyss: 'Otchłań',
  Pearl: 'Perła',
  ', {0} points': (n) => `, ${pts(n)}`,
  Nothing: 'Nic',
  'No answer': 'Brak odpowiedzi',
  'You stay where you are.': 'Zostajesz na tej samej głębokości.',
  '{0}, +{1} points': (a, n) => `${a}, +${pts(n)}`,
  'Prompt {0} of {1}. The rarer the answer, the deeper you go: 10, 30, 60 or 85, and 100 for one special answer.':
    'Pytanie {0} z {1}. Im rzadsza odpowiedź, tym głębiej: 10, 30, 60 lub 85, a 100 za jedną wyjątkową.',
  '“{0}” isn’t on my list. Try a simpler word, or another idea.':
    'Nie mam „{0}” na liście. Spróbuj prostszego słowa albo innego pomysłu.',
  'One obscure answer starts with {0} and has {1} letters.': (a, n) =>
    `Jedna z rzadkich odpowiedzi zaczyna się na ${a} i ma ${letters(n)}.`,
  'no answer': 'brak odpowiedzi',
  // Flag peek
  '{0}: {1} points': (a, n) => `${a}: ${pts(n)}`,
  'That was {0}.': 'To była flaga: {0}.',
  'Flag {0} of {1}': 'Flaga {0} z {1}',
  'Part of a flag': 'Kawałek flagi',
  Country: 'Kraj',
  '“{0}” isn’t a country I know. That was free.': 'Nie znam kraju „{0}”. Ta próba nic nie kosztuje.',
  'Show more': 'Pokaż więcej',
  'Here’s another piece.': 'Oto kolejny kawałek.',
  'Think {0}.': 'Szukaj tu: {0}.',
  // Four groups
  'Only one group is left, so the last four go together.': 'Została jedna grupa, więc ostatnie cztery pola są razem.',
  'One of the groups is “{0}”, and {1} is in it.': 'Jedna z grup to „{0}” i należy do niej {1}.',
  Submit: 'Sprawdź',
  'One away. ': 'Brakuje jednego. ',
  '{0} {1} left.': (n) => `Możesz się pomylić jeszcze ${n} ${many(n, 'raz', 'razy', 'razy')}.`,
  'Out of mistakes. These were the groups you missed.': 'Koniec prób. Tych grup zabrakło.',
  Shuffle: 'Pomieszaj',
  'Out of time. These were the groups you missed.': 'Koniec czasu. Tych grup zabrakło.',
  // Memory grid
  'Click 1 to {0} in order. The numbers vanish when you click 1, or after a few seconds. {1} {2} left.': (n, left) =>
    `Klikaj po kolei od 1 do ${n}. Liczby znikają po kliknięciu 1 albo po kilku sekundach. ${lives(left)}`,
  'Perfect.': 'Bezbłędnie.',
  'Wrong one.': 'To nie to pole.',
  'You remembered {0}.': 'Zapamiętane liczby: {0}.',
  'You didn’t clear a round.': 'Tym razem bez zaliczonej rundy.',
  Empty: 'Puste',
  Tile: 'Pole',
  'Tile ': 'Pole ',
  // Minefield
  'Boom.': 'Bum.',
  'You cleared {0} of {1} squares.': 'Odkryte pola: {0} z {1}.',
  'The field is clear.': 'Pole jest czyste.',
  'Row {0}, column {1}, {2}': (y, x, s) => `Wiersz ${y}, kolumna ${x}, ${state(s)}`,
  '{0} mines left to flag': 'Miny do oznaczenia: {0}',
  '🚩 Flag mode: off': '🚩 Tryb flag: wył.',
  '🚩 Flag mode: {0}': (on) => `🚩 Tryb flag: ${on === 'on' ? 'wł.' : 'wył.'}`,
  'A number tells how many of the squares around it hide a mine. Right-click, or use flag mode, to mark one.':
    'Liczba mówi, ile min jest na polach dookoła. Minę oznaczysz prawym przyciskiem myszy albo w trybie flag.',
  // Odd one out
  '{0} The others: {1}.': '{0} Pozostałe to: {1}.',
  'Three belong together. Which one doesn’t?': 'Trzy rzeczy pasują do siebie. Która nie pasuje?',
  // In order
  'Everything is already in the right place. Press Check.': 'Wszystko jest już na swoim miejscu. Naciśnij „Sprawdź”.',
  'Everything above that is right.': 'Wszystko powyżej się zgadza.',
  '{0} goes in place {1} of {2}. {3}': '{0} ma być na miejscu {1} z {2}. {3}',
  'Move {0} {1}': (a, way) => `Przesuń ${way === 'up' ? 'w górę' : 'w dół'}: ${a}`,
  '{0} of {1} in the right place. {2} {3} left.': (c, n, left) =>
    `Na swoim miejscu: ${c} z ${n}. Możesz sprawdzić jeszcze ${left} ${many(left, 'raz', 'razy', 'razy')}.`,
  // Pairs
  'Card {0}, face down': 'Karta {0}, zakryta',
  'Card {0}, {1}': 'Karta {0}, {1}',
  '{0} {1}': (n) => `${n} ${many(n, 'ruch', 'ruchy', 'ruchów')}`,
  'All eight pairs in {0} turns.': (n) => `Osiem par, ${n} ${many(n, 'ruch', 'ruchy', 'ruchów')}.`,
  'Turn over two cards at a time.': 'Odkrywaj po dwie karty.',
  'Out of time, with {0} of 8 pairs.': 'Koniec czasu. Znalezione pary: {0} z 8.',
  // Pest control
  'Hole ': 'Dziura ',
  'Hit the monsters as they pop up. Leave the presents alone.':
    'Trafiaj potwory, gdy się pojawią. Prezenty zostaw w spokoju.',
  ' and {0} {1}': (n) => ` Trafione prezenty: ${n}.`,
  'You hit {0} of {1} monsters{2}.': 'Trafione potwory: {0} z {1}.{2}',
  // Picture logic
  'Every number is right.': 'Każda liczba się zgadza.',
  'The numbers say how many squares in a row are filled, with a gap between groups. Click once to fill, twice to cross out.':
    'Liczby mówią, ile pól z rzędu jest zamalowanych, a między grupami jest przerwa. Kliknij raz, żeby zamalować, dwa razy, żeby skreślić.',
  'Row {0}, square {1} is {2}. It’s on the grid now.': (y, x, s) =>
    `Wiersz ${y}, pole ${x} jest ${state(s)}. Widać to już na planszy.`,
  // Pixelated
  'Pixelated picture': 'Obrazek w pikselach',
  'What is it?': 'Co to jest?',
  '{0}Not that.': '{0}Nie, to coś innego.',
  Sharpen: 'Wyostrz',
  'A bit sharper.': 'Trochę ostrzej.',
  // Quickfire, Higher or lower
  'Remove two wrong answers (once, costs 5)': 'Usuń dwie złe odpowiedzi (raz, −5 pkt)',
  'Question {0} of {1}, {2} right': 'Pytanie {0} z {1}, dobre odpowiedzi: {2}',
  'Call {0} of {1}, {2} right': 'Pytanie {0} z {1}, dobre odpowiedzi: {2}',
  'Compared with {0}, {1} is…': '{1} w porównaniu z: {0}',
  'Too slow. {0}: {1}.': 'Za wolno. {0}: {1}.',
  // Word search
  'That isn’t one of the words.': 'To nie jest żadne z tych słów.',
  'You found every word.': 'Wszystkie słowa znalezione.',
  '{0}, row {1}, column {2}': '{0}, wiersz {1}, kolumna {2}',
  'Drag across a word, or click its first and last letter.':
    'Przeciągnij po słowie albo kliknij jego pierwszą i ostatnią literę.',
  'Out of time. Missing: {0}.': 'Koniec czasu. Zabrakło: {0}.',
  // Shell shock
  'Task {0} of {1}. Two tries each. Capitals and spaces count here.':
    'Zadanie {0} z {1}. Po dwie próby. Wielkość liter i spacje mają znaczenie.',
  Command: 'Komenda',
  'bash: {0}: command not found. That was free.': 'bash: {0}: nie ma takiej komendy. Ta próba nic nie kosztuje.',
  'bash: {0}: not what I wanted. One more try.': 'bash: {0}: nie o to chodziło. Jeszcze jedna próba.',
  '“{0}” is the whole command. Take the rest off.': '„{0}” to cała komenda. Usuń resztę.',
  '“{0}” is right so far. The next part starts with {1}.': '„{0}” się zgadza. Dalsza część zaczyna się na {1}.',
  // Repeat after me
  'Watch. {0} lights, {1} {2} left.': (n, left) => `Patrz. Światła: ${n}. ${lives(left)}`,
  'Your turn.': 'Twoja kolej.',
  'Wrong light.': 'Nie to światło.',
  'You repeated {0} lights.': 'Powtórzone światła: {0}.',
  'You didn’t finish a round.': 'Tym razem bez zaliczonej rundy.',
  'Nine in a row. Perfect.': 'Dziewięć z rzędu. Bezbłędnie.',
  // Quick sums
  '{0} isn’t {1}.': '{0} to nie {1}.',
  'All {0}, with time to spare.': 'Komplet {0} działań przed czasem.',
  '{0} right in a minute.': 'Dobre wyniki w minutę: {0}.',
  // Chess puzzle
  king: 'król',
  queen: 'hetman',
  rook: 'wieża',
  bishop: 'goniec',
  knight: 'skoczek',
  pawn: 'pionek',
  white: 'białe',
  black: 'czarne',
  'Solved puzzles: {0} of {1}.': 'Rozwiązane zagadki: {0} z {1}.',
  'Checkmate!': 'Szach mat!',
  'That was the last try. This is the solution.': 'To była ostatnia próba. Oto rozwiązanie.',
  'That isn’t mate. Try again.': 'To nie jest mat. Spróbuj jeszcze raz.',
  'Good. Black answers, and now it’s mate in one.': 'Dobrze. Czarne odpowiadają, a teraz mat w jednym ruchu.',
  'Puzzle {0} of {1}. ': 'Zagadka {0} z {1}. ',
  'White moves and gives mate in two moves.': 'Białe zaczynają i dają mata w dwóch ruchach.',
  'White moves and gives mate at once.': 'Białe zaczynają i od razu dają mata.',
  'Move the piece on {0}: {1}.': 'Rusz figurę z pola {0}: {1}.',
  // Small sudoku
  'Every row, every column and every box holds the numbers 1 to 6, each of them once.':
    'W każdym rzędzie, kolumnie i grubo obrysowanym polu są cyfry od 1 do 6, każda raz.',
  'Every number is in its place.': 'Każda cyfra jest na swoim miejscu.',
  'Full, but some numbers repeat. They are marked in red.': 'Pełne, ale niektóre cyfry się powtarzają. Są na czerwono.',
  // Parking
  'Get the car with the present out on the right. Drag the other cars out of its way.':
    'Wyprowadź auto z prezentem w prawo. Pozostałe auta przesuwaj, żeby zrobić miejsce.',
  'Out in {0} moves. The shortest way takes {1}.': 'Wyjazd w ruchach: {0}. Najkrócej można w: {1}.',
  'Car {0}': 'Auto {0}',
  'Your car': 'Twoje auto',
  ', row {0}, column {1}. Move it with the arrow keys.': ', wiersz {0}, kolumna {1}. Przesuwaj strzałkami.',
  'Start again': 'Od początku',
  // Pour the colours
  Orange: 'Pomarańczowy',
  'Every glass has one colour.': 'W każdej szklance jest jeden kolor.',
  'Glass {0}: ': 'Szklanka {0}: ',
  'Tap a glass, then the one to pour into. A colour only goes onto the same colour or into an empty glass.':
    'Stuknij szklankę, a potem tę, do której przelewasz. Kolor trafia tylko na taki sam kolor albo do pustej szklanki.',
  'Pour glass {0} into glass {1}.': 'Przelej szklankę {0} do szklanki {1}.',
  'There is no way on from here. Undo a few moves.': 'Stąd nie ma już wyjścia. Cofnij kilka ruchów.',
  // Snake
  'Eaten: {0} of {1}. Lives: {2}.': 'Zjedzone: {0} z {1}. Życia: {2}.',
  'You ate {0} of {1}.': 'Zjedzone: {0} z {1}.',
  'Ouch. One more life.': 'Au. Zostało jedno życie.',
  'The snake is full.': 'Wąż jest najedzony.',
  Up: 'W górę',
  Left: 'W lewo',
  Right: 'W prawo',
  Down: 'W dół',
  'Use the arrows, or swipe, to start.': 'Naciśnij strzałkę albo przesuń palcem, żeby ruszyć.',
  // Join the tiles
  'You made {0}.': 'Powstało {0}.',
  'No more moves. Your biggest tile was {0}.': 'Nie ma już ruchów. Największa liczba: {0}.',
  'Swipe or use the arrow keys. Equal tiles join into one. Make {0} for full points. No clock here.':
    'Przesuwaj palcem albo strzałkami. Równe liczby łączą się w jedną. Komplet punktów daje {0}. Bez limitu czasu.',
  // Spot the difference
  'These two are the same. That cost 5 points.': 'Te dwa są takie same. Kosztuje to 5 punktów.',
  'Found {0} of {1}.': 'Znalezione: {0} z {1}.',
  'You found every difference.': 'Wszystkie różnice znalezione.',
  'row {0}, column {1}': 'wiersz {0}, kolumna {1}',
  'The two pictures differ in {0} places. Tap them. A wrong tap costs 5 points.':
    'Obrazki różnią się w {0} miejscach. Stuknij je. Pomyłka kosztuje 5 punktów.',
  'Out of time, with {0} of {1} found.': 'Koniec czasu. Znalezione: {0} z {1}.',
  // Name that tune
  '▶ Play {0} {1}': (n) => `▶ Odtwórz ${n} ${many(n, 'sekundę', 'sekundy', 'sekund')}`,
  'Turn your sound on. Every wrong guess or skip makes the clip longer and worth less.':
    'Włącz dźwięk. Każda zła odpowiedź i każde pominięcie wydłuża fragment i zmniejsza nagrodę.',
  'Here’s a bit more.': 'Teraz trochę dłużej.',
  '{0}Not that one.': '{0}Nie, to nie ta.',
  '“{0}” isn’t one of the songs. Pick one from the list. That was free.':
    'Nie ma tu piosenki „{0}”. Wybierz coś z listy. Ta próba nic nie kosztuje.',
  // Speed typing
  'Type the text here': 'Przepisz tekst tutaj',
  'The clock starts with your first letter.': 'Czas rusza od pierwszej litery.',
  '{0} words a minute, {1} {2}. Full points from {3} without mistakes, and each one costs {4}.': (
    wpm,
    wrong,
    _,
    goal,
    cost,
  ) =>
    `Słowa na minutę: ${wpm}, błędy: ${wrong}. Komplet punktów od ${goal} słów bez błędów, każdy błąd kosztuje ${cost}.`,
  'No pasting. Nice try, though.': 'Bez wklejania. Ale próba niezła.',
  // Word guess
  '“{0}” is {1} too long. The word has {2} letters.': (w, _, n) => `„${w}” jest za długie. Słowo ma ${letters(n)}.`,
  'The word has {0} letters.': (n) => `Słowo ma ${letters(n)}.`,
  '“{0}” isn’t in my dictionary. That didn’t cost you a try.': 'Nie znam słowa „{0}”. Próba nie przepadła.',
  'The word was {0}.': 'Słowo to {0}.',
  'A letter you’re missing': 'Brakująca litera',
  '{0}. Letter {1} is {2}.': '{0}. Litera {1} to {2}.',
  'Out of time. The word was {0}.': 'Koniec czasu. Słowo to {0}.',
  // Start page
  'Let’s go': 'Gramy',
  'Link to the gift': 'Link do prezentu',
  'Paste the link here': 'Wklej tu link',
  'That isn’t a link to a gift.': 'To nie jest link do prezentu.',
  Welcome: 'Witaj',
  'Hide something digital behind small games, or play for what somebody hid for you.':
    'Ukryj coś cyfrowego za mini-grami albo zagraj o to, co ktoś ukrył dla Ciebie.',
  'Open a gift': 'Otwórz prezent',
  or: 'albo',
  'Choose the file with the gift': 'Wybierz plik z prezentem',
  'Remove “{0}” from this list? The link or file will still work.':
    'Usunąć „{0}” z tej listy? Link lub plik nadal będzie działać.',
  'That isn’t a gift file.': 'To nie jest plik z prezentem.',
  'That’s the copy for the person who made it. Open it in the creator.':
    'To kopia dla autora prezentu. Otwórz ją w kreatorze.',
  'This file only opens with the link that belongs to it.': 'Ten plik otwiera się tylko z pasującym linkiem.',
  'This file is damaged. Ask for it again.': 'Ten plik jest uszkodzony. Poproś o niego jeszcze raz.',
  // Creator: name, file, topics
  'Hi {0}!': 'Cześć, {0}!',
  'How well: {0}': 'Jak dobrze: {0}',
  'a little': 'trochę',
  'very well': 'bardzo dobrze',
  'Saved {0}, {1}. Send it to them. They open the start page, choose Open a gift and pick this file. Don’t put it online: it opens without a link.':
    'Zapisano {0}, {1}. Wyślij ten plik tej osobie. Na stronie startowej wybiera się „Otwórz prezent” i wskazuje ten plik. Nie wrzucaj go do sieci, bo otwiera się bez linku.',
  'Their name, shown in the gift': 'Imię tej osoby, widoczne w prezencie',
  'Start page': 'Strona startowa',
  '{name} turns into their name, here and in every message': '{imię} zamieni się w imię, tutaj i w każdej wiadomości',
  'Last message': 'Wiadomość na koniec',
  'optional, shown when everything is open': 'opcjonalna, pokaże się po otwarciu wszystkiego',
  Signed: 'Podpis',
  'optional, under the last message': 'opcjonalny, pod wiadomością na koniec',
  'How to play': 'Jak grać',
  'a few short steps for each game': 'kilka krótkich kroków do każdej gry',
  'Before the first try': 'Przed pierwszą próbą',
  'Only behind the question mark': 'Tylko pod znakiem zapytania',
  'Pick what they like and how well they know it. Questions, words and the look of some games follow. If a topic runs short for a game, a bit of everything fills in. Shell shock needs computers.':
    'Wybierz, co ta osoba lubi i jak dobrze się na tym zna. Dopasują się pytania, słowa i wygląd niektórych gier. Gdy temat ma czegoś za mało, dochodzi „Po trochu wszystkiego”. Komendy Linuksa wymagają tematu o komputerach.',
  'Make a file': 'Zrób plik',
  // The end
  'That’s everything, {0}!': 'To już wszystko, {0}!',
  'That’s everything!': 'To już wszystko!',
  'Games played': 'Zagrane gry',
  Tries: 'Próby',
  'Full hundreds': 'Komplety punktów',
  'Played most often: {0}.': 'Najczęściej grane: {0}.',
  'Back to the game': 'Wróć do gry',
  // Other looks of games
  'Click tiles to turn the pipes until water reaches every flower. Full points in the first minute.':
    'Klikaj pola, żeby obracać rury, aż woda dotrze do każdego kwiatka. Komplet punktów w pierwszej minucie.',
  'The garden is in bloom.': 'Ogród kwitnie.',
  'Every flower has water.': 'Każdy kwiatek ma wodę.',
  'Water runs through {0} of {1} tiles': 'Woda płynie przez {0} z {1} pól',
  'Click tiles to turn the wires until every bulb is lit. Full points in the first minute.':
    'Klikaj pola, żeby obracać przewody, aż zaświecą się wszystkie lampki. Komplet punktów w pierwszej minucie.',
  'The tree is glowing.': 'Choinka świeci.',
  'Every bulb is on.': 'Wszystkie lampki świecą.',
  'Power reaches {0} of {1} tiles': 'Prąd dociera do {0} z {1} pól',
  'Written backwards': 'Słowo zapisane od końca',
  'Every letter moved on by one, so A became B': 'Każda litera przesunięta o jedną, z A zrobiło się B',
  'A is Z, B is Y, and so on': 'A to Z, B to Y i tak dalej',
  'First every other letter, then the rest': 'Najpierw co druga litera, potem reszta',
  'Letters as numbers, A is 1 and Z is 26': 'Litery jako liczby, A to 1, a Z to 26',
  'Neighbours swapped, two by two': 'Sąsiednie litery zamienione parami',
  'Only every other letter counts, starting with the first': 'Liczy się tylko co druga litera, zaczynając od pierwszej',
  'The key: {0}.': 'Klucz: {0}.',
  'Try {0} of {1}. Press space or the button. Gold gives full points, red gives half.':
    'Próba {0} z {1}. Naciśnij spację albo przycisk. Złote pole to komplet punktów, czerwone to połowa.',
  'Close.': 'Blisko.',
  'Bullseye!': 'W dziesiątkę!',
  '{0} of {1} points on the target.': '{0} z {1} punktów na tarczy.',
  'Stop!': 'Stop!',
  'Water the garden': 'Podlej ogród',
  'Turn the pipes until every flower gets water.': 'Obracaj rury, aż każdy kwiatek dostanie wodę.',
  'Light the tree': 'Zaświeć choinkę',
  'Turn the wires until every bulb is on.': 'Obracaj przewody, aż zaświecą się wszystkie lampki.',
  Bullseye: 'W dziesiątkę',
  'Secret writing': 'Tajne pismo',
  'Work out what the hidden word is.': 'Odgadnij ukryte słowo.',
  // How to play
  'Type a word with as many letters as there are squares, and press Enter.':
    'Wpisz słowo, które ma tyle liter, ile jest pól, i naciśnij Enter.',
  'Green: right letter, right place. Yellow: the letter is in the word, but somewhere else. Grey: not in the word.':
    'Zielone pole: dobra litera na dobrym miejscu. Żółte: litera jest w słowie, ale gdzie indziej. Szare: nie ma jej w słowie.',
  'Use the colours for your next guess. The sooner you get it, the more points.':
    'Kolory pomogą w kolejnej próbie. Im szybciej zgadniesz, tym więcej punktów.',
  'You get a question with many right answers. Type one and press Enter.':
    'Pojawia się pytanie, na które jest wiele dobrych odpowiedzi. Wpisz jedną i naciśnij Enter.',
  'An obvious answer gives few points. A rare one that hardly anybody thinks of gives a lot.':
    'Oczywista odpowiedź daje mało punktów. Rzadka, o której mało kto pomyśli, daje dużo.',
  'There are five questions with thirty seconds each. All your answers add up.':
    'Jest pięć pytań, na każde masz trzydzieści sekund. Punkty z odpowiedzi się sumują.',
  'Press play and listen to a tiny piece of a song.': 'Włącz i posłuchaj krótkiego kawałka piosenki.',
  'Know it? Type the title. If not, let it play a bit longer. The longer the piece, the fewer the points.':
    'Znasz ją? Wpisz tytuł. Jeśli nie, posłuchaj trochę dłużej. Im dłuższy kawałek, tym mniej punktów.',
  'Among the 16 tiles there are four groups of four that belong together.':
    'Wśród 16 kafelków są cztery grupy po cztery pasujące do siebie rzeczy.',
  'Tap four tiles you think are a group, then check them.': 'Wybierz cztery kafelki, które tworzą grupę, i je sprawdź.',
  'Some tiles seem to fit in two groups. You have a few mistakes to spare.':
    'Niektóre kafelki pozornie pasują do dwóch grup. Możesz się kilka razy pomylić.',
  'You see a small piece of a flag. Type the name of the country.': 'Widzisz mały kawałek flagi. Wpisz nazwę kraju.',
  'Show more pieces if you need them. Each one makes the answer worth less.':
    'Możesz odsłonić więcej kawałków, ale każdy zmniejsza liczbę punktów.',
  'You get a task for a Linux computer. Type the command that does it.':
    'Dostajesz zadanie na komputer z Linuksem. Wpisz komendę, która je wykona.',
  'Any command that really does the job counts.': 'Liczy się każda komenda, która naprawdę to robi.',
  'The word on the screen was turned into a code. Work out the original and type it in.':
    'Słowo na ekranie jest zaszyfrowane. Odczytaj je i wpisz oryginał.',
  'Take it letter by letter, with pen and paper if you like. A hint or a skip is always there.':
    'Odczytuj litera po literze, możesz użyć kartki. Zawsze możesz wziąć podpowiedź albo pominąć słowo.',
  'Two things, one question: is the second one higher or lower than the first?':
    'Dwie rzeczy i jedno pytanie: czy druga ma więcej, czy mniej niż pierwsza?',
  'Pick your answer. Eight rounds, and each right one gives points.':
    'Wybierz odpowiedź. Jest osiem rund, a każda trafiona daje punkty.',
  'Put the six things in the order the question asks for.': 'Ułóż sześć rzeczy w kolejności, o którą prosi polecenie.',
  'Move them up and down with the arrows, then press Check.':
    'Przesuwaj je strzałkami w górę i w dół, a potem sprawdź.',
  'What is already right stays marked, so you can fix the rest.':
    'Dobrze ułożone rzeczy zostaną zaznaczone, więc poprawisz resztę.',
  'The little pictures together stand for one thing: a film, a saying, a place or something else.':
    'Obrazki razem oznaczają jedną rzecz: film, powiedzenie, miejsce albo coś innego.',
  'Type what it is. Small typing mistakes are fine.': 'Wpisz, co to jest. Drobne literówki nie szkodzą.',
  'You read a clue about a person, a thing or a place. The first is the hardest.':
    'Czytasz wskazówkę o osobie, rzeczy lub miejscu. Pierwsza jest najtrudniejsza.',
  'Type who or what it is, or ask for the next clue. Fewer clues, more points.':
    'Wpisz odpowiedź albo weź kolejną wskazówkę. Im mniej wskazówek, tym więcej punktów.',
  'The letters of a word are mixed up. Put them back in order and type the word.':
    'Litery słowa są pomieszane. Ułóż je i wpisz całe słowo.',
  'Four words, and the clock is running. Skip one if you are stuck.':
    'Są cztery słowa, a czas płynie. Gdy utkniesz, pomiń słowo.',
  'The picture is made of big blocks. Every miss makes it sharper, and so does the button.':
    'Obrazek składa się z dużych klocków. Wyostrza go każda pomyłka, a także przycisk.',
  'Type what it shows as soon as you know. There is no clock, but every step costs points.':
    'Wpisz, co na nim jest. Nie ma limitu czasu, ale każde wyostrzenie kosztuje punkty.',
  'Ten questions, four answers each, ten seconds to choose.':
    'Dziesięć pytań, po cztery odpowiedzi, dziesięć sekund na wybór.',
  'A wrong answer gives nothing, so a guess never hurts.':
    'Zła odpowiedź niczego nie odbiera, więc zawsze warto strzelać.',
  'Four colours are hidden in a row. No colour appears twice.':
    'W rzędzie ukryte są cztery kolory. Żaden się nie powtarza.',
  'Choose four colours and check them. You learn how many are in the right place, and how many are right but in another place.':
    'Wybierz cztery kolory i je sprawdź. Dowiesz się, ile stoi na dobrym miejscu, a ile jest dobrych, ale gdzie indziej.',
  'Use that for the next try until you have the whole row.': 'Wykorzystaj to w kolejnej próbie, aż ułożysz cały rząd.',
  'Numbers appear on the grid. Look where they are.': 'Na planszy pojawiają się liczby. Zapamiętaj, gdzie są.',
  'Tap the squares in order: 1, 2, 3 and so on. The numbers disappear after your first tap.':
    'Klikaj pola po kolei: 1, 2, 3 i dalej. Po pierwszym kliknięciu liczby znikają.',
  'Every round has more numbers.': 'W każdej rundzie jest więcej liczb.',
  'A marker runs back and forth. Stop it with the button or the space bar.':
    'Znacznik biega w tę i z powrotem. Zatrzymaj go przyciskiem albo spacją.',
  'The gold middle gives full points, the red part half.': 'Złoty środek daje komplet punktów, czerwona część połowę.',
  'It gets faster and the zone gets smaller.': 'Z każdą próbą jest szybciej, a pole robi się mniejsze.',
  'Four things, and three of them have something in common.': 'Są cztery rzeczy, trzy z nich mają coś wspólnego.',
  'Tap the one that does not belong.': 'Wybierz tę, która nie pasuje.',
  'Every tile holds a piece of the line. Tap a tile to turn it.':
    'Na każdym polu jest kawałek połączenia. Stuknij pole, żeby je obrócić.',
  'Join the pieces so that everything is connected to the start in the middle.':
    'Ułóż kawałki tak, żeby wszystko łączyło się ze źródłem na środku.',
  'Lit pieces are already connected. Begin next to the start and work outwards.':
    'Podświetlone kawałki są już połączone. Zacznij przy źródle i idź na zewnątrz.',
  'Coloured fields light up one after another. Watch and remember.':
    'Kolorowe pola zapalają się po kolei. Patrz i zapamiętuj.',
  'Then tap them in the same order.': 'Potem naciśnij je w tej samej kolejności.',
  'Every round adds one more.': 'Każda runda dodaje jedno pole.',
  'Turn over two cards. If they match, they stay open.': 'Odkryj dwie karty. Jeśli pasują, zostają odkryte.',
  'Remember what you have seen, and find all the pairs in as few turns as you can.':
    'Zapamiętuj, co już było, i znajdź wszystkie pary w jak najmniejszej liczbie ruchów.',
  'Tap a square to open it. A number tells you how many mines touch that square, corners included.':
    'Stuknij pole, żeby je odkryć. Liczba mówi, ile min go dotyka, także rogami.',
  'Think you know where a mine is? Mark it with a flag, by the flag button or a right click.':
    'Wiesz, gdzie jest mina? Oznacz ją flagą: przyciskiem z flagą albo prawym kliknięciem.',
  'Open every square without a mine to win.': 'Wygrywasz, gdy odkryjesz wszystkie pola bez min.',
  'The words under the grid are hidden among the letters.': 'Słowa spod planszy są ukryte wśród liter.',
  'Drag across a word from its first letter to its last, or tap both ends.':
    'Przeciągnij po słowie od pierwszej do ostatniej litery albo stuknij oba końce.',
  'Copy the sentence exactly as it stands.': 'Przepisz zdanie dokładnie tak, jak jest.',
  'Solve the sum, type the answer and press Enter.': 'Policz, wpisz wynik i naciśnij Enter.',
  'You have one minute. Do as many as you can.': 'Masz minutę. Zrób jak najwięcej działań.',
  'Fill squares to make a picture. The numbers say how many squares in a row belong together.':
    'Zamaluj pola tak, żeby powstał obrazek. Liczby mówią, ile zamalowanych pól stoi obok siebie.',
  '“3 1” means three filled squares, a gap, then one more. Numbers at the side are for the row, numbers on top for the column.':
    '„3 1” to trzy zamalowane pola, przerwa i jeszcze jedno. Liczby z boku dotyczą rzędu, a te na górze kolumny.',
  'Start with the biggest numbers. They leave the least choice.':
    'Zacznij od największych liczb, bo mają najmniej możliwości.',
  'You play White. Tap a piece, and the squares it can go to light up. Tap one of them.':
    'Grasz białymi. Stuknij figurę, a podświetlą się pola, na które może pójść. Wybierz jedno z nich.',
  'Mate means that the black king is attacked and has no way out.':
    'Mat oznacza, że czarny król jest atakowany i nie ma ucieczki.',
  'Look at checks first. You have three tries for each puzzle.':
    'Najpierw sprawdź ruchy, które atakują króla. Każda zagadka ma trzy próby.',
  'Fill the grid with the numbers 1 to 6.': 'Wypełnij planszę cyframi od 1 do 6.',
  'No number may repeat in a row, in a column or in a box with thick borders.':
    'Cyfra nie może się powtórzyć w rzędzie, w kolumnie ani w grubo obrysowanym polu.',
  'Tap an empty square, then a number. Look for the row or box with the fewest gaps.':
    'Stuknij puste miejsce, a potem cyfrę. Szukaj tam, gdzie brakuje najmniej.',
  'The car with the present has to leave through the gap on the right.':
    'Auto z prezentem ma wyjechać przez bramę po prawej.',
  'Cars only move forwards and backwards. Drag the ones in the way.':
    'Auta jeżdżą tylko do przodu i do tyłu. Przesuń te, które stoją na drodze.',
  'Tap a glass to lift it, then tap another to pour.':
    'Stuknij szklankę, żeby ją podnieść, a potem drugą, żeby przelać.',
  'You can pour onto the same colour or into an empty glass, as long as there is room.':
    'Możesz lać na ten sam kolor albo do pustej szklanki, jeśli jest miejsce.',
  'Finish when every glass holds a single colour. You can undo as often as you like.':
    'Gotowe, gdy w każdej szklance jest jeden kolor. Cofać możesz do woli.',
  'Steer the snake with the arrows on the keyboard or on the screen, or by swiping.':
    'Steruj wężem strzałkami na klawiaturze lub na ekranie albo przesuwając palcem.',
  'Eat to grow and collect points.': 'Jedz, żeby rosnąć i zbierać punkty.',
  'Do not run into yourself. You have two lives.': 'Nie wpadnij na siebie. Masz dwa życia.',
  'Swipe or press an arrow, and all tiles slide that way.':
    'Przesuń palcem albo naciśnij strzałkę, a wszystkie liczby pojadą w tę stronę.',
  'Two equal numbers that meet become one, twice as big.':
    'Dwie równe liczby, które się spotkają, łączą się w jedną, dwa razy większą.',
  'Keep the biggest tile in a corner, and make the target number.':
    'Trzymaj największą liczbę w rogu i dojdź do wyznaczonej.',
  'The two pictures look the same, but five things are different.':
    'Obrazki wyglądają tak samo, ale różnią się pięcioma rzeczami.',
  'Tap a difference in either picture. Wrong taps cost points.':
    'Stuknij różnicę na dowolnym z nich. Pomyłki kosztują punkty.',
  'Tap the monsters as soon as they pop up.': 'Stukaj potwory, gdy tylko wyskoczą.',
  'Leave the presents alone, they cost you points.': 'Nie ruszaj prezentów, bo tracisz przez nie punkty.',
  // Topics
  'A bit of everything': 'Po trochu wszystkiego',
  'Gym and training': 'Siłownia i trening',
  Music: 'Muzyka',
  'Food and cooking': 'Jedzenie i gotowanie',
  'Animals and nature': 'Zwierzęta i przyroda',
  Sport: 'Sport',
  Books: 'Książki',
  'Science and space': 'Nauka i kosmos',
  History: 'Historia',
  Travel: 'Podróże',
  'Cars and motorbikes': 'Motoryzacja',
  'Home and garden': 'Dom i ogród',
  'Fashion and beauty': 'Moda i uroda',
  'Cartoons and fairy tales': 'Bajki',
  'Myths and legends': 'Mity i legendy',
  // Manuals
  Manual: 'Instrukcja',
  'Before you start': 'Zanim zaczniesz',
  'To the creator': 'Do kreatora',
  'How it works': 'Jak to działa',
  'To the games': 'Do gier',
  'What this is': 'Co to jest',
  'You hide something digital, such as a game key, a voucher, a letter, a link or a file, behind small games. The other person plays, collects points and opens your rewards. Four questions are enough for a gift, and you can change everything afterwards.':
    'Chowasz coś cyfrowego za mini-grami: klucz do gry, bon, list, link albo plik. Druga osoba gra, zbiera punkty i otwiera Twoje nagrody. Na prezent wystarczą cztery pytania, a potem możesz wszystko zmienić.',
  '1. Rewards': '1. Nagrody',
  'Add one reward or several and set how many points each one needs. The slider sets how long it should take, and the points follow it. A reward can carry a message, and it can hide under a scratch card or in a box.':
    'Dodaj jedną nagrodę lub kilka i ustaw, ile punktów potrzeba na każdą. Suwakiem wybierasz, ile ma trwać granie, a punkty dopasują się same. Do nagrody możesz dołączyć wiadomość, a samą nagrodę ukryć pod zdrapką albo w pudełku.',
  '2. Look': '2. Wygląd',
  'Pick the occasion, type their name, and write a message for the start and one for the end. {name} in a text turns into their name.':
    'Wybierz okazję, wpisz imię tej osoby i napisz wiadomość na start oraz na koniec. Wpisane w tekście {imię} zamieni się w jej imię.',
  '3. Games': '3. Gry',
  'Take a ready-made set or tick the games yourself. Then choose what they like and how well they know it, so nobody gets questions about things they have never heard of. Some topics can be narrowed down, for example to one mythology or one series.':
    'Weź gotowy zestaw albo zaznacz gry samodzielnie. Potem wybierz, co ta osoba lubi i jak dobrze się na tym zna, żeby nie dostała pytań o rzeczy, o których nigdy nie słyszała. Niektóre tematy możesz zawęzić, na przykład do jednej mitologii albo jednego serialu.',
  '4. Questions and music': '4. Pytania i muzyka',
  '5. Safety: a password': '5. Zabezpieczenia: hasło',
  'A password locks the gift for real, in the link and in the file.':
    'Hasło naprawdę zamyka prezent, zarówno w linku, jak i w pliku.',
  '5. Safety: an opening date': '5. Zabezpieczenia: data otwarcia',
  'You can also set an opening date, for example their birthday. Then you can send the gift early: until that moment they can’t play and only see a countdown behind a wall of glass, which breaks more and more as the time comes closer. After it the games open by themselves. See the countdown shows you every stage. Without a date they can play at once.':
    'Możesz też ustawić datę otwarcia, na przykład dzień urodzin. Wtedy prezent da się wysłać wcześniej: do tej chwili ta osoba nie może grać i widzi tylko odliczanie oraz szybę, która pęka coraz bardziej, im bliżej otwarcia. Potem gry otwierają się same. Każdy etap obejrzysz pod „Zobacz odliczanie”. Bez daty można grać od razu.',
  '5. Safety: the hidden way out': '5. Zabezpieczenia: ukryte wyjście',
  'There is also a hidden way out in case they have had enough: they double-click or double-tap an empty spot on the page with the games, type your secret word and press Enter, and everything opens. The game never mentions it, so only you can tell them.':
    'Jest też ukryte wyjście, gdyby ta osoba miała już dość: klika lub stuka dwa razy w puste miejsce na stronie z grami, wpisuje Twoje tajne słowo, naciska Enter i wszystko się otwiera. Gra nigdzie o tym nie wspomina, więc powiedzieć o tym możesz tylko Ty.',
  '6. Send': '6. Wysyłka',
  'Good to know': 'Warto wiedzieć',
  'Somebody hid something here for you. Play small games, collect points and open it.':
    'Ktoś coś tu dla Ciebie ukrył. Graj w mini-gry, zbieraj punkty i otwórz to.',
  'How points work': 'Jak działają punkty',
  'Every game gives up to 100 points. Only your best try counts, so playing again can never cost you anything.':
    'Każda gra daje najwyżej 100 punktów. Liczy się tylko najlepsza próba, więc kolejna nigdy niczego nie odbierze.',
  'Opening rewards': 'Otwieranie nagród',
  'The bar at the top shows how far you are, and every present on it is a reward. When you reach one, press Open. Points are never used up, they count towards the next reward too.':
    'Pasek u góry pokazuje Twój postęp, a każdy prezent na nim to nagroda. Gdy do niej dotrzesz, naciśnij „Otwórz”. Punkty się nie zużywają, liczą się też do kolejnej nagrody.',
  'Choosing games': 'Wybór gier',
  'Play whatever you like, in any order. You don’t need all the games. After a try, a game rests for a few minutes and shows how long, so take another one meanwhile. There is always something open.':
    'Graj, w co chcesz i w dowolnej kolejności. Nie musisz przejść wszystkich gier. Po każdej próbie gra odpoczywa kilka minut i pokazuje, ile jeszcze, więc w tym czasie wybierz inną. Zawsze jakaś jest otwarta.',
  'If you don’t know a game': 'Gdy nie znasz gry',
  'A few short steps come up before your first try. The question mark brings them back, and the clock stops while you read. Most games also have a hint.':
    'Przed pierwszą próbą możesz zobaczyć kilka krótkich kroków. Znajdziesz je też pod znakiem zapytania, a na czas czytania zegar się zatrzymuje. W większości gier jest też podpowiedź.',
  'Taking a break': 'Przerwa',
  'Your points are kept in this browser. Come back on the same device, and you carry on where you stopped.':
    'Punkty zapisują się w tej przeglądarce. Wróć na tym samym urządzeniu, a zaczniesz tam, gdzie była przerwa.',
  'This copy has a password': 'Ta kopia ma hasło',
  'The copy stays closed.': 'Kopia pozostaje zamknięta.',
  'Your own copy': 'Twoja kopia',
  'It holds everything, so you can change the gift later or on another computer. It shows the rewards, so keep it to yourself or lock it with a password.':
    'Jest w niej wszystko, więc prezent da się zmienić później albo na innym komputerze. Widać w niej nagrody, więc zachowaj ją dla siebie albo zamknij hasłem.',
  'Password for your copy': 'Hasło do Twojej kopii',
  'Password, optional': 'Hasło, opcjonalne',
  'Saved and locked. Without the password nobody can open it, not even you.':
    'Zapisane i zamknięte. Bez hasła nikt tego nie otworzy, nawet Ty.',
  'The link and the file are locked with your password. Send it some other way.':
    'Link i plik są zamknięte Twoim hasłem. Przekaż je inną drogą.',
  'Without a password. You can set one in the step Safety.': 'Bez hasła. Możesz je ustawić w kroku „Zabezpieczenia”.',
  'leave it empty and they can play at once': 'puste pole oznacza, że można grać od razu',
  'Break before the same game again': 'Przerwa przed kolejną próbą w tej samej grze',
  'a few other games are always open': 'kilka innych gier jest zawsze otwartych',
  'Automatic, now {0}': 'Automatycznie, teraz {0}',
  '1 minute': '1 minuta',
  '3 minutes': '3 minuty',
  '5 minutes': '5 minut',
  '10 minutes': '10 minut',
  '15 minutes': '15 minut',
  Films: 'Filmy',
  Series: 'Seriale',
  'Mario, Zelda and Pokémon': 'Mario, Zelda i Pokémony',
  Minecraft: 'Minecraft',
  'League of Legends': 'League of Legends',
  Skyrim: 'Skyrim',
  'Hollow Knight': 'Hollow Knight',
  'Risk of Rain 2': 'Risk of Rain 2',
  'Star Wars': 'Gwiezdne wojny',
  Marvel: 'Marvel',
  'James Bond': 'James Bond',
  'Hits of the 80s and 90s': 'Hity lat 80. i 90.',
  Friends: 'Przyjaciele',
  'Breaking Bad': 'Breaking Bad',
  'Game of Thrones': 'Gra o tron',
  'Stranger Things': 'Stranger Things',
  'The Office': 'The Office',
  Rock: 'Rock',
  Pop: 'Pop',
  'Hip-hop': 'Hip-hop',
  'Classical music': 'Muzyka klasyczna',
  Football: 'Piłka nożna',
  Basketball: 'Koszykówka',
  Tennis: 'Tenis',
  'Winter sports': 'Sporty zimowe',
  'Motor racing': 'Wyścigi samochodowe',
  'Harry Potter': 'Harry Potter',
  'The Lord of the Rings': 'Władca Pierścieni',
  'Crime stories': 'Kryminały',
  'The classics': 'Klasyka',
  'The ancient world': 'Starożytność',
  'The Middle Ages': 'Średniowiecze',
  'The 20th century and its wars': 'XX wiek i jego wojny',
  'History of Poland': 'Historia Polski',
  'Greek and Roman': 'Grecka i rzymska',
  Norse: 'Nordycka',
  Slavic: 'Słowiańska',
  Chinese: 'Chińska',
  Egyptian: 'Egipska',
  'King Arthur': 'Król Artur',
  'Only some of it: {0}': 'Tylko wybrane: {0}',
  'All of it, or only:': 'Całość albo tylko:',
  'Something is asleep behind this glass.': 'Za tą szybą coś śpi.',
  'Did you hear that? The first cracks.': 'Słychać to? Pierwsze pęknięcia.',
  'The first pieces have come off.': 'Odpadły pierwsze kawałki.',
  'There is light coming through.': 'Zaczyna przebijać światło.',
  'It’s moving in there.': 'Coś się tam rusza.',
  'A third of the glass is already gone.': 'Nie ma już jednej trzeciej szyby.',
  'Not long now.': 'Już niedługo.',
  'It wants to get out.': 'To coś chce wyjść.',
  'Stay close, it’s almost time.': 'Nie odchodź daleko, to już prawie.',
  'Hold on tight!': 'Trzymaj się mocno!',
  'Opens on {0}. You can close this page and come back later.':
    'Otwarcie: {0}. Możesz zamknąć tę stronę i wrócić później.',
  '2 weeks': '2 tygodnie',
  '1 week': 'tydzień',
  '3 days': '3 dni',
  '24 hours': '24 godziny',
  '12 hours': '12 godzin',
  '6 hours': '6 godzin',
  '3 hours': '3 godziny',
  'The last 5 seconds': 'ostatnie 5 sekund',
  'Teaser for the countdown': 'Zapowiedź przy odliczaniu',
  'optional, it shows behind the glass bit by bit, so don’t give the reward away':
    'opcjonalna, wyłania się zza szyby po kawałku, więc nie zdradzaj w niej nagrody',
  'See the countdown': 'Zobacz odliczanie',
  'A wall of glass cracks and falls apart as the date comes closer. Here you can look at every stage.':
    'Im bliżej daty, tym bardziej szyba pęka i się rozpada. Tutaj obejrzysz każdy etap.',
  'Version {0}': 'Wersja {0}',
  'Counted “{0}” as {1}. ': 'Liczę „{0}” jako {1}. ',
  'There is a new version of this page.': 'Jest nowa wersja tej strony.',
  'Load it': 'Wczytaj ją',
  Words: 'Słowa',
  Knowledge: 'Wiedza',
  Logic: 'Logika',
  'Quick hands and memory': 'Zręczność i pamięć',
  '{0} of 3 stars': '{0} z 3 gwiazdek',
  'They know it': 'Znajomość:',
  // Version 0.3.1
  'A picture, PDF, recording… up to 15 MB': 'Obrazek, PDF, nagranie… do 15 MB',
  'Choose another file': 'Wybierz inny plik',
  'Choose a file': 'Wybierz plik',
  'Make the file to send': 'Zrób plik do wysłania',
  'I run my own copy of this site': 'Mam własną kopię tej strony',
  'You get a sealed file and a link. The link works only after you upload the file to the folder docs/gifts in your repository.':
    'Dostaniesz zapieczętowany plik i link. Link zadziała dopiero, gdy wgrasz ten plik do folderu docs/gifts w swoim repozytorium.',
  'Make a link and a file to upload': 'Zrób link i plik do wgrania',
  'The Polish questions didn’t load. Check your connection and try again.':
    'Polskie pytania się nie wczytały. Sprawdź połączenie i spróbuj jeszcze raz.',
  'The site doesn’t answer. Check your connection and open the link again.':
    'Strona nie odpowiada. Sprawdź połączenie i otwórz link jeszcze raz.',
  'This gift isn’t online yet': 'Tego prezentu nie ma jeszcze w sieci',
  'You made it in this browser, but its file {0} hasn’t been uploaded to the site. Until it is there, nobody else can open the link.':
    'Ten prezent powstał w tej przeglądarce, ale jego plik {0} nie został jeszcze wgrany na stronę. Dopóki go tam nie ma, nikt inny nie otworzy linku.',
  'The link is fine, but the person who sent it hasn’t put the gift on the site yet. Let them know.':
    'Link jest dobry, ale prezentu nie ma jeszcze na stronie. Daj znać osobie, od której masz link.',
  'This page looks for it every 20 seconds and opens it by itself.': 'Strona szuka go co 20 sekund i otworzy go sama.',
  'Open it here now': 'Otwórz tutaj teraz',
  'To the start page': 'Na stronę startową',
  'Moves: {0} of {1} free': 'Ruchy: {0} z {1} darmowych',
  'Moves: {0}, {1} too many': 'Ruchy: {0}, w tym nadmiarowe: {1}',
  'Correct, it’s {0}.': 'Dobrze, to {0}.',
  'The clock starts with your first letter. Speed counts, and every mistake you leave in costs points.':
    'Czas rusza od pierwszej litery. Liczy się szybkość, a każdy niepoprawiony błąd kosztuje punkty.',
  'The number of free moves stands under the car park. After that each one costs a little, and undoing gives it back.':
    'Pod parkingiem widać, ile ruchów jest za darmo. Każdy kolejny trochę kosztuje, a cofnięcie go zwraca.',
  // Version 0.4
  'This gift is over 25 MB, so it doesn’t fit in the online store.':
    'Ten prezent ma ponad 25 MB, więc nie zmieści się w schowku w sieci.',
  'The online store doesn’t answer. Check your connection.': 'Schowek w sieci nie odpowiada. Sprawdź połączenie.',
  'The online store is full for now. Try again tomorrow.': 'Schowek w sieci jest teraz pełny. Spróbuj jutro.',
  'That was a lot of gifts at once. Wait a minute and try again.':
    'Za dużo prezentów naraz. Odczekaj minutę i spróbuj jeszcze raz.',
  'The online store didn’t take the gift ({0}).': 'Schowek w sieci nie przyjął prezentu ({0}).',
  'You can still send this gift as one file. They open it on the start page, under Open a gift.':
    'Możesz wysłać ten prezent jako jeden plik. Ta osoba otworzy go na stronie startowej pod „Otwórz prezent”.',
  'Sending {0}… {1}%': 'Wysyłam {0}… {1}%',
  'Ready. The gift is online, sealed, and this link opens it.':
    'Gotowe. Zapieczętowany prezent jest w sieci, a ten link go otwiera.',
  'This gift is online until {0}. Then it is deleted and the link stops working.':
    'Ten prezent jest w sieci do {0}. Potem zostanie usunięty, a link przestanie działać.',
  'Take the gift back': 'Wycofaj prezent',
  'Taken back. In a minute the link stops working. To send it again, make the link again.':
    'Wycofano. Link przestanie działać za minutę. Żeby wysłać prezent ponownie, zrób link jeszcze raz.',
  'This gift isn’t here': 'Tego prezentu tu nie ma',
  'If it was sent just now, give it a minute. Otherwise it was taken back, or its time online is over. Ask the person who sent it for a new link.':
    'Jeśli link jest całkiem świeży, odczekaj minutę. W innym razie prezent wycofano albo minął jego czas w sieci. Poproś o nowy link osobę, od której go masz.',
  'Hide something digital behind small games. You get a link or a file to send. Nothing leaves this page before you press “Make the link”.':
    'Schowaj coś cyfrowego za małymi grami. Dostaniesz link albo plik do wysłania. Nic nie opuszcza tej strony, dopóki nie klikniesz „Zrób link”.',
  'Send a link, and they start playing right away, or send a file they open on the start page. A small gift is in the link itself. One with songs, pictures or files is sealed first and kept online until 90 days after it can be opened. After a change, make the link again: the points they already have stay.':
    'Wyślij link, a ta osoba od razu zacznie grać, albo plik, który otworzy na stronie startowej. Mały prezent mieści się w samym linku. Prezent z piosenkami, obrazkami lub plikami zostaje najpierw zapieczętowany i leży w sieci do 90 dni po tym, jak można go otworzyć. Po zmianie zrób link jeszcze raz. Zdobyte punkty zostają.',
  'Press Try it and play a round yourself. Then make a link, or a file they open on the start page, under Open a gift. Files, pictures and songs don’t fit into a link, so such a gift is sealed and kept online until 90 days after it can be opened. Send the password separately. Save your own copy too, because only that lets you change the gift on another computer. The copy can have a password as well.':
    'Naciśnij „Wypróbuj” i zagraj rundę na próbę. Potem zrób link albo plik, który otwiera się na stronie startowej pod „Otwórz prezent”. Pliki, obrazki i piosenki nie mieszczą się w linku, więc taki prezent zostaje zapieczętowany i leży w sieci do 90 dni po tym, jak można go otworzyć. Hasło wyślij osobno. Zapisz też swoją kopię, bo tylko dzięki niej zmienisz prezent na innym komputerze. Kopia też może mieć hasło.',
  'Everything stays in this browser until you make the link. What goes online is sealed, and only the link opens it. Whoever has the link or the file and the password can open the gift. The questions and answers in the games follow the language of the gift, and you can pick another one in the step Questions and music.':
    'Wszystko zostaje w tej przeglądarce, dopóki nie zrobisz linku. Do sieci trafia tylko zapieczętowany prezent, a otwiera go sam link. Prezent otworzy każdy, kto ma link lub plik, a jeśli ustawisz hasło, musi znać także hasło. Pytania i odpowiedzi w grach są w języku prezentu, a inny wybierzesz w kroku „Pytania i muzyka”.',
  // Version 0.5
  Close: 'Zamknij',
  'Title | other title = speed | notes': 'Tytuł | inny tytuł = tempo | nuty',
  'Open the song in another tab': 'Otwórz piosenkę w innej karcie',
  'Any player will do. Stop it just before the part you want.':
    'Może być dowolny odtwarzacz. Zatrzymaj ją tuż przed fragmentem, który chcesz.',
  'Press Start here and pick that tab': 'Kliknij tutaj Start i wskaż tę kartę',
  'Your browser asks what to share. Choose the tab with the song and leave “Also share tab audio” on.':
    'Przeglądarka zapyta, co udostępnić. Wybierz kartę z piosenką i zostaw włączone udostępnianie dźwięku z karty.',
  'Press play': 'Puść piosenkę',
  'Recording starts with the first sound and stops by itself after 20 seconds.':
    'Nagrywanie rusza od pierwszego dźwięku i samo kończy się po 20 sekundach.',
  'Record a song from a tab': 'Nagraj piosenkę z karty',
  'This needs Chrome or Edge on a computer. Here you can add music files instead.':
    'Do tego trzeba Chrome lub Edge na komputerze. Tutaj możesz dodać pliki z muzyką.',
  'Record only what you are allowed to use. Some services forbid recording.':
    'Nagrywaj tylko to, czego wolno Ci używać. Niektóre serwisy zabraniają nagrywania.',
  'Pick the tab with the song': 'Wskaż kartę z piosenką',
  'Press play on the song': 'Puść piosenkę w tamtej karcie',
  'Finding the best part…': 'Szukam najlepszego fragmentu…',
  'Recorded “{0}”. Listen to the suggestions and keep the one you like.':
    'Nagrano „{0}”. Posłuchaj propozycji i zostaw tę, która Ci się podoba.',
  'Recorded. Now type the title of the song below.': 'Nagrano. Teraz wpisz niżej tytuł piosenki.',
  'Record a song': 'Nagraj piosenkę',
  'You can also drop files here, several at once.': 'Pliki możesz też tu upuścić, kilka naraz.',
  'Name that tune joins in once you add songs.': '„Co to za piosenka” dołączy, gdy dodasz piosenki.',
  'Add songs': 'Dodaj piosenki',
  'No songs yet, so Name that tune isn’t in the gift.': 'Nie ma jeszcze piosenek, więc tej gry nie ma w prezencie.',
  'Record a song from another tab or add music files. The app suggests clips: the start, the chorus and the biggest moment. The chorus is a guess, so give it a listen.':
    'Nagraj piosenkę z innej karty albo dodaj pliki z muzyką. Aplikacja zaproponuje fragmenty: początek, refren i najmocniejszy moment. Refren jest zgadywany, więc go posłuchaj.',
  'You can skip this step. Name that tune needs your songs: record them from another tab or add files. Your own questions make it personal: type them into the fields, and they come up first.':
    'Ten krok możesz pominąć. Tylko gra z piosenkami potrzebuje Twojej muzyki: nagraj ją z innej karty albo dodaj pliki. Własne pytania dodadzą osobisty akcent: wpisz je w pola, a pojawią się jako pierwsze.',
};
