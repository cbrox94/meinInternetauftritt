# meinInternetauftritt

Persönliche Portfolio-Website von Christoph Bröxkes – IT Consultant, Economist, Teamplayer.

**Live:** https://cbrox94.github.io/meinInternetauftritt/

Statische Seite (HTML, CSS, JavaScript) ohne Build-Schritt, veröffentlicht über GitHub Pages
vom Branch `main`. Die Startseite zeigt Bild, Name und Rollen; darunter folgen „Über mich“
mit Kurzbeschreibung und Skills sowie die Projekt-Referenzen. Ein Klick auf eine Station in der
Randspalte oder auf einen Skill in einer Referenzkarte filtert die Referenzen.
Der Lebenslauf (Stationen, Ausbildung, Zertifikate, Schulungen) steht kompakt in der Randspalte.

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
