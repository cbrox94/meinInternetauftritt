# CLAUDE.md

Persönliche Portfolio-/Lebenslauf-Website von Christoph Bröxkes (IT Consultant).
Statische Seite ohne Framework und Bundler, veröffentlicht über **GitHub Pages per GitHub Action**
(`.github/workflows/ci.yml`, Pages-Quelle „GitHub Actions“): Jeder Push auf `main` wird geprüft, das
Lebenslauf-PDF erzeugt und bei grünen Tests sofort veröffentlicht.

Aufbau: oben eine bildschirmfüllende **Startseite** (Hero: dunkelgrüne Bühne mit Lichtschein,
links großer Name, Rollen, Ort mit Stecknadel und zwei Buttons, rechts das freigestellte
Porträt, bündig an rechter und unterer Bühnenkante (der Arm ist im Foto angeschnitten); bewusst ohne Begrüßung, Claim oder Kennzahlen). Direkt danach eine **Kopfleiste**
(`#topbar`, `position: sticky`: nach der Startseite immer sichtbar) mit Porträt, Name (≤ 600px
ausgeblendet) und Textlinks Lebenslauf (PDF), E-Mail, LinkedIn, GitHub. Darunter **ein einziger,
mittiger Hauptbereich ohne Seitenleiste**, Abschnitte untereinander in dieser Reihenfolge:
„Über mich“ (Profiltext, Skills), Werdegang (`#stationen`, dezente Zeitleiste: Datum | Punkt auf
Linie | Titel + Firma, Ort | Kurzinfo; studentische Tätigkeiten – `student: true` und alle
`studentJobs` – erst nach Klick auf „Studentische Tätigkeiten anzeigen“ in einer zweiten Zeitleiste),
Ausbildung (Zeitleiste wie Werdegang), **Referenzen** (Projekte), Zertifikate & Schulungen (zwei
schlichte Listen untereinander, nach Datum), Eigene Projekte (schlichte Liste), Ausgleich (Kacheln
mit Emoji), Footer.

Ein gemeinsames natives `<dialog id="modal">` (`openModal()` in `js/app.js`; ist es offen, wird
nur der Inhalt getauscht) zeigt: Referenz-Details („Details anzeigen“), Kontakt (Button der
Startseite), Skill („wo angewendet“: Referenzen mit dem Skill öffnen ihre Details; Einträge aus
`skillsData[*].references` springen per `jump-to` an ihre Stelle – Zuordnung in `referenceTarget()`),
Station (Zeitraum, `positions`, `highlights`, Referenzen + Button „In der Referenzübersicht
filtern“), Ausbildung (`highlights`) und Eigenes Projekt (`details`, `tech`, `link`). Schließen
per ×, Esc oder Klick auf den Hintergrund; der Fokus kehrt zum ersten Auslöser zurück.

Eine Pflegeanleitung für den Seitenbetreiber (ohne KI) steht in `ANLEITUNG.md` – bei
Änderungen am Datenmodell mit aktualisieren.

## Projektstruktur

| Datei | Inhalt |
|---|---|
| `index.html` | Nur das statische Gerüst (Container mit IDs); alle Inhalte rendert `js/app.js` |
| `css/style.css` | Komplettes Styling; Design-Tokens als Custom Properties in `:root`; Breakpoints ≤1024px und ≤600px |
| `data/profile.js` | `profile`: Name, Rollen (`roles`), Ort, Bilder (`heroPhoto`, `photo`), Kontakt, Profiltext, Stationen, studentische Tätigkeiten, Ausbildung, Zertifikate, Schulungen, Eigene Projekte, Hobbies, Footer |
| `data/skills.js` | `skillsData` (Skills mit `category`-Key und `score`), `categories` (Name, Farbe; Reihenfolge = Anzeige) |
| `data/projects.js` | `projects`: Referenzen mit Station und Skills |
| `js/helpers.js` | Gemeinsame Helfer (`h()`, `formatMonth()`, `formatRange()`) für Website und Lebenslauf |
| `lebenslauf.html`, `js/lebenslauf.js`, `css/lebenslauf.css` | Druckvorlage (A4) des Lebenslaufs aus `data/profile.js` und `data/projects.js` (bewusst ohne Skills); nur die Schulbildung steht fest im HTML; keine privaten Angaben (Adresse, Telefon, Geburtsdatum) |
| `scripts/build-cv.js` | `npm run cv` erzeugt daraus `build/CV_BroexkesC.pdf` (nie einchecken) |
| `scripts/build-site.js` | `npm run build` stellt die veröffentlichte Website samt PDF in `build/site` zusammen; neue Dateien/Bilder in `FILES` eintragen |
| `js/app.js` | Zustand, Rendering, Filterlogik, Skills, Animationen |
| `portrait-freigestellt.webp` | Startseitenbild: `Portrait.jpg` freigestellt (WebP mit Alpha, BiRefNet-Portrait-Modell) |
| `Portrait.jpg` | Porträt (Kopfleiste, Lebenslauf, Vorlage fürs Startseitenbild) |
| `ANLEITUNG.md` | Pflegeanleitung für Menschen (Architektur, Einträge pflegen, veröffentlichen) |
| `tests/site.spec.js` | Playwright-Tests (Desktop + Mobil) |

Skripte werden als klassische `<script>`-Tags geladen (kein ES-Modul, kein Bundler), Reihenfolge:
`data/profile.js`, `data/skills.js`, `data/projects.js`, `js/helpers.js`, `js/app.js`. Die Daten liegen als
globale `const`. Es gibt **keine** `onclick`-Attribute: Interaktionen laufen über
Event-Delegation mit `data-action="…"` (z. B. `pick-skill`, `pick-station`, `open-details`, `open-skill`, `open-station`, `open-education`,
`open-side-project`, `show-station-refs`, `jump-to`, `open-contact`, `close-modal`).

## Datenmodell

- Datumsformat überall `'YYYY-MM'`, `to: null` = laufend. Anzeigeformate („MM/JJJJ“,
  „seit MM/JJJJ“, „JJJJ – JJJJ“) erzeugen `formatMonth()`, `formatRange()`, `formatYears()` in
  `js/helpers.js` bzw. `js/app.js` – keine fertigen Datumsstrings in die Daten schreiben.
- `skillsData[key]`: `name`, `category` (Key aus `categories`), `score`, optional `label` mit
  weichem Trennzeichen `­` für lange Wörter, `references` (`type` job/edu/cert/training/hobby,
  `title`, `company`; erscheint im Skill-Fenster, `intensity` wird nicht angezeigt).
- `profile.stations[]`: filterbare Stationen mit `id`, `title`, `org`, `orgShort`, `location`, `badge`,
  `from`, `to`; optional `summary`, `highlights[]`, `positions[]` (`title`, `from`, `to`),
  `student: true` (aufklappbare Liste, bleibt filterbar; z. B. Dataport).
  `profile.studentJobs[]`: nicht filterbare studentische Tätigkeiten, gleiche Felder (ohne `badge`),
  immer in der aufklappbaren Liste. Ein Sprung aus dem Skill-Fenster dorthin klappt sie auf.
- `profile.education[]`: `id`, `degree`, `school`, `location`, `from`, `to`, optional `summary`, `highlights[]`.
- `profile.sideProjects[]`: `id`, `title`, `description`, `tech[]`, optional `details[]`, `link` (`href`, `text`).
- `profile.hobbies[]`: `name`, `emoji`.
- `projects[]`: `id` (eindeutig, kebab-case), `station` (id aus `profile.stations`), `title`,
  `from`, `to`, `context`, `role`, `summary`, optional `situation`, `tasks`, `result`,
  `skills` (Keys aus `skillsData`). Die drei optionalen Felder sind Text oder Liste aus Texten (= Absätze) und
  `{ list: […] }` (= Aufzählung), siehe `paragraphs()`, und erlauben `**fett**`, `*kursiv*`, `__unterstrichen__` (`richText()`, erzeugt DOM-Knoten,
  kein HTML). In `summary`, `title` usw. gelten die Markierungen nicht.

## So funktioniert die Interaktion

- Zentraler Zustand `state = { skill, station }`; `setState()` ruft `render()` auf.
- Startseite: Ein Ganzkörperbild wird bewusst **nicht** verwendet. Effekt per CSS-Klasse `hero-ready` am `body`, gesetzt sobald das Bild geladen ist
  (Lichtschein glimmt auf, Person steigt auf, Texte folgen); bei `prefers-reduced-motion` ohne Animation.
  Farben über die Tokens `--hero-*` in `:root`. Der radiale Lichtschein `.hero-glow` ist die einzige
  gewollte Ausnahme von „keine Verlaufsflächen“. Bildhöhe ist so begrenzt, dass die Bühne genau
  einen Bildschirm füllt; ≤ 600px steht der Text über dem Bild.
- Skills („Über mich“): je Kategorie (Reihenfolge aus `categories`) ein aufklappbarer Balken
  (Länge = Score-Summe der Kategorie relativ zur größten, wächst beim ersten Sichtbarwerden;
  **keine Breiten von Hand ins HTML schreiben**). Aufgeklappt stehen die einzelnen Skills
  absteigend nach Score, aber **ohne Bewertung** – nur Name mit grünem Haken (Inline-SVG). Klick
  öffnet das Skill-Fenster; die Skills setzen **keinen** Referenzfilter.
- **Zähler „N Referenzen“ an den Stationen werden aus `projects[*].station` berechnet**
  (unter Berücksichtigung des aktiven Skillfilters).
- Klick auf einen Skill-Tag bzw. das Stations-Badge einer Karte toggelt den jeweiligen Filter.
  Im Stationsfenster setzt „In der Referenzübersicht filtern“ den Stationsfilter, schließt das
  Fenster und scrollt zu den Referenzen. „Filter zurücksetzen“ setzt Skill + Station zurück.

## Typische Änderungen

**Neue Referenz** → nur `data/projects.js`: Objekt mit gültiger `station` und `skills`.
Zähler, Filter und Sortierung ergeben sich automatisch.

**Neue Station** → Eintrag in `profile.stations` (`data/profile.js`); Projekte darauf verweisen.

**Neuer Skill** → nur `data/skills.js`: Eintrag in `skillsData` mit gültigem Kategorie-Key;
bei langen Einzelwörtern `label` mit `­` ergänzen.

**Neues Zertifikat / neue Schulung / Ausbildung** → entsprechendes Array in `data/profile.js`
(Zertifikate/Schulungen werden nach Datum sortiert; Ausbildung braucht eine eindeutige `id`).

**Neue Kategorie** → `categories` in `data/skills.js` und Farb-Token `--cat-<key>` in
`css/style.css` ergänzen.

**Lebenslauf-PDF** → entsteht automatisch aus den Daten; Aufbau in `lebenslauf.html`/`js/lebenslauf.js`.
Lokal zeigt der Download-Link ins Leere, weil das PDF erst beim Veröffentlichen entsteht.

## Vertraulichkeit der Projekttexte

Referenzen beschreiben Kundenprojekte. Kunden und Projekte **anonymisiert** beschreiben
(Branche statt Kundenname, keine Projektnamen, keine internen Systeme oder Interna).
Platzhalter in eckigen Klammern (`'[Titel folgt]'`) dürfen nicht nach `main` – der Test
„Platzhalter-Wächter“ schlägt dann fehl.

## Prüfen vor jedem Commit

```bash
npm install        # einmalig (in Cloud-Sitzungen erledigt das der SessionStart-Hook)
npm run check      # HTML-Lint (htmlhint) + Playwright-Tests
```

Die Tests prüfen u. a.: keine JS-Fehler, keine fehlenden Dateien, Datenkonsistenz (Stationen,
Skills, Kategorien, eindeutige IDs, Datumsformat), Startseite (Aufbau, Effekt), Kopfleiste
(Textlinks, sticky), Kontakt-Modal, Skill-Gruppierung mit Haken und Kategoriebalken aus Scores, Skill-Modal mit Sprungzielen, Skill- und Stationsfilter, Details-Modal, Zeitleisten mit Stations-/Ausbildungs-Modal, Zertifikatslisten, Eigene-Projekte-Modal, Ausgleich mit Emoji, Abschnittsreihenfolge in einer Spalte, kein horizontales
Scrollen, keine Platzhalter in `data/projects.js`. Neue Features bekommen einen passenden Test
in `tests/site.spec.js`. Tests nie abschalten oder überspringen, um grün zu werden.

Die gleiche Prüfung läuft als GitHub Action (`.github/workflows/ci.yml`) bei jedem Pull
Request und Push auf `main`; auf `main` folgt die Veröffentlichung (Job `deploy`).

## Konventionen

- Inhalte und UI-Texte auf **Deutsch**, Code-Kommentare kurz (Deutsch oder Englisch).
- Design-Tokens aus `:root` verwenden (Grüntöne, Schrift Inter); keine Verlaufsflächen,
  keine farbigen Linksrahmen an Karten, keine Emojis (Symbole wie die Stecknadel als Inline-SVG).
  Ausnahmen: der Lichtschein der Startseite (Verlauf) und die Hobby-Kacheln „Ausgleich“
  (Emojis, vom Seitenbetreiber gewünscht; `aria-hidden`).
- Bedienelemente sind echte `<button>`/`<a href>` mit sichtbarem Fokus und korrekten
  `aria-pressed`/`aria-expanded`; Texte per `textContent`, nie ungeprüft per `innerHTML`.
- Änderungen über einen eigenen Branch + Pull Request, nicht direkt auf `main` (geht sofort live).
- Keine Build-Tools, Frameworks oder externen JS-Bibliotheken einführen, ohne nachzufragen.
- Das Repository ist öffentlich, alle Dateien sind für jeden abrufbar –
  keine privaten Daten, Notizen oder Zugangsdaten committen.
- Layout immer auch in der mobilen Ansicht prüfen.
