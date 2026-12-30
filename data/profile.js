// Profil- und Lebenslaufdaten: Profiltext, Kontakt, Werdegang, Zertifikate, Ausbildung, Eigene Projekte, Ausgleich, Footer.
// Datumsformat überall 'YYYY-MM'; to: null = laufend.
// Anzeigeformate (MM/JJJJ, seit MM/JJJJ, JJJJ – JJJJ) erzeugt js/app.js.

const profile = {
    name: 'Christoph Bröxkes',
    // Startseite: Zeilen unter dem Namen (Reihenfolge = Anzeige)
    roles: ['IT-Consultant', 'Economist', 'Teamplayer'],
    location: 'Frankfurt am Main',
    // Startseite: freigestelltes Porträt (transparenter Hintergrund, aus Portrait.jpg erzeugt)
    heroPhoto: 'portrait-freigestellt.webp',
    photo: 'Portrait.jpg',          // kleines Bild in der Kopfleiste
    cv: { href: 'CV_BroexkesC.pdf', download: 'CV_Christoph_Broexkes.pdf' },
    contact: {
        email: 'christoph.broexkes@yahoo.de',
        linkedin: 'https://www.linkedin.com/in/christoph-bröxkes-99820a202',
        github: 'https://github.com/cbrox94'
    },
    // „Über mich“: Strings = Absätze (der erste hervorgehoben), { heading, list } = Liste mit Haken
    intro: [
        'Business Analyst beim S Broker in Wiesbaden & studierter Ökonom (M.Sc. Economics, Nebenfach Informatik).',
        'Ich verbinde wirtschaftlich-strategisches Denken mit technischem Verständnis. Ich arbeite am liebsten dort, wo Fachbereich und IT zusammenkommen.',
        'Zuvor war ich IT Consultant bei der adesso SE und dort vor allem als Requirements Engineer und Product Owner in agilen Softwareprojekten und Digitalisierungsinitiativen tätig.',
        {
            heading: 'Meine Kernkompetenzen:',
            list: [
                'Anforderungen erheben, verstehen und in umsetzbare User Stories übersetzen',
                'Bindeglied zwischen Fachbereich, Entwicklung und Dienstleistern',
                'Prozesse modellieren, optimieren und digitalisieren',
                'Automatisierung mit Power Automate und KI',
                'Datenanalyse, Reporting und Dashboards'
            ]
        },
        'Wichtig ist mir außerdem gute Zusammenarbeit im Team. Ich baue gern (agile) Arbeitsweisen und Routinen in Teams auf. Ich bin überzeugt davon, dass klar definierte Verantwortlichkeiten und feste Routinen die Basis für ein gutes Miteinander sind.'
    ],
    // Werdegang (Zeitleiste, neueste zuerst; Klick öffnet ein Fenster mit Details).
    // stations: filterbar – projects[*].station verweist auf id; Reihenfolge = Anzeige.
    // Optional: summary (kurze Zeile in der Zeitleiste), positions (Stufen innerhalb der Station),
    // highlights (Stichpunkte im Fenster), student: true (erst nach Klick auf
    // „Studentische Tätigkeiten anzeigen“ sichtbar, bleibt filterbar).
    stations: [
        { id: 'sbroker', title: 'Business Analyst', org: 'S Broker AG & Co. KG', orgShort: 'S Broker', location: 'Wiesbaden', badge: 'S Broker', from: '2026-10', to: null,
            highlights: ['Anforderungsmanagement, Incidentmanagement, Testing', 'Konzeptentwicklung & Lösungsdesign', 'Lösungsarchitektur & Prozessoptimierung']},
        { id: 'adesso', title: 'IT Consultant', org: 'adesso SE', orgShort: 'adesso SE', location: 'Kiel', badge: 'adesso SE', from: '2023-07', to: '2026-09',
            summary: 'Requirements Engineer und Product Owner im Public Sector',
            positions: [
                { title: 'IT Consultant, Public Sector', from: '2025-03', to: '2026-09' },
                { title: 'Associate IT Consultant, Public Sector', from: '2023-07', to: '2025-03' }
            ],
            highlights: ['Requirements Engineering', 'Business Process Analysis & Modelling', 'Stakeholder Management', 'Workshop-Moderation'] },
        { id: 'dataport', title: 'Werkstudent Consulting Strategie & Innovation', org: 'Dataport AöR', orgShort: 'Dataport AöR', location: 'Kiel', badge: 'Dataport · Werkstudent', from: '2022-04', to: '2023-04', student: true,
            summary: 'Reporting und Nutzungsanalyse im PMO',
            highlights: ['Reporting für Lenkungsgruppe und Projektmanagement-Ausschuss', 'Sicherung der Datenqualität auf dem SharePoint', 'Analyse der Nutzerstatistiken des Serviceportals in Matomo Analytics'] }
    ],
    // Studentische Tätigkeiten ohne Referenzen (nicht filterbar), gleiche Felder wie stations;
    // stehen mit den student-Stationen in der aufklappbaren Liste
    studentJobs: [
        { id: 'dekra', title: 'Praktikum Strategisches Marketing', org: 'DEKRA SE', location: 'Stuttgart', from: '2020-04', to: '2020-07',
            summary: 'Markt- und Wettbewerbsanalyse',
            highlights: ['Mitarbeit bei Beobachtung und Analyse der Markt- und Wettbewerbssituation', 'Auswertung und Aufbereitung der Datensätze in MS Excel', 'Präsentationen für die Kommunikation der Ergebnisse'] },
        { id: 'cleverbridge', title: 'Werkstudent Payment Processing', org: 'Cleverbridge AG', location: 'Köln', from: '2016-03', to: '2018-05',
            summary: 'E-Commerce & Softwarevertrieb',
            highlights: ['Prozessoptimierung in der Abteilung Payment Processing', 'Verantwortlich für den Mahnprozess'] }
    ],
    // Ausbildung (Zeitleiste wie Werdegang; Klick öffnet ein Fenster mit highlights)
    education: [
        { id: 'msc', degree: 'M.Sc. Economics', school: 'Christian-Albrechts-Universität zu Kiel', schoolShort: 'CAU Kiel', location: 'Kiel', from: '2020-10', to: '2023-07',
            summary: 'Schwerpunkt Statistik & Ökonometrie, Nebenfach Informatik',
            highlights: ['Nebenfach Informatik', 'Wahlmodule und Schwerpunkt im Bereich Statistik und Ökonometrie', 'Masterarbeit: „Old problem, new methods: applying machine learning techniques for German inflation forecasting in a data rich environment“'] },
        { id: 'bsc', degree: 'B.Sc. Economics', school: 'Universität zu Köln', schoolShort: 'Universität zu Köln', location: 'Köln', from: '2016-04', to: '2019-09',
            summary: 'Behavioral Economics, Game & Decision Theory',
            highlights: ['Schwerpunkt Behavioral Economics, Game & Decision Theory', 'Auslandssemester an der Universität Zagreb, Kroatien (WiSe 2018/19)'] }
    ],
    certificates: [
        { name: 'IREB Certified Professional for Requirements Engineering (FL)', shortName: 'IREB CPRE Foundation Level', issuer: 'IREB', date: '2024-04' },
        { name: 'Professional Scrum Master I', shortName: 'Professional Scrum Master I', issuer: 'Scrum.org', date: '2024-02' },
        { name: 'Professional Scrum Product Owner I', shortName: 'Professional Scrum Product Owner I', issuer: 'Scrum.org', date: '2024-02' },
        { name: 'Python for Data Science and Machine Learning Bootcamp', shortName: 'Python for Data Science & ML', issuer: 'Udemy', date: '2025-04' }
    ],
    trainings: [
        { name: 'GenAI Fundamentals for Project Work', provider: 'adesso', date: '2025-11' },
        { name: 'Power BI Masterclass', provider: 'Udemy', date: '2025-10' },
        { name: 'Generative AI: Prompt Engineering Basics', provider: 'IBM / Coursera', date: '2024-11' },
        { name: 'Business Process Model and Notation (BPMN)', provider: 'adesso', date: '2024-04' },
        { name: 'Grundlagen Requirements Engineering nach IREB-Standard', provider: 'adesso', date: '2024-01' },
        { name: 'Agile Basics', provider: 'adesso', date: '2023-11' },
        { name: 'Public Branchenschulung', provider: 'adesso', date: '2023-09' }
    ],
    // description: Zeile in der Liste; details (optional): Absätze im Fenster; link (optional): Code/Website
    sideProjects: [
        { id: 'handball', title: 'Handball-Spielbericht-Generator', description: 'Ein KI-gestützter Spielbericht-Generator für den Handball: Er holt die Spieldaten automatisch über die Sportdata-API von handball.net und erstellt daraus Berichte für Instagram, WhatsApp und die Vereinswebsite.', details: ['Nach jedem Spiel einen Bericht zu schreiben kostet Zeit, und oft braucht man ihn in mehreren Fassungen. Dieses Tool nimmt einem die Arbeit ab: Es ruft die offiziellen Spieldaten über die Sportdata-API von handball.net ab und lässt daraus per KI passende Texte erstellen, als kurzen Instagram-Post, als kompakte WhatsApp-Nachricht oder als ausführlichen Spielbericht. Die erste Version lief noch über das Auslesen von PDFs mit einem Streamlit-Frontend. Inzwischen habe ich das Tool von Grund auf neu aufgebaut, damit es robuster läuft und sich leichter erweitern lässt. Als Nächstes kommen unter anderem automatische Gegneranalysen.'], tech: ['Python', 'Streamlit', 'KI/LLMs'] },
        { id: 'immobilien', title: 'Immobilien-Wirtschaftlichkeitsanalyse', tech: ['Python', 'Streamlit', 'pandas'],
            details: [
                'Streamlit-App für private Immobilien investoren: rechnet Finanzierung (Zins und Tilgung), monatliche Deckung und steuerliche Effekte einer Immobilie durch.',
                'Die Berechnungslogik ist von der Oberfläche getrennt und mit Unit-Tests abgesichert. Code-Review, Umsetzung und Tests laufen als Agenten-Pipeline mit Claude Code.'
            ],
            link: { href: 'https://github.com/cbrox94/Immobilienrechner', text: 'Code auf GitHub' } },
        { id: 'website', title: 'Diese Website', description: 'Statische Portfolio-Seite mit filterbaren Projekt-Referenzen, agentisch mit Claude Code entwickelt', tech: ['HTML', 'CSS', 'JavaScript', 'Git', 'Playwright'],
            details: [
                'Statische Seite ohne Framework und ohne Build-Schritt, veröffentlicht über GitHub Pages. Inhalte liegen getrennt vom Code in eigenen Datendateien.',
                'Automatisch geprüft mit Playwright-Tests für Desktop und Mobil sowie HTML-Lint – bei jedem Pull Request als GitHub Action.',
                'Agentisch mit Claude Code entwickelt: Änderungen entstehen als Auftrag in natürlicher Sprache und gehen per Pull Request live.'
            ],
            link: { href: 'https://github.com/cbrox94/meinInternetauftritt', text: 'Code auf GitHub' } },
         { id: 'homelab', title: 'Home Lab', description: 'Raspberry-Pi-Server mit Docker-Containern', tech: ['Docker', 'Linux'] },
    ],
    // Ausgleich: Emoji + Name (Emoji nur Dekoration, wird von Screenreadern übersprungen)
    hobbies: [
        { name: 'Handball', emoji: '🤾' },
        { name: 'Fitnesstraining', emoji: '🏋️' },
        { name: 'Segeln', emoji: '⛵' },
        { name: 'Surfen', emoji: '🏄' },
        { name: 'Wandern', emoji: '🥾' }
    ],
    footer: '© 2026 Christoph Bröxkes | IT Consultant'
};
