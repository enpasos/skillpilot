## Wissenskontext: Was bei Lernenden vorausgesetzt werden darf {#sec:sga-knowledge-context}

Jeder Inhalt, der zu einem Lernziel gehört, ob Erklärung, Beispiel, Aufgabe, Lernkarte, Lernzielbild oder ein Satz des Coachs, richtet sich an Lernende, die manches wissen und anderes noch nicht. Dieses Kapitel bestimmt dieses Wissen als Projektion des Skill-Graphen und nennt, was der Graph dafür leisten muss.

**Implementierungsstand:** Die deterministische Ableitung ist als Werkzeug im Repository umgesetzt (`npm --prefix app run knowledge-context`, [knowledgeContext.ts](repo:app/scripts/lib/knowledgeContext.ts)); die Kennzahlen in @ref{sec:sga-kc-prototype} stammen aus einem Messlauf (Messstand November 2026). Gates, Erzeugungspipelines und die Live-Übergabe an den Coach folgen gestuft gemäß @ref{sec:sga-kc-order}.

### Die Anforderung {#sec:sga-kc-requirement anchors="the-requirement"}

Der Wissenskontext der Lernenden muss eingehalten werden. Dafür gilt dreierlei:

- Der Wissenskontext eines Lernziels wird **deterministisch aus den im Graphen gespeicherten Daten** abgeleitet. Niemand schreibt ihn von Hand.
- Er ist so **kompakt**, dass er jeden einzelnen Schritt begleiten kann.
- Er steht **jedem KI-Schritt, der Inhalte der Skill-Landschaft erzeugt oder prüft**, als ständiger Abgleich zur Verfügung und dem **Coach** zusammen mit dem jeweiligen Ziel.

Anlass waren Inhalte, die Stoff benutzen, der Lernenden an dieser Stelle noch nicht begegnet ist: Eine Einheit zum Ableiten ganzrationaler Funktionen darf in einer Anwendung oder einem Lernzielbild weder $\sin x$ noch $e^x$ zeigen, solange trigonometrische Funktionen und Exponentialfunktionen später kommen. Den umgekehrten Fehler gibt es ebenfalls: eine Aufgabe, die quadratische Gleichungen braucht, obwohl kein Voraussetzungspfad sie bereitstellt.

### Definition {#sec:sga-kc-definition anchors="definition"}

Sei $g$ ein atomares Lernziel. Seine **gesicherten Ziele** $W(g)$ sind die atomaren Ziele, die $g$ nach der normalisierten Relation der [Graph Definition](repo:docs/concept/skill-graph/graph-definition.md) direkt oder transitiv benötigt: vererben, auf atomare Ziele expandieren, transitiv abschließen. Der **Wissenskontext** von $g$ ist die folgende Projektion:

| Teil | Ableitung | Bedeutung |
| --- | --- | --- |
| Ziel | Titel und Beschreibung von $g$ | was hier erarbeitet wird |
| Baut auf | die Ziele aus $W(g)$, die kein anderes Ziel aus $W(g)$ benötigt | die Eingangskompetenzen |
| Gesichert | alle Ziele aus $W(g)$, nach Bereich gruppiert | darf benutzt werden |
| Darauf baut auf | die Ziele, die $g$ direkt benötigen | darf nicht vorweggenommen werden |
| Noch nicht | die ersten Ziele desselben Bereichs außerhalb von $W(g)$: jene, die kein anderes solches Ziel benötigen | der naheliegende Nachbarstoff |
{cols="14%,44%,42%"}

**Was darf eine Erklärung voraussetzen?** Für ein Ziel $g$ dürfen Autoren und Coach auf $W(g)$ und auf Grundwissen zurückgreifen. Was $g$ selbst erarbeitet, führen sie an dieser Stelle ein. Ob etwas zum Grundwissen gehört, etwa eine Alltagserfahrung, klärt die Fachprüfung. Eine Lücke im Katalog allein ist dafür kein Beleg.

Aufgeführt werden nur gewöhnliche Inhaltsziele. Lernkarten- und Orientierungsziele auf einem Voraussetzungspfad tragen den Pfad, erarbeiten aber keinen eigenen Stoff; auf Prüfungsziele zeigt im Zielmodell keine `requires`-Kante (Prüfungen sind Endpunkte von Voraussetzungspfaden, etwaige Altkanten auf Prüfungen sind Reparaturbefunde). Ein Bereich ist ein Cluster direkt unter der Fachwurzel der Landschaft oder eine eigene Wurzel.

Die Projektion hat zwei Ausgaben mit fester Reihenfolge der Einträge. Der **Kern** besteht aus Ziel, „baut auf", „darauf baut auf" und „noch nicht"; er begleitet den Coach. Die **Vollform** ergänzt die gesicherten Ziele; sie begleitet Erzeugung und Review.

Prüfungen und Lernkarten führen keinen neuen Stoff ein. Für ein Prüfungsziel $q$ bleiben Aufgabe, Lösung und Bewertung innerhalb von $W(q)$. Für den Überblick über eine Einheit werden die Kontexte ihrer eigenen Ziele und Prüfungen vereinigt. Für jeden einzelnen Schritt gilt weiter der Kontext des jeweiligen Ziels.

Bei einer Lernkarte prüfen wir Frage und Antwort an ihren Verständniszielen (`originGoalIds`) und deren Wissenskontext. Die Voraussetzungen des gesamten Decks allein reichen dafür nicht aus. Für jeden Kurs prüfen wir, ob Lernende das benötigte Wissen bis zum ersten möglichen Abruf erwerben können. Auch eine sofort freigegebene Karte braucht diese Prüfung.

**Wann braucht die Physik Mathematik?** Im [Beispiel zur Bewegung](repo:docs/concept/skill-graph/learning-unit-design-and-examples.md#sec-sga-ud-phys-math) können Lernende eine bekannte Dreiecksfläche im Zeit-Geschwindigkeits-Diagramm berechnen. Dass die Fläche mit Vorzeichen eine Ortsänderung beschreibt, erarbeiten sie in der Physik. Die allgemeine Integralrechnung bleibt dabei offen. Erst wenn ein späteres Ziel verlangt, selbstständig eine Stammfunktion zu bestimmen, braucht es dafür den entsprechenden mathematischen Voraussetzungspfad.

**Welche Verbindung passt?** Eine konkrete Handlung, die am neuen Ziel bereits beherrscht werden muss, begründet einen Bedarf über `requires`. Eine didaktisch sinnvolle [Reihenfolge](repo:docs/concept/skill-graph/learning-unit-progression.md) unter Geschwistern lässt sich über `after` ausdrücken. Weder diese Reihenfolge noch ein Rückblick im Einstieg erweitert $W(g)$. Für beide Fächer bleibt erkennbar, welche Methode die Person kennenlernt, was sie erklären kann und was sie in einem neuen Fall selbstständig anwendet.

Der Wissenskontext dient der Materialentwicklung. Er ergibt sich aus `contains`, `requires`, Titeln und Beschreibungen. Für eine persönliche Empfehlung gilt zusätzlich der individuelle Nachweisstand einschließlich der nach R1–R5 anerkannten Ziele. Der Vorschlag für die Fachrunde würde dafür die einzeln nachgewiesenen Ziele und die zur Planung freigegebenen eigenen Inhaltsziele bestandener Einheitenfassungen verwenden.

### Was die Ableitung zeigt {#sec:sga-kc-prototype anchors="what-the-derivation-shows"}

Das Werkzeug leitet den Wissenskontext jedes gewöhnlichen atomaren Ziels des kanonischen Katalogs ab. Für Mathematik und Physik:

| Größe | Mathematik, Median | Mathematik, 90. Perzentil | Physik, Median | Physik, 90. Perzentil |
| --- | --- | --- | --- | --- |
| Ziele | 807 | | 478 | |
| Baut auf | 1 | 2 | 1 | 3 |
| Gesichert | 30 | 51 | 54 | 113 |
| Darauf baut auf | 1 | 4 | 1 | 4 |
| Noch nicht | 16 | 25 | 11 | 29 |
| Kern, Zeichen der Titel | 985 | 1.425 | 700 | 1.529 |
{cols="28%,18%,18%,18%,18%"}

Der Kern ist kompakt: etwa 250 bis 450 Tokens an Titeln. Die gesicherten Ziele füllen selten einen ganzen Cluster und lassen sich deshalb nicht auf Clusternamen verkürzen; die Vollform zählt sie auf.

Der zweite Befund wiegt schwerer. **Der abgeleitete Kontext ist genau so gut wie die Kanten.** Für das Mathematikziel „Ganzrationale Funktionen ableiten" sichert der Graph 34 Ziele, und keines davon betrifft lineare, quadratische, Potenz- oder ganzrationale Funktionen; „Ganzrationale Funktionen über Term und Graph beschreiben" und „Potenzen mit natürlichen Exponenten deuten und berechnen" stehen unter „noch nicht". Das Ziel „Ganzrationale Funktionen mit Differentialrechnung analysieren" hat das Ziel zum Ableiten ganzrationaler Funktionen nicht auf seinem Voraussetzungspfad. Die vorhandenen Gates stellen fest, dass `requires` azyklisch, atomar und transitiv minimal ist. Keines stellt fest, dass die Voraussetzungen eines Ziels ausreichen.

In anderen Fächern modelliert der Graph wenige oder keine Voraussetzungen, und der Kontext ist dort leer: Kein gewöhnliches Ziel in Englisch (89 Ziele), Geschichte (156) oder Latein (115) hat eine Voraussetzung, ebenso wenig 178 der 268 Ziele in Deutsch und 339 der 413 Ziele in Politik und Wirtschaft.

### Hinlänglichkeit: Die Eigenschaft, die der Graph gewinnen muss {#sec:sga-kc-sufficiency anchors="sufficiency-the-property-the-graph-must-gain"}

Der Wissenskontext kann Inhalte nur dort binden, wo der Graph **hinlänglich** ist:

- **Ein Ziel ist hinlänglich**, wenn jemand, der $W(g)$ und Grundwissen besitzt, $g$ so lernen kann, wie es beschrieben ist.
- **Ein Artefakt ist kontexttreu**, wenn es nur auf begründetem Grundwissen, $W(g)$ und dem aufbaut, was $g$ selbst erarbeitet.

Ein Review mit dem Wissenskontext als Eingabe liefert drei Arten von Befunden:

| Befund | Behandlung |
| --- | --- |
| Eine benötigte Kompetenz ist ein vorhandenes Ziel außerhalb von $W(g)$. | Kandidat für eine `requires`-Kante. Sie ist eine didaktische Modellierungsentscheidung mit ehrlicher Herkunft und durchläuft die Fachprüfung; die transitive Minimalität gilt weiter. |
| Die Beschreibung des Ziels greift in späteren Stoff. | Befund zur Grenze oder zur Einordnung des Ziels. Der Text wird nie stillschweigend verengt. |
| Eine benötigte Kompetenz fehlt im Katalog und gehört nicht zum Grundwissen. | Die Lücke am konkreten Schritt schließen. Was am Ziel selbst erarbeitet werden kann, dort einführen. Was zuvor beherrscht werden muss, als Vorbereitung modellieren, einordnen und an der Anwendung prüfen. |
{cols="42%,58%"}

Die Ableitung ist deterministisch. Ob ein Text im Kontext bleibt, ist ein Review durch ein Modell oder einen Menschen. Der Kontext macht aus diesem Review eine Frage mit prüfbarer Antwort: Welche Ziele des Katalogs setzt dieser Text voraus, und sind sie alle gesichert?

**Wann ist eine neue Prüfung nötig?** Ändern sich nur die Voraussetzungskanten, kann eine zusätzliche Kante das verfügbare Vorwissen nur erweitern. Ein Vergleich der Graphstände zeigt, für welche Ziele $W(g)$ kleiner wird oder ein bisheriges Ziel verliert. Dort prüfen wir den Inhalt erneut. Ändern sich Zielinhalte, Grundwissen oder Materialien, kann auch bei gleichen Ziel-IDs eine Erklärung ihre Grundlage verlieren.

### Wer den Kontext erhält {#sec:sga-kc-consumers anchors="who-receives-the-context"}

| Empfänger | Verwendung |
| --- | --- |
| Erzeugung und Review von Zieltexten und Kanten | Die Frage nach der Hinlänglichkeit für jedes Ziel; das Review schlägt Kandidatenkanten vor und ergänzt sie nie selbst. |
| Lernzielbilder | Der Bild-Prompt trägt den Kontext; heute trägt er nur Titel und Beschreibung des Ziels. Das Bildreview hält die Kontexttreue fest. |
| Lernkarten | Die Verständnisziele der einzelnen Karte und deren Wissenskontexte begrenzen Frage und Antwort. |
| Übungsaufgaben und Prüfungen | Der Kontext des Prüfungsziels begrenzt Aufgabe, Lösung und Raster. |
| Lerneinheiten | Der Wissenskontext begrenzt die fachlichen Mittel einer Aufgabe. Die geltenden R1–R5 bestimmen gesondert die Anerkennung eigener Ziele. Der Vorschlag für die Fachrunde würde zusätzlich das Gesamturteil über die Einheit und deren Planungsfreigaben prüfen. |
| Lernzielbuch | Ein Baustein nennt, was man vorher braucht: die direkten Voraussetzungen seiner Ziele aus anderen Bausteinen. |
| Coach | Der Kernkontext beschreibt die fachlich vorgesehenen Voraussetzungen. Für die persönliche Empfehlung zählt der individuelle Nachweisstand einschließlich gültiger Anerkennung nach R1–R5. Eine gesonderte Planungsfreigabe durch bestandene Einheitenfassungen gehört zum Vorschlag für die Fachrunde. |
{cols="30%,70%"}

Beim Gespräch über ein konkretes Lernziel braucht der Coach außerdem dessen Platz in der persönlichen Sicht. In Hessen führt der Weg vom aktiven Ziel „Waagerechter Wurf analysieren“ über „Zwei Bewegungen zugleich“ und E.1 „Bewegungen und ihre Beschreibung“ zur Einführungsphase der Physik. Das Backend ermittelt die sichtbare Einordnung und die direkten fachlichen Voraussetzungen aus dem gespeicherten Zustand. Dafür benötigt es keinen Gesprächsverlauf. Zu einer Voraussetzung kann ein persönlicher Einzelbeleg vorliegen. Fehlt er, bleibt offen, was der Lernende schon versteht. Ist eine Voraussetzung im aktuellen Abschnitt für die Planung erlassen, nennt der Coach den Abschnitt und den belegten Grund. Der Bedarf kann entfallen sein oder eine bestandene Prüfung kann ihn abdecken.

Beim Einstieg in eine gewählte Einheit kann der Coach ihre Leitfrage aufgreifen. Möchte der Lernende die Übung an seinem aktuellen Fachziel bearbeiten, verwendet der Coach dieselbe Aufgabenstellung wie die Lernkarte. Wünscht der Lernende Karten oder eine Prüfung, verwendet der Coach die angebotene Aktivität der Einheit. Die Kartenrunde übt die zugehörigen Karten des bestehenden Stapels. Der Status einer Prüfung richtet sich nach ihrem eigenen Abschlussvertrag. Das Blättern in der Karte lässt den Gesprächsfokus bestehen. Im Prüfungsversuch erhält der Coach die freigegebene Aufgabe. Fachliche Hilfen aus dem Lernkontext bleiben dem Lernmodus vorbehalten.

### Reihenfolge der Einführung {#sec:sga-kc-order anchors="order-of-introduction"}

1. **Ableiten.** Ein deterministisches Werkzeug im Repository und ein Bericht je Fach. Kein Gate ändert sich. Diesen Schritt gibt es.
2. **Hinlänglichkeit prüfen**, blockweise, beginnend mit einem Pilotblock je Fach. Der Anteil der Ziele mit Befund zeigt, was es kostet, ein Fach hinlänglich zu machen. Im Pilot (Ableitungseinstieg der Mathematik, Kinematik der Einführungsphase der Physik; Messstand November 2026) fanden beide unabhängigen Reviewer die Voraussetzungen bei 20 von 39 Zielen nicht ausreichend; die Einstiegskette der Analysis sichert keine Algebra der Klassen 7 bis 9 ([Pilotprotokoll](repo:docs/dev/knowledge-context-sufficiency-pilot-2026-11-13.md)).
3. **Kontexttreue prüfen** bei Bildern, Karten und Aufgaben, zusammen mit dem Entwurf der Lerneinheiten eines Blocks.
4. **Den Coach bedienen**, je Fach, sobald das Fach hinlänglich ist. Ein Kontext aus einem nicht hinlänglichen Graphen würde verbieten, was Lernende tatsächlich wissen.

Zwei Entscheidungen sind offen: ob die Hinlänglichkeit ein Meilenstein-Gate wird und an welchem Meilenstein; und ob Titel und Beschreibungen als gespeicherte Daten genügen oder ob Ziele die Begriffe nennen sollen, die sie einführen, damit sich Texte maschinell vorprüfen lassen. Beide werden mit den Zahlen der Pilotblöcke entschieden.
