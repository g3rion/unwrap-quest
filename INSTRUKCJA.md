# Unwrap Quest: instrukcja po polsku

Prezent ukryty za mini-grami. Strona startowa ma dwie drogi:

- **Kreator** dla osoby, która robi prezent: nagrody, wygląd, gry, pytania i muzyka, zabezpieczenia, wysyłka.
- **Gra** dla osoby obdarowanej: otwiera link lub plik, zbiera punkty i otwiera nagrody. Link prowadzi od razu do prezentu.

Prezent powstaje w Twojej przeglądarce. Mały nie trafia na żaden serwer, a duży leży w schowku w sieci zaszyfrowany, bez klucza. Aplikacja startuje po angielsku, a flagi na górze strony przełączają ją na polski. Przed kreatorem i przed grami pojawia się krótka instrukcja, krok po kroku, do której można wrócić przyciskiem.

## Publikacja na GitHub Pages (za darmo)

1. Wejdź w **Settings → Pages**, wybierz **Deploy from a branch**, gałąź `main` i folder `/docs`.
2. Po minucie lub dwóch strona jest pod adresem `https://g3rion.github.io/unwrap-quest/`.

## Robienie prezentu

1. Odpowiedz na cztery pytania: co dajesz, komu, z jakiej okazji i ile ma trwać granie. Kliknij **Prezent gotowy**. Jeśli wolisz przejść przez wszystkie kroki, wybierz **Ustawię wszystko po swojemu**. Całość sprawdzisz przyciskiem **Wypróbuj**.
2. Wybierz sposób wysłania:
   - **Zrób link.** Mały prezent mieści się cały w linku. Prezent z muzyką, obrazkami lub plikami, do 25 MB, zostaje zapieczętowany w Twojej przeglądarce i sam trafia do sieci. Leży tam do 90 dni po tym, jak można go otworzyć. Wcześniej możesz go wycofać.
   - **Zrób plik.** Dostajesz plik `.gift`, który wysyłasz tej osobie. Otwiera go na stronie startowej pod **Otwórz prezent**. Niczego nie wgrywasz.
3. Ustaw hasło, jeśli chcesz, i wyślij je osobno. Bez hasła prezent otworzy każdy, kto ma link lub plik.
4. Kliknij **Zapisz moją kopię**. Dzięki niej poprawisz prezent na innym komputerze. Kopia też może mieć hasło.

Po poprawce zrób link lub plik jeszcze raz. Zdobyte punkty zostają.

## Tematy

Przy każdym temacie zaznaczasz, czy ktoś zna go trochę, czy bardzo dobrze. Gry, filmy, seriale, muzykę, sport, książki, historię i mity możesz zawęzić, na przykład do mitologii słowiańskiej albo jednego serialu. Gdy wybranych pytań jest za mało, dochodzi reszta tematu, a potem „Po trochu wszystkiego”.

## Pytania

Pytania, hasła i odpowiedzi w grach są w tym samym języku co prezent. W kroku „Pytania i muzyka”, w polu **Język pytań**, możesz wybrać inny, na przykład polską stronę z angielskimi pytaniami. Odpowiedzi można pisać bez polskich znaków.

W kroku „Pytania i muzyka” otwórz blok wybranej gry i wpisz pytanie w pola. Twoje pytania pojawiają się w grze jako pierwsze, a resztę uzupełniają gotowe. Możesz też zaznaczyć **Używaj tu tylko moich pytań**, gdy masz ich dość na całą grę.

## Piosenki

Gra „Co to za piosenka” pojawia się w prezencie, gdy dodasz piosenki. W kroku „Pytania i muzyka” masz dwa sposoby:

- **Nagraj piosenkę.** Otwórz ją w innej karcie, kliknij **Start**, wskaż tę kartę i puść piosenkę. Kreator nagra 20 sekund. Działa w Chrome i Edge na komputerze.
- **Dodaj pliki z muzyką.** Możesz dodać kilka naraz.

Kreator sam zaproponuje fragment, a Ty możesz go przesunąć. Nagrywaj i dodawaj tylko to, czego wolno Ci używać, bo niektóre serwisy zabraniają nagrywania.

## Data otwarcia

Jest opcjonalna. Przydaje się, gdy wysyłasz prezent wcześniej, na przykład na urodziny za dwa tygodnie. Do wybranej chwili ta osoba nie może grać i widzi odliczanie oraz szybę, która pęka tym bardziej, im bliżej otwarcia. Za szybą jest scena z motywu i Twoja zapowiedź, jeśli ją wpiszesz. Nagród tam nie widać. Każdy etap obejrzysz w kreatorze pod **Zobacz odliczanie**.

## Punkty i przerwy

Każda gra daje do 100 punktów i liczy się najlepszy wynik. Suwakiem **Ile ma trwać granie?** wybierasz czas, a kreator dopasuje punkty. To przybliżenie, bo każdy gra w swoim tempie. Jeśli nie ruszysz suwaka, kreator sam zaproponuje progi: przy jednej nagrodzie około 35% wszystkich punktów, przy kilku trochę więcej, najwyżej 50%. Każdy próg można wpisać ręcznie.

Po próbie gra odpoczywa 10 sekund za każdą grę w prezencie, czyli przy 34 grach niecałe 6 minut. Czas można zmienić w kreatorze. Kilka gier jest zawsze otwartych, a po otwarciu wszystkich nagród przerw już nie ma.

## Czego nie wgrywać do repozytorium

- plików `...-MY-COPY`, bo bez hasła pokazują nagrody,
- plików `.gift`, bo bez hasła otworzy je każdy,
- linków do prezentów.

Duży prezent w sieci jest zaszyfrowany (AES-256), a klucz jest tylko w linku.
