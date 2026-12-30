// Referenzen (Projekte). Vertraulich: Kunden/Projekte anonymisiert beschreiben
// (Branche, keine Namen, keine internen Systeme).
// - station: id aus profile.stations
// - skills: Keys aus skillsData (data/skills.js) – daraus berechnen sich alle Zähler und Filter
// - Datumsformat 'YYYY-MM'; to: null = laufend
// - situation, tasks, result sind optional (leere Felder werden nicht angezeigt);
//   Text oder Liste ['Absatz 1', { list: ['Punkt 1', 'Punkt 2'] }]; Markierungen: **fett**, *kursiv*, __unterstrichen__

const projects = [
    {
        id: 'online-register-plattform',
        station: 'adesso',
        title: 'Registermodernisierung: Online-Register-Plattform (ORP)',
        from: '2026-06', to: '2026-09',
        context: 'Öffentliche Verwaltung, zwei Landesbehörden',
        role: 'Requirements Engineering & Teilprojektleitung',
        summary: 'Mit dem Registermodernisierungsgesetz (RegMoG) wurde der Auftrag erteilt, die Registerlandschaft in Deutschland zu modernisieren. Hier setzt adesso SE mit der Online-Register-Plattform (ORP) an: Sie ist eine offene, wiederverwendbare Architektur- und Softwarebasis, die den Aufbau und Betrieb moderner Register vereinfacht und beschleunigt.',
        situation: [
            'Die Plattform adressiert die Herausforderung, dass bestehende Register auf unterschiedlichsten Technologien basieren – von Excel und Access bis hin zu komplexen Fachverfahren – und löst diese durch einen generischen, konfigurationsgetriebenen Ansatz ohne individuelle Neuentwicklung.',
            'Kern der Lösung ist ein Metamodell aus Tenant, Registry, Schema und Record: Fachliche Register werden über konfigurierbare Strukturen und JSON-Schema-basierte Felddefinitionen beschrieben. Dies ermöglicht die flexible Abbildung verschiedenster Registertypen innerhalb einer einzigen Plattform. Ergänzt durch eine konsequente Versionierung und Historisierung aller Datenstände sowie einen revisionssicheren Audit-Log für eine manipulationssichere Protokollierung aller Änderungen.',
            'Strategisch positioniert sich die Lösung als technische Basis für die zentral finanzierten Anschlussvorhaben (zfAV) im Rahmen des IT-Planungsrats und wird dort als Register-as-a-Service (RaaS) eingesetzt. Register werden konsequent nach dem RaaS-Prinzip umgesetzt – mit klarer Entkopplung von Fachverfahren und Registerhaltung –, sodass die Datenhaltung als eigenständiger, wiederverwendbarer Dienst bereitgestellt wird, an den unterschiedliche Fachverfahren standardisiert andocken. Über die Anbindung an das National-Once-Only-Technical-System (NOOTS) wird die Plattform Teil der föderalen Datenaustauschinfrastruktur und ermöglicht den registerübergreifenden, Once-Only-konformen Abruf von Nachweisen.',
            'Die Lösung basiert auf offenen Standards (Quarkus, PostgreSQL, OpenSearch, OIDC/JWT) und verkürzt durch ein Register-Baukastenprinzip die Implementierungszeiten erheblich – als skalierbare, zukunftssichere Grundlage für die schrittweise Anbindung weiterer Register und Behörden der öffentlichen Verwaltung über die zfAV.',
            'Entwickelt wurde die Plattform nach adSCAILE, dem Vorgehensmodell von adesso für agentenbasierte Softwareentwicklung: KI-Agenten übernehmen die Implementierung, das Team steuert über präzise Anforderungen, Architekturvorgaben und Qualitätssicherung.'
        ],
        tasks: [
            'Beratung und Begleitung zweier öffentlicher Auftraggeber bei der Migration ihrer bestehenden Register auf die Online-Register-Plattform. Einerseits eine Landesbehörde aus dem Sozialbereich mit einem Fachregister für besonders schützenswerte personenbezogene Daten und andererseits eine Großstadtverwaltung mit einem zentralen Bürgerregister. adesso war als Softwarelieferant am Projekt beteiligt und stellte die Online-Register-Plattform bereit.',
            'Doppelrolle aus Teilprojektleitung und Requirements Engineering, als Bindeglied zwischen Auftraggebern und Entwicklungsteam. Dazu gehörte die enge Begleitung der Migration und parallel die Weiterentwicklung der Plattform anhand der Anforderungen aus der Praxis.',
            'Ein weiterer Schwerpunkt war die Abstimmung mit den bestehenden Fachverfahren. Nach dem Register-as-a-Service-Prinzip erheben die Fachverfahren weiterhin die Daten, gespeichert werden sie künftig in der ORP. Leitung der Abstimmungen zur sauberen Definition dieser Trennung: Verantwortung für die Daten, Schnittstellen für den Austausch und Zusammenspiel der Prozesse.',
            'Erhebung der fachlichen Anforderungen beider Register in Workshops und durch Analyse der bestehenden Datenstrukturen und Prozesse. Modellierung der Prozesse in BPMN und Dokumentation der Ergebnisse in Confluence. Danach Unterscheidung zwischen Anforderungen, die sich per Konfiguration der Plattform abbilden lassen (Registerstrukturen, Schemata, Felddefinitionen), und solchen, die eine Weiterentwicklung der Software erfordern.',
            'Für die Weiterentwicklung Ableitung von User Stories in Jira und deren Priorisierung gemeinsam mit dem Entwicklungsteam. Zentrale Themen waren Rollen und Berechtigungen, Datenschutz, die Nachvollziehbarkeit von Änderungen und die Übernahme der Altdaten.',
            'Die Erkenntnisse aus beiden Migrationen sind so direkt in die Plattform eingeflossen und stehen künftigen Registern zur Verfügung.'
        ],
        skills: ['anforderungsmanagement', 'stakeholder', 'workshop', 'prompt', 'jira', 'confluence']
    },
    {
        id: 'eu-foerderabwicklung',
        station: 'adesso',
        title: 'Digitales Fachverfahren für die EU-Förderabwicklung',
        from: '2023-07', to: '2026-04',
        context: 'Öffentliche Verwaltung, Agrar- und Umweltförderung mehrerer Länder',
        role: 'Requirements Engineer & Business Analyst',
        summary: 'Die Bearbeitung EU-geförderter Investitionsmaßnahmen auf Basis von Papier, Excel und Access schrittweise durch ein agil entwickeltes Fachverfahren abgelöst – eine Fördermaßnahme von der Konzeption bis zur Umsetzung begleitet, heute live.',
        situation: [
            'Anträge auf EU-geförderte Investitionsmaßnahmen im Bereich eines Landwirtschafts- und Umweltministeriums (zuständig für drei Länder) wurden papierbasiert oder in Excel- und Access-Lösungen bearbeitet.',
            'Ziel war eine Software für die einheitliche Bearbeitung von Förderanträgen: mit revisionssicherer Verwaltungskontrolle, Berechnung der Fördersumme, Erstellung von Bewilligungsbescheiden und Auszahlungsmitteilungen sowie Anbindung von E-Akte und Online-Antragstellung.',
            'Entwickelt wurde agil gemeinsam mit Kammern und Landesbetrieben als Auftraggebern; den Betrieb übernimmt anschließend ein Landesbetrieb. Technisch basiert das Fachverfahren auf Spring Boot, Kotlin und Angular, mit Schnittstellen unter anderem für Anmeldung (OAuth), Stammdaten, Zahlungsverkehr und Druck.'
        ],
        tasks: [
            'Erhebung und Analyse der Anforderungen sowie deren Aufbereitung für die Entwicklung. Dazu gehörten die Modellierung der Fachprozesse in BPMN, die Moderation von Workshops, die Erstellung von Mockups in Balsamiq und die laufende Abstimmung mit Fachstakeholdern und Entwicklungsteam.',
            '**Persönlicher Schwerpunkt:** Aufbau einer Fördermaßnahme von der Konzeption bis zur Umsetzung. Ende-zu-Ende-Digitalisierung von der Online-Antragstellung über die Verwaltungskontrolle und die Berechnung der Fördersumme bis zu Bescheiderstellung und Auszahlung.'
        ],
        result: [
            'Das Fachverfahren ist in Produktion und löst die bisherige Bearbeitung mit Papier, Excel und Access schrittweise ab:',
            { list: [
                '**Durchgängig digital:** Die von mir begleitete Fördermaßnahme läuft Ende-zu-Ende im System, vom Online-Antrag bis zur Auszahlung',
                '**Automatisierte Berechnung:** Das von Grund auf aufgebaute Berechnungsmodell ermittelt die Fördersumme und wird in der Antragsbearbeitung eingesetzt',
                '**Revisionssichere Prüfung:** Die Verwaltungskontrolle wird einheitlich und nachvollziehbar im System dokumentiert',
                '**Bescheide aus einem Guss:** Bewilligungsbescheide und Auszahlungsmitteilungen werden direkt im Fachverfahren erstellt'
            ] }
        ],
        skills: ['anforderungsmanagement', 'stakeholder', 'workshop', 'bpmn', 'balsamiq', 'jira', 'confluence']
    },
    {
        id: 'rahmenvertrag-ki-projekte',
        station: 'adesso',
        title: 'Rahmenvertrag für KI-Projekte: Vermittlung von Umsetzungspartnern',
        from: '2024-06', to: '2026-09',
        context: 'Öffentliche Verwaltung, IT-Dienstleister mehrerer Länder',
        role: 'IT-Beratung & Business Analyse',
        summary: 'Behörden bei der Auswahl von Umsetzungspartnern für KI-Projekte unterstützt – von der Leistungsbeschreibung über Marktsondierung und Angebotsbewertung bis zur Beauftragung.',
        situation: [
            'Behörden, die KI in ihre Prozesse integrieren wollen, finden über den Rahmenvertrag geeignete Umsetzungspartner. adesso übernimmt dabei die Rolle des Vermittlers und beauftragt die Dienstleister.',
            'Zunächst werden Anforderungen und Erwartungen mit dem Auftraggeber abgestimmt und die Leistungsbeschreibung finalisiert. In der Marktsondierung holt adesso Angebote potenziell geeigneter Dienstleister ein und unterstützt anschließend bei Bewertung und Entscheidung. Schließlich übernimmt adesso auch die Beauftragung der Dienstleister.'
        ],
        tasks: [
            'Begleitung der Behörden durch den gesamten Prozess, von der Anforderungsklärung bis zur Beauftragung. Am Anfang stand die gemeinsame Schärfung des Vorhabens: Anforderungen und Erwartungen aufnehmen, offene Punkte klären und die Leistungsbeschreibung so finalisieren, dass Dienstleister darauf ein belastbares Angebot abgeben können.',
            'Auf dieser Grundlage folgten die Marktsondierung nach passenden Umsetzungspartnern und das Einholen der Angebote. Für den Vergleich wurde eine Bewertungsmatrix erstellt und die Angebote damit systematisch und nachvollziehbar bewertet. So hatten die Behörden eine fundierte Grundlage, um sich für den geeignetsten Partner zu entscheiden.',
            'Übernahme der Vertragserstellung und der Beauftragung der Dienstleister nach der finalen Entscheidung. Über alle Phasen hinweg gehörte das Anforderungs- und Stakeholdermanagement zwischen Behörden und Dienstleistern dazu.'
        ],
        result: [
            'Mehrere KI-Projekte erfolgreich auf Pilotbasis vermittelt, unter anderem für:',
            { list: [
                '**Umweltbehörde:** KI-gestützte Erhebung und Aufbereitung des Umsetzungsstands der 17 globalen Nachhaltigkeitsziele (Sustainable Development Goals, SDGs) – als Grundlage für eine Nachhaltigkeitsstrategie des Landes',
                '**Bildungsbehörde:** KI-Unterstützung bei der Korrektur landesweiter Lernstandserhebungen',
                '**Baubehörde:** KI-Auswertung von Luftbildern auf Verdacht auf Blindgänger aus dem Zweiten Weltkrieg, bevor Bauanträge genehmigt werden'
            ] }
        ],
        skills: ['anforderungsmanagement', 'stakeholder', 'workshop']
    },
    {
        id: 'pmo-reporting-automatisierung',
        station: 'adesso',
        title: 'PMO-Reporting und Automatisierung mit Power BI und Power Automate',
        from: '2024-06', to: '2026-09',
        context: 'Öffentliche Verwaltung, Rahmenvertrag für KI-Projekte',
        role: 'PMO-Unterstützung',
        summary: 'Das PMO eines Rahmenvertrags mit einem KPI-Dashboard, automatisierten Wochenberichten und einer KI-gestützten Postfachverarbeitung entlastet.',
        situation: 'Im Rahmenvertrag laufen zahlreiche Abrufe parallel durch unterschiedliche Phasen. Das PMO braucht einen aktuellen Überblick über Kennzahlen, Abrufe, Fristen und Rechnungen – für die interne Steuerung ebenso wie für den Endkunden. Wiederkehrende Kommunikation und Datenpflege sollten möglichst automatisch laufen.',
        tasks: [
            'Aufbau und Pflege eines **Power-BI-Dashboards**, das alle relevanten KPIs des Rahmenvertrags an einer Stelle bündelt: Umsatz, Anzahl der Abrufe, Netzwerkpflege und den Status, welcher Abruf sich in welcher Phase befindet.',
            'Darauf aufbauend Automatisierung der wöchentlichen Kommunikation mit **Power Automate**. Ein Flow versendet eine Reporting-Mail an den Hauptvertragspartner und informiert über fällige und bald fällige Rechnungen, anstehende Deadlines für Zulieferungen und Bestätigungen sowie den aktuellen Status aller laufenden Abrufe. Ein weiterer Flow erinnert interne Projektleitende wöchentlich an anstehende Deadlines und an fehlende Angaben in der Datenbasis (MS Lists / Excel).',
            'Zusätzlich Entwicklung eines Flows zur **KI-gestützten Postfachverarbeitung**: Eingehende Mails im PMO-Postfach werden zunächst regelbasiert kategorisiert. Greift keine Regel, übernimmt eine KI die Zuordnung. Je nach Kategorie folgt die passende Weiterverarbeitung. Bei eingehenden Rechnungen werden beispielsweise Fristen und Beträge automatisch extrahiert und in die Datenbasis eingepflegt, die Rechnung selbst wird in SharePoint abgelegt.'
        ],
        result: [
            'Das PMO wurde von wiederkehrenden Aufgaben entlastet und arbeitet auf einer einheitlichen Datenbasis:',
            { list: [
                '**Transparenz:** zentrale Sicht auf Kennzahlen, Abrufe und Phasen für die Steuerung des Rahmenvertrags',
                '**Automatisches Reporting:** wöchentlicher Bericht an den Hauptvertragspartner ohne manuellen Aufwand',
                '**Verlässliche Fristen:** regelmäßige Erinnerungen an Deadlines und fehlende Angaben für alle Projektleitenden',
                '**Entlastetes Postfach:** Mails werden automatisch kategorisiert und je nach Kategorie direkt weiterverarbeitet',
                '**Weniger Handarbeit bei Rechnungen:** Fristen und Beträge werden automatisch erfasst, Rechnungen strukturiert abgelegt'
            ] }
        ],
        skills: ['powerautomate', 'powerbi', 'kiautomation', 'prozessauto', 'reporting', 'excel', 'sharepoint', 'mslists', 'prompt']
    },
    {
        id: 'ozg-reporting-nutzungsanalyse',
        station: 'dataport',
        title: 'Reporting und Nutzungsanalyse in der OZG-Umsetzung',
        from: '2022-04', to: '2023-04',
        context: 'Öffentliche Verwaltung, OZG-Umsetzung für vier Länder',
        role: 'Werkstudent im PMO (Kompetenzteam Reporting)',
        summary: 'Das PMO eines Programms zur OZG-Umsetzung mit Fortschrittsreports für Management-Gremien unterstützt und Online-Dienste für die Nutzungsanalyse an Matomo angebunden.',
        situation: 'Das Programm bündelte die Umsetzung des Onlinezugangsgesetzes für vier Länder; bis Ende 2023 entstanden mehr als 450 Online-Dienste aus acht Themenfeldern. Steuerung und Gremien brauchten einen verlässlichen Überblick über den Fortschritt – und Erkenntnisse darüber, wie die Dienste tatsächlich genutzt werden.',
        tasks: 'Mitarbeit im Kompetenzteam Reporting des PMO; Fortschrittsreports für Gremien auf Managementebene; Evaluierung und Sicherung der Datenqualität auf SharePoint; Anbindung verschiedener Online-Dienste an Matomo Analytics und Auswertung des Nutzerverhaltens.',
        result: 'Für die angebundenen Online-Dienste wurde messbar, wie oft sie aufgerufen werden, wie lange Nutzende im Durchschnitt auf den einzelnen Seiten der Antragsstrecken verweilen und wie oft – und an welcher Stelle der Antragsstrecke genau – sie den Antrag vorzeitig abbrechen.',
        skills: ['reporting', 'matomo', 'excel', 'sharepoint', 'mslists']
    }
];
