# CLAUDE.md

Persönliche Portfolio-/Lebenslauf-Website von Christoph Bröxkes (IT Consultant).
Statische Seite ohne Build-Schritt und ohne Framework, veröffentlicht über
**GitHub Pages direkt vom Branch `main`** – alles, was auf `main` landet, ist sofort live.

Aufbau: oben eine bildschirmfüllende **Startseite** (Hero: dunkelgrüne Bühne mit Lichtschein,
links großer Name, Rollen, Ort mit Stecknadel und zwei Buttons, rechts daneben das freigestellte
Ganzkörperbild; bewusst ohne Begrüßung, Claim oder Kennzahlen). Direkt danach eine **Kopfleiste**
(`#topbar`, `position: sticky`: nach der Startseite immer sichtbar) mit Porträt, Name (≤ 600px
ausgeblendet) und Textlinks Lebenslauf (PDF), E-Mail, LinkedIn, GitHub. Darunter **ein einziger,
mittiger Hauptbereich ohne Seitenleiste**, Abschnitte untereinander in dieser Reihenfolge:
„Über mich“ (Profiltext, Skills), Werdegang (`#stationen`; filtern die Referenzen, Klick springt
zu den Referenzen), Zertifikate & Schulungen (zwei Listen, ≤ 600px untereinander), Ausbildung,
**Referenzen** (Projekte), Eigene Projekte mit Ausgleich, Footer.

Ein gemeinsames natives `<dialog id="modal">` (`openModal()` in `js/app.js`) zeigt die Details
einer Referenz („Details anzeigen“) und die Kontaktoptionen (Button „Kontakt“ der Startseite:
E-Mail, LinkedIn, GitHub). Schließen per ×, Esc oder Klick auf den Hintergrund; der Fokus kehrt
zum auslösenden Button zurück.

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
| `js/app.js` | Zustand, Rendering, Filterlogik, Skills, Animationen |
| `ganzkoerper-freigestellt.webp` | Startseitenbild, freigestellt (transparent), aus `ganzkoerper.jpg` erzeugt |
| `ganzkoerper.jpg`, `Portrait.jpg`, `CV_BroexkesC.pdf` | Original des Startseitenbilds, Porträt in der Kopfleiste, Lebenslauf-Download |
| `ANLEITUNG.md` | Pflegeanleitung für Menschen (Architektur, Einträge pflegen, veröffentlichen) |
| `tests/site.spec.js` | Playwright-Tests (Desktop + Mobil) |

Skripte werden als klassische `<script>`-Tags geladen (kein ES-Modul, kein Bundler), Reihenfolge:
`data/profile.js`, `data/skills.js`, `data/projects.js`, `js/app.js`. Die Daten liegen als
globale `const`. Es gibt **keine** `onclick`-Attribute: Interaktionen laufen über
Event-Delegation mit `data-action="…"` (z. B. `pick-skill`, `pick-station`, `open-details`, `open-contact`, `close-modal`).

## Datenmodell

- Datumsformat überall `'YYYY-MM'`, `to: null` = laufend. Anzeigeformate („MM/JJJJ“,
  „seit MM/JJJJ“, „JJJJ – JJJJ“) erzeugen `formatMonth()`, `formatRange()`, `formatYears()` in
  `js/app.js` – keine fertigen Datumsstrings in die Daten schreiben.
- `skillsData[key]`: `name`, `category` (Key aus `categories`), `score`, optional `label` mit
  weichem Trennzeichen `­` für lange Wörter, `references` (nur Dokumentation der
  Score-Grundlage, wird nicht angezeigt).
- `profile.stations[]`: filterbare Stationen mit `id`, `title`, `org`, `orgShort`, `badge`, `from`, `to`;
  optional `student: true` → weiterhin filterbar, aber nur in der aufklappbaren Liste
  „Studentische Tätigkeiten“ angezeigt (z. B. Dataport).
- `projects[]`: `id` (eindeutig, kebab-case), `station` (id aus `profile.stations`), `title`,
  `from`, `to`, `context`, `role`, `summary`, optional `situation`, `tasks`, `result`, `team`,
  `skills` (Keys aus `skillsData`).

## So funktioniert die Interaktion

- Zentraler Zustand `state = { skill, station }`; `setState()` ruft `render()` auf.
- Startseite: Effekt per CSS-Klasse `hero-ready` am `body`, gesetzt sobald das Bild geladen ist
  (Lichtschein glimmt auf, Person steigt auf, Texte folgen); bei `prefers-reduced-motion` ohne Animation.
  Farben über die Tokens `--hero-*` in `:root`. Der radiale Lichtschein `.hero-glow` ist die einzige
  gewollte Ausnahme von „keine Verlaufsflächen“. Bildhöhe ist so begrenzt, dass die Bühne genau
  einen Bildschirm füllt; ≤ 600px steht der Text über dem Bild.
- Skills („Über mich“): je Kategorie (Reihenfolge aus `categories`) ein aufklappbarer Balken
  (Länge = Score-Summe der Kategorie relativ zur größten, wächst beim ersten Sichtbarwerden;
  **keine Breiten von Hand ins HTML schreiben**). Aufgeklappt stehen die einzelnen Skills
  absteigend nach Score, aber **ohne Bewertung** – nur Name mit grünem Haken (Inline-SVG). Die Skills sind reine Anzeige
  und **nicht** mit den Referenzen verknüpft.
- **Zähler „N Referenzen“ an den Stationen werden aus `projects[*].station` berechnet**
  (unter Berücksichtigung des aktiven Skillfilters).
- Klick auf einen Skill-Tag in einer Karte bzw. eine Station (Abschnitt „Stationen“ oder Badge) toggelt
  den jeweiligen Filter; ein Klick im Abschnitt Werdegang (`#stationen`) scrollt zu den Referenzen. „Filter zurücksetzen“ setzt Skill + Station zurück.

## Typische Änderungen

**Neue Referenz** → nur `data/projects.js`: Objekt mit gültiger `station` und `skills`.
Zähler, Filter und Sortierung ergeben sich automatisch.

**Neue Station** → Eintrag in `profile.stations` (`data/profile.js`); Projekte darauf verweisen.

**Neuer Skill** → nur `data/skills.js`: Eintrag in `skillsData` mit gültigem Kategorie-Key;
bei langen Einzelwörtern `label` mit `­` ergänzen.

**Neues Zertifikat / neue Schulung / Ausbildung** → entsprechendes Array in `data/profile.js`.

**Neue Kategorie** → `categories` in `data/skills.js` und Farb-Token `--cat-<key>` in
`css/style.css` ergänzen.

**Lebenslauf-PDF ersetzen** → Dateiname `CV_BroexkesC.pdf` beibehalten (sonst `profile.cv` anpassen).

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
(Textlinks, sticky), Kontakt-Modal, Skill-Gruppierung mit Haken und Kategoriebalken aus Scores, Skill- und Stationsfilter, Details-Modal, Lebenslauf-Abschnitte, Abschnittsreihenfolge in einer Spalte, kein horizontales
Scrollen, keine Platzhalter in `data/projects.js`. Neue Features bekommen einen passenden Test
in `tests/site.spec.js`. Tests nie abschalten oder überspringen, um grün zu werden.

Die gleiche Prüfung läuft als GitHub Action (`.github/workflows/ci.yml`) bei jedem Pull
Request und Push auf `main`.

## Konventionen

- Inhalte und UI-Texte auf **Deutsch**, Code-Kommentare kurz (Deutsch oder Englisch).
- Design-Tokens aus `:root` verwenden (Grüntöne, Schrift Inter); keine Verlaufsflächen,
  keine farbigen Linksrahmen an Karten, keine Emojis (Symbole wie die Stecknadel als Inline-SVG).
  Einzige Ausnahme bei Verläufen: der Lichtschein der Startseite.
- Bedienelemente sind echte `<button>`/`<a href>` mit sichtbarem Fokus und korrekten
  `aria-pressed`/`aria-expanded`; Texte per `textContent`, nie ungeprüft per `innerHTML`.
- Änderungen über einen eigenen Branch + Pull Request, nicht direkt auf `main` (geht sofort live).
- Keine Build-Tools, Frameworks oder externen JS-Bibliotheken einführen, ohne nachzufragen.
- Alle Dateien im Repository sind über die Website-URL öffentlich abrufbar –
  keine privaten Daten, Notizen oder Zugangsdaten committen.
- Layout immer auch in der mobilen Ansicht prüfen.
