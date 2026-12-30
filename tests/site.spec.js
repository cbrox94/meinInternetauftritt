// @ts-check
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { pathToFileURL } = require('url');
const { test, expect } = require('@playwright/test');

const pageUrl = pathToFileURL(path.join(__dirname, '..', 'index.html')).href;

/** Lädt die Seite und sammelt JS-Fehler sowie fehlgeschlagene lokale Dateien. */
async function openPage(page, url = pageUrl) {
  const problems = [];
  page.on('pageerror', (err) => problems.push(`JS-Fehler: ${err.message}`));
  page.on('requestfailed', (req) => {
    if (req.url().startsWith('file:')) problems.push(`Datei nicht gefunden: ${req.url()}`);
  });
  // Externe Ressourcen (Google Fonts) sind für die Tests irrelevant
  await page.route(/^https?:/, (route) => route.abort());
  await page.goto(url);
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

test('Veröffentlichte Website: vollständig, Lebenslauf-PDF wird erzeugt und ist verlinkt', async ({ page }, testInfo) => {
  const site = testInfo.outputPath('site');
  execFileSync(process.execPath, [path.join(__dirname, '..', 'scripts', 'build-site.js'), site]);
  expect(await openPage(page, pathToFileURL(path.join(site, 'index.html')).href)).toEqual([]);
  const link = page.locator('a.cv-download');
  await expect(link).toHaveText('Lebenslauf (PDF)');
  await expect(link).toHaveAttribute('download', 'CV_Christoph_Broexkes.pdf');
  const href = await link.getAttribute('href');
  const pdf = fs.readFileSync(path.join(site, String(href)));
  expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
  expect(pdf.length).toBeGreaterThan(50000);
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
    // Eindeutige IDs für Werdegang, Ausbildung und Eigene Projekte (für die Fenster)
    for (const [label, list] of [['Werdegang', [...profile.stations, ...profile.studentJobs]], ['Ausbildung', profile.education], ['Eigene Projekte', profile.sideProjects]]) {
      const seen = new Set();
      for (const item of list) {
        if (!item.id) errs.push(`${label}: Eintrag ohne id`);
        if (seen.has(item.id)) errs.push(`${label}: id "${item.id}" doppelt`);
        seen.add(item.id);
        if (item.highlights && !item.highlights.every((x) => typeof x === 'string' && x)) errs.push(`${label} ${item.id}: highlights müssen Texte sein`);
      }
    }
    (profile.stations.find((s) => s.positions) || { positions: [] }).positions.forEach((pos) => checkRange(`Position ${pos.title}`, pos.from, pos.to));
    profile.hobbies.forEach((hb) => { if (!hb.name || !hb.emoji) errs.push(`Hobby ohne name/emoji`); });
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
  await expect(photo).toHaveAttribute('src', 'portrait-freigestellt.webp');
  // Freigestellt: WebP mit Alphakanal (VP8X-Kopf, Alpha-Flag); kein Ganzkörperbild mehr im Repository
  const webp = fs.readFileSync(path.join(__dirname, '..', 'portrait-freigestellt.webp'));
  expect(webp.toString('ascii', 12, 16)).toBe('VP8X');
  expect(webp[20] & 0x10).toBe(0x10);
  expect(fs.readdirSync(path.join(__dirname, '..')).filter((f) => /ganzkoerper/i.test(f))).toEqual([]);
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

test('Über mich: Absätze und Liste mit Haken aus profile.intro', async ({ page }) => {
  await openPage(page);
  const intro = await page.evaluate(() => profile.intro);
  const profil = page.locator('#profil');
  await expect(profil.locator(':scope > p')).toHaveCount(intro.filter((e) => typeof e === 'string').length);
  for (const block of intro.filter((e) => typeof e !== 'string')) {
    const list = profil.locator('.intro-list').filter({ hasText: block.heading });
    await expect(list.locator('li')).toHaveText(block.list);
    await expect(list.locator('li svg.check-icon')).toHaveCount(block.list.length);
  }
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

test('Skills sind nicht mit dem Referenzfilter verknüpft', async ({ page }) => {
  await openPage(page);
  // Nur Aufklappen der Kategorien und Fenster „Wo angewendet“ – keine Filteraktionen
  await expect(page.locator('#skillGroups [data-action]:not([data-action="toggle-category"]):not([data-action="open-skill"])')).toHaveCount(0);
  await expect(page.locator('#skillGroups a')).toHaveCount(0);
  await expect(page.locator('#legend, #chart, #skillCallout')).toHaveCount(0);
  const before = await shownProjectIds(page);
  await page.locator('#skillGroups .skill-cat-btn').first().click();
  await page.locator('#skillGroups .skill-btn').first().click();
  await page.keyboard.press('Escape');
  expect(await shownProjectIds(page)).toEqual(before);
  await expect(page.locator('#filterText')).toContainText('Alle Referenzen');
});

test('Klick auf einen Skill öffnet ein Modal, wo er angewendet wurde', async ({ page }) => {
  await openPage(page);
  // Skill mit den meisten Referenzen wählen
  const { id, used, category } = await page.evaluate(() => {
    const counts = Object.keys(skillsData).map((key) => [key, projects.filter((p) => p.skills.includes(key))]);
    counts.sort((a, b) => b[1].length - a[1].length);
    const [key, list] = counts[0];
    const newestFirst = [...list].sort((a, b) => b.from.localeCompare(a.from));
    return { id: key, used: newestFirst.map((p) => p.title), category: skillsData[key].category };
  });
  expect(used.length).toBeGreaterThan(0);
  await page.locator(`#skillGroups .skill-cat[data-category="${category}"] .skill-cat-btn`).click();
  const button = page.locator(`#skillGroups .skill[data-skill="${id}"] .skill-btn`);
  await expect(button).toHaveAttribute('aria-haspopup', 'dialog');
  await button.click();

  const modal = page.locator('#modal');
  await expect(modal).toBeVisible();
  await expect(modal.locator('#modalTitle')).toHaveText(await page.evaluate((k) => skillsData[k].name, id));
  // Referenzen mit diesem Skill, neueste zuerst
  await expect(modal.locator('.modal-link-title')).toHaveText(used);
  // Grundlage aus skillsData.references (z. B. Berufserfahrung) wird angezeigt
  const firstRef = await page.evaluate((k) => skillsData[k].references[0], id);
  if (firstRef) await expect(modal).toContainText(firstRef.title);

  // Klick auf eine Referenz zeigt deren Details im selben Fenster
  await modal.locator('.modal-link').first().click();
  await expect(modal.locator('.card-details')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(modal).toBeHidden();
  await expect(button).toBeFocused();
});

test('Referenz-Leerzustand', async ({ page }) => {
  await openPage(page);
  // Unabhängig von den echten Daten: Projektliste zur Laufzeit leeren
  await page.evaluate(() => { projects.length = 0; render(); });
  await expect(page.locator('#refEmpty')).toBeVisible();
  await expect(page.locator('#refGrid .ref-card')).toHaveCount(0);
});

test('Stationsfilter: aus dem Werdegang-Fenster, Kombination, Zurücksetzen, Badge', async ({ page }) => {
  await openPage(page);
  const project = await page.evaluate(() => projects[0]);
  const byStation = await page.evaluate((st) => projects.filter((p) => p.station === st).map((p) => p.id), project.station);
  const reset = page.locator('#resetFilters');
  await expect(reset).toBeHidden();

  // Zähler in der Zeitleiste
  await expect(page.locator(`#stationList .station-count[data-station="${project.station}"]`))
    .toHaveText(byStation.length === 1 ? '1 Referenz' : `${byStation.length} Referenzen`);

  // Klick auf die Station öffnet das Fenster mit ihren Referenzen und einem Filter-Button
  await page.locator(`#stationList .timeline-entry[data-id="${project.station}"]`).click();
  const modal = page.locator('#modal');
  await expect(modal).toBeVisible();
  await expect(modal.locator('.modal-link')).toHaveCount(byStation.length);
  await modal.locator('[data-action="show-station-refs"]').click();
  await expect(modal).toBeHidden();
  expect((await shownProjectIds(page)).sort()).toEqual([...byStation].sort());
  await expect(reset).toBeVisible();
  await expect(page.locator('#referenzenTitle')).toBeFocused();
  await expect(page.locator('#referenzenTitle')).toBeInViewport();

  // Kombination mit Skill-Filter (über Skill-Tag der Karte)
  const skill = project.skills[0];
  await page.locator(`.ref-card[data-project="${project.id}"] .tag[data-skill="${skill}"]`).click();
  const both = await page.evaluate(([st, sk]) => projects.filter((p) => p.station === st && p.skills.includes(sk)).map((p) => p.id), [project.station, skill]);
  expect((await shownProjectIds(page)).sort()).toEqual([...both].sort());
  await expect(page.locator('#filterText')).toContainText(' + ');

  // Zurücksetzen hebt beide Filter auf
  await reset.click();
  await expect(reset).toBeHidden();
  expect(await shownProjectIds(page)).toHaveLength(await page.evaluate(() => projects.length));

  // Stations-Badge auf der Karte setzt denselben Filter (Toggle)
  await page.locator(`.ref-card[data-project="${project.id}"] .badge`).click();
  await expect(page.locator(`.ref-card[data-project="${project.id}"] .badge`)).toHaveAttribute('aria-pressed', 'true');
  expect((await shownProjectIds(page)).sort()).toEqual([...byStation].sort());
  await page.locator(`.ref-card[data-project="${project.id}"] .badge`).click();
  await expect(reset).toBeHidden();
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
  // Jeder Text der Detailfelder ist ein eigener Absatz (Markierungen erscheinen nicht als Zeichen)
  const texts = [project.situation, project.tasks, project.result].flat().filter(Boolean);
  await expect(modal.locator('.card-details dd p')).toHaveCount(texts.filter((t) => typeof t === 'string').length);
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

test('Referenz-Details: Absätze, Aufzählung und Markierungen (fett, kursiv, unterstrichen)', async ({ page }) => {
  await openPage(page);
  await page.evaluate(() => {
    Object.assign(projects[0], {
      situation: ['Ein **fetter** Begriff', '*Once-Only*-konform und __wichtig__', '***beides***, *a **b** c*'],
      tasks: 'Bürger*innen und Kund*innen, 2 * 3 * 4, snake__case__name, <b>kein HTML</b>',
      result: ['Beispiele:', { list: ['**Eins:** Text', 'Zwei'] }]
    });
    openDetails(projects[0].id);
  });
  const details = page.locator('#modal .card-details');
  await expect(details.locator('dt')).toHaveText(['Ausgangslage', 'Aufgaben', 'Ergebnis']);
  const items = await details.locator('dd ul li').evaluateAll((els) => els.map((el) => el.innerHTML));
  expect(items).toEqual(['<strong>Eins:</strong> Text', 'Zwei']);
  const html = await details.locator('dd p').evaluateAll((els) => els.map((el) => el.innerHTML));
  expect(html).toEqual([
    'Ein <strong>fetter</strong> Begriff',
    '<em>Once-Only</em>-konform und <u>wichtig</u>',
    '<strong><em>beides</em></strong>, <em>a <strong>b</strong> c</em>',
    'Bürger*innen und Kund*innen, 2 * 3 * 4, snake__case__name, &lt;b&gt;kein HTML&lt;/b&gt;',
    'Beispiele:'
  ]);
});

test('Skill-Fenster: Einträge der Grundlage springen an ihre Stelle auf der Seite', async ({ page }) => {
  await openPage(page);
  // Jede Grundlage mit bekanntem Typ muss ein Sprungziel auf der Seite haben
  const missing = await page.evaluate(() => Object.entries(skillsData).flatMap(([key, skill]) =>
    (skill.references || []).filter((ref) => {
      const id = referenceTarget(ref);
      return !id || !document.getElementById(id);
    }).map((ref) => `${key}: ${ref.type} ${ref.title} · ${ref.company}`)));
  expect(missing).toEqual([]);

  // Skill mit Zertifikat in der Grundlage öffnen und dorthin springen
  const { key, category, cert } = await page.evaluate(() => {
    const [k, skill] = Object.entries(skillsData).find(([, s]) => (s.references || []).some((r) => r.type === 'cert'));
    return { key: k, category: skill.category, cert: skill.references.find((r) => r.type === 'cert') };
  });
  await page.locator(`#skillGroups .skill-cat[data-category="${category}"] .skill-cat-btn`).click();
  await page.locator(`#skillGroups .skill[data-skill="${key}"] .skill-btn`).click();
  const modal = page.locator('#modal');
  const jump = modal.locator('.modal-jump', { hasText: cert.title });
  await expect(jump).toBeVisible();
  const targetId = await jump.getAttribute('data-target');
  await jump.click();
  await expect(modal).toBeHidden();
  const target = page.locator(`#${targetId}`);
  await expect(target).toBeFocused();
  await expect(target).toBeInViewport();
  await expect(target).toContainText(await page.evaluate((id) => {
    const i = Number(id.split('-')[1]);
    return profile.certificates[i].name;
  }, targetId));

  // Ziel in der zugeklappten Liste: Liste öffnet sich beim Sprung
  const studentKey = await page.evaluate(() => Object.keys(skillsData).find((k) =>
    (skillsData[k].references || []).some((r) => r.type === 'job' && r.company.startsWith('Dataport'))));
  expect(studentKey).toBeTruthy();
  await expect(page.locator('#studentList')).toBeHidden();
  const studentCat = await page.evaluate((k) => skillsData[k].category, studentKey);
  const catBtn = page.locator(`#skillGroups .skill-cat[data-category="${studentCat}"] .skill-cat-btn`);
  if ((await catBtn.getAttribute('aria-expanded')) !== 'true') await catBtn.click();
  await page.locator(`#skillGroups .skill[data-skill="${studentKey}"] .skill-btn`).click();
  await modal.locator('.modal-jump[data-target="station-dataport"]').first().click();
  await expect(page.locator('#studentList')).toBeVisible();
  await expect(page.locator('#toggleStudents')).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#station-dataport')).toBeFocused();

  // Berufserfahrung springt zur Station im Werdegang
  await page.locator(`#skillGroups .skill[data-skill="${key}"] .skill-btn`).click();
  const job = modal.locator('.modal-jump[data-target^="station-"]').first();
  const jobTarget = await job.getAttribute('data-target');
  await job.click();
  await expect(page.locator(`#${jobTarget}`)).toBeFocused();
  await expect(page.locator(`#${jobTarget}`)).toBeInViewport();
});

test('Werdegang und Ausbildung als Zeitleiste, Klick öffnet Details aus dem Lebenslauf', async ({ page }) => {
  await openPage(page);
  // Werdegang: zunächst nur die Stationen ohne student-Markierung, neueste zuerst
  const { main, students } = await page.evaluate(() => {
    const all = [...profile.stations, ...profile.studentJobs.map((j) => ({ ...j, student: true }))]
      .sort((a, b) => b.from.localeCompare(a.from));
    return { main: all.filter((e) => !e.student).map((e) => e.id), students: all.filter((e) => e.student).map((e) => e.id) };
  });
  const ids = (sel) => page.locator(`${sel} .timeline-entry`).evaluateAll((els) => els.map((el) => el.getAttribute('data-id')));
  expect(await ids('#stationList')).toEqual(main);
  expect(students).toContain('dataport');

  // Studentische Tätigkeiten erst nach Klick auf die Erweiterung
  const toggle = page.locator('#toggleStudents');
  await expect(page.locator('#studentList')).toBeHidden();
  await expect(toggle).toHaveText(`Studentische Tätigkeiten (${students.length}) anzeigen`);
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(toggle).toHaveText('Studentische Tätigkeiten ausblenden');
  await expect(page.locator('#studentList')).toBeVisible();
  expect(await ids('#studentList')).toEqual(students);
  await expect(page.locator('#stationList .timeline-entry[data-id="adesso"]')).toContainText('adesso SE, Kiel');
  await expect(page.locator('#stationList .timeline-entry[data-id="adesso"] .tl-date')).toHaveText('07/2023bis 09/2026');
  await expect(page.locator('#stationList .timeline-entry[data-id="sbroker"] .tl-date')).toHaveText('10/2026heute');

  // Station ohne Referenzen (Praktikum) öffnet Fenster mit Stichpunkten, ohne Filter-Button
  const modal = page.locator('#modal');
  await page.locator('#studentList .timeline-entry[data-id="dekra"]').click();
  await expect(modal).toBeVisible();
  await expect(modal.locator('#modalTitle')).toHaveText('Praktikum Strategisches Marketing');
  await expect(modal.locator('.modal-bullets li')).toHaveCount(3);
  await expect(modal.locator('[data-action="show-station-refs"]')).toHaveCount(0);
  await modal.locator('.modal-close').click();
  await expect(page.locator('#studentList .timeline-entry[data-id="dekra"]')).toBeFocused();

  // adesso: Stufen im Unternehmen
  await page.locator('#stationList .timeline-entry[data-id="adesso"]').click();
  await expect(modal.locator('.modal-rows li')).toHaveCount(2);
  await expect(modal).toContainText('Associate IT Consultant, Public Sector');
  await page.keyboard.press('Escape');

  // Wieder einklappen
  await toggle.click();
  await expect(page.locator('#studentList')).toBeHidden();

  // Ausbildung: Zeitleiste, Fenster mit Masterarbeit
  await expect(page.locator('#educationList .timeline-entry')).toHaveCount(await page.evaluate(() => profile.education.length));
  await page.locator('#educationList .timeline-entry[data-id="msc"]').click();
  await expect(modal.locator('#modalTitle')).toHaveText('M.Sc. Economics');
  await expect(modal).toContainText('Masterarbeit');
  await expect(modal).toContainText('Christian-Albrechts-Universität zu Kiel');
  await page.keyboard.press('Escape');
  await expect(modal).toBeHidden();
});

test('Zertifikate und Schulungen als schlichte Listen untereinander, neueste zuerst', async ({ page }) => {
  await openPage(page);
  const certs = page.locator('#certificateList li');
  const trainings = page.locator('#trainingList li');
  await expect(certs).toHaveCount(await page.evaluate(() => profile.certificates.length));
  await expect(trainings).toHaveCount(await page.evaluate(() => profile.trainings.length));
  await expect(page.locator('#certificateList')).toContainText('IREB Certified Professional for Requirements Engineering (FL)');

  // Untereinander: Schulungen beginnen unter den Zertifikaten
  const certBox = await page.locator('#certificateList').boundingBox();
  const trainBox = await page.locator('#trainingList').boundingBox();
  expect(certBox && trainBox && trainBox.y >= certBox.y + certBox.height).toBe(true);

  const dates = await page.locator('#certificateList .dl-date').allInnerTexts();
  const sortable = dates.map((d) => d.split('/').reverse().join('-'));
  expect(sortable).toEqual([...sortable].sort().reverse());
  // schlicht: keine Kästen
  await expect(page.locator('#zertifikate .panel')).toHaveCount(0);
});

test('Eigene Projekte untereinander, Klick öffnet ein Modal mit Details', async ({ page }) => {
  await openPage(page);
  const entries = page.locator('#sideProjects .sp-entry');
  await expect(entries).toHaveCount(await page.evaluate(() => profile.sideProjects.length));
  const first = await entries.nth(0).boundingBox();
  const second = await entries.nth(1).boundingBox();
  expect(first && second && second.y >= first.y + first.height - 1).toBe(true);

  const sp = await page.evaluate(() => profile.sideProjects.find((p) => p.details && p.link));
  const entry = page.locator(`#sideProjects .sp-entry[data-id="${sp.id}"]`);
  await expect(entry).toHaveAttribute('aria-haspopup', 'dialog');
  await entry.click();
  const modal = page.locator('#modal');
  await expect(modal).toBeVisible();
  await expect(modal.locator('#modalTitle')).toHaveText(sp.title);
  await expect(modal.locator('.modal-text')).toHaveCount(sp.details.length);
  await expect(modal.locator('.modal-ext')).toHaveAttribute('href', sp.link.href);
  await page.keyboard.press('Escape');
  await expect(entry).toBeFocused();
});

test('Ausgleich: eigene Kacheln mit Emoji', async ({ page }) => {
  await openPage(page);
  const hobbies = await page.evaluate(() => profile.hobbies);
  const tiles = page.locator('#ausgleich .hobby');
  await expect(tiles).toHaveCount(hobbies.length);
  await expect(tiles.locator('.hobby-name')).toHaveText(hobbies.map((h) => h.name));
  for (const hobby of hobbies) expect(hobby.emoji).toMatch(/\p{Extended_Pictographic}/u);
  await expect(tiles.first().locator('.hobby-emoji')).toHaveAttribute('aria-hidden', 'true');
  await expect(tiles.first().locator('.hobby-emoji')).toBeVisible();
});

test('Layout: nur ein Hauptbereich, Abschnitte in fester Reihenfolge, kein horizontales Scrollen', async ({ page }) => {
  await openPage(page);
  await expect(page.locator('aside, .sidebar, .layout, details')).toHaveCount(0);
  await expect(page.locator('main')).toHaveCount(1);

  const order = ['ueber-mich', 'stationen', 'ausbildung', 'referenzen', 'zertifikate', 'eigene-projekte', 'ausgleich'];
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
  // Emojis nur beim Ausgleich, sonst nirgends im sichtbaren Text
  const text = await page.locator('main').evaluate((el) => {
    const clone = /** @type {HTMLElement} */ (el.cloneNode(true));
    clone.querySelectorAll('#hobbies').forEach((node) => node.remove());
    return clone.textContent || '';
  });
  expect(text).not.toMatch(/\p{Emoji_Presentation}/u);
  expect(await page.locator('#start, #topbar').allInnerTexts()).not.toContainEqual(expect.stringMatching(/\p{Emoji_Presentation}/u));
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

test('Lebenslauf-Vorlage: enthält Werdegang, Ausbildung, Referenzen und Zertifikate, aber keine privaten Angaben', async ({ page }) => {
  const problems = [];
  page.on('pageerror', (err) => problems.push(err.message));
  await page.route(/^https?:/, (route) => route.abort());
  await page.goto(pageUrl.replace('index.html', 'lebenslauf.html'));
  const expected = await page.evaluate(() => [
    profile.name,
    ...profile.stations.map((s) => s.org), ...profile.studentJobs.map((j) => j.org),
    ...profile.education.map((e) => e.degree), ...projects.map((p) => p.title),
    ...profile.certificates.map((c) => c.name), ...profile.trainings.map((t) => t.name),
    'Heinrich-Mann-Gymnasium'
  ]);
  const text = await page.locator('body').textContent();
  await expect(page.locator('h2')).toHaveText(['Profil', 'Beruflicher Werdegang', 'Akademische Ausbildung', 'Schulbildung',
    'Projekterfahrung', 'Praktische Erfahrungen', 'Zertifikate', 'Schulungen']);
  expect(expected.filter((entry) => !text.includes(entry))).toEqual([]);
  // Keine Telefonnummer, Straße oder Geburtsdatum
  expect(text).not.toMatch(/\+49|\b01\d{2}[ /-]?\d{5,}|Straße \d|\b\d{2}\.\d{2}\.\d{4}\b/);
  expect(problems).toEqual([]);
});
