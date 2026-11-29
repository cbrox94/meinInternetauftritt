// Rendering und Interaktion der Seite.
// Daten: data/profile.js (profile), data/skills.js (skillsData, categories), data/projects.js (projects)

// Zentraler Zustand der Referenz-Filter
const state = { skill: null, station: null, openProjects: new Set() };

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const desktopQuery = window.matchMedia('(min-width: 1025px)');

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

// ==========================================================================
// Statische Bereiche (einmalig beim Laden)
// ==========================================================================

function renderHero() {
    $('#heroMedia').append(
        h('img', { class: 'hero-photo', src: profile.heroPhoto, alt: `${profile.name} am Wasser`, width: 1080, height: 1620 })
    );
    $('#heroText').append(
        h('h1', { class: 'hero-name', text: profile.name }),
        h('ul', { class: 'hero-roles', 'aria-label': 'Profil' },
            profile.roles.map((role) => h('li', { text: role }))
        ),
        h('p', { class: 'hero-location', text: profile.location }),
        h('a', { class: 'hero-next', href: '#ueber-mich', text: 'Über mich' })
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

function renderSidebar() {
    const { contact, cv } = profile;

    $('#sideHead').append(
        h('img', { class: 'portrait', src: profile.photo, alt: `Porträt ${profile.name}`, width: 64, height: 64 }),
        h('div', { class: 'identity' },
            h('p', { class: 'side-name', text: profile.name }),
            h('p', { class: 'tagline', text: profile.roles.join(' · ') }),
            h('p', { class: 'location', text: profile.location })
        ),
        h('ul', { class: 'contact', 'aria-label': 'Kontakt' },
            h('li', {}, h('a', { class: 'cv-download', href: cv.href, download: cv.download, text: 'Lebenslauf (PDF)' })),
            h('li', {}, h('a', { href: `mailto:${contact.email}`, text: 'E-Mail' })),
            h('li', {}, h('a', { href: contact.linkedin, target: '_blank', rel: 'noopener noreferrer', text: 'LinkedIn' })),
            h('li', {}, h('a', { href: contact.github, target: '_blank', rel: 'noopener noreferrer', text: 'GitHub' }))
        )
    );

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
            text: compact ? `${station.orgShort} · ${formatYears(station.from, station.to)}` : `${station.orgShort} · ${formatRange(station.from, station.to)}`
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
    $('#metaStations').textContent = `${mainStations.length} + ${studentEntries.length} studentisch`;

    setupToggleList('#toggleStudents',
        `Studentische Tätigkeiten (${studentEntries.length}) anzeigen`,
        'Studentische Tätigkeiten ausblenden');

    $('#educationList').append(...profile.education.map((edu) => h('li', { title: edu.school },
        h('p', { class: 'item-title', text: edu.degree }),
        h('p', { class: 'item-meta', text: [edu.schoolShort, formatYears(edu.from, edu.to), edu.note].filter(Boolean).join(' · ') })
    )));
    $('#metaEducation').textContent = profile.education[0].degree;

    $('#certificateList').append(...profile.certificates.map((cert) => h('li', { title: `${cert.name} · ${cert.issuer}` },
        h('span', { class: 'row-name', text: cert.shortName }),
        h('span', { class: 'row-date', text: formatMonth(cert.date) })
    )));
    $('#metaCertificates').textContent = `${profile.certificates.length} + ${profile.trainings.length}`;

    setupToggleList('#toggleTrainings',
        `Weitere Schulungen (${profile.trainings.length}) anzeigen`,
        'Schulungen ausblenden');
    $('#trainingList').append(...profile.trainings.map((training) => h('li', { title: `${training.name} · ${training.provider}` },
        h('span', { class: 'row-name', text: training.name }),
        h('span', { class: 'row-date', text: formatMonth(training.date) })
    )));
}

/** Skills: je Kategorie eine Liste mit schmalen Balken (Länge relativ zum höchsten Score) */
function renderSkills() {
    const max = Math.max(...Object.values(skillsData).map((skill) => skill.score));
    $('#skillGroups').append(...Object.entries(categories).map(([key, cat]) => h('div', { class: 'skill-group', data: { category: key } },
        h('h4', { class: 'skill-group-title', text: cat.name }),
        h('ul', { class: 'skill-list' },
            skillsForCategory(key).map(([id, skill]) => h('li', { class: 'skill', data: { skill: id } },
                h('span', { class: 'skill-name', text: skill.label || skill.name }),
                h('span', {
                    class: 'skill-track', role: 'meter', 'aria-label': skill.name,
                    'aria-valuemin': 0, 'aria-valuemax': max, 'aria-valuenow': skill.score
                },
                    h('span', { class: 'skill-fill', style: `background: ${cat.color}`, data: { width: (skill.score / max) * 100 } })
                )
            ))
        )
    )));
}

/** Balken wachsen beim ersten Sichtbarwerden (ohne Animation bei reduzierter Bewegung) */
function growSkills() {
    const fills = document.querySelectorAll('#skillGroups .skill-fill');
    const apply = () => fills.forEach((fill) => { fill.style.width = `${fill.dataset.width}%`; });
    if (reducedMotion.matches || !('IntersectionObserver' in window)) {
        apply();
        return;
    }
    const observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
            requestAnimationFrame(apply);
            observer.disconnect();
        }
    }, { threshold: 0.2 });
    observer.observe($('#skillGroups'));
}

function renderStatic() {
    renderHero();
    renderSidebar();

    $('#profil').append(...profile.intro.map((text) => h('p', { text })));
    renderSkills();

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

/** Desktop: Randspalten-Gruppen immer offen; Mobil: Akkordeons, standardmäßig zu */
function syncAccordions() {
    document.querySelectorAll('.side-group').forEach((group) => {
        group.open = desktopQuery.matches;
        group.querySelector('summary').tabIndex = desktopQuery.matches ? -1 : 0;
    });
}

// ==========================================================================
// Referenzen
// ==========================================================================

function projectCard(project) {
    const station = findStation(project.station);
    const open = state.openProjects.has(project.id);
    const detailsId = `details-${project.id}`;
    const details = [
        ['Ausgangslage', project.situation],
        ['Aufgaben', project.tasks],
        ['Ergebnis', project.result],
        ['Team', project.team]
    ].filter(([, value]) => value);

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
        details.length ? [
            h('button', {
                type: 'button', class: 'text-btn details-toggle', 'aria-expanded': String(open), 'aria-controls': detailsId,
                data: { action: 'toggle-details', project: project.id, focusKey: `details:${project.id}` }
            }, open ? 'Weniger anzeigen' : 'Details anzeigen'),
            h('dl', { class: 'card-details', id: detailsId, hidden: !open },
                details.map(([label, value]) => [h('dt', { text: label }), h('dd', { text: value })])
            )
        ] : null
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

    document.querySelectorAll('.sidebar .station').forEach((button) => {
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

function handleClick(event) {
    // Desktop: Randspalten-Gruppen sind keine Akkordeons
    if (event.target.closest('.side-summary') && desktopQuery.matches) {
        event.preventDefault();
        return;
    }

    const target = event.target.closest('[data-action]');
    if (!target) return;

    switch (target.dataset.action) {
        case 'pick-skill':
            setState({ skill: state.skill === target.dataset.skill ? null : target.dataset.skill });
            break;
        case 'pick-station':
            setState({ station: state.station === target.dataset.station ? null : target.dataset.station });
            break;
        case 'reset-filters':
            setState({ skill: null, station: null });
            $('#referenzenTitle').focus({ preventScroll: true });
            break;
        case 'toggle-details': {
            const openProjects = new Set(state.openProjects);
            const id = target.dataset.project;
            if (openProjects.has(id)) openProjects.delete(id);
            else openProjects.add(id);
            setState({ openProjects });
            break;
        }
        case 'toggle-list':
            toggleList(target);
            break;
    }
}

function init() {
    renderStatic();
    syncAccordions();
    desktopQuery.addEventListener('change', syncAccordions);
    document.addEventListener('click', handleClick);
    render();
    growSkills();
}

init();
