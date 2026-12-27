# Unwrap Quest: instrukcja po polsku

Prezent ukryty za mini-grami. Strona startowa ma dwie drogi:

- **Kreator** dla osoby, która robi prezent: nagrody, wygląd, gry, pytania i muzyka, zabezpieczenia, wysyłka.
- **Graj** dla osoby obdarowanej: otwiera link lub plik, zbiera punkty i otwiera nagrody. Link prowadzi od razu do prezentu.

Nic nie jest wysyłane na żaden serwer. Aplikacja startuje po angielsku, a flagi na górze strony przełączają ją na polski. Przed kreatorem i przed grami pojawia się krótka instrukcja, krok po kroku, do której można wrócić przyciskiem.

## Publikacja na GitHub Pages (za darmo)

1. Wejdź w **Settings → Pages**, wybierz **Deploy from a branch**, gałąź `main` i folder `/docs`.
2. Po minucie lub dwóch strona jest pod adresem `https://g3rion.github.io/unwrap-quest/`.

## Robienie prezentu

1. Uzupełnij pola w kreatorze i sprawdź całość przyciskiem **Wypróbuj**.
2. Wybierz sposób wysłania:
   - **Zrób link.** Mały prezent mieści się cały w linku. Prezent z muzyką, obrazkami lub plikami jest na to za duży, więc kreator zaproponuje plik. Jeśli masz własną kopię strony, możesz też wgrać plik `.keyhunt` do folderu `docs/gifts` w swoim repozytorium i wysłać link. Zadziała po minucie lub dwóch.
   - **Zrób plik.** Dostajesz plik `.gift`, który wysyłasz tej osobie. Otwiera go na stronie startowej pod **Graj**. Niczego nie wgrywasz.
3. Ustaw hasło, jeśli chcesz, i wyślij je osobno. Bez hasła prezent otworzy każdy, kto ma link lub plik.
4. Kliknij **Zapisz moją kopię**. Dzięki niej poprawisz prezent na innym komputerze. Kopia też może mieć hasło.

Po poprawce zrób link lub plik jeszcze raz. Zdobyte punkty zostają.

## Tematy

Przy każdym temacie zaznaczasz, czy ktoś zna go trochę, czy bardzo dobrze. Gry, filmy, seriale, muzykę, sport, książki, historię i mity możesz zawęzić, na przykład do mitologii słowiańskiej albo jednego serialu. Gdy wybranych pytań jest za mało, dochodzi reszta tematu, a potem „Po trochu wszystkiego”.

## Data otwarcia

Jest opcjonalna. Przydaje się, gdy wysyłasz prezent wcześniej, na przykład na urodziny za dwa tygodnie. Do wybranej chwili ta osoba nie może grać i widzi odliczanie oraz szybę, która pęka tym bardziej, im bliżej otwarcia. Za szybą jest scena z motywu i Twoja zapowiedź, jeśli ją wpiszesz. Nagród tam nie widać. Każdy etap obejrzysz w kreatorze pod **Zobacz odliczanie**.

## Punkty i przerwy

Każda gra daje do 100 punktów i liczy się najlepszy wynik. Kreator sam proponuje progi: przy jednej nagrodzie około 35% wszystkich punktów, przy kilku trochę więcej, najwyżej 50%. Każdy próg można wpisać ręcznie.

Po próbie gra odpoczywa 10 sekund za każdą grę w prezencie, czyli przy 34 grach niecałe 6 minut. Czas można zmienić w kreatorze. Kilka gier jest zawsze otwartych, a po otwarciu wszystkich nagród przerw już nie ma.

## Czego nie wgrywać do repozytorium

- plików `...-MY-COPY`, bo bez hasła pokazują nagrody,
- plików `.gift`, bo bez hasła otworzy je każdy,
- linków do prezentów.

Plik `.keyhunt` jest zaszyfrowany (AES-256), a klucz jest tylko w linku, więc może leżeć w publicznym repozytorium.
