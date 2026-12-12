## Lernzielbuch und lokale Zeitplanung für Lehrkräfte {#sec:teacher-goal-book-planning}

:::note{title="Status und Abgrenzung"}
Die erste, am 5. September 2026 freigegebene Ausbaustufe ist lokal umgesetzt. Lehrkräfte öffnen sie über **Lehrkräfte → Klasse → Planung → Plan bearbeiten**. Die Klasse bleibt im Browser der Lehrkraft. Wie sich Planung und gespeicherte Lernergebnisse unterscheiden, erklärt das [Zeitachsenkonzept](repo:docs/concept/didactic/curriculum-time-axis-and-pacing.md).
:::

### Produktziel {#sec:goal-book-planning-goal}

Eine Lehrkraft plant zwei Wochen zur Kinematik. Im Lernzielbuch ihres Kurses wählt sie Ziele aus, etwa Bewegungsdiagramme zu deuten und Beschleunigungen zu berechnen. Sie legt Termine fest und sieht, welche Ziele noch fehlen. Bei Voraussetzungen kann sie unterscheiden, ob ein Ziel im Plan ganz fehlt oder erst später vorgesehen ist.

Die erste Ausbaustufe verbindet die vorhandene Kursplanung mit dem Lernzielbuch, ohne ein zweites Planmodell oder eine zentrale Klassenverwaltung einzuführen. Bestehende Planabschnitte, lokale Revisionen, Datumsprüfungen und die ausdrückliche Übernahme in persönliche Lernpläne werden wiederverwendet. Der Lernfokus (@ref{sec:exam-preparation-planning}) ergänzt eine frei gewählte Menge von Lernzielen als Plan für sich und einzeln deaktivierbare Planabschnitte.

Ein Abschnitt mit dem Titel „Kinematik“ legt fest, welche Ziele wann vorgesehen sind. Ein Einheitenauftrag benennt ausdrücklich die Fassung und die erforderlichen Nachweise. Was die Person davon schon gezeigt hat, ergibt sich aus den Ergebnissen. Ein Beispiel für beide Planarten bietet der hessische Pilot in @ref{sec:implicit-completion}.

### Erste Ausbaustufe {#sec:goal-book-planning-stage1}

1. **Kursgebundene Zielauswahl im Buch:** Im bestehenden Kurskontext wählt die Lehrkraft ein Lernziel anhand seiner Beschreibung und Buchdarstellung aus. Die autoritative Kursprojektion begrenzt die Auswahl; ein öffentlich sichtbares Buchziel ist nicht automatisch Ziel dieses Kurses. Fach, Bundesland, Stufe, Bildungsgang und Kursprofil werden nicht erneut geraten.
2. **Explizite Entwurfsübernahme:** Die Auswahl fließt in den lokalen Abschnittsentwurf; Beginn, Ende und ein optionaler eigener Titel bleiben Entscheidungen der Lehrkraft. Erst Speichern verändert den lokalen Plan, erst die bestätigte Übernahme verändert den persönlichen Lernplan der Lernenden.
3. **Barrierearme Zeitachse:** Eine kompakte Zeitachse zeigt Lernabschnitte, Puffer und Meilensteine; vollständige Text- und Datumsbearbeitung bleibt parallel verfügbar, sodass weder Maus noch Drag-and-drop erforderlich sind.
4. **Sichtbare Planungsbasis und Voraussetzungshinweise:** Geplante und ungeplante Ziele aus der aktuellen Planungsbasis sowie Voraussetzungshinweise werden ausgewiesen. Hinweise unterscheiden ein Ziel außerhalb der Planung von einer unpassenden zeitlichen Reihenfolge, ohne Aussagen über individuellen Lernstand abzuleiten.
5. **Verlustfreie Quellennavigation:** Von jedem geplanten Ziel gelangt die Lehrkraft zur Buchbeschreibung und zu vorhandenen Originalquellen, ohne den lokalen Entwurf zu verlieren.

### Sicherheits- und Bedeutungsgrenzen {#sec:goal-book-planning-boundaries}

- **Lokale Klassen- und Datenschutzgrenze:** Klassenbezeichnungen, Mitgliedschaften und bestehende lokale Altdokumentation verbleiben ausschließlich in der lokalen Browser-Ablage; öffentliche Buchabrufe übermitteln weder Klassen- noch Lernendenkennungen.
- **Keine stillen Planumschreibungen:** Ein Buch- oder Curriculum-Update schreibt weder einen Plan noch dessen Termine automatisch um; nicht mehr passende Ziele werden als Konflikt ausgewiesen (siehe @ref{sec:course-plan-update-continuity}).
- **Einzige Ergebnisquelle:** Gespeicherte Lernzielergebnisse sind die alleinige Quelle für erreichte Ziele. Die frühere manuelle Unterrichtsabdeckung und Vollständigkeitsbestätigung sind als Fortschrittsmodell abgelöst (lokale Altdaten bleiben erhalten, erzeugen aber keine Mastery).
- **Lesender Fortschritt und feste Planungsbasis:** Der Lernfortschritt wird je Lernendem und Fach rein lesend aus dem persönlichen Backend-Zielumfang und gespeicherten Ergebnissen gelesen (inklusive abgeschlossener Orientierungsziele ohne Fachbeherrschungsanspruch; fehlende/veraltete Daten erscheinen als nicht verfügbar, nicht als null). Die Planmenge $G$ bleibt fest: später gemeisterte Planziele bleiben in $G$, und der persönliche Status folgt @ref{sec:unified-plan-status}.
- Die Zahl der Lernziele allein sagt wenig über die benötigte Unterrichtszeit aus. Ist ein Plan nicht auswertbar, bleibt auch offen, wie viele Ziele noch einzuplanen sind.
- Die erste Ausbaustufe kommt ohne zusätzliche KI- und Kalenderdienste oder externe Veröffentlichungen aus. Bei künftigen KI-Vorschlägen müssten Lehrkräfte die Annahmen zu Zeit, Vorwissen, Übung und Puffern prüfen und ändern können.

Technisch liegt die Darstellung in `CoursePlanLearningBook.tsx` und `CoursePlanTimeline.tsx`, angebunden über `CoursePlanPilotView.tsx`; `testTrainerCoursePlanUi.ts` prüft Auswahl, Datenschutzgrenze, Entwurfsschutz, Tastaturfokus, Zeitproportionen und schmale Displays.

### Abnahme {#sec:goal-book-planning-acceptance}

- Eine reale Mathematik- oder Physik-Einheit lässt sich im bestehenden Kurs anlegen, aus dem Lernzielbuch ergänzen, zeitlich bearbeiten und erneut öffnen; Ziele außerhalb der Kursprojektion sind nicht übernehmbar.
- Wechsel, Abbruch und Rücknavigation verlieren weder gespeicherte Pläne noch unbestätigte Eingaben ohne Warnung; Zeitachse, Datumsformular und Zielauswahl sind per Tastatur und auf schmalen Displays bedienbar.
- Gespeicherte Zielabschlüsse erscheinen bei gleichem Lernenden-, Fach- und Zielumfang konsistent in Baum, Cockpit und Planung; Fortschrittsabrufe bleiben rein lesend, und Modell-/UI-Regressionen, TypeScript sowie Build sind grün.
