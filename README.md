# Program Poprawki Krawieckie

Mobile-first web app for tailoring-alteration orders (two drop-off points: SADYBA, SKOROSZE),
built from the Polish specification *Specyfikacja Program Poprawki Krawieckie* (state of 6 Dec 2026).

- **Front end:** one HTML file (`web/index.html`, identical to `apps-script/Index.html`). Polish UI, light mode,
  10 sections in spec order, responsive (phone portrait / wide screen), keyboard and screen-reader friendly.
- **Backend:** Google Apps Script bound to a Google Sheet. One tab per collection from spec §13.2:
  `zlecenia`, `dane-rzeczy`, `dane-uslugi`, `dane-formy`, `dane-pracownicy`, `dane-kalendarz`, `kopie-zapasowe`.
  All cells are plain text so numbers like `0001`, dates `YYYY-MM-DD` and decimal commas stay exactly as typed.
  The Sheet stays fully editable by hand; the app re-reads it on every load or when you tap the status pill.
- **Preview mode:** opened outside Apps Script (e.g. as a claude.ai artifact) the same page keeps data in the browser.

## Client demo link (GitHub Pages)
`.github/workflows/pages.yml` publishes `web/index.html` to GitHub Pages on every push to `main`
(https://marikama.github.io/poprawki-krawieckie/). It is the preview mode: sample orders, data kept only in the
visitor's browser, no Google account. **ADMIN → Przywróć dane przykładowe** wipes the visitor's changes.
One-time setup: **Settings → Pages → Source: GitHub Actions**. On a free GitHub plan the repository must be public.

**Test version:** `web/test/index.html` is published at https://marikama.github.io/poprawki-krawieckie/test/ .
It holds changes awaiting approval and keeps its data under separate browser keys (`pktest.*`), so it never touches the client demo.

## Deploy (once)
1. Open the Google Sheet → **Rozszerzenia → Apps Script** (Extensions → Apps Script).
2. Replace `Code.gs` with `apps-script/Code.gs`. Add an HTML file named `Index` with `apps-script/Index.html`.
   In Project settings tick "Show appsscript.json" and paste `apps-script/appsscript.json`.
3. Run `setup` once (authorise when asked). It creates missing tabs and seeds master data if empty.
4. **Wdróż → Nowe wdrożenie → Aplikacja internetowa** (Deploy → New deployment → Web app).
   Default settings in `appsscript.json`: *Execute as: user accessing*, *Who has access: anyone with a Google account*,
   so only people the Sheet is shared with (as editors) can read or write orders.
5. Open the web-app URL on the phone and "Add to Home Screen".

## Keeping code in sync
`.github/workflows/deploy.yml` pushes `apps-script/` to the Apps Script project with clasp on every push to `main`
when two repository secrets exist: `CLASPRC_JSON` (contents of `~/.clasprc.json` after `npx @google/clasp login`)
and `SCRIPT_ID` (Apps Script → Project settings → Script ID). Without the secrets the job is skipped.
After a push, create a new version of the web-app deployment (or use the test deployment URL).

## Decisions taken beyond the spec (owner-approved 12 Dec 2026)
- A: Rzecz, Usługa, Krawcowa sit before the cost fields.
- B: **Drukuj** prints a customer receipt (optionally 2 copies: customer + garment) with number, date, customer
  name and phone, item, service, krawcowa, pick-up date, Koszt, Zaliczka, Do zapłaty. Adds fields `klient`, `zaliczka`.
- D: Do zapłaty never below 0; when Zaliczka exceeds the value a "Nadpłata: X zł" note is shown.

Still open (spec ch. 16): E, F, G (ODBIÓR colours are provisional: overdue red, today yellow, issued blue), H, I, J, K, N, O, P, Q.
