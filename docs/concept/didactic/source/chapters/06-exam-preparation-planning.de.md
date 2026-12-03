## Lernfokus: frei gewählte Lernziele {#sec:exam-preparation-planning}

Ein **Lernfokus** ist eine frei gewählte Menge von Lernzielen eines Fachs, auf die sich eine Lernperson für eine Zeit konzentriert, zum Beispiel die mit ihr vereinbarten Lernziele vor einer Klausur. Die Lernziele müssen nicht zusammenhängen und dürfen aus beliebigen Themen stammen. Ein Lernfokus ist ein Plan für sich: Er braucht keinen Lernabschnitt neben sich. Er hat einen Termin, bis zu dem er gedacht ist; Tages- und Wochenziele entstehen nur durch datierte Lernabschnitte. Einstieg: **Kursplanung → Kurs öffnen → Planung → Lernfokus setzen**.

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

Ob eine absolvierte Aufgabe zu einem qualifizierenden Einheitenabschluss beiträgt, entscheidet im Entwurf vom 19. November die fachlich geprüfte Einheiten- und Prüfungsfassung. Ein Vermerk in `coveredGoalIds` allein trägt diesen Schluss nicht.

In der Kinematik stehen unter **Physik → E-Phase → Übungen** zwei Aufgaben zur Wahl (*Senkrechter Wurf: Vorzeichen, Scheitelpunkt und Rückkehr* sowie *Waagerechter Wurf: Zwei Bewegungen, eine gemeinsame Zeit*), je sechs Teilaufgaben (36 BE) mit deutschen und englischen Lösungen und Bewertungsrastern für schriftliche Bewegungsgesetze, Diagramme und Begründungen ohne Vektorrechnung (ohne Nachweis praktischer Experimentierkompetenz).

### Ein Lernfokus ist ein Plan für sich {#sec:learning-focus-own-plan}

Ein Fachplan gilt, wenn er etwas zu bearbeiten enthält: offene Lernziele eines Lernabschnitts, einen Einheitenauftrag oder einen aktiven Lernfokus. Ein Plan, der nur aus einem Lernfokus besteht, wird deshalb geprüft und übernommen wie jeder andere. Die ausdrückliche Liste der Lernziele zählt; das Backend prüft sie beim Speichern gegen das persönliche Curriculum der Lernperson. Ein Termin ohne Lernziele ist kein Plan.

Wird ein solcher Plan für ein Fach übernommen, ersetzt er den bisherigen Plan dieses Fachs mit dessen Lernabschnitten. Soll ein Lernabschnitt neben dem Lernfokus bestehen bleiben, gehört er in denselben Plan.

Ohne Lernabschnitt zeigt die Planung **Lernfokus gesetzt · kein Tages- oder Wochenziel**. Der Backendstatus nennt den Fortschritt im Lernfokus („Lernfokus: 2 von 6“) und **Zeitplanung offen**.

### Aktive und inaktive Abschnitte {#sec:learning-focus-active-inactive}

Jeder Lernabschnitt, Puffer, Lernfokus und Termin kann einzeln aktiv oder inaktiv sein (fehlendes `active` gilt in Bestandsdaten als aktiv). Inaktive Elemente bleiben sichtbar, bearbeitbar und reaktivierbar, werden aber vor Zielzuordnung und Deduplizierung entfernt: Sie erzeugen weder Soll noch Rückstand, schützen als Puffer keine Tage, gelten nicht als nächster Termin und binden als Lernfokus keine Lernziele.

Deaktivieren verändert weder gespeicherten Lernstand noch persönliche Kursziele oder das laufende aktive Lernziel; Reaktivieren behält die Termine bei. Ein Plan, dessen Lernabschnitte und Lernfokusse alle inaktiv sind, ist die ausdrückliche Pause dieses Plans: Er kann ins Cockpit übernommen werden, um eine zuvor aktive Planung kontrolliert zu pausieren.

### Lernstand, Fokus und Coach-Einstieg {#sec:learning-focus-scope-and-launch}

Lernfokus und Zeitplanung sind getrennte Mengen: Der Lernumfang eines aktiven Lernfokus umfasst genau die sichtbaren atomaren Lernziele der gewählten Lernziele, Themen und Aufgaben (einschließlich bereits erreichter Ziele im Fortschrittsnenner; Voraussetzungen erweitern ihn nicht). Das Cockpit zeigt Gesamtfortschritt und Zielliste ohne erfundenes Wochenpensum oder Bilanzskala (freie Wochen innerhalb aktiver Zeitplanung behalten dagegen ihren Planstand).

Ein gemeinsamer Backendresolver bestimmt den Lernumfang für Anzeige, Planstart und Coach. Bei mehreren aktiven Lernfokussen zählt beim Start der nächste Termin, bei Gleichstand stabil nach Abschnitts-ID; die Mengen verschiedener Lernfokusse werden nie vereinigt. Ein gestarteter Lernfokus gilt auch nach seinem Termin weiter, bis er pausiert oder entfernt wird oder ein anderer ausdrücklich gestartet wird. Eine Planaktivierung setzt den gesamten atomaren Umfang des Lernfokus als Fokus; das aktive Lernziel ist nur der nächste Schritt darin. Nur ein Plan, der sich heute auswerten lässt, legt einen Lernumfang fest. Ist der Plan veraltet oder lässt sich ein Lernziel seines Lernfokus nicht mehr auflösen, bleibt gewöhnliches Lernen im Fach offen, auch wenn die Lernperson Plänen folgt; der Planstatus meldet den Plan weiter als nicht auswertbar.

Im normalen (*optimistischen*) Modus gelten die wirksamen Voraussetzungen innerhalb des Lernfokus (im Kinematik-Beispiel ab *„Bewegungen mit Diagrammen untersuchen“*), ohne externe Grundlagen als beherrscht zu werten oder einzufügen; nur der ausdrücklich eingeschaltete Striktmodus blockiert an offenen externen Voraussetzungen. Ohne aktiven Lernfokus bleibt freies Weiterlernen im persönlichen Curriculum unverändert möglich.

**Lernen starten** führt aus dem Cockpit mit serverseitiger Prüfung der gespeicherten ID und Curriculum-Auswahl direkt zur Providerwahl und zum ausdrücklichen Start einer neuen Lernsession. Dieses Paket schreibt keine Lernergebnisse und leitet aus Themenzuordnungen keine Beherrschung ab.
