## Operativer Lernablauf {#sec:learning-workflow}

„Ich will verstehen, was ein Weg-Zeit-Diagramm über eine Fahrt verrät.“ Der Coach greift die Frage auf und prüft am aktuellen Stand des Backends, welches Ziel dazu passt. Bei der nächsten Sitzung liest er dort nach, woran die Person zuletzt gearbeitet hat.

:::principle{title="Lernen allein im Coach-Chat"}

**Verbindliche Produktentscheidung vom 23. November 2026.** Sobald der generelle Lernumfang im persönlichen Curriculum konfiguriert ist, muss der gesamte Lernweg allein im Coach-Chat möglich sein. Lernkarte und Cockpit sind freiwillige Zugänge.

AutoPilot bestimmt ausschließlich, wer das nächste Lernziel aus der Frontier auswählt. Die Frontier enthält die Ziele, die jetzt für die reguläre Arbeit erreichbar sind. Bei ausgeschaltetem AutoPilot bietet der Coach diese Ziele im Chat an und die Person wählt. Bei eingeschaltetem AutoPilot wählt das Backend aus derselben Menge und der Coach führt die Person im Chat zum gewählten Ziel.

**Für die Abnahme muss der vollständige Lernweg in beiden Einstellungen gelingen, ohne das Cockpit zu öffnen.** Die lernende Person kann im Chat Einheiten und Untereinheiten beginnen, das Ziel wechseln, üben, Lernkarten nutzen, eine Prüfung direkt versuchen und vor der Abgabe wieder zum Lernen zurückkehren. Sie kann unterbrechen, später fortsetzen, den Auftrag abschließen und auf Wunsch freiwillig weiterlernen. Sobald auch nur einer dieser Schritte einen Wechsel ins Cockpit verlangt, ist das Kriterium verletzt.
:::

Dieses Kriterium gilt für alle Fächer, Anbieter und Planeinstellungen. Wo beim freiwilligen Weiterlernen oder bei der Prüfungswahl noch ein Wechsel ins Cockpit nötig ist, bleibt die Abnahme offen (@ref{sec:coach-boundary-matrix}).

**Sitzungsbeginn.** Bei ChatGPT authentisiert ein registrierter OAuth-Client die Integration. Jeder Klick auf **Lernen starten** erzeugt eine neue, ab Ausgabe 24 Stunden gültige `learningSessionId`. Sie steht in der Startnachricht und begleitet jeden fachlichen MCP-Aufruf unverändert. Die dauerhafte SkillPilot-ID bleibt im Backend (@ref{sec:openai-mcp-oauth-session}). Der [Visible-Session-Flow](repo:docs/concept/runtime-workflows/chatgpt-visible-session-flow.md) bleibt ein eigener Rückfallweg. Der Claude-Adapter nutzt dieselbe Zustandsprojektion. Seine vollständige Abnahme im Client steht gesondert an.

### Datengrundlage: Landschaften, Struktur und Filter {#sec:workflow-data-foundation}

In den Skill-Landschaften unter `curricula/` gliedert `contains` die Ziele. Aus `requires` ergibt sich, welche Vorbereitung ein Ziel braucht. Während der Umstellung berücksichtigt das Backend auch geerbte Voraussetzungen der übergeordneten Cluster. Es löst die Ketten vor der Einschränkung auf den Fokus auf. Die Reihenfolge `after` zwischen Geschwistereinheiten ordnet den vorgesehenen Lernweg. Sie fügt dem Lernumfang keine Ziele hinzu und sperrt keinen direkten Prüfungsversuch.

### Lebenszyklus-Schritte 1–3: Basis-Curriculum, Personal Curriculum und Fokus {#sec:workflow-steps-1-to-3}

1. Die Person wählt im Katalog ein veröffentlichtes **Basis-Curriculum**.
2. In der SkillPilot-Weboberfläche richtet sie ihren **persönlichen Lehrplan** ein (@ref{sec:personalization-level2}). Er bestimmt den Rahmen für Fortschritt, Abschluss und Kursplanung der Lehrkraft.
3. Im Chat kann sie einen **Fokus** wählen und innerhalb dieses Bereichs an höchstens einem aktiven Ziel arbeiten. Ohne eigene Wahl gilt nach vollständiger Einrichtung die erste sichtbare Wurzel als Standard. Auch mehrere Fokuswurzeln sind möglich. Eine vorgeschlagene Erweiterung erfordert die Zustimmung der Person (@ref{sec:personalization-level3}).

**Beim Einstieg in eine Einheit** beginnt der geführte Lernweg mit ihrem eigenen Auftakt, sofern er vorhanden und noch offen ist. Der Coach zeigt, was die Person lernen wird und wozu sie es brauchen kann. Beim Thema Bewegung könnte er fragen, was die Person über ihre letzte Busfahrt gern herausfinden würde. Die Antwort eröffnet das Gespräch. Alle vorgestellten Themenbereiche gehören zur Einheit. Gespeichert wird der Abschluss der Orientierung. Das Interesse legt keinen weiteren Weg fest.

**Einem Lernplan folgen.** Wer die Übernahme eines Plans bestätigt, ersetzt damit alle einbezogenen Fachpläne in einem Schritt und aktiviert die Plansteuerung. Die Plansteuerung hat Vorrang vor der allgemeinen Zielauswahl. Für die Wahl gilt die Entscheidung vom 1. Dezember 2026 (Issue #230).

- **AutoPilot an.** Das Backend startet das erste erreichbare fällige Ziel eines offenen Periodenpensums. Nach einem bestandenen Ziel kann es das nächste aktivieren.
- **AutoPilot aus.** Der Coach zeigt die Planoptionen des Backends mit dem nächsten Planziel zuerst. „Weiter“ wählt genau dieses Ziel. Die Nennung eines Fachs setzt den Fokus und lässt die Zielwahl offen. Weder ein bestandenes Ziel noch der automatische Planabgleich des Cockpits starten von selbst ein Ziel.

In beiden Fällen kann die Person ein anderes angebotenes Ziel wählen. Beim Fachwechsel ruht die bisherige Arbeit ohne Änderung der Mastery. Das Backend berücksichtigt offene Fachpensen in fester Reihenfolge und wahrt die Voraussetzungen. Prüfungsumfänge und Einheitenaufträge behalten ihre eigene Fortsetzung. [Lernplanstatus](repo:docs/concept/didactic/unified-learning-plan-status.md) · [Früherer Tagesfortschritt](repo:docs/concept/runtime-workflows/daily-learning-progress.md)

### Schritt 4: Frontier-Berechnung und Auswertungsmodi {#sec:workflow-step4}

Die Lernlaufzeit bestimmt die Frontier für die reguläre Zielwahl. Sie prüft für noch offene Kandidaten die wirksamen Voraussetzungen im gewählten Modus. `requires` beschreibt die fachliche Vorbereitung. Ob eine Prüfung eine bestimmte Kompetenz tatsächlich verlangt und was die Person gezeigt hat, ergibt sich aus Aufgabe, Bewertung und Ergebnis. Auswahlstrategien ordnen bereits erreichbare Ziele. Auch die vorgeschlagene Lernweise „Einheit für Einheit“ mit `after` betrifft diese Reihenfolge. [Frontier-Auswahlstrategien](repo:docs/concept/didactic/frontier-goal-selection-strategies-autopilot.md)

**Geltender Vertrag vom 4./11. November.** Für die reguläre Frontier zählt die effektive Beherrschung $M_{\mathrm{eff}}=M\cup I$. Zu den expliziten Ergebnissen $M$ kommen in $I$ die gewöhnlichen Ziele, die ihre direkt zuständige Einheit nach R1–R5 implizit anerkennt. Eine solche Anerkennung gilt auch außerhalb dieser Einheit. Die Laufzeit setzt diesen Vertrag bisher nur teilweise um. [Gültigkeitsregeln und Rechnung](repo:docs/concept/skill-graph/assessment-gated-completion.md#sec-why-graph-not-enough)

- **Optimistischer Modus:** Prüft Voraussetzungen innerhalb des aktiven Fokus (berechnet transitive Erreichbarkeit vor Zielmaskierung, damit ausgeblendete Zwischenknoten keine Pfade kappen) und erlaubt den direkten Einstieg im gewählten Bereich.
- **Strikter Modus:** Wählt Kandidaten aus dem gefilterten Bereich, prüft Voraussetzungen jedoch global, um fehlende Grundlagen außerhalb des Filters offenzulegen.

**Wozu brauche ich das?** Im Berliner Grundkurs bereitet das Kriterium mit der zweiten Ableitung darauf vor, notwendige und hinreichende Bedingungen für Extrem- und Wendestellen zu unterscheiden. Der Coach nennt diesen Zusammenhang bereits bei der Zielwahl. Nach dem Einstieg kann die Person an zwei Graphen prüfen, wann das Kriterium eine Entscheidung erlaubt. Für den Vergleich mit Wendestellen braucht sie außerdem die Grundlagen zur Krümmung. Welcher Schritt als Nächstes offen ist, ergibt sich aus dem aktuellen Lernstand.

Für die kurze Auswahl im Chat zählt der ausdrücklich vorgesehene Lernort einer Vorbereitung. Ein früherer Verweis auf dieselbe Grundlage legt diesen Ort nicht fest. Den Zweck benennt der Coach nur, wenn der persönliche Lernweg zu einem regulären Lernziel führt und alle Schritte dazwischen fachliche Lernziele sind. Die Vorbereitung erhält dadurch weder eine eigene Kursprüfung noch eine neue Abschlussbedingung.

**Erarbeiten.** Liegt das gewünschte Inhaltsziel außerhalb der Frontier, zeigt das Backend die fehlende Vorbereitung. Beim Weg-Zeit-Diagramm kann der Coach zunächst helfen, zu zwei Zeitpunkten die Werte abzulesen. Ob die Person die mittlere Geschwindigkeit selbstständig bestimmen und deuten kann, zeigt erst ihre eigene Arbeit.

**Direkt versuchen.** Die Person kann am Prüfungsziel oder im Chat eine vom Backend angebotene Prüfung wählen, auch vor der Vorbereitung. Der Coach stellt die Aufgabe wortgetreu und gibt während des Versuchs keine Hilfen. Vor der Abgabe kann die Person zum Lernen zurückkehren. Nach der Abgabe bewertet der Coach anhand des Rasters und berücksichtigt gleichwertige Lösungswege. [Prüfungszugang](repo:app/src/utils/levelCompletionApi.ts)

**Welche Arbeit bleibt offen?** Seit dem 3. Dezember 2026 muss die Person ein reguläres Inhaltsziel selbst bestehen, wenn es im persönlichen Lehrplan außerhalb der Voraussetzungsketten aller verpflichtenden Prüfungen und Kartendecks liegt. Bei einem davon erfassten Ziel kann Arbeit entfallen, sobald keine offene Pflicht sie mehr benötigt. Diese Rechnung gilt für den betrachteten Umfang. Sie belegt keine zusätzlich erbrachte Einzelleistung. [Heutige Erledigungsrechnung](repo:backend/src/main/java/com/skillpilot/backend/completion/CompletionEvaluator.java)

**Vorschlag für die Fachrunde vom 19. November 2026.** Bei einer prüfbaren Facheinheit könnte eine Person zwischen „erarbeiten“ und „direkt nachweisen“ wählen. Für beide Wege würden dieselben Pflichtbelege der vereinbarten Fassung zählen. Ein bestandener Teil liefert seinen eigenen Prüfungsbeleg. Erst der vollständige Nachweis der betreffenden Einheit würde ihre ausdrücklich begutachteten *eigenen, ganzen* Inhaltsatome für spätere Empfehlungen freigeben. Ein bereits nachgewiesenes Kind könnte dies leisten, während die Elternroute noch offen ist. Die Laufzeit müsste die Herkunft dieser Planungswirkung erklären können. Der Vorschlag ist weder beschlossen noch als Laufzeitfunktion umgesetzt. [Einheitennachweis und Planungswirkung](repo:docs/concept/skill-graph/assessment-gated-completion.md#sec-proposal-planning-release)

### Schritt 5: Mastery, Aggregation und Rückmeldung {#sec:workflow-step5 anchors="step-5-mastery-aggregation-and-feedback"}

Für das aktive Ziel zählt der Nachweis nach seinem Zieltyp. Das Backend speichert das Ergebnis binär (`0.0` oder `1.0`) an der stabilen UUID. Eine bestandene Prüfung liefert ihren eigenen Prüfungsbeleg. Der Coach verbucht keine übersprungenen Übungen oder Voraussetzungen als zusätzlich bearbeitet.

**Nach der Rückmeldung** kann die Person nachfragen, pausieren oder weiterlernen. Auch wenn das Backend schon ein Folgeziel aktiviert hat, wartet der Coach mit dessen Bild und der nächsten Aufgabe auf das Einverständnis zum Weiterlernen. Bei Wiederaufnahme zählt der jüngste bestätigte Stand. Am Ende des Auftrags kann die Person abschließen oder ein verfügbares freiwilliges Angebot wählen.

**Fortschritt.** Gespeicherte Erfolge bleiben bei einem Wechsel der Sicht, des Lehrplans oder des Fokus erhalten. Für den gewählten Umfang zählt im gewichteten Anteil jedes Atom einmal. Bei zehn gleich gewichteten Zielen bedeuten 60 Prozent, dass sechs Ziele erfüllt sind.

**Lernkarten.** Das Backend berücksichtigt zuerst, welche Karten zum gewählten Kurs gehören. Es gibt eine solche Karte frei, sobald alle im persönlichen Curriculum zählenden Verständnisziele der Karte bestanden oder angerechnet sind. Beim Kurswechsel bleiben die einzelnen Abrufresultate gespeichert. Das Backend stellt die fälligen Karten der Einheit als eigenen Schritt vor das nächste Ziel. Normales Üben im Cockpit oder in der Kartenkomponente im Chat aktualisiert den Wiederholungsplan. Beim getrennten **Verified Recall** beantwortet die Person die Fragen ohne Hilfe. Eine Karte lässt sich frühestens am Kalendertag nach dem Bestehen ihrer Verständnisziele prüfen. Eine erfolgreich abgerufene Karte verlässt den Kasten dauerhaft. Der bestätigte Abruf aller Pflichtkarten eines vollständig aufgelösten Decks schließt das Deck ab. Spätere Fälligkeiten nehmen das Ergebnis nicht zurück. Das ist der [Abschlussvertrag](repo:docs/concept/skill-graph/node-types.md). Die vollständige Umsetzung ist gesondert nachzuweisen.

Eine bestandene Klausur kann Arbeit für diese Klausur entfallen lassen. Braucht eine noch offene Pflichtkarte dasselbe Wissen, bleibt das zugehörige Lernziel samt seinen nötigen Grundlagen im regulären Lernweg erreichbar. Das gilt, bis das Wissen nachgewiesen oder angerechnet ist oder der unabhängige Abruf der Karte gelingt. Der Coach kann so auch nach einem Direktversuch im Chat weiterführen. Die frühere Klausur bleibt bestanden.

Fehlt für die letzte Karte in einem eng gewählten Abschnitt eine Grundlage aus einem früheren Abschnitt, kann der Lernende im Chat den Fokus erweitern. Der Coach bietet diese Erweiterung an, wenn im aktuellen Fokus kein Ziel mehr starten kann. Der Abschnitt bleibt offen. Nach dem Erwerb der fehlenden Grundlage ist die Karte zum Abruf verfügbar. Dasselbe Angebot kommt, wenn im Fokus nur noch Karten übrig sind, die ab morgen geprüft werden können.

**Implementierungsstand vom 30. Oktober 2026.** `LearnerService` akzeptiert bei neuen allgemeinen Mastery-Schreibzugriffen nur `0.0` oder `1.0`, und `GoalCard.tsx` bietet binäre Steuerelemente; `Mastery.java` behält `double` samt Leseschwelle `>= 0.9` für Bestandszeilen. Browser-SRS-Synchronisation kann keinen Verified Recall erzeugen, und signierte Importe bewahren verifizierte Kartenergebnisse (siehe [Completion-Pilot](repo:docs/dev/assessment-gated-completion-pilot.md)). Bei jeder Mastery-Änderung werden freigeschaltete Ziele, Frontier und Fortschrittsübersichten unmittelbar neu berechnet.
