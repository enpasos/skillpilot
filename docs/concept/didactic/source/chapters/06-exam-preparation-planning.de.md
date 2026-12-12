## Lernfokus: frei gewählte Lernziele {#sec:exam-preparation-planning}

Vor einer Klausur möchte eine Schülerin noch einmal Bewegungsdiagramme deuten und den waagerechten Wurf üben. Beides kann in einem **Lernfokus** stehen. Er bündelt frei gewählte Lernziele eines Fachs, auch über mehrere Themen hinweg. Ein Termin gibt an, bis wann die Schülerin daran arbeiten möchte. Erst datierte Lernabschnitte legen ein Tages- oder Wochenpensum fest. Die Auswahl erfolgt über **Kursplanung → Kurs öffnen → Planung → Lernfokus setzen**.

Der Lernfokus ersetzt seit dem 3. Dezember 2026 die frühere Klausurvorbereitung (Entscheidung des Product Owners). Entfallen sind der Vergleich von Klausurstoff und Aufgabenabdeckung und die Vorschau „Vorbereitung vervollständigen“ mit dem daraus erzeugten Lernabschnitt. Was die Lernperson bearbeitet, sagt jetzt die Auswahl selbst.

### Auswahl und passende Aufgaben {#sec:learning-focus-selection}

:::table{cols="4.4cm,X"}
| Bereich | Bedeutung |
| --- | --- |
| **Lernziele** | Einzeln angekreuzte Lernziele aus beliebigen Themen. Ein Häkchen an einem Thema wählt alle sichtbaren Lernziele seines `contains`-Unterbaums. |
| **Passende Aufgaben** | Aufgaben, deren ausdrücklich zugeordnete Lernziele (`examData.coveredGoalIds`) alle in der Auswahl liegen. Eine angekreuzte Aufgabe ist Teil des Lernfokus. |
| **Termin** | Der Tag, bis zu dem der Lernfokus gedacht ist. Er erzeugt kein Pensum und beendet den Lernfokus nicht. |
:::

Lernziele und Aufgaben werden getrennt gezählt, kanonische Ziele jeweils höchstens einmal. Eine Aufgabe zählt erst, wenn sie angekreuzt ist. Eine `requires`-Kante macht ein Lernziel nicht zum Teil der Auswahl. Verweist `coveredGoalIds` auf einen kanonischen Cluster, den die Kursansicht in sichtbare Einzelziele auflöst, fasst die Referenz nur diese sichtbaren Ziele zusammen; ausgeblendete Ziele kommen dadurch nicht in den Kurs.

Die Zuordnung in `coveredGoalIds` hilft bei der Aufgabenauswahl. Ob ein bestandenes Ergebnis für einen Einheitenauftrag zählt, hängt von der gewählten Fassung und ihren Pflichtteilen ab. Die darüber hinausgehende Anrechnung im Vorschlag vom 19. November erläutert @ref{sec:implicit-completion}.

In der Kinematik stehen unter **Physik → E-Phase → Übungen** zwei Aufgaben zur Wahl (*Senkrechter Wurf: Vorzeichen, Scheitelpunkt und Rückkehr* sowie *Waagerechter Wurf: Zwei Bewegungen, eine gemeinsame Zeit*), je sechs Teilaufgaben (36 BE) mit deutschen und englischen Lösungen und Bewertungsrastern für schriftliche Bewegungsgesetze, Diagramme und Begründungen ohne Vektorrechnung (ohne Nachweis praktischer Experimentierkompetenz).

### Ein Lernfokus ist ein Plan für sich {#sec:learning-focus-own-plan}

Ein aktiver Lernfokus genügt als eigener Fachplan. Ebenso kann der Plan offene Ziele eines Lernabschnitts oder einen Einheitenauftrag enthalten. Beim Speichern prüft das Backend die ausgewählten Ziele gegen den Persönlichen Lehrplan. Ein Termin allein genügt nicht.

Wird ein solcher Plan für ein Fach übernommen, ersetzt er den bisherigen Plan dieses Fachs mit dessen Lernabschnitten. Soll ein Lernabschnitt neben dem Lernfokus bestehen bleiben, gehört er in denselben Plan.

Ohne Lernabschnitt zeigt die Planung **Lernfokus gesetzt · kein Tages- oder Wochenziel**. Der Backendstatus nennt den Fortschritt im Lernfokus („Lernfokus: 2 von 6“) und **Zeitplanung offen**.

### Aktive und inaktive Abschnitte {#sec:learning-focus-active-inactive}

Jeder Lernabschnitt, Puffer, Lernfokus und Termin kann einzeln aktiv oder inaktiv sein (fehlendes `active` gilt in Bestandsdaten als aktiv). Inaktive Elemente bleiben sichtbar, bearbeitbar und reaktivierbar, werden aber vor Zielzuordnung und Deduplizierung entfernt: Sie erzeugen weder Soll noch Rückstand, schützen als Puffer keine Tage, gelten nicht als nächster Termin und binden als Lernfokus keine Lernziele.

Deaktivieren verändert weder gespeicherten Lernstand noch persönliche Kursziele oder das laufende aktive Lernziel; Reaktivieren behält die Termine bei. Ein Plan, dessen Lernabschnitte und Lernfokusse alle inaktiv sind, ist die ausdrückliche Pause dieses Plans: Er kann ins Cockpit übernommen werden, um eine zuvor aktive Planung kontrolliert zu pausieren.

### Lernstand, Fokus und Coach-Einstieg {#sec:learning-focus-scope-and-launch}

Lernfokus und Zeitplanung sind getrennte Mengen: Der Lernumfang eines aktiven Lernfokus umfasst genau die sichtbaren atomaren Lernziele der gewählten Lernziele, Themen und Aufgaben (einschließlich bereits erreichter Ziele im Fortschrittsnenner; Voraussetzungen erweitern ihn nicht). Das Cockpit zeigt Gesamtfortschritt und Zielliste ohne erfundenes Wochenpensum oder Bilanzskala (freie Wochen innerhalb aktiver Zeitplanung behalten dagegen ihren Planstand).

Für die Anzeige, den Planstart und den Coach bestimmt das Backend denselben Umfang. Bei mehreren aktiven Lernfokussen wählt es zunächst den mit dem frühesten Termin. Bei Gleichstand entscheidet die Abschnitts-ID. Jeder Lernfokus behält seine eigene Zielmenge. Ein gestarteter Lernfokus gilt auch nach seinem Termin, bis die Person ihn pausiert, entfernt oder einen anderen startet. Das aktive Lernziel bezeichnet nur den aktuellen Schritt darin.

Lässt sich der Plan oder ein Ziel des Lernfokus nicht mehr auflösen, kann die Person im Fach gewöhnlich weiterlernen. Im Status bleibt sichtbar, dass der Plan derzeit nicht auswertbar ist.

Im normalen (*optimistischen*) Modus gelten die wirksamen Voraussetzungen innerhalb des Lernfokus (im Kinematik-Beispiel ab *„Bewegungen mit Diagrammen untersuchen“*), ohne externe Grundlagen als beherrscht zu werten oder einzufügen; nur der ausdrücklich eingeschaltete Striktmodus blockiert an offenen externen Voraussetzungen. Ohne aktiven Lernfokus bleibt freies Weiterlernen im persönlichen Curriculum unverändert möglich.

Beim Lernen im Chat gelten die Regeln aus @ref{sec:autopilot-mode}. Wer vom Cockpit aus einsteigen möchte, kann **Lernen starten** wählen. Nach der Prüfung der gespeicherten ID und Curriculum-Auswahl durch den Server wählt die Person einen Anbieter und startet ausdrücklich eine neue Sitzung. Dieser Einstieg schreibt keine Lernergebnisse.
