// Füllt die Druckvorlage lebenslauf.html aus den Website-Daten (data/*.js)

const fill = (id, ...nodes) => document.getElementById(id).append(...nodes.flat(Infinity).filter(Boolean));
const newestFirst = (list, key = 'from') => [...list].sort((a, b) => b[key].localeCompare(a[key]));
const bullets = (items) => (items && items.length ? h('ul', {}, items.map((text) => h('li', { text }))) : null);

/** Zeile der Tabelle: links Zeitraum, rechts Titel, Unterzeile und Inhalt */
function row(date, title, sub, ...content) {
    return h('div', { class: 'cv-row' },
        h('p', { class: 'cv-date', text: date }),
        h('div', {}, h('h3', { text: title }), sub ? h('p', { class: 'cv-sub', text: sub }) : null, content)
    );
}

function jobRow(job) {
    const positions = (job.positions || []).map((p) => `${p.title} (${formatRange(p.from, p.to)})`);
    return row(formatRange(job.from, job.to), job.title, `${job.org}, ${job.location}`,
        positions.map((text) => h('p', { class: 'cv-position', text })), bullets(job.highlights));
}

const link = (href, text) => h('a', { href, text });

const { contact } = profile;
fill('cvHead',
    h('img', { src: profile.photo, alt: `Porträt ${profile.name}` }),
    h('h1', { text: profile.name }),
    h('p', { class: 'cv-roles', text: 'Lebenslauf' }),
    h('p', { class: 'cv-contact' },
        h('span', { text: profile.location }),
        link(`mailto:${contact.email}`, contact.email),
        link(contact.linkedin, 'LinkedIn'),
        link(contact.github, 'GitHub'),
        link('https://cbrox94.github.io/meinInternetauftritt/', 'Website')
    )
);

// Profil: Absätze vor der Liste + Kernkompetenzen (ohne den Schlussabsatz der Website)
const listIndex = profile.intro.findIndex((entry) => typeof entry !== 'string');
const core = profile.intro[listIndex];
fill('cvProfile',
    profile.intro.slice(0, listIndex).map((text) => h('p', { text })),
    h('h3', { text: core.heading }), bullets(core.list));

fill('cvJobs', newestFirst(profile.stations.filter((s) => !s.student)).map(jobRow));
fill('cvStudentJobs', newestFirst([...profile.stations.filter((s) => s.student), ...profile.studentJobs]).map(jobRow));

fill('cvProjects', newestFirst(projects).map((p) => row(formatRange(p.from, p.to), p.title,
    `${p.role} · ${profile.stations.find((s) => s.id === p.station).orgShort}`, h('p', { text: p.summary }))));

fill('cvEducation', newestFirst(profile.education).map((e) => row(formatRange(e.from, e.to), e.degree, e.school, bullets(e.highlights))));

fill('cvSkills', Object.entries(categories).map(([key, category]) => h('div', { class: 'cv-row' },
    h('p', { class: 'cv-label', text: category.name }),
    h('p', { text: Object.values(skillsData).filter((s) => s.category === key)
        .sort((a, b) => b.score - a.score).map((s) => s.name).join(' · ') })
)));

const dated = (list, issuer) => newestFirst(list, 'date').map((entry) => h('div', { class: 'cv-row cv-row-slim' },
    h('p', { class: 'cv-date', text: formatMonth(entry.date) }), h('p', { text: `${entry.name} (${entry[issuer]})` })));
fill('cvCertificates', dated(profile.certificates, 'issuer'));
fill('cvTrainings', dated(profile.trainings, 'provider'));
