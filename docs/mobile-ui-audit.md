# Mobile UI audit – Program Poprawki Krawieckie (12 Dec 2026)

Checked on a 390×844 phone viewport against the ui-ux-pro-max UX rules (touch targets, mobile keyboards,
visible labels, submit feedback, navigation) and the data:build-dashboard layout (filters → KPI row → charts → detail list).

## Findings and what changed

| # | Finding (before) | Impact | Change |
|---|---|---|---|
| 1 | 10 sections in a top tab strip that scrolls sideways; most are off-screen and out of thumb reach | High | Bottom bar on phones: Przyjęcie, Realizacja, Wydania, Pulpit, Więcej (sheet with all 10). Top tabs stay on wide screens |
| 2 | Order form was one long column of 17 fields; **Zapisz** sat below the fold | High | Sticky bar above the bottom menu: Do zapłaty (+ Nadpłata), Drukuj, Zapisz – always visible |
| 3 | Rzecz, Krawcowa and Forma opłaty were dropdowns (2 taps + scrolling each) | High | One-tap buttons; tapping the selected Rzecz/Krawcowa again clears it |
| 4 | Number had to be typed every time | Medium | "Następny wolny: 0008" button fills the next free number for the point and month |
| 5 | Data odbioru only via date picker | Medium | Quick buttons: Jutro, Za 3 dni, Za tydzień, Za 2 tygodnie |
| 6 | Ilość needed the keyboard | Low | − / + stepper |
| 7 | Rarely used fields (Data przyjęcia, Korekta, Rabat, Korekta ręczna, Uwagi) always shown | Medium | Folded into "Więcej opcji"; the fold shows a tag when something differs from default (e.g. back-dated) and opens itself on a validation error inside it |
| 8 | Drukuj button sat between Telefon and Rzecz; after saving only a toast appeared | Medium | Green "✓ Zapisano … · Drukuj" banner after saving; Drukuj also in the sticky bar |
| 9 | Klient and Telefon were apart; Telefon sat next to Drukuj | Low | Klient + Telefon side by side, phone keypad for Telefon |
| 10 | Wydania: unpaid order needed select → Zapisz płatność → Oznacz jako wydane | Medium | One tap on GOTÓWKĄ / KARTĄ / BLIK records payment, then Oznacz jako wydane |
| 11 | Search for "600100" did not find "600 100 200" | Medium | Digit searches ignore spaces in phone numbers |
| 12 | Title read "Program Poprawki Krawieckie Poprawki" | Low | "Poprawki Krawieckie" + current section name |
| 13 | Pulpit showed only 6 counts, no money, no trend | Medium | Dashboard: period (Dziś / 7 dni / 30 dni / Ten miesiąc), Punkt, Krawcowa filters; "Teraz" cards (tap to jump), period KPIs, daily value chart, value by krawcowa, top items, "Wymaga uwagi" list (overdue / pick-up today, tap to open) |
| 14 | Raport miesięczny / roczny were placeholders | Medium | Provisional versions (16.I still open): by date of acceptance, per day / per month, chart + table + totals |

Kept as is: Polish labels, API names, order fields (incl. klient, zaliczka), Do zapłaty floored at 0 with Nadpłata note,
Drukuj receipt, 44 px+ targets, visible labels, numeric/decimal keyboards, focus rings, reduced-motion.

Charts are inline SVG instead of Chart.js so they work offline and inside the Apps Script frame without a CDN.

Still open (spec ch. 16): Pulpit content (K) and report scope (I) are provisional; ODBIÓR colours (G) unchanged.
