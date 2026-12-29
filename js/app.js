// Rendering und Interaktion der Seite.
// Daten: data/profile.js (profile), data/skills.js (skillsData, categories), data/projects.js (projects)

// Zentraler Zustand der Referenz-Filter
const state = { skill: null, station: null };

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// ==========================================================================
// Reine Hilfsfunktionen
// ==========================================================================

/** '2026-10' → '10/2026' */
function formatMonth(ym) {
    const [year, month] = ym.split('-');
    return `${month}/${year}`;
}

/** Zeitraum 'MM/JJJJ – MM/JJJJ' bzw. 'seit MM/JJJJ' */
function formatRange(from, to) {
    return to ? `${formatMonth(from)} – ${formatMonth(to)}` : `seit ${formatMonth(from)}`;
}

/** Zeitraum in Jahren 'JJJJ – JJJJ' (gleiches Jahr nur einmal) */
function formatYears(from, to) {
    const start = from.slice(0, 4);
    const end = to ? to.slice(0, 4) : 'heute';
    return start === end ? start : `${start} – ${end}`;
}

function formatRefs(n) {
    return n === 1 ? '1 Referenz' : `${n} Referenzen`;
}

function findStation(id) {
    return profile.stations.find((s) => s.id === id);
}

/** Projekte nach Skill- und Stationsfilter, neueste zuerst */
function visibleProjects(s) {
    return projects
        .filter((p) => (!s.skill || p.skills.includes(s.skill)) && (!s.station || p.station === s.station))
        .sort((a, b) => b.from.localeCompare(a.from));
}

function countProjectsForStation(id, s) {
    return visibleProjects({ ...s, station: id }).length;
}

/** Summe der Scores je Kategorie */
function categoryTotals() {
    const totals = Object.fromEntries(Object.keys(categories).map((key) => [key, 0]));
    Object.values(skillsData).forEach((skill) => { totals[skill.category] += skill.score; });
    return totals;
}

/** Skills einer Kategorie, absteigend nach Score */
function skillsForCategory(key) {
    return Object.entries(skillsData)
        .filter(([, skill]) => skill.category === key)
        .sort((a, b) => b[1].score - a[1].score);
}

// ==========================================================================
// DOM-Helfer (Texte immer als Textknoten, nie per innerHTML)
// ==========================================================================

function h(tag, props = {}, ...children) {
    const node = document.createElement(tag);
    Object.entries(props).forEach(([key, value]) => {
        if (value === null || value === undefined || value === false) return;
        if (key === 'class') node.className = value;
        else if (key === 'text') node.textContent = value;
        else if (key === 'data') Object.assign(node.dataset, value);
        else node.setAttribute(key, value === true ? '' : value);
    });
    children.flat(Infinity).forEach((child) => {
        if (child !== null && child !== undefined && child !== false) node.append(child);
    });
    return node;
}

const $ = (selector) => document.querySelector(selector);

/** Stecknadel-Symbol als Inline-SVG (statt Emoji: überall gleich dargestellt, in Markenfarbe) */
function pinIcon() {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'pin-icon');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', 'M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z');
    svg.append(path);
    return svg;
}

/** Haken-Symbol für die Skills (Inline-SVG, Farbe per CSS) */
function checkIcon() {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'check-icon');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', 'M5 12.5l4.5 4.5L19 7.5');
    svg.append(path);
    return svg;
}

// ==========================================================================
// Statische Bereiche (einmalig beim Laden)
// ==========================================================================

function renderHero() {
    $('#heroMedia').append(
        h('img', { class: 'hero-photo', src: profile.heroPhoto, alt: profile.name, width: 991, height: 1155, fetchpriority: 'high' })
    );
    $('#heroText').append(
        h('h1', { class: 'hero-name' },
            // Je Namensteil eine Zeile; Leerzeichen dazwischen, damit Screenreader den Namen korrekt lesen
            profile.name.split(' ').map((part, i) => [i ? ' ' : null, h('span', { text: part })])
        ),
        h('ul', { class: 'hero-roles', 'aria-label': 'Profil' },
            profile.roles.map((role) => h('li', { text: role }))
        ),
        h('p', { class: 'hero-location' }, pinIcon(), profile.location),
        h('div', { class: 'hero-actions' },
            h('a', { class: 'hero-btn hero-btn-primary hero-next', href: '#ueber-mich', text: 'Über mich' }),
            h('button', { type: 'button', class: 'hero-btn', 'aria-haspopup': 'dialog', data: { action: 'open-contact' } }, 'Kontakt')
        )
    );

    // Einblend-Effekt: Klasse erst setzen, wenn das Bild geladen ist
    const img = $('.hero-photo');
    const reveal = () => document.body.classList.add('hero-ready');
    if (img.complete) requestAnimationFrame(reveal);
    else {
        img.addEventListener('load', reveal, { once: true });
        img.addEventListener('error', reveal, { once: true });
    }
}

/** Kopfleiste (nach der Startseite sticky): Porträt, Name, Lebenslauf und Kontakt als Textlinks */
function renderTopbar() {
    const { contact, cv } = profile;
    $('#topbarInner').append(
        h('a', { class: 'topbar-id', href: '#start', title: 'Zur Startseite' },
            h('img', { class: 'portrait', src: profile.photo, alt: `Porträt ${profile.name}`, width: 40, height: 40 }),
            h('span', { class: 'topbar-name', text: profile.name })
        ),
        h('ul', { class: 'contact', 'aria-label': 'Kontakt' },
            h('li', {}, h('a', { class: 'cv-download', href: cv.href, download: cv.download, text: 'Lebenslauf (PDF)' })),
            h('li', {}, h('a', { href: `mailto:${contact.email}`, text: 'E-Mail' })),
            h('li', {}, h('a', { href: contact.linkedin, target: '_blank', rel: 'noopener noreferrer', text: 'LinkedIn' })),
            h('li', {}, h('a', { href: contact.github, target: '_blank', rel: 'noopener noreferrer', text: 'GitHub' }))
        )
    );
}

/** Eintrag einer Zeitleiste (Werdegang, Ausbildung): ganze Zeile ist ein Button, der ein Fenster öffnet */
function timelineItem({ action, anchor, id, from, to, title, sub, summary, station }) {
    return h('li', { class: 'timeline-item' },
        h('button', {
            type: 'button', class: 'timeline-entry', 'aria-haspopup': 'dialog', id: anchor,
            data: { action, id, focusKey: `${action}:${id}` }
        },
            h('span', { class: 'tl-date' },
                h('span', { text: formatMonth(from) }),
                h('span', { text: to ? `bis ${formatMonth(to)}` : 'heute' })
            ),
            h('span', { class: 'tl-dot', 'aria-hidden': 'true' }),
            h('span', { class: 'tl-main' },
                h('span', { class: 'tl-title', text: title }),
                h('span', { class: 'tl-sub', text: sub })
            ),
            h('span', { class: 'tl-summary' },
                summary ? h('span', { text: summary }) : null,
                // Zähler wird in render() aktualisiert (berücksichtigt den Skillfilter)
                station ? h('span', { class: 'station-count', data: { station } }) : null
            )
        )
    );
}

/** Alle Werdegang-Einträge (filterbare Stationen + studentische Tätigkeiten), neueste zuerst */
function careerEntries() {
    return [
        ...profile.stations.map((entry) => ({ ...entry, filterable: true, student: Boolean(entry.student) })),
        ...profile.studentJobs.map((entry) => ({ ...entry, filterable: false, student: true }))
    ].sort((a, b) => b.from.localeCompare(a.from));
}

function findCareerEntry(id) {
    return careerEntries().find((entry) => entry.id === id);
}

/** Lebenslauf-Abschnitte: Werdegang, Zertifikate & Schulungen, Ausbildung */
function renderCv() {
    // Studentische Tätigkeiten erst nach Klick auf den Button darunter
    const careerItem = (entry) => timelineItem({
        action: 'open-station', anchor: `station-${entry.id}`, id: entry.id, from: entry.from, to: entry.to, title: entry.title,
        sub: [entry.org, entry.location].filter(Boolean).join(', '), summary: entry.summary,
        station: entry.filterable ? entry.id : null
    });
    const entries = careerEntries();
    const students = entries.filter((entry) => entry.student);
    $('#stationList').append(...entries.filter((entry) => !entry.student).map(careerItem));
    $('#studentList').append(...students.map(careerItem));
    const toggle = $('#toggleStudents');
    toggle.dataset.labelShow = `Studentische Tätigkeiten (${students.length}) anzeigen`;
    toggle.dataset.labelHide = 'Studentische Tätigkeiten ausblenden';
    toggle.textContent = toggle.dataset.labelShow;
    toggle.hidden = students.length === 0;

    $('#educationList').append(...profile.education.map((edu) => timelineItem({
        action: 'open-education', anchor: `edu-${edu.id}`, id: edu.id, from: edu.from, to: edu.to, title: edu.degree,
        sub: edu.school, summary: edu.summary
    })));

    // id + tabindex: Sprungziele aus dem Skill-Fenster
    const dateRow = (anchor, date, name, by) => h('li', { id: anchor, tabindex: '-1' },
        h('span', { class: 'dl-date', text: formatMonth(date) }),
        h('span', { class: 'dl-main' },
            h('span', { class: 'dl-name', text: name }),
            h('span', { class: 'dl-by', text: by })
        )
    );
    const newestFirst = (list) => list.map((item, index) => ({ item, index })).sort((a, b) => b.item.date.localeCompare(a.item.date));
    $('#certificateList').append(...newestFirst(profile.certificates).map(({ item, index }) =>
        dateRow(`cert-${index}`, item.date, item.name, item.issuer)));
    $('#trainingList').append(...newestFirst(profile.trainings).map(({ item, index }) =>
        dateRow(`training-${index}`, item.date, item.name, item.provider)));
}

/** Eigene Projekte (schlichte Liste, Klick öffnet Fenster) und Ausgleich (Emoji + Name) */
function renderPrivate() {
    $('#sideProjects').append(...profile.sideProjects.map((sp) => h('li', {},
        h('button', {
            type: 'button', class: 'sp-entry', 'aria-haspopup': 'dialog', id: `sp-${sp.id}`,
            data: { action: 'open-side-project', id: sp.id, focusKey: `sp:${sp.id}` }
        },
            h('span', { class: 'sp-title', text: sp.title }),
            sp.description ? h('span', { class: 'sp-desc', text: sp.description }) : null,
            sp.tech.length ? h('span', { class: 'sp-tech', text: sp.tech.join(' · ') }) : null
        )
    )));

    $('#hobbies').append(...profile.hobbies.map((hobby) => h('li', { class: 'hobby' },
        h('span', { class: 'hobby-emoji', 'aria-hidden': 'true', text: hobby.emoji }),
        h('span', { class: 'hobby-name', text: hobby.name })
    )));
}

/** Skills: zuerst nur die Kategorien als Balken (Summe der Scores relativ zur größten
    Kategorie); Klick klappt die Skills der Kategorie darunter auf – dort ohne Bewertung,
    nur mit grünem Haken (Reihenfolge weiterhin nach Score). Klick auf einen Skill öffnet ein
    Fenster, wo er angewendet wurde. */
function renderSkills() {
    const totals = categoryTotals();
    const maxTotal = Math.max(...Object.values(totals));
    const bar = (width, color, cls) => h('span', { class: `skill-track ${cls}`, 'aria-hidden': 'true' },
        h('span', { class: 'skill-fill', style: `background: ${color}`, data: { width } })
    );

    $('#skillGroups').append(...Object.entries(categories).map(([key, cat]) => {
        const skills = skillsForCategory(key);
        const listId = `skills-${key}`;
        return h('div', { class: 'skill-cat', data: { category: key } },
            h('h4', { class: 'skill-cat-head' },
                h('button', {
                    type: 'button', class: 'skill-cat-btn', 'aria-expanded': 'false', 'aria-controls': listId,
                    data: { action: 'toggle-category', category: key }
                },
                    h('span', { class: 'skill-cat-name', text: cat.name }),
                    h('span', { class: 'skill-cat-count', text: skills.length === 1 ? '1 Skill' : `${skills.length} Skills` }),
                    bar((totals[key] / maxTotal) * 100, cat.color, 'skill-track-cat')
                )
            ),
            h('ul', { class: 'skill-list', id: listId, hidden: true },
                skills.map(([id, skill]) => h('li', { class: 'skill', data: { skill: id } },
                    h('button', {
                        type: 'button', class: 'skill-btn', 'aria-haspopup': 'dialog',
                        data: { action: 'open-skill', skill: id, focusKey: `skill:${id}` }
                    },
                        checkIcon(),
                        h('span', { class: 'skill-name', text: skill.label || skill.name })
                    )
                ))
            )
        );
    }));
}

/** Balken auf ihre Länge setzen; mit Animation erst im nächsten Frame, damit sie wachsen */
function growBars(fills) {
    const apply = () => fills.forEach((fill) => { fill.style.width = `${fill.dataset.width}%`; });
    if (reducedMotion.matches) apply();
    else requestAnimationFrame(() => requestAnimationFrame(apply));
}

/** Kategoriebalken wachsen beim ersten Sichtbarwerden */
function growSkills() {
    const fills = document.querySelectorAll('#skillGroups .skill-track-cat .skill-fill');
    if (reducedMotion.matches || !('IntersectionObserver' in window)) {
        growBars(fills);
        return;
    }
    const observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
            growBars(fills);
            observer.disconnect();
        }
    }, { threshold: 0.2 });
    observer.observe($('#skillGroups'));
}

/** Kategorie auf-/zuklappen */
function toggleCategory(button) {
    const list = document.getElementById(button.getAttribute('aria-controls'));
    const expanded = button.getAttribute('aria-expanded') !== 'true';
    button.setAttribute('aria-expanded', String(expanded));
    button.closest('.skill-cat').classList.toggle('is-open', expanded);
    list.hidden = !expanded;
}

/** „Über mich“: String = Absatz, { heading, list } = Überschrift + Liste mit Haken */
function introBlock(entry) {
    if (typeof entry === 'string') return h('p', { text: entry });
    return h('div', { class: 'intro-list' }, [
        h('p', { class: 'intro-list-title', text: entry.heading }),
        h('ul', {}, entry.list.map((text) => h('li', {}, [checkIcon(), h('span', { text })])))
    ]);
}

function renderStatic() {
    renderHero();

    $('#profil').append(...profile.intro.map(introBlock));
    renderTopbar();
    renderSkills();
    renderCv();
    renderPrivate();
    $('#footer').append(h('p', { text: profile.footer }));
}

// ==========================================================================
// Referenzen
// ==========================================================================

function projectCard(project) {
    const station = findStation(project.station);
    const details = projectDetails(project);

    return h('article', { class: 'ref-card', data: { project: project.id } },
        h('div', { class: 'card-top' },
            h('button', {
                type: 'button', class: 'badge', 'aria-pressed': String(state.station === station.id),
                title: `Nach Station filtern: ${station.title} · ${station.orgShort}`,
                data: { action: 'pick-station', station: station.id, focusKey: `badge:${project.id}` }
            }, station.badge),
            h('span', { class: 'card-date', text: formatRange(project.from, project.to) })
        ),
        h('h3', { class: 'card-title', text: project.title }),
        h('p', { class: 'card-meta', text: [project.context, project.role].filter(Boolean).join(' · ') }),
        project.summary ? h('p', { class: 'card-summary', text: project.summary }) : null,
        h('div', { class: 'tags', role: 'group', 'aria-label': 'Skills' },
            project.skills.map((id) => h('button', {
                type: 'button', class: 'tag', 'aria-pressed': String(state.skill === id),
                data: { action: 'pick-skill', skill: id, focusKey: `tag:${project.id}:${id}` }
            }, skillsData[id].name))
        ),
        details.length ? h('button', {
            type: 'button', class: 'text-btn details-toggle', 'aria-haspopup': 'dialog',
            data: { action: 'open-details', project: project.id, focusKey: `details:${project.id}` }
        }, 'Details anzeigen') : null
    );
}

/** Optionale Detailfelder einer Referenz (leere entfallen) */
function projectDetails(project) {
    return [
        ['Ausgangslage', project.situation],
        ['Aufgaben', project.tasks],
        ['Ergebnis', project.result],
        ['Team', project.team]
    ].filter(([, value]) => value && value.length);
}

/** Markierungen im Text: **fett**, *kursiv*, __unterstrichen__ (auch verschachtelt) → DOM-Knoten.
    * und __ zählen nur an Wortgrenzen, damit z. B. „Bürger*innen“ unverändert bleibt. */
function richText(text) {
    const pattern = /\*\*(\S|\S.*?\S)\*\*(?!\*)|__(\S|\S.*?\S)__|\*(?!\s)((?:[^*]|\*\*[^*]+\*\*)+)\*/g;
    const isWord = (char) => Boolean(char) && /[\p{L}\p{N}]/u.test(char);
    const nodes = [];
    let last = 0;
    let match;
    while ((match = pattern.exec(text))) {
        const [all, bold, underline, italic] = match;
        const inWord = isWord(text[match.index - 1]) || isWord(text[match.index + all.length]);
        if (!bold && (inWord || /\s$/.test(underline || italic))) {
            pattern.lastIndex = match.index + 1;
            continue;
        }
        nodes.push(text.slice(last, match.index),
            h(bold ? 'strong' : underline ? 'u' : 'em', {}, richText(bold || underline || italic)));
        last = pattern.lastIndex;
    }
    nodes.push(text.slice(last));
    return nodes.filter(Boolean);
}

/** Einzelner Text oder Liste: je Text ein Absatz, { list: […] } wird eine Aufzählung */
function paragraphs(value) {
    return [value].flat().map((entry) => entry.list
        ? h('ul', { class: 'modal-bullets' }, entry.list.map((item) => h('li', {}, richText(item))))
        : h('p', {}, richText(entry)));
}

// ==========================================================================
// Modal (natives <dialog>: Fokusfalle, Esc schließt)
// ==========================================================================

let modalOpener = null;

/** Öffnet das Fenster bzw. ersetzt seinen Inhalt, wenn es schon offen ist
    (z. B. Skill → Referenz); der Fokus geht beim Schließen an den ersten Auslöser zurück. */
function openModal(eyebrow, title, ...body) {
    const modal = $('#modal');
    if (!modal.open) modalOpener = document.activeElement;
    $('#modalEyebrow').textContent = eyebrow;
    $('#modalTitle').textContent = title;
    $('#modalBody').replaceChildren(...body.flat(Infinity).filter(Boolean));
    if (modal.open) $('#modalTitle').focus({ preventScroll: true });
    else modal.showModal();
    $('#modalBody').scrollTop = 0;
    document.body.classList.add('modal-open');
}

function closeModal(restoreFocus = true) {
    const modal = $('#modal');
    if (!restoreFocus) modalOpener = null;
    if (modal.open) modal.close();
}

function onModalClose() {
    document.body.classList.remove('modal-open');
    // Fokus zurück auf das auslösende Element (Karten werden ggf. neu gezeichnet)
    const key = modalOpener && modalOpener.dataset ? modalOpener.dataset.focusKey : null;
    const target = key ? document.querySelector(`[data-focus-key="${key}"]`) : modalOpener;
    if (target && target.isConnected) target.focus({ preventScroll: true });
    modalOpener = null;
}

function openDetails(id) {
    const project = projects.find((p) => p.id === id);
    const station = findStation(project.station);
    openModal(
        `${station.badge} · ${formatRange(project.from, project.to)}`,
        project.title,
        h('p', { class: 'modal-meta', text: [project.context, project.role].filter(Boolean).join(' · ') }),
        project.summary ? h('p', { class: 'modal-summary', text: project.summary }) : null,
        h('dl', { class: 'card-details' },
            projectDetails(project).map(([label, value]) => [h('dt', { text: label }), h('dd', {}, paragraphs(value))])
        ),
        h('ul', { class: 'modal-tags', 'aria-label': 'Skills' },
            project.skills.map((skill) => h('li', { text: skillsData[skill].name }))
        )
    );
}

/** Liste von Referenzen als Buttons (öffnen die Details im selben Fenster) */
function projectLinks(list) {
    return h('ul', { class: 'modal-links' }, list.map((project) => {
        const station = findStation(project.station);
        return h('li', {},
            h('button', { type: 'button', class: 'modal-link', data: { action: 'open-details', project: project.id } },
                h('span', { class: 'modal-link-title', text: project.title }),
                h('span', { class: 'modal-link-meta', text: `${station.badge} · ${formatRange(project.from, project.to)}` })
            )
        );
    }));
}

function modalSection(title, ...content) {
    return h('section', { class: 'modal-section' }, h('h3', { class: 'modal-subtitle', text: title }), content);
}

function bulletList(items) {
    return h('ul', { class: 'modal-bullets' }, items.map((item) => h('li', { text: item })));
}

const referenceTypes = {
    job: 'Berufserfahrung',
    edu: 'Studium',
    cert: 'Zertifikate',
    training: 'Schulungen',
    hobby: 'Privat & eigene Projekte'
};

const words = (text) => text.toLowerCase().split(/[^a-z0-9äöüß]+/).filter(Boolean);

/** Alle Wörter von needle kommen in haystack vor (z. B. Kurz- vs. Langname einer Schulung) */
function containsWords(needle, haystack) {
    const hay = new Set(words(haystack));
    return words(needle).every((w) => hay.has(w));
}

/** Element-ID der Stelle auf der Seite, auf die eine Skill-Grundlage verweist (oder null) */
function referenceTarget(ref) {
    switch (ref.type) {
        case 'job': {
            const entry = careerEntries().find((e) => [e.org, e.orgShort].filter(Boolean)
                .some((name) => name.startsWith(ref.company) || ref.company.startsWith(name)));
            return entry ? `station-${entry.id}` : null;
        }
        case 'edu': {
            const edu = profile.education.find((e) => ref.title.startsWith(e.degree));
            return edu ? `edu-${edu.id}` : null;
        }
        case 'cert': {
            const i = profile.certificates.findIndex((c) => containsWords(ref.title, `${c.name} ${c.shortName || ''}`));
            return i >= 0 ? `cert-${i}` : null;
        }
        case 'training': {
            const i = profile.trainings.findIndex((t) => containsWords(ref.title, t.name));
            return i >= 0 ? `training-${i}` : null;
        }
        case 'hobby': {
            const sp = profile.sideProjects.find((p) => containsWords(p.title, ref.title));
            return sp ? `sp-${sp.id}` : 'eigeneProjekteTitle';
        }
        default:
            return null;
    }
}

/** Stichpunktliste der Skill-Grundlage; Einträge mit Ziel springen per Klick an ihre Stelle */
function referenceList(refs) {
    const items = new Map();
    refs.forEach((ref) => {
        const label = [ref.title, ref.company].filter(Boolean).join(' · ');
        if (!items.has(label)) items.set(label, referenceTarget(ref));
    });
    return h('ul', { class: 'modal-bullets' }, [...items].map(([label, target]) => h('li', {},
        target
            ? h('button', { type: 'button', class: 'modal-jump', data: { action: 'jump-to', target } },
                label, h('span', { class: 'visually-hidden', text: ' – zur Stelle springen' }))
            : label
    )));
}

/** Fenster schließen, zur Stelle scrollen, kurz hervorheben und fokussieren */
function jumpTo(id) {
    const target = document.getElementById(id);
    if (!target) return;
    closeModal(false);
    // Liegt das Ziel in einer zugeklappten Liste (studentische Tätigkeiten), diese erst öffnen
    const hiddenList = target.closest('[hidden]');
    if (hiddenList) {
        const toggle = document.querySelector(`[aria-controls="${hiddenList.id}"]`);
        if (toggle) toggleList(toggle, true);
    }
    target.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'center' });
    target.focus({ preventScroll: true });
    target.classList.remove('is-target');
    void target.offsetWidth; // Animation neu starten
    target.classList.add('is-target');
    target.addEventListener('animationend', () => target.classList.remove('is-target'), { once: true });
}

/** Skill: Referenzen, in denen er vorkommt, plus Grundlage aus skillsData[*].references */
function openSkill(id) {
    const skill = skillsData[id];
    const used = projects.filter((p) => p.skills.includes(id)).sort((a, b) => b.from.localeCompare(a.from));
    const groups = Object.entries(referenceTypes).map(([type, label]) => {
        const refs = (skill.references || []).filter((ref) => ref.type === type);
        return refs.length ? modalSection(label, referenceList(refs)) : null;
    });
    const hasContent = used.length || groups.some(Boolean);
    openModal(categories[skill.category].name, skill.name,
        used.length ? modalSection(used.length === 1 ? 'Angewendet in 1 Referenz' : `Angewendet in ${used.length} Referenzen`, projectLinks(used)) : null,
        groups,
        hasContent ? null : h('p', { class: 'modal-meta', text: 'Zu diesem Skill gibt es noch keine Angaben.' })
    );
}

/** Station im Werdegang: Zeitraum, Stufen, Stichpunkte; bei filterbaren Stationen die Referenzen */
function openStation(id) {
    const entry = findCareerEntry(id);
    const refs = entry.filterable
        ? projects.filter((p) => p.station === id).sort((a, b) => b.from.localeCompare(a.from))
        : [];
    openModal([entry.org, entry.location].filter(Boolean).join(' · '), entry.title,
        h('p', { class: 'modal-meta', text: formatRange(entry.from, entry.to) }),
        entry.positions && entry.positions.length ? modalSection('Stationen im Unternehmen',
            h('ul', { class: 'modal-rows' }, entry.positions.map((pos) => h('li', {},
                h('span', { text: pos.title }),
                h('span', { class: 'modal-row-date', text: formatRange(pos.from, pos.to) })
            )))
        ) : null,
        entry.highlights && entry.highlights.length ? modalSection('Schwerpunkte', bulletList(entry.highlights)) : null,
        refs.length ? modalSection(formatRefs(refs.length),
            projectLinks(refs),
            h('button', {
                type: 'button', class: 'btn btn-secondary modal-action',
                data: { action: 'show-station-refs', station: id }
            }, 'In der Referenzübersicht filtern')
        ) : null
    );
}

function openEducation(id) {
    const edu = profile.education.find((e) => e.id === id);
    openModal([edu.school, edu.location].filter(Boolean).join(' · '), edu.degree,
        h('p', { class: 'modal-meta', text: formatRange(edu.from, edu.to) }),
        edu.highlights && edu.highlights.length ? modalSection('Schwerpunkte', bulletList(edu.highlights)) : null
    );
}

function openSideProject(id) {
    const sp = profile.sideProjects.find((p) => p.id === id);
    openModal('Eigenes Projekt', sp.title,
        sp.description ? h('p', { class: 'modal-summary', text: sp.description }) : null,
        (sp.details || []).map((text) => h('p', { class: 'modal-text', text })),
        sp.tech.length ? h('ul', { class: 'modal-tags', 'aria-label': 'Technologien' }, sp.tech.map((t) => h('li', { text: t }))) : null,
        sp.link ? h('a', { class: 'modal-ext', href: sp.link.href, target: '_blank', rel: 'noopener noreferrer', text: sp.link.text }) : null
    );
}

function openContact() {
    const { contact } = profile;
    const option = (href, label, value, external) => h('li', {},
        h('a', {
            class: 'contact-option', href,
            target: external ? '_blank' : null, rel: external ? 'noopener noreferrer' : null
        },
            h('span', { class: 'contact-label', text: label }),
            h('span', { class: 'contact-value', text: value })
        )
    );
    openModal('Kontakt', profile.name,
        h('ul', { class: 'contact-options' },
            option(`mailto:${contact.email}`, 'E-Mail', contact.email, false),
            option(contact.linkedin, 'LinkedIn', 'Profil auf LinkedIn', true),
            option(contact.github, 'GitHub', contact.github.replace(/^https:\/\//, ''), true)
        )
    );
}

function filterDescription() {
    const parts = [];
    if (state.skill) parts.push(skillsData[state.skill].name);
    if (state.station) {
        const station = findStation(state.station);
        parts.push(`${station.title} · ${station.orgShort}`);
    }
    return parts.join(' + ');
}

function renderProjects() {
    const list = visibleProjects(state);
    const filter = filterDescription();
    $('#filterText').textContent = filter
        ? `Gefiltert nach ${filter} – ${formatRefs(list.length)}`
        : `Alle Referenzen – ${formatRefs(list.length)}`;
    $('#resetFilters').hidden = !filter;
    $('#refGrid').replaceChildren(...list.map(projectCard));
    $('#refGrid').hidden = list.length === 0;
    $('#refEmpty').hidden = list.length > 0;
}

// ==========================================================================
// Zustand & Rendering
// ==========================================================================

function setState(patch) {
    Object.assign(state, patch);
    render();
}

function render() {
    // Fokus merken, da Teile der Seite neu gezeichnet werden
    const active = document.activeElement;
    const focusKey = active && active.dataset ? active.dataset.focusKey : null;

    document.querySelectorAll('#stationen .station-count').forEach((count) => {
        const n = countProjectsForStation(count.dataset.station, state);
        count.textContent = formatRefs(n);
        count.hidden = n === 0;
    });

    renderProjects();

    if (focusKey && document.activeElement !== active) {
        const target = document.querySelector(`[data-focus-key="${focusKey}"]`);
        if (target) target.focus({ preventScroll: true });
    }
}

/** Aufklappliste umschalten (oder mit force gezielt öffnen/schließen) */
function toggleList(button, force) {
    const list = document.getElementById(button.getAttribute('aria-controls'));
    const expanded = force === undefined ? button.getAttribute('aria-expanded') !== 'true' : force;
    list.hidden = !expanded;
    button.setAttribute('aria-expanded', String(expanded));
    button.textContent = expanded ? button.dataset.labelHide : button.dataset.labelShow;
}

/** Zu den Referenzen scrollen und den Fokus auf deren Überschrift setzen */
function showReferences() {
    const title = $('#referenzenTitle');
    $('#referenzen').scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
    title.focus({ preventScroll: true });
}

function handleClick(event) {
    const target = event.target.closest('[data-action]');
    if (!target) return;

    switch (target.dataset.action) {
        case 'pick-skill':
            setState({ skill: state.skill === target.dataset.skill ? null : target.dataset.skill });
            break;
        case 'pick-station':
            setState({ station: state.station === target.dataset.station ? null : target.dataset.station });
            break;
        case 'show-station-refs':
            // Aus dem Stationsfenster: Filter setzen, Fenster schließen, zu den Referenzen springen
            closeModal(false);
            setState({ station: target.dataset.station });
            showReferences();
            break;
        case 'toggle-list':
            toggleList(target);
            break;
        case 'jump-to':
            jumpTo(target.dataset.target);
            break;
        case 'open-skill':
            openSkill(target.dataset.skill);
            break;
        case 'open-station':
            openStation(target.dataset.id);
            break;
        case 'open-education':
            openEducation(target.dataset.id);
            break;
        case 'open-side-project':
            openSideProject(target.dataset.id);
            break;
        case 'reset-filters':
            setState({ skill: null, station: null });
            $('#referenzenTitle').focus({ preventScroll: true });
            break;
        case 'open-details':
            openDetails(target.dataset.project);
            break;
        case 'open-contact':
            openContact();
            break;
        case 'close-modal':
            closeModal();
            break;
        case 'toggle-category':
            toggleCategory(target);
            break;
    }
}

function init() {
    renderStatic();
    document.addEventListener('click', handleClick);
    const modal = $('#modal');
    modal.addEventListener('close', onModalClose);
    // Klick auf den abgedunkelten Hintergrund schließt
    modal.addEventListener('click', (event) => { if (event.target === modal) closeModal(); });
    render();
    growSkills();
}

init();
