# unwrap-quest

Turn any digital gift into a game. Pick the rewards, mini-games, topics and theme, then send one link. The recipient plays, collects points and unwraps game keys, codes, messages or files. Works for any occasion, in English and Polish, right in the browser. No server, no accounts.

---

Prezent ukryty za mini-grami. Strona startowa ma dwie drogi:

- **Kreator** (`create.html`) dla osoby, która robi prezent: nagrody, wygląd, gry, pytania i muzyka, zabezpieczenia, wysyłka.
- **Graj** (`index.html`) dla osoby obdarowanej: otwiera link lub plik, zbiera punkty i otwiera nagrody. Link prowadzi od razu do prezentu.

Nic nie jest wysyłane na żaden serwer. Wszystko działa w przeglądarce. Przed kreatorem i przed grami pojawia się krótka instrukcja, do której można wrócić przyciskiem.

## Publikacja na GitHub Pages (za darmo)

1. Wejdź w **Settings → Pages**, wybierz **Deploy from a branch**, gałąź `main` i folder `/docs`.
2. Po minucie lub dwóch strona jest pod adresem `https://g3rion.github.io/unwrap-quest/`.

## Co można ustawić

- **Nagrody:** jedna lub kilka, każda z własnym progiem punktów, wiadomością i opakowaniem (zdrapka albo pudełko).
- **Wygląd:** dziewięć motywów, imię odbiorcy, wiadomość na start i na koniec.
- **Gry:** 34 do wyboru, gotowe zestawy i trzy poziomy trudności. Przed pierwszą próbą każda gra pokazuje krótki tutorial.
- **Tematy:** dwadzieścia tematów. Przy każdym zaznaczasz, czy ktoś zna go trochę, czy bardzo dobrze. Od tego zależą pytania, słowa i wygląd niektórych gier.
- **Muzyka, obrazki i pytania:** własne, jeśli chcesz.

## Robienie prezentu

1. Uzupełnij pola w kreatorze i sprawdź całość przyciskiem **Wypróbuj**.
2. Wybierz sposób wysłania:
   - **Zrób link.** Mały prezent mieści się cały w linku. Prezent z muzyką, obrazkami lub plikami zapisze też plik `.keyhunt`, który wgrywasz do folderu `docs/gifts`. Link zadziała po minucie lub dwóch.
   - **Zrób plik.** Dostajesz plik `.gift`, który wysyłasz tej osobie. Otwiera go na stronie startowej pod **Graj**. Niczego nie wgrywasz.
3. Ustaw hasło, jeśli chcesz, i wyślij je osobno. Bez hasła prezent otworzy każdy, kto ma link lub plik.
4. Kliknij **Zapisz moją kopię**. Dzięki niej poprawisz prezent na innym komputerze. Kopia też może mieć hasło.

Po poprawce zrób link lub plik jeszcze raz. Zdobyte punkty zostają.

## Czego nie wgrywać do repozytorium

- plików `...-MY-COPY`, bo bez hasła pokazują nagrody,
- plików `.gift`, bo bez hasła otworzy je każdy,
- linków do prezentów.

Plik `.keyhunt` jest zaszyfrowany (AES-256), a klucz jest tylko w linku, więc może leżeć w publicznym repozytorium.

## Punkty

Każda gra daje do 100 punktów i liczy się najlepszy wynik. Kreator sam proponuje progi: przy jednej nagrodzie około 35% wszystkich punktów, przy kilku trochę więcej, najwyżej 50%. Zmieniają się razem z liczbą wybranych gier, a każdy próg można wpisać ręcznie.

## Język

Polski lub angielski. Pytania i odpowiedzi w grach są na razie po angielsku.

## Zmiany w kodzie

```
npm install
npm run build        # buduje docs/ oraz key-hunt-try.html, czyli całość w jednym pliku do otwarcia z dysku
npm run test:unit
npm run test:games   # automat przechodzi wszystkie gry
npm run test:browser # cała droga od kreatora do nagrody, w obu językach
```

Dwa ostatnie testy wymagają Playwrighta zainstalowanego globalnie. Po zmianie w `src/` lub `data/` uruchom `npm run build` i dodaj też `docs/`, bo to z niego działa strona.

- `src/creator/`, `src/player/`, `src/shared/`: kreator, gry i wspólne części.
- Nowa gra: plik w `src/player/games/`, wpis w `src/player/games/index.js` i `src/shared/games.js`, kroki tutorialu w `src/shared/how.js` i robot w `test/arcade.js`.
- Pytania: `data/questions/`. Nagłówek `[temat]` zaczyna temat, `[temat+]` oznacza wpisy tylko dla osób, które znają go bardzo dobrze.
- Teksty w kodzie są po angielsku, a polskie wersje w `src/shared/pl.js`. `test:unit` pilnuje, żeby żadnej nie brakowało.

Źródła danych i licencje: `NOTICE.md`.
