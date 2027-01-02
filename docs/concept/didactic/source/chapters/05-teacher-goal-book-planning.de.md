## Lernzielbuch und lokale Zeitplanung für Lehrkräfte {#sec:teacher-goal-book-planning}

:::note{title="Status und Abgrenzung"}
Die erste, am 5. September 2026 freigegebene Ausbaustufe ist lokal umgesetzt. Lehrkräfte öffnen sie über **Lehrkräfte → Kurs → Planung**. Der Kurs mit seinen Namen bleibt im Browser der Lehrkraft. Wie sich Planung und gespeicherte Lernergebnisse unterscheiden, erklärt das [Zeitachsenkonzept](repo:docs/concept/didactic/curriculum-time-axis-and-pacing.md).
:::

### Produktziel {#sec:goal-book-planning-goal}

Eine Lehrkraft plant zwei Wochen zur Kinematik. Aus den Themen und Lernzielen ihres Kurses wählt sie aus, was drankommt, etwa Bewegungsdiagramme zu deuten und Beschleunigungen zu berechnen. Sie legt Termine fest und sieht, welche Themen noch nicht eingeplant sind. Ist eine Voraussetzung erst später vorgesehen, steht das an dem Abschnitt, den es betrifft.

Die erste Ausbaustufe verbindet die vorhandene Kursplanung mit dem Lernzielbuch, ohne ein zweites Planmodell oder eine zentrale Klassenverwaltung einzuführen. Bestehende Planabschnitte, lokale Revisionen, Datumsprüfungen und die ausdrückliche Übernahme in persönliche Lernpläne werden wiederverwendet. Der Lernfokus (@ref{sec:exam-preparation-planning}) ergänzt eine frei gewählte Menge von Lernzielen als Plan für sich und einzeln deaktivierbare Planabschnitte.

Ein Abschnitt mit dem Titel „Kinematik“ legt fest, welche Ziele wann vorgesehen sind. Ein Einheitenauftrag benennt ausdrücklich die Fassung und die erforderlichen Nachweise. Was die Person davon schon gezeigt hat, ergibt sich aus den Ergebnissen. Ein Beispiel für beide Planarten bietet der hessische Pilot in @ref{sec:implicit-completion}.

### Erste Ausbaustufe {#sec:goal-book-planning-stage1}

1. **Kursgebundene Zielauswahl:** In der Planung wählt die Lehrkraft Themen aus dem Themenbaum des Kurses. Unter „Lernziele“ liest sie die Beschreibung eines Ziels oder Themas und plant es von dort ein. Die autoritative Kursprojektion begrenzt die Auswahl: Sie enthält genau die Lernziele, die der Server den Lernenden dieses Kurses gibt. Ein öffentlich sichtbares Buchziel ist nicht automatisch Ziel dieses Kurses. Fach, Bundesland, Stufe, Bildungsgang und Kursprofil werden nicht erneut geraten.
2. **Explizite Entwurfsübernahme:** Die Auswahl bereitet den nächsten Abschnitt vor. Er schließt an den letzten Abschnitt an und schlägt seine Länge nach dem Tempo des bisherigen Plans vor; Beginn, Ende und ein optionaler eigener Titel bleiben Entscheidungen der Lehrkraft. Erst Speichern verändert den lokalen Plan, erst die bestätigte Übernahme verändert den persönlichen Lernplan der Lernenden. Ändert die Lehrkraft später Niveau, Bundesland oder G8 und G9 des Kurses, geht der lokale Plan mit. Ein Thema, das der neue Kurs nicht hat, bleibt stehen und wird an seinem Abschnitt genannt.
3. **Barrierearme Zeitachse:** Der Plan ist eine Liste, in der jede Zeile ihren Zeitraum auch als Balken zeigt: Lernabschnitte, Puffer, Termine und den Lernfokus. Jede Zeile öffnet sich zur Bearbeitung mit Text- und Datumsfeldern, sodass weder Maus noch Drag-and-drop erforderlich sind.
4. **Sichtbare Planungsbasis und Voraussetzungshinweise:** Unter dem Plan stehen die Themen, die noch nicht eingeplant sind. Ein Hinweis steht an dem Abschnitt, den er betrifft, etwa wenn die Voraussetzung eines Lernziels erst danach geplant ist. Welche Voraussetzungen ein Lernziel hat und wann es im Plan steht, zeigt seine Seite unter „Lernziele“. Aussagen über den individuellen Lernstand werden daraus nicht abgeleitet.
5. **Verlustfreie Quellennavigation:** Von jedem Lernziel gelangt die Lehrkraft zur Buchbeschreibung und zu vorhandenen Originalquellen und zurück an dieselbe Stelle, ohne den lokalen Entwurf zu verlieren.

### Sicherheits- und Bedeutungsgrenzen {#sec:goal-book-planning-boundaries}

- **Lokale Kurs- und Datenschutzgrenze:** Kursbezeichnungen, Mitgliedschaften und bestehende lokale Altdokumentation verbleiben ausschließlich in der lokalen Browser-Ablage; öffentliche Buchabrufe übermitteln weder Kurs- noch Lernendenkennungen.
- **Keine stillen Planumschreibungen:** Ein Buch- oder Curriculum-Update schreibt weder einen Plan noch dessen Termine automatisch um; nicht mehr passende Ziele werden als Konflikt ausgewiesen (siehe @ref{sec:course-plan-update-continuity}).
- **Einzige Ergebnisquelle:** Gespeicherte Lernzielergebnisse sind die alleinige Quelle für erreichte Ziele. Die frühere manuelle Unterrichtsabdeckung und Vollständigkeitsbestätigung sind als Fortschrittsmodell abgelöst (lokale Altdaten bleiben erhalten, erzeugen aber keine Mastery).
- **Lesender Fortschritt und feste Planungsbasis:** Der Lernfortschritt wird je Lernendem und Fach rein lesend aus dem persönlichen Backend-Zielumfang und gespeicherten Ergebnissen gelesen (inklusive abgeschlossener Orientierungsziele ohne Fachbeherrschungsanspruch; fehlende/veraltete Daten erscheinen als nicht verfügbar, nicht als null). Die Planmenge $G$ bleibt fest: später gemeisterte Planziele bleiben in $G$, und der persönliche Status folgt @ref{sec:unified-plan-status}.
- Die Zahl der Lernziele allein sagt wenig über die benötigte Unterrichtszeit aus. Ferien und Feiertage zieht die Planung nicht ab; sie lassen sich als Puffer eintragen. Ist ein Plan nicht auswertbar, bleibt auch offen, wie viele Ziele noch einzuplanen sind.
- Die erste Ausbaustufe kommt ohne zusätzliche KI- und Kalenderdienste oder externe Veröffentlichungen aus. Bei künftigen KI-Vorschlägen müssten Lehrkräfte die Annahmen zu Zeit, Vorwissen, Übung und Puffern prüfen und ändern können.

Technisch liegt die Darstellung in `CoursePlanTimeline.tsx`, `CoursePlanBlockForm.tsx` und `CoursePlanOpenTopics.tsx`, angebunden über `CoursePlanPilotView.tsx`; die Seite eines Lernziels ist `trainer/CourseGoals.tsx`. Aufgaben stehen in beiden Bäumen bei dem Thema, das sie prüfen, wie im Lernbaum der Lernenden (`trainerTree.ts`). `testTrainerCoursePlanUi.ts` prüft Auswahl, Datenschutzgrenze, Entwurfsschutz, Tastaturfokus, Zeitproportionen und schmale Displays.

### Abnahme {#sec:goal-book-planning-acceptance}

- Eine reale Mathematik- oder Physik-Einheit lässt sich im bestehenden Kurs anlegen, aus seinen Lernzielen ergänzen, zeitlich bearbeiten und erneut öffnen; Ziele außerhalb der Kursprojektion sind nicht übernehmbar.
- Wechsel, Abbruch und Rücknavigation verlieren weder gespeicherte Pläne noch unbestätigte Eingaben ohne Warnung; Zeitachse, Datumsformular und Zielauswahl sind per Tastatur und auf schmalen Displays bedienbar.
- Gespeicherte Zielabschlüsse erscheinen bei gleichem Lernenden-, Fach- und Zielumfang konsistent in Baum, Cockpit und Planung; Fortschrittsabrufe bleiben rein lesend, und Modell-/UI-Regressionen, TypeScript sowie Build sind grün.
