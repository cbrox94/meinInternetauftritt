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
        h('img', { class: 'hero-photo', src: profile.heroPhoto, alt: profile.name, width: 377, height: 986, fetchpriority: 'high' })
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

/** Lebenslauf-Abschnitte: Zertifikate & Schulungen, Stationen, Ausbildung */
function renderCv() {
    const dateRow = (name, date, title) => h('li', { title },
        h('span', { class: 'row-name', text: name }),
        h('span', { class: 'row-date', text: formatMonth(date) })
    );
    $('#certificateList').append(...profile.certificates.map((cert) =>
        dateRow(cert.shortName, cert.date, `${cert.name} · ${cert.issuer}`)
    ));
    $('#trainingList').append(...profile.trainings.map((training) =>
        dateRow(training.name, training.date, `${training.name} · ${training.provider}`)
    ));

    // Stationen (Buttons; Zähler/aktiv werden in render() aktualisiert).
    // student: true → filterbar, aber in der aufklappbaren Liste der studentischen Tätigkeiten
    const stationButton = (station, compact) => h('button', {
        type: 'button', class: compact ? 'station station-compact' : 'station', 'aria-pressed': 'false',
        data: { action: 'pick-station', station: station.id, focusKey: `station:${station.id}` }
    },
        h('span', { class: 'station-title', text: station.title }),
        h('span', { class: 'station-count' }),
        h('span', {
            class: 'station-meta',
            text: compact
                ? `${station.orgShort} · ${formatYears(station.from, station.to)}`
                : [station.org, station.location, formatRange(station.from, station.to)].filter(Boolean).join(' · ')
        })
    );
    const mainStations = profile.stations.filter((s) => !s.student);
    const studentStations = profile.stations.filter((s) => s.student);
    $('#stationList').append(...mainStations.map((station) => h('li', {}, stationButton(station, false))));

    const studentEntries = [
        ...studentStations.map((station) => ({ from: station.from, node: stationButton(station, true) })),
        ...profile.studentJobs.map((job) => ({
            from: job.from,
            node: [
                h('p', { class: 'sub-title', text: job.title }),
                h('p', { class: 'sub-meta', text: `${job.org} · ${formatYears(job.from, job.to)}` })
            ]
        }))
    ].sort((a, b) => b.from.localeCompare(a.from));
    $('#studentList').append(...studentEntries.map((entry) => h('li', {}, entry.node)));

    setupToggleList('#toggleStudents',
        `Studentische Tätigkeiten (${studentEntries.length}) anzeigen`,
        'Studentische Tätigkeiten ausblenden');

    $('#educationList').append(...profile.education.map((edu) => h('li', {},
        h('p', { class: 'item-title', text: edu.degree }),
        h('p', { class: 'item-meta', text: [edu.school, formatYears(edu.from, edu.to), edu.note].filter(Boolean).join(' · ') })
    )));
}

/** Skills: zuerst nur die Kategorien als Balken (Summe der Scores relativ zur größten
    Kategorie); Klick klappt die Skills der Kategorie darunter auf – dort ohne Bewertung,
    nur mit grünem Haken (Reihenfolge weiterhin nach Score) */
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
                    checkIcon(),
                    h('span', { class: 'skill-name', text: skill.label || skill.name })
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

function renderStatic() {
    renderHero();

    $('#profil').append(...profile.intro.map((text) => h('p', { text })));
    renderTopbar();
    renderSkills();
    renderCv();

    $('#sideProjects').append(...profile.sideProjects.map((sp) => h('li', { class: 'sp-tile' },
        h('p', { class: 'sp-title', text: sp.title }),
        sp.description ? h('p', { class: 'sp-desc', text: sp.description }) : null,
        sp.tech.length ? h('p', { class: 'sp-tech', text: sp.tech.join(' · ') }) : null
    )));

    $('#balance').append(h('strong', { text: 'Ausgleich' }), profile.hobbies.join(' · '));
    $('#footer').append(h('p', { text: profile.footer }));
}

function setupToggleList(selector, labelShow, labelHide) {
    const button = $(selector);
    button.dataset.labelShow = labelShow;
    button.dataset.labelHide = labelHide;
    button.textContent = labelShow;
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
    ].filter(([, value]) => value);
}

// ==========================================================================
// Modal (natives <dialog>: Fokusfalle, Esc schließt)
// ==========================================================================

let modalOpener = null;

function openModal(eyebrow, title, ...body) {
    const modal = $('#modal');
    modalOpener = document.activeElement;
    $('#modalEyebrow').textContent = eyebrow;
    $('#modalTitle').textContent = title;
    $('#modalBody').replaceChildren(...body.flat(Infinity).filter(Boolean));
    modal.showModal();
    $('#modalBody').scrollTop = 0;
    document.body.classList.add('modal-open');
}

function closeModal() {
    const modal = $('#modal');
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
            projectDetails(project).map(([label, value]) => [h('dt', { text: label }), h('dd', { text: value })])
        ),
        h('ul', { class: 'modal-tags', 'aria-label': 'Skills' },
            project.skills.map((skill) => h('li', { text: skillsData[skill].name }))
        )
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

    document.querySelectorAll('#stationen .station').forEach((button) => {
        const id = button.dataset.station;
        button.setAttribute('aria-pressed', String(state.station === id));
        button.querySelector('.station-count').textContent = formatRefs(countProjectsForStation(id, state));
    });

    renderProjects();

    if (focusKey && document.activeElement !== active) {
        const target = document.querySelector(`[data-focus-key="${focusKey}"]`);
        if (target) target.focus({ preventScroll: true });
    }
}

function toggleList(button) {
    const list = document.getElementById(button.getAttribute('aria-controls'));
    const expanded = button.getAttribute('aria-expanded') !== 'true';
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
            // Stationen stehen über den Referenzen: dorthin springen, damit das Ergebnis sichtbar ist
            if (target.closest('#stationen')) showReferences();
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
        case 'toggle-list':
            toggleList(target);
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
