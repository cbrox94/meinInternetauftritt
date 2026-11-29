// @ts-check
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { test, expect } = require('@playwright/test');

const pageUrl = pathToFileURL(path.join(__dirname, '..', 'index.html')).href;

/** Lädt die Seite und sammelt JS-Fehler sowie fehlgeschlagene lokale Dateien. */
async function openPage(page) {
  const problems = [];
  page.on('pageerror', (err) => problems.push(`JS-Fehler: ${err.message}`));
  page.on('requestfailed', (req) => {
    if (req.url().startsWith('file:')) problems.push(`Datei nicht gefunden: ${req.url()}`);
  });
  // Externe Ressourcen (Google Fonts) sind für die Tests irrelevant
  await page.route(/^https?:/, (route) => route.abort());
  await page.goto(pageUrl);
  return problems;
}

/** IDs der angezeigten Referenzkarten */
function shownProjectIds(page) {
  return page.locator('#refGrid .ref-card').evaluateAll((cards) => cards.map((c) => c.getAttribute('data-project')));
}

test('Seite lädt ohne JS-Fehler und ohne fehlende Dateien', async ({ page }) => {
  const problems = await openPage(page);
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('.hero h1')).toHaveText('Christoph Bröxkes');
  for (const selector of ['.hero-photo', '.portrait']) {
    const img = page.locator(selector);
    await expect(img).toHaveJSProperty('complete', true);
    expect(await img.evaluate((el) => /** @type {HTMLImageElement} */ (el).naturalWidth)).toBeGreaterThan(0);
  }
  await expect(page.locator('#refGrid .ref-card').first()).toBeVisible();
  expect(problems).toEqual([]);
});

test('Lebenslauf-PDF ist verlinkt und vorhanden', async ({ page }) => {
  await openPage(page);
  const link = page.locator('a.cv-download');
  await expect(link).toHaveText('Lebenslauf (PDF)');
  await expect(link).toHaveAttribute('download', 'CV_Christoph_Broexkes.pdf');
  const href = await link.getAttribute('href');
  expect(href).toBeTruthy();
  expect(fs.existsSync(path.join(__dirname, '..', String(href)))).toBe(true);
});

test('Daten sind konsistent', async ({ page }) => {
  await openPage(page);
  const errors = await page.evaluate(() => {
    const errs = [];
    const ym = /^\d{4}-(0[1-9]|1[0-2])$/;
    const checkRange = (label, from, to) => {
      if (!ym.test(from)) errs.push(`${label}: from "${from}" nicht im Format YYYY-MM`);
      if (to !== null && !ym.test(to)) errs.push(`${label}: to "${to}" nicht im Format YYYY-MM`);
      if (to !== null && from > to) errs.push(`${label}: from liegt nach to`);
    };
    const checkDate = (label, date) => {
      if (!ym.test(date)) errs.push(`${label}: Datum "${date}" nicht im Format YYYY-MM`);
    };

    for (const [key, skill] of Object.entries(skillsData)) {
      if (!(skill.category in categories)) errs.push(`Skill ${key}: unbekannte Kategorie "${skill.category}"`);
      if (!(skill.score > 0)) errs.push(`Skill ${key}: score muss > 0 sein`);
    }

    const stationIds = profile.stations.map((s) => s.id);
    const ids = new Set();
    for (const p of projects) {
      if (ids.has(p.id)) errs.push(`Projekt-ID "${p.id}" doppelt`);
      ids.add(p.id);
      if (!stationIds.includes(p.station)) errs.push(`Projekt ${p.id}: Station "${p.station}" fehlt in profile.stations`);
      for (const s of p.skills) if (!(s in skillsData)) errs.push(`Projekt ${p.id}: Skill "${s}" fehlt in skillsData`);
      checkRange(`Projekt ${p.id}`, p.from, p.to);
    }

    profile.stations.forEach((s) => checkRange(`Station ${s.id}`, s.from, s.to));
    profile.studentJobs.forEach((s) => checkRange(`Studentisch ${s.title}`, s.from, s.to));
    profile.education.forEach((e) => checkRange(`Ausbildung ${e.degree}`, e.from, e.to));
    profile.certificates.forEach((c) => checkDate(`Zertifikat ${c.name}`, c.date));
    profile.trainings.forEach((t) => checkDate(`Schulung ${t.name}`, t.date));
    return errs;
  });
  expect(errors).toEqual([]);
});

test('Startseite: Name, Rollen, Ort mit Stecknadel, freigestelltes Bild, Einblend-Effekt', async ({ page, isMobile }) => {
  await openPage(page);
  const hero = page.locator('#start');
  await expect(hero).toBeInViewport();
  await expect(hero.locator('h1')).toHaveText('Christoph Bröxkes');
  await expect(hero.locator('.hero-roles li')).toHaveText(['IT-Consultant', 'Economist', 'Teamplayer']);
  await expect(hero.locator('.hero-location')).toHaveText('Frankfurt am Main');
  // Stecknadel-Symbol steht vor dem Ort
  await expect(hero.locator('.hero-location .pin-icon')).toBeVisible();
  expect(await hero.locator('.hero-location').evaluate((el) => el.firstElementChild && el.firstElementChild.classList.contains('pin-icon'))).toBe(true);
  await expect(page.locator('body')).toHaveClass(/hero-ready/);

  // Freigestelltes Bild (transparent) ist geladen und nach dem Effekt voll sichtbar
  const photo = page.locator('.hero-photo');
  await expect(photo).toHaveAttribute('src', /\.webp$/);
  await expect.poll(() => photo.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
  await expect(photo).toBeInViewport();

  // Name normal geschrieben (keine Umwandlung in Kleinbuchstaben)
  await expect(hero.locator('.hero-name')).toHaveCSS('text-transform', 'none');
  // Keine Begrüßung, kein Claim, keine Kennzahlen
  await expect(hero.locator('.hero-hello, .hero-claim, .hero-stats')).toHaveCount(0);
  await expect(hero).not.toContainText('Hallo, ich bin');

  // Desktop: Name links neben dem Bild; Mobil: Name über dem Bild
  const img = await photo.boundingBox();
  const name = await hero.locator('.hero-name').boundingBox();
  expect(img && name).toBeTruthy();
  if (isMobile) {
    expect(name.y + name.height <= img.y + 1).toBe(true);
  } else {
    expect(name.x < img.x).toBe(true);
  }

  // Link führt zu „Über mich“
  await hero.locator('.hero-next').click();
  await expect(page.locator('#ueber-mich')).toBeInViewport();
});

test('Kopfleiste: Porträt und Kontakt-Textlinks, nach der Startseite immer sichtbar', async ({ page }) => {
  await openPage(page);
  const topbar = page.locator('#topbar');
  const links = topbar.locator('.contact a');
  await expect(links).toHaveText(['Lebenslauf (PDF)', 'E-Mail', 'LinkedIn', 'GitHub']);
  await expect(topbar.locator('.btn')).toHaveCount(0);
  await expect(links.nth(1)).toHaveAttribute('href', /^mailto:/);
  await expect(topbar.locator('img.portrait')).toHaveAttribute('alt', 'Porträt Christoph Bröxkes');

  // Auf der Startseite steht die Kopfleiste unterhalb der Bühne
  const heroBottom = await page.locator('#start').evaluate((el) => el.getBoundingClientRect().bottom);
  expect(await topbar.evaluate((el) => el.getBoundingClientRect().top)).toBeGreaterThanOrEqual(heroBottom - 1);

  // Weiter unten klebt sie oben und bleibt sichtbar, Links passen in die Leiste
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; window.scrollTo(0, document.body.scrollHeight); });
  await expect.poll(() => topbar.evaluate((el) => el.getBoundingClientRect().top)).toBeCloseTo(0, 0);
  await expect(topbar).toBeInViewport();
  for (const link of await links.all()) await expect(link).toBeInViewport({ ratio: 1 });
});

test('Kontakt-Button der Startseite öffnet ein Modal mit Mail, LinkedIn und GitHub', async ({ page }) => {
  await openPage(page);
  const button = page.locator('#start .hero-btn', { hasText: 'Kontakt' });
  await expect(button).toHaveAttribute('aria-haspopup', 'dialog');
  await button.click();
  const modal = page.locator('#modal');
  await expect(modal).toBeVisible();
  const options = modal.locator('.contact-option');
  await expect(options.locator('.contact-label')).toHaveText(['E-Mail', 'LinkedIn', 'GitHub']);
  await expect(options.nth(0)).toHaveAttribute('href', /^mailto:/);
  await expect(options.nth(1)).toHaveAttribute('href', /linkedin\.com/);
  await expect(options.nth(2)).toHaveAttribute('href', /github\.com/);

  // Esc schließt, Fokus zurück auf den Button
  await page.keyboard.press('Escape');
  await expect(modal).toBeHidden();
  await expect(button).toBeFocused();
});

test('Skills: zuerst nur Kategoriebalken in fester Reihenfolge, Länge aus Score-Summen', async ({ page }) => {
  await openPage(page);
  const cats = page.locator('#skillGroups .skill-cat');
  await expect(cats.locator('.skill-cat-name')).toHaveText([
    'Requirements Engineering & Business Analysis',
    'Projektmanagement & Agile Methoden',
    'Data & Analytics',
    'Technische Skills'
  ]);
  // Anfangs sind alle Kategorien zugeklappt, keine Einzel-Skills sichtbar
  await expect(cats.locator('.skill-cat-btn[aria-expanded="false"]')).toHaveCount(4);
  await expect(page.locator('#skillGroups .skill').first()).toBeHidden();

  await page.locator('#skillGroups').scrollIntoViewIfNeeded();
  const expected = await page.evaluate(() => {
    const totals = {};
    for (const s of Object.values(skillsData)) totals[s.category] = (totals[s.category] || 0) + s.score;
    const max = Math.max(...Object.values(totals));
    return Object.keys(categories).map((key) => totals[key] / max);
  });
  for (let i = 0; i < expected.length; i++) {
    const btn = cats.nth(i).locator('.skill-cat-btn');
    await expect.poll(async () => {
      const track = await btn.locator('.skill-track').boundingBox();
      const fill = await btn.locator('.skill-fill').boundingBox();
      return track && fill ? fill.width / track.width : 0;
    }).toBeCloseTo(expected[i], 2);
  }
});

test('Skills: Klick auf Kategorie klappt ihre Skills sortiert mit Haken auf und wieder zu', async ({ page }) => {
  await openPage(page);
  const key = 'data';
  const cat = page.locator(`#skillGroups .skill-cat[data-category="${key}"]`);
  const btn = cat.locator('.skill-cat-btn');
  await btn.click();
  await expect(btn).toHaveAttribute('aria-expanded', 'true');

  const expected = await page.evaluate((k) => {
    return Object.entries(skillsData)
      .filter(([, s]) => s.category === k)
      .sort((a, b) => b[1].score - a[1].score)
      .map(([id]) => ({ id }));
  }, key);
  const shown = await cat.locator('.skill').evaluateAll((els) => els.map((el) => el.getAttribute('data-skill')));
  expect(shown).toEqual(expected.map((s) => s.id));
  await expect(cat.locator('.skill').first()).toBeVisible();

  // Einzelne Skills ohne Bewertung: grüner Haken statt Balken/Punkten
  await expect(cat.locator('.skill .check-icon')).toHaveCount(expected.length);
  await expect(cat.locator('.skill .check-icon').first()).toBeVisible();
  await expect(cat.locator('.skill-list .skill-track, .skill-list [role="meter"]')).toHaveCount(0);
  await expect(cat.locator('.skill').first()).toHaveText(await page.evaluate((id) => skillsData[id].label || skillsData[id].name, expected[0].id));

  // Andere Kategorien bleiben zu; erneuter Klick klappt zu
  await expect(page.locator('#skillGroups .skill-cat-btn[aria-expanded="true"]')).toHaveCount(1);
  await btn.click();
  await expect(btn).toHaveAttribute('aria-expanded', 'false');
  await expect(cat.locator('.skill').first()).toBeHidden();
});

test('Diagramm ist nicht mit den Referenzen verknüpft', async ({ page }) => {
  await openPage(page);
  await expect(page.locator('#skillGroups [data-action]:not([data-action="toggle-category"])')).toHaveCount(0);
  await expect(page.locator('#skillGroups a')).toHaveCount(0);
  await expect(page.locator('#legend, #chart, #skillCallout')).toHaveCount(0);
  const before = await shownProjectIds(page);
  await page.locator('#skillGroups .skill-cat-btn').first().click();
  expect(await shownProjectIds(page)).toEqual(before);
  await expect(page.locator('#filterText')).toContainText('Alle Referenzen');
});

test('Referenz-Leerzustand', async ({ page }) => {
  await openPage(page);
  // Unabhängig von den echten Daten: Projektliste zur Laufzeit leeren
  await page.evaluate(() => { projects.length = 0; render(); });
  await expect(page.locator('#refEmpty')).toBeVisible();
  await expect(page.locator('#refGrid .ref-card')).toHaveCount(0);
});

test('Stationsfilter: Stationen-Abschnitt, Kombination, Zurücksetzen, Badge', async ({ page }) => {
  await openPage(page);
  const project = await page.evaluate(() => projects[0]);
  const byStation = await page.evaluate((st) => projects.filter((p) => p.station === st).map((p) => p.id), project.station);
  const reset = page.locator('#resetFilters');
  await expect(reset).toBeHidden();

  const station = page.locator(`#stationList [data-station="${project.station}"]`);
  await expect(station.locator('.station-count')).toHaveText(byStation.length === 1 ? '1 Referenz' : `${byStation.length} Referenzen`);
  await station.click();
  await expect(station).toHaveAttribute('aria-pressed', 'true');
  expect((await shownProjectIds(page)).sort()).toEqual([...byStation].sort());
  await expect(reset).toBeVisible();
  // Stationen stehen unter den Referenzen: Klick springt zu den Referenzen
  await expect(page.locator('#referenzenTitle')).toBeFocused();
  await expect(page.locator('#referenzenTitle')).toBeInViewport();

  // Kombination mit Skill-Filter (über Skill-Tag der Karte)
  const skill = project.skills[0];
  await page.locator(`.ref-card[data-project="${project.id}"] .tag[data-skill="${skill}"]`).click();
  const both = await page.evaluate(([st, sk]) => projects.filter((p) => p.station === st && p.skills.includes(sk)).map((p) => p.id), [project.station, skill]);
  expect((await shownProjectIds(page)).sort()).toEqual([...both].sort());
  await expect(page.locator('#filterText')).toContainText(' + ');

  // Zurücksetzen hebt beide Filter auf, nicht die Legende
  await reset.click();
  await expect(station).toHaveAttribute('aria-pressed', 'false');
  await expect(reset).toBeHidden();
  expect(await shownProjectIds(page)).toHaveLength(await page.evaluate(() => projects.length));

  // Stations-Badge auf der Karte setzt denselben Filter (Toggle)
  const badge = page.locator(`.ref-card[data-project="${project.id}"] .badge`);
  await badge.click();
  await expect(station).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator(`.ref-card[data-project="${project.id}"] .badge`)).toHaveAttribute('aria-pressed', 'true');
  await page.locator(`.ref-card[data-project="${project.id}"] .badge`).click();
  await expect(station).toHaveAttribute('aria-pressed', 'false');
});

test('Skill-Tag in der Karte setzt den Skillfilter und wird hervorgehoben', async ({ page }) => {
  await openPage(page);
  const project = await page.evaluate(() => projects[0]);
  const skill = project.skills[project.skills.length - 1];
  const tag = () => page.locator(`.ref-card[data-project="${project.id}"] .tag[data-skill="${skill}"]`);
  await tag().click();
  await expect(tag()).toHaveAttribute('aria-pressed', 'true');
  await expect(tag()).toHaveCSS('color', 'rgb(255, 255, 255)');
  await expect(tag()).toBeFocused();
  await expect(page.locator('#filterText')).toContainText(`Gefiltert nach ${await page.evaluate((s) => skillsData[s].name, skill)}`);
  const expected = await page.evaluate((s) => projects.filter((p) => p.skills.includes(s)).map((p) => p.id), skill);
  expect((await shownProjectIds(page)).sort()).toEqual([...expected].sort());
  await tag().click();
  await expect(tag()).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#filterText')).toContainText('Alle Referenzen');
  await expect(page.locator('#resetFilters')).toBeHidden();
});

test('Details einer Referenz öffnen sich in einem Modal', async ({ page }) => {
  await openPage(page);
  const card = page.locator('#refGrid .ref-card').first();
  const id = await card.getAttribute('data-project');
  const project = await page.evaluate((pid) => projects.find((p) => p.id === pid), id);
  const toggle = card.locator('.details-toggle');
  await expect(toggle).toHaveText('Details anzeigen');
  await expect(toggle).toHaveAttribute('aria-haspopup', 'dialog');
  // Keine Details mehr in der Karte selbst
  await expect(card.locator('.card-details')).toHaveCount(0);

  const modal = page.locator('#modal');
  await expect(modal).toBeHidden();
  await toggle.click();
  await expect(modal).toBeVisible();
  await expect(modal.locator('#modalTitle')).toHaveText(project.title);
  await expect(modal.locator('.card-details dt').first()).toBeVisible();
  if (project.situation) await expect(modal.locator('.card-details')).toContainText(project.situation);
  await expect(modal.locator('.modal-tags li')).toHaveCount(project.skills.length);
  // Seite dahinter scrollt nicht mit
  await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');

  // Schließen-Button schließt, Fokus zurück auf „Details anzeigen“
  await modal.locator('.modal-close').click();
  await expect(modal).toBeHidden();
  await expect(card.locator('.details-toggle')).toBeFocused();

  // Klick auf den Hintergrund schließt ebenfalls
  await card.locator('.details-toggle').click();
  await expect(modal).toBeVisible();
  await page.mouse.click(5, 5);
  await expect(modal).toBeHidden();
});

test('Lebenslauf-Abschnitte: Zertifikate, Schulungen, Stationen, Ausbildung', async ({ page }) => {
  await openPage(page);
  await expect(page.locator('#certificateList li')).toHaveCount(await page.evaluate(() => profile.certificates.length));
  await expect(page.locator('#trainingList li')).toHaveCount(await page.evaluate(() => profile.trainings.length));
  await expect(page.locator('#trainingList')).toBeVisible();
  await expect(page.locator('#certificateList')).toContainText('IREB CPRE Foundation Level');
  await expect(page.locator('#certificateList')).toContainText('04/2024');

  await expect(page.locator('#educationList')).toContainText('Christian-Albrechts-Universität zu Kiel · 2020 – 2023 · Nebenfach Informatik');
  await expect(page.locator('#stationList')).toContainText('adesso SE · Kiel · 07/2023 – 09/2026');

  const students = page.locator('#toggleStudents');
  await expect(page.locator('#studentList')).toBeHidden();
  await students.click();
  await expect(students).toHaveAttribute('aria-expanded', 'true');
  await expect(students).toHaveText('Studentische Tätigkeiten ausblenden');
  await expect(page.locator('#studentList li')).toHaveCount(await page.evaluate(() => profile.studentJobs.length + profile.stations.filter((st) => st.student).length));
  await expect(page.locator('#studentList')).toContainText('Cleverbridge AG · 2016 – 2018');
  await students.click();
  await expect(students).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#studentList')).toBeHidden();
});

test('Studentische Station ist erst nach dem Aufklappen sichtbar und filtert', async ({ page }) => {
  await openPage(page);
  const student = await page.evaluate(() => profile.stations.find((st) => st.student));
  expect(student).toBeTruthy();
  await expect(page.locator(`#stationList [data-station="${student.id}"]`)).toHaveCount(0);
  const button = page.locator(`#studentList [data-station="${student.id}"]`);
  await expect(button).toBeHidden();

  await page.locator('#toggleStudents').click();
  await expect(button).toBeVisible();
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  const expected = await page.evaluate((id) => projects.filter((p) => p.station === id).map((p) => p.id), student.id);
  expect((await shownProjectIds(page)).sort()).toEqual([...expected].sort());
  await expect(page.locator('#filterText')).toContainText(student.title);
});

test('Layout: nur ein Hauptbereich, Abschnitte in fester Reihenfolge, kein horizontales Scrollen', async ({ page }) => {
  await openPage(page);
  await expect(page.locator('aside, .sidebar, .layout, details')).toHaveCount(0);
  await expect(page.locator('main')).toHaveCount(1);

  const order = ['ueber-mich', 'stationen', 'zertifikate', 'ausbildung', 'referenzen', 'eigene-projekte'];
  expect(await page.locator('main > section').evaluateAll((els) => els.map((el) => el.id))).toEqual(order);
  // Abschnitte stehen untereinander (eine Spalte)
  const boxes = await page.locator('main > section').evaluateAll((els) => els.map((el) => {
    const r = el.getBoundingClientRect();
    return { top: r.top, bottom: r.bottom };
  }));
  for (let i = 1; i < boxes.length; i++) expect(boxes[i].top).toBeGreaterThanOrEqual(boxes[i - 1].bottom);

  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(await overflow()).toBeLessThanOrEqual(0);
});

test('Entfernte Elemente sind weg', async ({ page }) => {
  await openPage(page);
  await expect(page.locator('a[href*="instagram"]')).toHaveCount(0);
  await expect(page.locator('#skillModal')).toHaveCount(0);
  await expect(page.locator('nav, .navbar')).toHaveCount(0);
  expect(await page.evaluate(() => typeof window.referenceIdMap)).toBe('undefined');
  // keine Emojis im sichtbaren Text
  const text = await page.locator('body').innerText();
  expect(text).not.toMatch(/\p{Emoji_Presentation}/u);
});

test('Platzhalter-Wächter: data/projects.js enthält keine [Platzhalter]', async ({ page }) => {
  // Schlägt bewusst fehl, solange nur das Beispielprojekt existiert – erst mit echten
  // Projektinhalten wird der Test grün und der Branch darf nach main.
  await openPage(page);
  const placeholders = await page.evaluate(() => {
    const found = [];
    const walk = (value, where) => {
      if (typeof value === 'string') {
        if (/\[[^\]]+\]/.test(value)) found.push(`${where}: ${value}`);
      } else if (value && typeof value === 'object') {
        for (const [k, v] of Object.entries(value)) walk(v, `${where}.${k}`);
      }
    };
    walk(projects, 'projects');
    return found;
  });
  expect(placeholders).toEqual([]);
});
