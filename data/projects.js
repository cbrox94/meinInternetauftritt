// Referenzen (Projekte). Vertraulich: Kunden/Projekte anonymisiert beschreiben
// (Branche, keine Namen, keine internen Systeme).
// - station: id aus profile.stations
// - skills: Keys aus skillsData (data/skills.js) – daraus berechnen sich alle Zähler und Filter
// - Datumsformat 'YYYY-MM'; to: null = laufend
// - situation, tasks, result, team sind optional (leere Felder werden nicht angezeigt);
//   Text oder Liste ['Absatz 1', 'Absatz 2']; Markierungen: **fett**, *kursiv*, __unterstrichen__

const projects = [
    {
        id: 'register-as-a-service',
        station: 'adesso',
        title: 'Online-Register-Plattform als Register-as-a-Service für die öffentliche Verwaltung',
        from: '2026-06', to: '2026-09',
        context: 'Öffentliche Verwaltung, zwei Landesbehörden',
        role: 'Requirements Engineering & Teilprojektleitung',
        summary: 'Mit dem Registermodernisierungsgesetz (RegMoG) wurde der Auftrag erteilt, die Registerlandschaft in Deutschland zu modernisieren. Hier setzt adesso SE mit der Online-Register-Plattform (ORP) an: Sie ist eine offene, wiederverwendbare Architektur- und Softwarebasis, die den Aufbau und Betrieb moderner Register vereinfacht und beschleunigt.',
        situation: [
            'Das Ziel der Online-Register-Plattform besteht darin, digitale Services für Bürgerinnen, Bürger, Behörden und Institutionen effizient, nachnutzbar und sicher zu gestalten. Die Plattform adressiert die Herausforderung, dass bestehende Register auf unterschiedlichsten Technologien basieren – von Excel und Access bis hin zu komplexen Fachverfahren – und löst diese durch einen generischen, konfigurationsgetriebenen Ansatz ohne individuelle Neuentwicklung.',
            'Kern der Lösung ist ein Metamodell aus Tenant, Registry, Schema und Record: Fachliche Register werden nicht als starre Softwaremodelle implementiert, sondern über konfigurierbare Strukturen und JSON-Schema-basierte Felddefinitionen beschrieben. Dies ermöglicht die flexible Abbildung verschiedenster Registertypen innerhalb einer einzigen Plattform – mit spezifischen Regeln, Prozessen und Datenmodellen je Register. Ergänzt wird dies durch eine konsequente Versionierung und Historisierung aller Datenstände sowie einen revisionssicheren Audit-Log mit kryptografischer Hash-Kette für eine manipulationssichere Protokollierung aller Änderungen.',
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
        id: 'foerderverfahren',
        station: 'adesso',
        title: 'Digitales Fachverfahren für die EU-Förderabwicklung',
        from: '2023-07', to: '2026-04',
        context: 'Öffentliche Verwaltung, Agrar- und Umweltförderung mehrerer Länder',
        role: 'Requirements Engineer & Business Analyst',
        summary: 'Die papierbasierte Antragsbearbeitung EU-geförderter Investitionsmaßnahmen durch ein agil entwickeltes Fachverfahren abgelöst – das Berechnungsmodell für ein Förderverfahren von Grund auf aufgebaut, heute live.',
        situation: 'Anträge auf EU-geförderte Investitionsmaßnahmen im Bereich eines Landwirtschafts- und Umweltministeriums (zuständig für drei Länder) wurden papierbasiert bearbeitet. Ziel war eine Datenplattform für Antrags- und Finanzdaten mit E-Akte und Anbindung einer Online-Antragstellung. Entwickelt wurde agil gemeinsam mit Kammern und Landesbetrieben; den Betrieb übernimmt anschließend ein Landesbetrieb.',
        tasks: 'Anforderungen erheben, analysieren und für die Entwicklung aufbereiten; Fachprozesse in BPMN modellieren; Abstimmung mit Fachstakeholdern und Entwicklungsteam; Moderation von Fachworkshops; Oberflächenentwürfe als Mockups. Schwerpunkt: Konzeption und Aufbau des Berechnungsmodells für ein spezifisches Förderverfahren.',
        result: 'Das Fachverfahren ist in Produktion. Das von Grund auf aufgebaute Berechnungsmodell ist live und wird in der Antragsbearbeitung eingesetzt.',
        team: 'Agiles Team; Spring Boot, Kotlin, Angular; Schnittstellen u. a. für Anmeldung (OAuth), Stammdaten, Zahlungsverkehr und Druck',
        skills: ['anforderungsmanagement', 'stakeholder', 'workshop', 'bpmn', 'jira', 'confluence']
    },
    {
        id: 'ki-pilotprojekte',
        station: 'adesso',
        title: 'KI-Pilotprojekte in der Verwaltung: Partnerauswahl und Steuerung',
        from: '2024-06', to: '2026-09',
        context: 'Öffentliche Verwaltung, IT-Dienstleister mehrerer Länder',
        role: 'PMO & Requirements Engineer',
        summary: 'Behörden bei der Auswahl von Umsetzungspartnern für KI-Pilotprojekte unterstützt – von der Leistungsbeschreibung über die Marktsondierung bis zur Angebotsbewertung.',
        situation: 'Über einen Rahmenvertrag sollen KI-Pilotprojekte in verschiedenen Verwaltungsbereichen umgesetzt werden, um Effizienz und Digitalisierung der öffentlichen Verwaltung voranzubringen. adesso vermittelt dafür geeignete Umsetzungspartner. Dabei müssen die Anforderungen und Erwartungen mehrerer Behörden sowie technische und rechtliche Rahmenbedingungen zusammengebracht werden.',
        tasks: 'Mitarbeit an Leistungsbeschreibungen; Marktsondierung nach potenziellen Umsetzungspartnern; Einholen und systematisches Bewerten von Angeboten; Unterstützung der Behörden bei der Entscheidung für den geeignetsten Partner; Anforderungs- und Stakeholdermanagement über die beteiligten Behörden hinweg.',
        result: 'Diverse KI-Projekte erfolgreich vermittelt und in die Umsetzung gebracht.',
        team: 'Kleines Beratungsmandat mit 1–2 Beratern für die einzelnen Abrufe',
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
        tasks: 'Power-BI-Dashboard mit allen relevanten KPIs aufgebaut: Umsatz, Anzahl der Abrufe, Netzwerkpflege und Status, welcher Abruf sich in welcher Phase befindet. Darauf aufbauend eine wöchentliche Reporting-Mail an den Endkunden als Power-Automate-Flow umgesetzt – mit fälligen und bald fälligen Rechnungen sowie dem Phasenstand aller Abrufe. Ein weiterer Flow erinnert interne Projektleitende wöchentlich an anstehende Deadlines und an fehlende Angaben in der Datenbasis (MS Lists / Excel). Zusätzlich ein Flow, der alle Mails im PMO-Postfach regelbasiert oder mittels KI kategorisiert und je nach Kategorie automatisch weiterverarbeitet.',
        result: 'Zentrale KPI-Sicht für die Steuerung, wöchentliche Berichte für Endkunde und Projektleitende ohne manuellen Aufwand und ein Postfach, dessen Eingänge automatisch sortiert und teilweise direkt bearbeitet werden.',
        team: 'PMO des Rahmenvertrags; Datenbasis in MS Lists und Excel',
        skills: ['reporting', 'powerbi', 'prozessauto', 'prompt']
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
        team: 'PMO-Kompetenzteam Reporting',
        skills: ['reporting', 'matomo', 'sharepoint']
    }
];
