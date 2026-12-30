# Anleitung: Aufbau und Pflege der Website

Diese Anleitung erklärt, wie die Website aufgebaut ist und wie du Inhalte selbst änderst –
ohne Programmierkenntnisse und ohne KI-Hilfe. Fast alles, was du pflegen willst, steht in
**drei Datendateien** im Ordner `data/`. Den eigentlichen Programmcode musst du dafür nicht anfassen.

---

## 1. Architektur auf einen Blick

Die Seite ist eine **statische Website**: reine HTML-, CSS- und JavaScript-Dateien, ohne
Datenbank, ohne Framework. Nach jeder Änderung auf `main` prüft GitHub die Seite automatisch, erzeugt daraus das
Lebenslauf-PDF und veröffentlicht beides – nach wenigen Minuten ist die Änderung live. Schlagen die
Tests fehl, bleibt die bisherige Version online.

```
index.html            Gerüst der Seite (leere Bereiche mit IDs)
css/style.css         Aussehen: Farben, Schriften, Abstände, mobile Ansicht
data/profile.js       DEINE INHALTE: Name, Kurzbeschreibung, Lebenslauf, Zertifikate, …
data/skills.js        DEINE INHALTE: Skills und Kategorien
data/projects.js      DEINE INHALTE: Referenzen (Projekte)
js/app.js             Programmlogik: liest die Daten und baut daraus die Seite
portrait-freigestellt.webp   Bild auf der Startseite (freigestelltes Porträt, transparenter Hintergrund)
Portrait.jpg          Originalfoto: kleines Bild in der Kopfleiste und Vorlage für das Startseitenbild
lebenslauf.html       Druckvorlage für den Lebenslauf aus den Website-Daten (Schulbildung steht fest darin)
scripts/              erzeugt das Lebenslauf-PDF und stellt die Website zum Veröffentlichen zusammen
tests/site.spec.js    automatische Tests
```

**So entsteht die Seite im Browser:**

1. Der Browser lädt `index.html`. Darin stehen nur leere Bereiche (z. B. `<div id="skillGroups">`).
2. Danach lädt er nacheinander `data/profile.js`, `data/skills.js`, `data/projects.js` –
   das sind einfache Listen mit deinen Inhalten.
3. Zum Schluss läuft `js/app.js` und füllt die leeren Bereiche mit den Inhalten aus den
   Datendateien. Datumsangaben, Zähler („4 Referenzen“), Sortierung und Balkenlängen der Kategorien
   werden dabei **automatisch berechnet**.

**Aufbau der Seite von oben nach unten:**

| Bereich | Was du siehst | Woher die Inhalte kommen |
|---|---|---|
| Startseite | Dunkelgrüne Bühne: Name, Rollen, Ort links, freigestelltes Porträt rechts unten bündig an der Bühnenkante | `profile.name`, `profile.roles`, `profile.location`, `profile.heroPhoto` |
| Kopfleiste | Kleines Foto, Name, Lebenslauf (PDF), E-Mail, LinkedIn, GitHub – bleibt nach der Startseite beim Scrollen oben stehen | `profile.photo`, `profile.name`, `profile.cv`, `profile.contact` |
| Über mich | Kurzbeschreibung, Skills: je Kategorie ein Balken, aufgeklappt die einzelnen Skills mit grünem Haken; Klick auf einen Skill öffnet ein Fenster, wo er angewendet wurde | `profile.intro`, `skillsData`, `categories`, `projects` |
| Werdegang | Zeitleiste der Stationen (neueste oben) mit Zähler „N Referenzen“; studentische Tätigkeiten erst nach Klick auf „Studentische Tätigkeiten anzeigen“; Klick auf eine Station öffnet ein Fenster mit Details | `profile.stations`, `profile.studentJobs` |
| Ausbildung | Zeitleiste wie beim Werdegang; Klick öffnet ein Fenster mit Details | `profile.education` |
| Referenzen | Projektkarten, filterbar nach Station und Skill; „Details anzeigen“ öffnet ein Fenster (Modal) | `projects` |
| Zertifikate & Schulungen | Zwei schlichte Listen untereinander, neueste zuerst | `profile.certificates`, `profile.trainings` |
| Eigene Projekte | Schlichte Liste; Klick öffnet ein Fenster mit Details | `profile.sideProjects` |
| Ausgleich, Footer | Kacheln mit Emoji je Hobby, Copyright | `profile.hobbies`, `profile.footer` |

Es gibt keine Seitenleiste: alle Bereiche stehen untereinander in einer Spalte.
Der Button „Kontakt“ auf der Startseite öffnet ein Fenster mit E-Mail, LinkedIn und GitHub.

**Filter:** Ein Klick auf das Stations-Etikett einer Karte oder auf einen Skill in einer Karte
filtert die Referenzen. Im Fenster einer Station (Werdegang) filtert der Button „In der
Referenzübersicht filtern“ nach dieser Station und springt zu den Referenzen. Die Skills unter
„Über mich“ filtern nicht; ihr Fenster zeigt nur, wo der Skill angewendet wurde.

---

## 2. Grundregeln beim Bearbeiten der Datendateien

Die Dateien in `data/` sind JavaScript, sehen aber im Wesentlichen aus wie eine Liste mit
Feldern. Damit nichts kaputtgeht, halte dich an diese Regeln:

- **Texte stehen in einfachen Anführungszeichen:** `'Mein Text'`.
- **Apostroph im Text?** Mit Backslash schreiben: `'Christoph\'s Projekt'`.
- **Nach jedem Eintrag ein Komma**, wenn noch ein Eintrag folgt.
  Ein Komma nach dem letzten Eintrag schadet nicht.
- **Geschweifte `{ }` und eckige `[ ]` Klammern** müssen paarweise vorhanden bleiben.
- **Datumsangaben immer als `'JJJJ-MM'`**, z. B. `'2026-10'`. Für „läuft noch“: `to: null`
  (ohne Anführungszeichen). Die Anzeige („10/2026“, „seit 10/2026“) erzeugt die Seite selbst.
- **IDs** (z. B. `id: 'sbroker'`) sind interne Kennungen: klein geschrieben, ohne Leerzeichen
  und Umlaute, Wörter mit Bindestrich (`'register-as-a-service'`).
- **Keine eckigen Klammern als Platzhalter** in Referenzen (z. B. `'[Titel folgt]'`) –
  ein Test verhindert, dass so etwas live geht.
- **Vertraulichkeit:** Referenzen anonymisiert beschreiben – Branche statt Kundenname,
  keine Projektnamen, keine internen Systeme.

Tipp: Am einfachsten kopierst du einen vorhandenen Eintrag und passt ihn an.

---

## 3. Typische Änderungen – Schritt für Schritt

### 3.1 Kurzbeschreibung („Über mich“) ändern

Datei: `data/profile.js`, Feld `intro`. Jeder Text in Anführungszeichen wird ein eigener Absatz.
Der erste Absatz erscheint etwas dunkler, alle weiteren etwas heller. Eine Aufzählung mit
grünen Haken (z. B. „Meine Kernkompetenzen“) schreibst du als Block mit `heading` und `list`:

```js
    intro: [
        'Erster Absatz …',
        'Zweiter Absatz …',
        {
            heading: 'Meine Kernkompetenzen:',
            list: [
                'Erster Punkt',
                'Zweiter Punkt'
            ]
        },
        'Absatz nach der Liste …'
    ],
```

Zwischen den Einträgen steht immer ein Komma. Die Reihenfolge in der Datei ist die Reihenfolge
auf der Seite.

### 3.2 Startseite ändern (Rollen, Ort, Bild)

Datei: `data/profile.js`, ganz oben:

```js
    name: 'Christoph Bröxkes',
    roles: ['IT-Consultant', 'Economist', 'Teamplayer'],
    location: 'Frankfurt am Main',
    heroPhoto: 'portrait-freigestellt.webp',
    photo: 'Portrait.jpg',
```

- `name`: erscheint auf der Startseite groß, je Wort eine Zeile.
- `roles`: die Zeile unter dem Namen (mit Punkt getrennt).
- **Bild tauschen:** Das Startseitenbild muss **freigestellt** sein (Person ohne Hintergrund,
  transparent), sonst sieht man ein Rechteck auf dem grünen Hintergrund. So geht's:
  1. Hintergrund entfernen, z. B. mit einem kostenlosen Online-Werkzeug zum Freistellen
     oder in einem Bildbearbeitungsprogramm. Ergebnis als **PNG oder WebP mit Transparenz** speichern.
  2. Bild knapp um die Person zuschneiden. Das Bild steht unten rechts bündig an der Kante der
     grünen Fläche – ist die Person im Foto unten oder rechts angeschnitten, fällt das deshalb
     nicht auf. Gut sind mindestens 1000 Pixel Höhe, damit es auf großen Bildschirmen scharf bleibt.
  3. Datei hochladen (Dateiname ohne Umlaute und Leerzeichen) und bei `heroPhoto` eintragen.

### 3.3 Neue Station im Lebenslauf hinzufügen

Datei: `data/profile.js`, Liste `stations`. Die Reihenfolge in der Liste ist die Reihenfolge
im Abschnitt „Werdegang“ – die neueste Station also **oben** einfügen.

```js
    stations: [
        { id: 'neuefirma', title: 'Senior Consultant', org: 'Neue Firma GmbH', orgShort: 'Neue Firma', location: 'Frankfurt am Main', badge: 'Neue Firma', from: '2027-04', to: null,
            summary: 'Kurze Zeile in der Zeitleiste',
            highlights: ['Stichpunkt 1', 'Stichpunkt 2'] },
        { id: 'sbroker', title: 'Business Analyst', … },
```

| Feld | Bedeutung |
|---|---|
| `id` | interne Kennung, wird von Referenzen verwendet (z. B. `'neuefirma'`) |
| `title` | Jobtitel |
| `org` | voller Firmenname |
| `orgShort` | Kurzname (intern) |
| `location` | Ort |
| `badge` | Text des Etiketts auf den Referenzkarten |
| `from`, `to` | Zeitraum `'JJJJ-MM'`; `to: null` = aktuell |
| `summary` | optional: kurze Zeile rechts in der Zeitleiste |
| `highlights` | optional: Stichpunkte im Fenster („Schwerpunkte“) |
| `positions` | optional: Stufen innerhalb der Firma, z. B. `[{ title: 'Associate IT Consultant', from: '2023-07', to: '2025-03' }]` |
| `student: true` | optional: erscheint erst nach Klick auf „Studentische Tätigkeiten anzeigen“ (bleibt filterbar) |

**Nicht vergessen:** Bei der bisher aktuellen Station `to: null` durch das Enddatum ersetzen,
z. B. `to: '2027-03'`.

Studentische Tätigkeiten **ohne** Referenzen (nicht filterbar, z. B. Praktika) stehen in der Liste
`studentJobs`. Sie erscheinen zusammen mit den `student: true`-Stationen erst nach Klick auf
„Studentische Tätigkeiten anzeigen“, nach Datum sortiert. `id` muss eindeutig sein:

```js
        { id: 'firma', title: 'Praktikum …', org: 'Firma', location: 'Ort', from: '2020-04', to: '2020-07',
            summary: 'Kurze Zeile', highlights: ['Stichpunkt'] },
```

### 3.4 Neue Referenz (Projekt) hinzufügen

Datei: `data/projects.js`. Einen vorhandenen Block `{ … },` kopieren und anpassen.
Die Reihenfolge in der Datei ist egal – die Seite sortiert automatisch nach Startdatum,
das neueste Projekt zuerst.

```js
    {
        id: 'datenplattform-versicherung',
        station: 'sbroker',
        title: 'Aufbau einer Datenplattform im Vertrieb',
        from: '2027-01', to: null,
        context: 'Finanzdienstleister, Vertrieb',
        role: 'Business Analyst',
        summary: 'Ein bis zwei Sätze, die auf der Karte immer sichtbar sind.',
        situation: 'Ausgangslage (optional, erscheint im Fenster „Details anzeigen“).',
        tasks: 'Meine Aufgaben (optional).',
        result: 'Ergebnis (optional).',
        skills: ['anforderungsmanagement', 'stakeholder', 'jira']
    },
```

| Feld | Pflicht? | Bedeutung |
|---|---|---|
| `id` | ja | eindeutige Kennung, klein, mit Bindestrichen |
| `station` | ja | `id` einer Station aus `data/profile.js` (z. B. `'adesso'`, `'sbroker'`) |
| `title` | ja | Titel der Karte |
| `from`, `to` | ja | Zeitraum `'JJJJ-MM'`; `to: null` = läuft noch |
| `context` | ja | Branche / Umfeld (anonymisiert) |
| `role` | ja | deine Rolle |
| `summary` | ja | Kurzbeschreibung auf der Karte |
| `situation`, `tasks`, `result` | nein | Details im Fenster „Details anzeigen“; weglassen oder `''` = nicht angezeigt |
| `skills` | ja | Liste von Skill-Kennungen aus `data/skills.js` (die Schlüssel in Anführungszeichen, z. B. `'python'`) |

**Absätze und Formatierung** (nur in `situation`, `tasks`, `result`): Für mehrere Absätze statt
eines Textes eine Liste in eckigen Klammern schreiben – jeder Text in Anführungszeichen wird ein Absatz,
dazwischen steht ein Komma:

```js
        situation: [
            'Erster Absatz mit einem **fetten** Begriff.',
            'Zweiter Absatz, *kursiv* und __unterstrichen__.'
        ],
```

| Schreibweise | Ergebnis |
|---|---|
| `**Text**` | fett |
| `*Text*` | kursiv |
| `__Text__` | unterstrichen (sparsam verwenden, sieht wie ein Link aus) |

Eine **Aufzählung** ist ein Eintrag `{ list: […] }` in derselben Liste; Markierungen gelten auch dort:

```js
        result: [
            'Mehrere Projekte umgesetzt, zum Beispiel:',
            { list: [
                '**Erstes Beispiel:** kurze Beschreibung',
                '**Zweites Beispiel:** kurze Beschreibung'
            ] }
        ],
```

Die Zeichen stehen direkt am Text, ohne Leerzeichen dazwischen. HTML wie `<b>` wirkt nicht.

Die Zähler „N Referenzen“ bei den Stationen und die Filter ergeben sich automatisch.

**Welche Skill-Kennungen gibt es?** In `data/skills.js` steht vor jedem Skill der Schlüssel,
z. B. `'stakeholder': { name: 'Stakeholder Management', … }` → Kennung `'stakeholder'`.

### 3.5 Neuen Skill hinzufügen oder Gewichtung ändern

Datei: `data/skills.js`. Einen Block in die Liste `skillsData` einfügen:

```js
    'sql': {
        name: 'SQL',
        category: 'data',
        score: 3,
        references: []
    },
```

- `category`: eine der Kategorien unten in der Datei: `reqeng`, `data`, `pm`, `tech`.
- `score`: Gewichtung. Wird beim einzelnen Skill nicht angezeigt (dort nur ein Haken), bestimmt
  aber die Reihenfolge innerhalb der Kategorie (absteigend) und die Länge des Kategoriebalkens
  (Summe der Scores der Kategorie).
- `label` (optional): bei sehr langen Wörtern eine Variante mit Trennstelle, z. B.
  `label: 'Anforderungs­management'`.
- `references`: Grundlage des Skills. Erscheint im Fenster, das sich beim Klick auf den Skill
  öffnet, gruppiert nach `type`: `job` (Berufserfahrung), `edu` (Studium), `cert` (Zertifikate),
  `training` (Schulungen), `hobby` (Privat & eigene Projekte); angezeigt werden `title` und
  `company`. `[]` ist erlaubt. Ein Klick auf einen Eintrag springt an die passende Stelle der
  Seite: `job` → Station im Werdegang (über den Firmennamen), `edu` → Ausbildung (Titel beginnt
  mit dem Abschluss, z. B. `M.Sc. Economics`), `cert`/`training` → Zertifikat/Schulung (alle
  Wörter des Titels müssen im Namen vorkommen), `hobby` → passendes eigenes Projekt bzw. der
  Abschnitt „Eigene Projekte“. Ein Test prüft, dass jeder Eintrag ein Ziel findet. Zusätzlich listet das Fenster automatisch alle Referenzen
  aus `data/projects.js`, die den Skill in `skills` haben.

Reihenfolge und Überschriften der Kategorien änderst du in `categories` ganz unten in der Datei.

### 3.6 Zertifikat, Schulung, Ausbildung

Datei: `data/profile.js`.

```js
    certificates: [
        { name: 'Voller Name des Zertifikats (wird angezeigt)', shortName: 'Kurzname (intern)', issuer: 'Aussteller', date: '2027-02' },
    trainings: [
        { name: 'Name der Schulung', provider: 'Anbieter', date: '2027-02' },
    education: [
        { id: 'msc', degree: 'M.Sc. Economics', school: 'Voller Name', schoolShort: 'Kurzname', location: 'Ort', from: '2020-10', to: '2023-07',
            summary: 'Kurze Zeile in der Zeitleiste', highlights: ['Stichpunkt im Fenster'] },
```

Zertifikate und Schulungen werden automatisch nach Datum sortiert (neueste zuerst).
Ausbildung: neue Einträge oben einfügen; `id` muss eindeutig sein.

### 3.7 Eigene Projekte, Hobbys, Footer, Kontakt

Alles in `data/profile.js`:

- `sideProjects`: `{ id: 'kennung', title: '…', description: 'Zeile in der Liste', tech: ['Python', 'Docker'], details: ['Absatz im Fenster', '…'], link: { href: 'https://…', text: 'Code auf GitHub' } }`
  – `details` und `link` sind optional. `id` muss eindeutig sein.
- `hobbies`: `{ name: 'Handball', emoji: '🤾' }` – das Emoji steht groß auf der Kachel
- `footer`: Text in der Fußzeile
- `contact`: E-Mail, LinkedIn- und GitHub-Adresse

### 3.8 Lebenslauf-PDF

Das PDF musst du **nicht** pflegen: Es entsteht bei jeder Veröffentlichung neu aus `data/profile.js` und
`data/projects.js` (Profil, Werdegang, Ausbildung, Referenzen mit `summary`, Zertifikate, Schulungen).

- Die **Schulbildung** steht fest in `lebenslauf.html`, ebenso die Reihenfolge der Abschnitte.
- Adresse, Telefonnummer und Geburtsdatum gehören nicht hinein, das PDF ist öffentlich.
- Vorschau auf dem eigenen Rechner: `npm run cv` erzeugt `build/CV_BroexkesC.pdf`. In der lokalen
  Vorschau der Website führt der Download-Link ins Leere, das ist normal.
- Neue Bilder für die Website zusätzlich in `scripts/build-site.js` bei `FILES` eintragen.

---

## 4. Änderungen veröffentlichen

### Variante A: direkt im Browser auf GitHub (ohne Installation)

1. Auf github.com das Repository öffnen und die Datei anklicken, z. B. `data/projects.js`.
2. Auf das **Stift-Symbol** („Edit this file“) klicken und die Änderung vornehmen.
3. Auf **„Commit changes…“** klicken.
4. **„Create a new branch for this commit and start a pull request“** wählen
   (nicht direkt auf `main`, denn `main` wird automatisch veröffentlicht) und bestätigen.
5. Im Pull Request laufen automatisch die Tests (Abschnitt „Checks“).
   - **Grüner Haken:** auf „Merge pull request“ klicken – nach wenigen Minuten ist die Änderung live.
   - **Rotes Kreuz:** auf „Details“ klicken. Meist ist es ein fehlendes Komma, ein
     Anführungszeichen, ein falsches Datumsformat oder eine Station bzw. ein Skill,
     den es nicht gibt. Im selben Branch korrigieren, die Tests laufen erneut.

Bilder lädst du über **„Add file“ → „Upload files“** hoch, ebenfalls mit neuem Branch.

### Variante B: lokal auf dem Rechner

```bash
git checkout -b inhalt-aktualisieren
# Dateien bearbeiten …
python3 -m http.server 8000     # Vorschau unter http://localhost:8000
npm install                     # einmalig
npx playwright install chromium # einmalig
npm run check                   # HTML-Prüfung + Tests
git add -A && git commit -m "Neue Referenz ergänzt"
git push -u origin inhalt-aktualisieren
```

Anschließend auf GitHub den Pull Request öffnen und nach grünen Tests mergen.

---

## 5. Was die Tests prüfen

Die Tests laufen bei jedem Pull Request automatisch (Desktop- und Handy-Ansicht). Sie prüfen u. a.:

- Die Seite lädt ohne Fehler, alle Bilder sind vorhanden, das Lebenslauf-PDF wird erzeugt.
- Jede Referenz verweist auf eine existierende Station und existierende Skills.
- Alle Datumsangaben haben das Format `JJJJ-MM`, Start liegt vor Ende.
- Projekt-IDs sind eindeutig.
- Keine `[Platzhalter]` in den Referenzen.
- Startseite, Skills, Filter, Fenster (Modals) und mobile Ansicht funktionieren.

Wenn ein Test fehlschlägt, nennt die Meldung in der Regel direkt die Ursache,
z. B. `Projekt xyz: Station "sbrokr" fehlt in profile.stations`.

---

## 6. Wo ändere ich das Aussehen?

Für das Design ist `css/style.css` zuständig. Farben stehen ganz oben unter `:root`
(z. B. `--accent` für das Grün der Links). Wenn du dort eine Farbe änderst, ändert sie sich
überall auf der Seite. Größere Layoutänderungen betreffen auch `index.html` und `js/app.js`.
