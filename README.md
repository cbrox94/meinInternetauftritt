# meinInternetauftritt

Persönliche Portfolio-Website von Christoph Bröxkes – IT Consultant, Economist, Teamplayer.

**Live:** https://cbrox94.github.io/meinInternetauftritt/

Statische Seite (HTML, CSS, JavaScript) ohne Framework. Nach jedem Push auf `main` prüft eine GitHub
Action die Seite, erzeugt das Lebenslauf-PDF aus den Daten und veröffentlicht beides über GitHub Pages. Die Startseite zeigt Bild, Name und Rollen; danach bleibt eine
Kopfleiste mit Foto und Kontaktlinks oben stehen. In einer Spalte folgen „Über mich“ (Kurzbeschreibung
und Skills), Werdegang und Ausbildung als Zeitleiste, Referenzen, Zertifikate & Schulungen,
Eigene Projekte und Ausgleich. Skills, Stationen, Ausbildung, Referenzen und eigene Projekte
öffnen per Klick ein Fenster mit Details; Stations-Etikett und Skill in einer Referenzkarte
filtern die Referenzen.

**Inhalte selbst pflegen:** siehe [`ANLEITUNG.md`](ANLEITUNG.md) – Aufbau der Seite, neue
Referenzen und Stationen, Kurzbeschreibung ändern, veröffentlichen.

## Lokal ansehen

`index.html` im Browser öffnen – oder mit lokalem Server:

```bash
python3 -m http.server 8000   # dann http://localhost:8000
```

## Prüfen

```bash
npm install
npm run check   # HTML-Lint + Playwright-Tests (Desktop & Mobil)
npm run cv      # Lebenslauf-PDF nach build/ erzeugen
```

Beim ersten Mal außerhalb von Claude Code zusätzlich: `npx playwright install chromium`.

## Struktur

- `index.html` – Seitengerüst
- `css/style.css` – Styling
- `data/profile.js` – Profil, Kontakt, Lebenslauf, Eigene Projekte
- `data/skills.js` – Skills und Kategorien
- `data/projects.js` – Referenzen (Projekte)
- `js/app.js` – Rendering und Interaktivität
- `tests/` – automatisierte Tests

Hinweise für die Arbeit mit Claude Code stehen in [`CLAUDE.md`](CLAUDE.md).
