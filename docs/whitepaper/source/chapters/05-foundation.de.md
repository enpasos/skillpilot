## Die Grundlage: geprüfte Lernziele und passende Materialien {#sec:foundation}

Geschützte Daten und nachvollziehbarer Fortschritt sind eine Seite des Vertrauens. Ebenso entscheidend ist die Qualität der Ziele, auf denen der Lernweg aufbaut. Dieser Abschnitt zeigt den erreichten Prüfstand, die Rolle menschlicher Erprobung und den geplanten Ausbau um zusätzliche Materialien.

### Aktueller Schwerpunkt: Gymnasium Deutschland {#sec:gymnasium-focus}

Der aktuelle Entwicklungs- und Inhaltsschwerpunkt von SkillPilot liegt auf dem **Gymnasium in Deutschland – für alle 16 Bundesländer**. Der gemeinsame Einstieg „Gymnasium (DE)“ erschließt fachliche Skill-Graphen über länderspezifische Zuordnungen und Ansichten. Gemeinsame Kompetenzen werden dabei fachlich gebündelt; Unterschiede der Landeslehrpläne, Schulstufen und Kursprofile bleiben berücksichtigt. Gemeinsame Lernziele werden dadurch einmal gepflegt statt für jedes Bundesland erneut; fachliche Verbesserungen können allen darauf aufbauenden Ländersichten zugutekommen.

**Mathematik, Physik, Chemie, Biologie und Wirtschaftswissenschaften haben M7 erreicht.** Die maschinelle Qualitätssicherung ist für die jeweils aktuelle fachliche Zielmenge abgeschlossen. Alle fünf sind als gemeinsame Fachcurricula mit Bundesland-Zuordnungen angelegt. Weitere Gymnasialfächer haben unterschiedliche Ausbaustände und werden schrittweise weiterentwickelt.

Umfang und Qualität werden je Fach, Jahrgangsstufe und Bundesland ausgewiesen. Der jeweils aktuelle fachliche Umfang und die Qualitätsnachweise des konkret gewählten Bereichs sind im [Curriculum-Verzeichnis](https://skillpilot.com/curricula) und im generierten Qualitätsstatus ausgewiesen.

Die maschinenlesbaren Reifegrade **M0 bis M7** bewerten unter anderem Graphintegrität, Bundesland-Abdeckung, Routendeckung, prüfungsfähige Aufgaben und Memory-Card-Traceability. Ein Reifegrad gilt immer nur für den exakt benannten Umfang und Inhaltsstand. Gleiche Reifegrade können deshalb mit unterschiedlich breitem fachlichem Ausbau einhergehen.

**M7 ist der vollständig abgeschlossene maschinelle QS-Stand, keine menschliche Freigabe.** Zusätzlich zum weiterhin erfüllten M6 muss jedes aktuelle fachliche Einzelziel (`curricularAtomic`) alle fünf Prüfgates erfüllen:

- **D – Beschreibungen:** Zwei unabhängige Reviews mit geklärten Entscheidungen.
- **P – Verständnisprofile:** Geprüfte Anforderungen daran, woran Verständnis eines Ziels erkennbar ist. Dies ist Curriculum-QS, keine nachträgliche Prüfung einzelner Chatantworten.
- **A – Atomizität:** Eine fachlich begründete Abgrenzung als einzelnes Lernziel.
- **M – Memory:** Eine begründete Entscheidung, ob und welche Merkinhalte nötig sind.
- **V – Visualisierungen:** Eine fachliche KI-Bildprüfung am aktuellen Bild mit gültigen Inhaltsbindungen oder eine ausdrücklich zulässige fachliche Ausnahme.

Maßgeblich ist die **Schnittmenge aller fünf Gates für die aktuelle Zielmenge**, zusammen mit den bestandenen technischen Prüfungen des Fachcurriculums und ohne offene M7-Blocker. Nachweise sind an den geprüften Inhalt und Kontext gebunden; Änderungen können eine gezielte Nachprüfung erforderlich machen. Der erreichte M7-Stand der fünf Fächer bleibt im [Qualitätsbericht](https://enpasos.github.io/skillpilot/qa-ci/status/curriculum-quality-status.de/) nachprüfbar.

100 % steht für die vollständige Abdeckung dieses QS-Verfahrens, nicht für garantierte Fehlerfreiheit oder nachgewiesene Unterrichtswirksamkeit. Die verbindlichen Regeln erläutert das [Qualitäts- und Erprobungskonzept](https://enpasos.github.io/skillpilot/concept/curriculum-quality-and-human-trial/).

**Auf M7 folgen zwei Meilensteine für das Ganze.** M8 „Die Karte steht“ bekommt ein Kurs, der vollständig in Bausteine mit je einer Idee und eigener Abschlussaufgabe geschnitten ist, dessen Reihenfolge aufgeht und den eine unabhängige Prüfung als Ganzes gelesen hat. M9 „Das Lernen trägt“ bekommt zuerst der einzelne Baustein. Lernende erarbeiten ihn mit ihrem Vorwissen und lösen danach unbekannte Aufgaben selbstständig. Beide Stufen sind am 17. Dezember 2026 beschlossen, Anzeige und Vergabe folgen noch. Der Kurs Lineare Algebra trägt M8 nach den Kriterien vom 12. Dezember 2026 (Abschnitt 5.3). Für die Gymnasialfächer sind M8 und M9 das Ausbauziel, ihre Bausteine entstehen zuerst in Mathematik und Physik.

**Wie sich die geprüften Ziele beim tatsächlichen Lernen bewähren, wird separat erprobt.** Dafür bringen **Curriculum Champions** ihre fachliche Erfahrung ein:

- Champions übernehmen Verantwortung für ein Curriculum oder einen **klaren Themen-Scope**.
- Sie **lernen Ziele selbst durch** und melden Fehler oder Unklarheiten direkt am betreffenden Lernziel, sofern ein Feedbackeinstieg verfügbar ist.
- Größere, übergreifende oder technische Themen sowie Rückmeldungen zu weiteren Curricula werden auf GitHub gebündelt.
- Die Champion-Rolle ist freiwillig. Öffentliches Lernziel-Feedback ist auch ohne Champion-Registrierung und GitHub-Konto möglich.
- Champion-Profile zeigen Lernfortschritt und verfügbare Qualitätsstände, keine Rangliste nach Feedbackmenge oder Issues/PRs.

**Menschliche Erprobung ist ein eigenes Merkmal und kein Reifegrad.** Sie kann ab dem Kern-QS-Stand M5 beginnen und muss nicht auf M7 warten. Vorhandener Lernfortschritt einer aktiven Champion-Rolle im zugeordneten Umfang oder ein ausdrücklich bestätigter Beginn zählt als „Menschliche QS läuft“, sofern die Erprobung nicht pausiert ist; das Registrierungsdatum ist dafür unerheblich. „Menschlich erprobt“ setzt dagegen einen belegten vollständigen Durchlauf, keine offenen blockierenden Befunde und eine ausdrückliche Abschlussbestätigung voraus. Ein Reifegrad allein erfüllt diese Bedingungen nicht.

Der QS-Prozess bezieht sich nicht nur auf Curricula: Der SkillPilot KI-Lerncoach wird im laufenden Betrieb kontinuierlich qualifiziert, damit die Nutzung über reale Curricula hinweg zuverlässig und didaktisch sinnvoll bleibt.

> Eine verständlichere Lernroute kann mit Ihrer Rückmeldung beginnen. Wählen Sie einen überschaubaren Themenbereich, bearbeiten Sie die Ziele selbst und melden Sie, wo Fragen offenbleiben. **[Werden Sie Curriculum Champion](https://skillpilot.com/curricula)** und bringen Sie Ihre fachliche Erfahrung in die gemeinsame Weiterentwicklung ein.

### Ein Lernziel, verschiedene Zugänge: passende Materialien finden {#sec:learning-materials}

Ein klar beschriebenes Lernziel lässt offen, welche Erklärung oder Übung einer Person besonders hilft. An dieser Stelle setzt die geplante Anbindung zusätzlicher Materialien an.

**Ein Lernziel. Verschiedene Wege zum Verstehen.**

*Zielbild · in Entwicklung*

::figure{#fig:learning-materials}

**Externe Lernmaterialien werden an das Curriculum angebunden, nicht in das Curriculum eingebaut.** Eine separate Zuordnungsebene verbindet Erklärungen, Aufgaben, Bücher, Videos und interaktive Angebote mit passenden Lernzielen und damit auch mit Lernplänen. Die Materialien können an ihren bisherigen Veröffentlichungsorten bleiben. Die gemeinsame Kompetenzstruktur bleibt unabhängig von einzelnen Anbietern und Angeboten.

**Lehrkräfte und Lernende sollen geeignete Materialien auswählen, kombinieren und wechseln können.** Lehrkräfte können dabei ihre fachliche und didaktische Erfahrung einbringen und Angebote passend zu ihrem Unterricht und den Bedürfnissen ihrer Lerngruppe zusammenstellen. Zugleich bleibt Raum für eigene Zugänge und die Materialauswahl der Lernenden. Die pädagogische Gestaltung durch Lehrende und die Selbstständigkeit der Lernenden ergänzen sich.

Materialauswahl und Anbieterwechsel verändern weder die curricularen Lernziele noch bereits gespeicherte Lernstände. Die Anbindung ist optional; das Öffnen eines Materials ersetzt keinen Kompetenznachweis. Freie und kostenpflichtige Angebote nutzen denselben Architekturrahmen. Die Auswahl eines Angebots begründet weder zusätzliche Nutzungsrechte noch einen automatischen Inhaltszugriff durch die KI.

**SkillPilot soll bestehende Bildungsangebote nicht vereinnahmen, sondern ihre gezielte Nutzung unterstützen.** OER-Initiativen, Verlage, Bildungsportale und andere fachkundige Beteiligte sollen ihre Materialien mit passenden Lernzielen verknüpfen können, ohne selbst ein vollständiges System zur Lernstandsführung bereitzustellen. Offene Bildungsangebote zugänglich zu machen und Menschen beim tatsächlichen Aufbau von Fähigkeiten zu begleiten, gehören dabei zusammen.

Den Architekturrahmen haben wir festgelegt. Die konkrete Ausgestaltung von Zuordnungen und Austauschformaten wird an realen Angeboten erprobt und soll gemeinsam mit denjenigen weiterentwickelt werden, die Materialien erstellen und einsetzen. Wir beginnen mit [**Physik Libre**](https://physikbuch.schule/). Dieser Einstieg setzt weder eine vollständige Materialabdeckung noch einen vereinbarten Partnerstatus mit dem Anbieter voraus.

*Vertiefung: [Architekturrahmen für die Contentanbindung](https://github.com/enpasos/skillpilot/blob/main/docs/concept/skill-graph/content-integration.md).*

### Ausblick: Übertragbarkeit auf Hochschulen {#sec:higher-education}

Ein erster Hochschulkurs ist vollständig in Lerneinheiten aufgebaut: **Lineare Algebra, angelehnt an MIT 18.06** ([MIT OpenCourseWare](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/)), auf Deutsch und Englisch. Der Kurs umfasst 21 Lerneinheiten mit 114 Lernzielen und 36 Prüfungen und trägt als erstes Angebot M8 nach den Kriterien vom 12. Dezember 2026 (Abschnitt 5.1). Seine Texte sind eigenständig formuliert und verweisen auf die Vorlesungen, ohne deren Material zu übernehmen.

Das Repository enthält außerdem Inhalte für weitere Schulformen, andere Hochschulcurricula und Sprachlernen nach CEFR. Sie zeigen die Übertragbarkeit des Ansatzes, stehen derzeit aber nicht im Zentrum der Entwicklung.

Für die Hochschule setzt Bologna/EHEA den Rahmen für **Outcomes, Transparenz, Anerkennung und Qualität**. SkillPilot kann diese Ziele unterstützen – ersetzt aber keine institutionellen Entscheidungen.

- **Learning Outcomes / Kompetenzen:** Beitrag: Outcomes als Skill-Graph navigierbar machen; Fortschritt sichtbar. Dafür nötig: saubere Modellierung, Quellenbezug, Versionierung.
- **Credits/Workload (ECTS-Logik):** Beitrag: Pfade/Prereqs und Workload-Transparenz unterstützen. Grenze: **Keine Credit-Vergabe**; Regeln bleiben institutionell.
- **Anerkennung/Mobilität:** Integritätsgeschützte Exporte unterstützen die Übernahme dokumentierter Lernstände. Sie sind keine öffentlich verifizierbaren Leistungszertifikate; Anerkennung bleibt ein institutioneller Prozess mit eigenen Nachweisen (Abschnitt 4.2).
- **Qualitätssicherung:** Beitrag: Signale über Hürden/Pfade für Lehrentwicklung. Dafür nötig: QA-Prozesse und transparente KI-Regeln.
