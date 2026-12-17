## Bausteine entwerfen: Kriterien und Beispiele {#sec:sga-unit-design}

Ein Ball fliegt senkrecht nach oben und kehrt nach vier Sekunden auf die Abwurfhöhe zurück. Seine mittlere Geschwindigkeit in vertikaler Richtung war null. Wie passt das zu der weiten Strecke, die er zurückgelegt hat? Und in welchem Augenblick war seine Geschwindigkeit tatsächlich null?

Solche Fragen geben dem **kanonischen Lernfluss** seine Richtung. Lernende entdecken eine Idee, verstehen, was sie erklärt, und setzen sie später selbstständig in einer neuen Situation ein. Beim Entwurf eines [Bausteins](repo:docs/concept/skill-graph/learning-units.md#sec-building-blocks) klären wir deshalb zuerst, welche Frage er beantwortet, welche Idee er erschließt und woran man das neue Können erkennt. Danach ordnen wir die vorhandenen Ziele und Aufgaben zu.

Dieses Kapitel zeigt das Vorgehen an Beispielen. Was ein Baustein, ein Ordner und ein Kurs ist, steht im Kapitel [Vom Lernziel zum Kurs](repo:docs/concept/skill-graph/learning-units.md). Wo hier von einer Einheit die Rede ist, gilt die Aussage für jede dieser Größen.

### Kanonischer Lernfluss in Mathematik und Physik {#sec:sga-ud-foundation anchors="1-establish-a-secure-foundation"}

Die Physik fragt, wie sich die Bewegung des Balls beschreiben und vorhersagen lässt. Die Mathematik fragt allgemeiner, wie aus der Änderung einer Größe über ein Intervall ihre Änderungsrate an einer Stelle hervorgeht. Beide Fächer verfolgen eigene Fragen. Sie treffen sich dort, wo eine Idee aus dem einen Fach im anderen eine Erklärung oder Vorhersage ermöglicht.

| Erkenntnisschritt | Was Lernende am Beispiel des Balls tun können |
| --- | --- |
| Beobachten | Aufstieg, Umkehr und Abstieg beschreiben und gleiche Höhen zu verschiedenen Zeiten erkennen. |
| Messen und rechnen | Die vorzeichenbehaftete Höhenänderung durch die verstrichene Zeit teilen. Auf dem ganzen Flug heben sich die Änderungen auf. Die zurückgelegten Strecken addieren sich. |
| Darstellen | Im Zeit-Ort-Diagramm die Steigung der Sekante für ein Intervall deuten und untersuchen, wie sie sich bei kürzeren Intervallen verändert. |
| Verallgemeinern | Die Tangentensteigung als lokale Änderungsrate deuten und aus den Steigungen an einzelnen Stellen die Ableitungsfunktion gewinnen. |
| Anwenden | Am höchsten Punkt die waagerechte Tangente erklären und begründen, warum die Beschleunigung auch bei $v=0$ nach unten zeigt. |
| Modellieren und prüfen | Für einen Wurf von einer Plattform Anfangswerte und Achsenrichtung wählen, die Flugzeit vorhersagen und die Vorhersage mit Messwerten vergleichen. |
{cols="30%,70%"}

Die Schritte können sich über mehrere Schuljahre verteilen. Beim Wiederaufgreifen einer Idee zeigt der Einstieg, was das vertraute Modell schon erklärt und wo es an seine Grenze kommt. Eine mittlere Geschwindigkeit beschreibt ein Intervall. Um den Zeitpunkt der Umkehr zu finden, brauchen wir eine Aussage über einzelne Augenblicke. Den umgekehrten Weg von der Geschwindigkeit zur Ortsänderung zeigt Abschnitt~@ref{sec:sga-ud-phys-math} zunächst ohne Integralrechnung.

**Die Mathematik führt die Frage weiter.** Beim Wurf mit positiver Achse nach oben gilt am höchsten Punkt $v=0$ und $a<0$. Reicht schon die waagerechte Tangente für einen Hoch- oder Tiefpunkt? An einer inneren Stelle mit $f'(x_0)=0$ sichert $f''(x_0)<0$ einen Hochpunkt und $f''(x_0)>0$ einen Tiefpunkt. Bei $f''(x_0)=0$ bleibt die Frage offen. Für $f(x)=x^3$ und $g(x)=x^4$ verschwinden bei null beide Ableitungen. Nur bei $g$ wechselt die erste Ableitung dort das Vorzeichen von Minus zu Plus. Der Vergleich erklärt, warum nur $g$ dort einen Tiefpunkt hat.

**Die Physik prüft das Modell.** Wer für denselben Wurf die positive Achsenrichtung umkehrt, erhält andere Vorzeichen für Geschwindigkeit und Beschleunigung. Die vorhergesagte Flugzeit muss gleich bleiben. An dieser Veränderung sieht man, ob die Person Messung, Darstellung und Modell selbstständig verbinden kann.

### Einen Baustein sinnvoll abgrenzen {#sec:sga-ud-boundary anchors="2-recognising-a-meaningful-boundary"}

Das Lernversprechen bestimmt, was zusammengehört. Für den grafischen Einstieg in die Ableitung könnte es lauten „Ich kann an einem unbekannten Graphen erklären, wie aus mittleren Änderungsraten die Steigung an einem Punkt hervorgeht.“ Eine Aufgabe, die dazu zwingend eine symbolische Grenzwertrechnung verlangt, prüft mehr. Entweder gehört diese Rechnung ausdrücklich zum Anspruch oder die Aufgabe für den gemeinsamen Kern muss sich grafisch lösen lassen.

**Vom Kern zur Erweiterung.** Eine Erweiterung fügt ein eigenes Können hinzu. Sie kann in einem Kurs verpflichtend sein. Für den Kern prüfen wir die Voraussetzungen und lösen die Aufgabe einschließlich aller für das Bestehen nötigen Schritte ohne die Erweiterung und ohne Vorgriff auf spätere Einheiten. Auch eine passende Überschrift und eine formal gültige Reihenfolge können eine solche Lücke verdecken.

**Vom Fach zum Kurs.** Gleiches Können behält fachübergreifend dieselbe Zielidentität. Das Kriterium für Extremstellen mit der zweiten Ableitung kann in einem Kurs ein reguläres Ziel mit eigener Prüfung sein und in einem anderen nur die nötige Vorbereitung auf die begründete Wahl eines Verfahrens. Die Vorbereitung bringt ihre Prüfung nicht automatisch mit. Deshalb vergleichen wir den Lernweg auch mit einem Kurs, in dem das Ziel eine andere Rolle hat (Abschnitt~@ref{sec:sga-vp-units}). Im Gespräch hilft ein Satz zum konkreten Bedarf. „Mit der Steigung kannst du gleich herausfinden, wie schnell der Ball in diesem Augenblick ist.“

**Vom Baustein zum Baustein.** Ein Vergleich von Federpendel und elektrischem Schwingkreis braucht beide Modelle. Setzt schon die Erklärung des Schwingkreises das Pendel voraus? Das entscheidet eine Probe: Wir lösen die Abschlussaufgabe zum Schwingkreis und lassen alles weg, was nur der Baustein zum Pendel lehrt. Gelingt die Lösung, gibt es keinen Pfeil. Dass beide Aufgaben eine Begründung oder ein Diagramm verlangen, zählt dabei nicht. Solche allgemeinen Fähigkeiten wachsen in jedem Baustein mit.

**Vom Thema zum Ordner.** Ein Thema wie Mechanik kehrt an mehreren Stellen des Kurses wieder. Es ist ein Merkmal der Bausteine und noch kein Ordner. Einen Ordner bilden Bausteine, die zusammen eine größere Frage beantworten und mit einem verbindenden Baustein enden. Trägt eine Gruppe nur ein gemeinsames Schlagwort, stehen ihre Bausteine direkt eine Ebene höher.

Wie lässt sich die Grenze prüfen? Wir lösen die Abschlussaufgabe der ersten Einheit mit dem bis dahin verfügbaren Wissen. Müssen wir dabei auf die nächste Einheit vorgreifen, prüfen wir die Gliederung und den fachlichen Bedarf am Lernversprechen. Jede Änderung einer Voraussetzung braucht eine eigene fachliche Begründung.

#### Der Wissenskontext einer Einheit {#sec:sga-ud-frame anchors="the-knowledge-context-of-a-unit"}

Der [Wissenskontext](repo:docs/concept/skill-graph/knowledge-context.md) zeigt für jedes Ziel, welches Vorwissen der Graph sichert. Der Überblick über die ganze Einheit hilft beim Entwurf. Für eine Erklärung zählt das Vorwissen am jeweiligen Lernziel. Für eine Prüfung zählen die Voraussetzungen dieser Prüfung, auch in Musterlösung und Bewertungsraster.

So kann eine Einheit zunächst Ableitungen ganzrationaler Funktionen erarbeiten. Ein Beispiel mit $\sin x$ oder $e^x$ verlangt zusätzliche Kenntnisse. Solange diese fehlen, wählen wir ein Beispiel aus den ganzrationalen Funktionen. Braucht schon die versprochene Leistung selbst weiteres Vorwissen, prüfen wir den Voraussetzungspfad oder die Einheitsgrenze.

### Lernen, nachweisen und weiterlernen {#sec:sga-ud-loop anchors="3-learn-demonstrate-and-continue-learning"}

„Ein Ball rollt vom Tisch. Wo landet er?“ Beim Erarbeiten macht die Frage ein Ziel sichtbar. Der Coach kann die horizontale Bewegung und den Fall zunächst an einem Beispiel erklären, eine Zeichnung vormachen und beim nächsten Beispiel schrittweise weniger helfen. Eine passende Übung am Ende des Lernpfads gibt Gelegenheit, den Landepunkt selbst vorherzusagen.

Beim Direktversuch sehen Lernende das Lernversprechen und die erforderlichen Leistungen. Eine Aufgabe zur Überlagerung lässt die Person selbst entscheiden, wie sie beide Bewegungen zeitlich verbindet. Ob ein solcher Wurf tatsächlich auszuführen ist, hängt vom versprochenen Können ab. Eine Auswertung vorgegebener Daten kann die eigenhändige Durchführung eines Versuchs offenlassen.

Zeigt sich eine Lücke, greift der Coach die offene Frage wieder auf und nimmt die Hilfe schrittweise zurück. Ein erneuter Versuch mit derselben Aufgabe bleibt möglich. Nach Einsicht in die Lösung zeigt ein hinreichend neuer Fall besser, ob die Person das Modell selbst wählen kann. Die geltenden Regeln für [Prüfungsversuche](repo:docs/concept/skill-graph/context-and-views.en.md#sec-exams) bleiben dabei bestehen.

Vom Einstieg bis zum Abschluss soll die Person im Coach-Chat lernen, unterbrechen und wieder einsteigen können. In der Erprobung lassen wir sie nach einer Pause an der offenen Frage weiterarbeiten und an einem veränderten Fall erklären, was sie nun selbst entscheiden kann. Die formale Prüfung des Graphen allein gibt darüber keine Auskunft.

### Hauptbeispiel: Gleichmäßig beschleunigte Bewegung (Physik Sekundarstufe II) {#sec:sga-ud-physics anchors="4-main-example-motion-with-constant-acceleration-upper-secondary-physics"}

#### Lernversprechen und innerer Zusammenhang {#sec:sga-ud-phys-promise anchors="learning-promise-and-coherence"}

**Kandidat:** „Ich kann eine eindimensionale Bewegung mit konstanter Beschleunigung selbstständig modellieren, berechnen und erklären." Lernende wählen Koordinatenachse und Vorzeichen, berücksichtigen Anfangsort und Anfangsgeschwindigkeit und verknüpfen Ort, Geschwindigkeit und Beschleunigung in Formeln und Diagrammen.

Die Leitfrage kann lauten: „Wie beschreibe ich einen geworfenen Ball vom Abwurf bis zum Aufprall mit einem einzigen Modell?" Freier Fall aus der Ruhe und senkrechter Wurf sind hier Fälle desselben Modells. Sie werden nicht bloß wegen unterschiedlicher Bezeichnungen in zwei Ein-Ziel-Einheiten zerlegt. Unterschiedliche Anfangsbedingungen machen den gemeinsamen Zusammenhang sichtbar.

Für die Zeit ab dem gewählten Startzeitpunkt liefert konstante Beschleunigung:

$$
x(t)=x_0+v_0t+\tfrac12at^2,\qquad v(t)=v_0+at,\qquad a(t)=a.
$$

In einem Kurs, in dem Ableitungen bereits zur Verfügung stehen, können Lernende damit die Zusammenhänge von $x$ nach $v$ und von $v$ nach $a$ prüfen und physikalisch deuten. Das ist keine Pauschalannahme für jeden Einstiegskurs. Das quadratische Weg-Zeit-Gesetz lässt sich ohne Integralrechnung herleiten oder als Modellgleichung bereitstellen; der hier beschriebene Einstieg setzt keine formale Integralrechnung voraus.

Die folgenden vereinfachten Werte veranschaulichen den Zusammenhang für einen senkrechten Wurf ab Abwurfhöhe ($x_0=0$, $v_0=+20\,\mathrm{m/s}$, $a=-10\,\mathrm{m/s^2}$, ohne Luftwiderstand, bis zur Rückkehr auf Abwurfhöhe):

| $t$ in $\mathrm{s}$ | $x$ in $\mathrm{m}$ | $v$ in $\mathrm{m/s}$ | $a$ in $\mathrm{m/s^2}$ |
| --- | --- | --- | --- |
| $0$ | $0$ | $+20$ | $-10$ |
| $1$ | $15$ | $+10$ | $-10$ |
| $2$ | $20$ | $0$ | $-10$ |
| $3$ | $15$ | $-10$ | $-10$ |
| $4$ | $0$ | $-20$ | $-10$ |
{cols="25%,25%,25%,25%"}

Bei $t=2\,\mathrm{s}$ erreicht der Ort sein Maximum und die Geschwindigkeit ist null, während die Beschleunigung bei $-10\,\mathrm{m/s^2}$ bleibt. Die Tabelle dient ausschließlich der Konzeptprüfung; sie ist keine freigegebene Prüfungsaufgabe.

#### Einstieg und Anschluss {#sec:sga-ud-phys-entry anchors="entry-and-continuation"}

Benötigt werden die mathematischen Fertigkeiten, die diese Aufgaben tatsächlich verlangen: mit Termen und Einheiten umgehen sowie Gleichungen einschließlich auftretender quadratischer Gleichungen lösen. Verlangt die gewählte Aufgabe Ableitungen, müssen auch diese vorab verfügbar sein. Eine in der Physikaufgabe sichtbare Anwendung beweist nicht pauschal die vollständigen entsprechenden Mathematikziele; dafür zählen deren eigene Bedeutung und gültiger Nachweis.

Der Wissenskontext dieses Beispiels sichert die Beschreibung von Bewegungen in Diagrammen, die gleichförmige Bewegung sowie Durchschnitts- und Momentangeschwindigkeit, dazu lineare Funktionen und das Lesen von Graphen. Vektoren und Bewegungen in zwei Dimensionen, Kräfte als Ursachen sowie Ableitungen und Integrale sind nicht gesichert. Für die Aufprallzeit beim Wurf von einer Plattform verlangt die Aufgabe zudem das Lösen einer quadratischen Gleichung. Keines der beiden Ziele sichert dieses Vorwissen. Wir prüfen deshalb den Voraussetzungspfad und die Anforderungen der Aufgabe.

Die gleichförmige Bewegung kann einen sinnvollen fachlichen Einstieg bilden, etwa um Geschwindigkeit und Beschleunigung voneinander abzugrenzen. Daraus entsteht keine Pflicht, zuvor jede kalendarisch früher liegende Physikeinheit abzuschließen.

Darauf aufbauende Kraft-und-Bewegungs-Aufgaben oder spätere Anwendungen mit Energie und Bahnkurven können anschließen. Kräfte und Energie sind dort neue Konzepte und durch diesen Kinematiknachweis noch nicht gemeistert. Der Kandidat beansprucht weder eine überall verbindliche amtliche Reihenfolge noch eine Sperre für alle übrigen Physikthemen.

#### Was eine selbstständige Prüfung sichtbar machen muss {#sec:sga-ud-phys-assessment anchors="what-an-independent-assessment-must-reveal"}

Eine mögliche Aufgabe beschreibt einen von einer erhöhten Plattform senkrecht nach oben geworfenen Ball. Ohne vorgegebenen Lösungsweg stellen Lernende das Modell auf, bestimmen den höchsten Punkt und einen späteren Aufprall und erläutern passende Orts-, Geschwindigkeits- und Beschleunigungsdiagramme. Der Luftwiderstand wird ausdrücklich vernachlässigt; das betrachtete Zeitintervall endet beim ersten Aufprall.

Eine ergänzende Variante verändert die Abwurfhöhe oder gibt die positive Koordinatenachse nach unten vor. Entscheidend ist, ob Anfangsbedingungen und Vorzeichen aus der Situation abgeleitet statt aus einer vertrauten Zahlenfolge übernommen werden. Nicht jede Einzelaufgabe muss jeden Aspekt wiederholen; die maßgebliche Aufgabenmenge muss das gesamte beanspruchte Lernversprechen abdecken.

| Beobachtung | Bedeutung für den beanspruchten Nachweis |
| --- | --- |
| „Am höchsten Punkt gilt $v=0$, also auch $a=0$." | Die zentrale Unterscheidung fehlt; das vollständige Bewegungsmodell ist noch nicht nachgewiesen. |
| Ein korrekt aufgestelltes Modell enthält einen einzelnen Rechenfehler bei konsistenter Folgerechnung. | Kein automatischer Gegenbeleg gegen das Modellverständnis; Beurteilung nach der geltenden regulären Bewertungsregel. |
| Nach einem Achsenwechsel drehen sich die Vorzeichen um, der vorhergesagte Aufprall bleibt aber physikalisch konsistent. | Hinweis auf tragfähiges, übertragbares Verständnis statt bloßem Formeleinsatz. |
{cols="42%,58%"}

Eine reguläre Bestehensregel, unter der die erste Fehlvorstellung vollständig durch andere Punkte ausgeglichen werden könnte, passt nicht zum beanspruchten Nachweis. Umgekehrt folgt daraus keine Pflicht zur Fehlerlosigkeit. Diese Anforderung muss in der regulären Aufgabe und Bewertungsskala umgesetzt sein, ohne versteckte Zusatzbedingung. Kann die bestehende Gesamtpunktbewertung den Anspruch nicht tragen, müssen Prüfung oder beanspruchte Abdeckung vor einer Freigabe überarbeitet werden. Die Aufgabenskizzen und Gegenbeispiele ersetzen noch keine ausgearbeitete, unabhängig geprüfte Produktionsrubrik.

Bei der Fehlvorstellung am höchsten Punkt setzt das Weiterlernen genau dort an: etwa über den Vergleich der Geschwindigkeit unmittelbar davor und danach, passende Diagramme und die Unterscheidung zwischen Momentanwert und Änderungsrate. Eine frische Situation prüft anschließend dieselbe Unterscheidung selbstständig.

#### Ein größerer Kandidat: Kinematik einschließlich Überlagerung {#sec:sga-ud-phys-larger anchors="a-larger-candidate-kinematics-including-superposition"}

Die hessische E.1-Lernkarte für G8 und G9 verbindet Messung und eindimensionale Bewegungsmodelle mit der Vorhersage eines waagerechten Wurfs. Der Wurf stammt curricular aus E.3 und hat hier seinen Lernort in E.1. Der Zuschnitt eignet sich, um das Zusammenspiel mehrerer Kompetenzen in einer größeren Einheit zu prüfen.

Ein möglicher Verlauf führt von Darstellungen für Ort, Geschwindigkeit und Beschleunigung über gleichförmige und gleichmäßig beschleunigte Bewegungen zu unabhängigen Komponenten und deren Überlagerung. Für einen idealisierten Wurf ohne Luftwiderstand werden horizontale und vertikale Bewegung in einem festen Bezugssystem getrennt beschrieben und zur **gleichen Zeit** wieder zusammengeführt. Die Unabhängigkeit folgt aus diesem Modell; sie gilt nicht für beliebige überlagerte Bewegungen.

Die Lernkarte beginnt mit „Gleichförmige Bewegung“. In „Freier Fall schwerer Kugeln“ liegen die Teile A und D, in „Kugel und Feder, Luft und Vakuum“ der Teil C und in „Zwei Bewegungen zugleich“ der Teil B. Alle vier Abschnitte haben einen eigenen Einstieg. Im ausdrücklich gewählten E.1-Auftrag zählen alle vier Prüfungserfolge der passenden Fassung. Wer A, B und C löst, muss in D noch Bewegungsdiagramme zeichnen und die Ortsänderung von der zurückgelegten Strecke nach einer Umkehr unterscheiden. [Teile, Schwellen und Planungswirkung (§13)](repo:docs/concept/skill-graph/assessment-gated-completion.md#sec-unit-assessment-example)

#### Was der E.1-Nachweis für weitere Lernschritte bedeutet {#sec:sga-ud-phys-recognition anchors="recognition-inside-a-larger-unit"}

Von den zwölf Inhaltszielen des E.1-Vertrags kann nur die beschleunigte Bewegung für die Planung angerechnet werden. Dafür genügt D, wenn der Beleg schon bei der Bewertung an die geprüfte Freigabe gebunden war. Bei den übrigen elf reicht die beobachtete Leistung nur für einen Ausschnitt oder fehlt ganz: Wer vorgegebene Falldaten richtig deutet, hat noch keinen eigenen Fallversuch durchgeführt. Die E.1-Route kann abgeschlossen sein, während ein gesondert eingeplanter Versuchsauftrag offen bleibt. Die Fachrunde beurteilt, ob die vier Leistungen das vereinbarte Versprechen tragen und ob ein anders gefasstes Lernversprechen mit weniger Pflichtteilen auskäme. [Prüfung jedes Atoms](repo:curricula/DE/Gymnasium/quality/learning-units/physics-he-e1-planning-release-2026-11-24/coverage-review.actual.json)

#### Was Schulbuchstrukturen zeigen {#sec:sga-ud-phys-textbooks anchors="what-textbook-structures-show"}

Schulbücher werden daraufhin untersucht, wie sie Zusammenhang, Vorwissen, innere Reihenfolge und Abschlüsse begründen. Daraus entstehen eigene Entwürfe; Aufgaben, Texte oder Kapitelstrukturen werden nicht als Vorlage übernommen. Die folgenden ersten Beobachtungen haben den Stand November 2026:

- Die veröffentlichte Zuordnung von **Impulse Physik Oberstufe** zu Hessen (Klett, 2022, PDF-Seiten 2--3) führt innerhalb des ersten Buchkapitels von der geradlinigen Bewegung über den freien Fall und zweidimensionale Bewegungen zu Wurf- und Kreisbewegungen. Kräfte folgen im zweiten Kapitel. Das zeigt eine größere thematische Klammer mit inneren Lernschritten. [Verlagsdokument](https://asset.klett.de/assets/1fe831bc/Stoffverteilungsplan_Impulse_Physik_Oberstufe_HE.pdf)
- **OpenStax Physics**, Kapitel 5, begründet seine Reihenfolge ausdrücklich: Vektoroperationen bereiten mehrere zweidimensionale Anwendungen vor. Den Zusammenhang stiftet hier also eine gemeinsame Methode. Das Kapitel umfasst auch weitere Anwendungen; seine Grenze deckt sich nicht einfach mit unserer vorgeschlagenen Kinematikgrenze. [Kapiteleinleitung](https://openstax.org/books/physics/pages/5-introduction)
- Im Abschnitt zum schiefen Wurf stehen Komponentenzerlegung und gemeinsame Zeit im Mittelpunkt. Unterrichtshinweise verbinden Verständnisfragen mit einer gezielten Rückkehr zu Schwierigkeiten. Das verweist auf innere Verständnissicherungen. [Abschnitt 5.3](https://openstax.org/books/physics/pages/5-3-projectile-motion)

**Unser Fazit:** Ein Thema kann eine größere Einheit bilden und zugleich wichtige innere Sicherungspunkte benötigen. Ein Buchkapitel liefert einen begründbaren Kandidaten, aber noch keinen Beleg für eine vollständige SkillPilot-Anwendungsprüfung. Die lineare Lesereihenfolge eines Schulbuchs ist kein Voraussetzungsgraph, und weder eine Kapitelnummer noch ein großer Kapitelabschlusstest legt die einzig sinnvolle Grenze unserer Einheiten und Zwischenprüfungen fest. Die genannten Quellen belegen weder die Wirksamkeit unseres Zuschnitts noch einen aktuell verbindlichen Lehrplan.

#### Mathematische Methoden müssen rechtzeitig verfügbar sein {#sec:sga-ud-phys-math anchors="mathematical-methods-must-be-available-in-time"}

Tangenten-, Ableitungs- oder Flächenverfahren dürfen nur genutzt werden, wenn die dafür benötigten Kompetenzen zuvor erworben wurden oder in der Einheit ausdrücklich aufgebaut werden. „Für dasselbe Schuljahr vorgesehen" genügt nicht. Für jede abhängige Aktivität muss geklärt sein, ob die Methode an dieser Stelle tatsächlich zur Verfügung steht. Mögliche Lösungen sind eine rechtzeitige fachübergreifende Abstimmung, der explizite Aufbau der fehlenden Methode oder ein tragfähiger anderer Zugang bei unverändertem Kompetenzanspruch.

Für den hier beschriebenen Einstieg genügt ein fachlich korrekter Weg ohne formale Integration: Bei linearer Geschwindigkeit liefern Rechtecke und Dreiecke die vorzeichenbehaftete Ortsänderung. Flächen unterhalb der Zeitachse zählen negativ; bei einem Vorzeichenwechsel wird die Fläche aufgeteilt. Davon ist der zurückgelegte Gesamtweg zu unterscheiden. Dieser Zugang beansprucht kein entsprechendes vollständiges Verfahren für beliebige Geschwindigkeitsverläufe. Nichts davon schreibt stillschweigend Mathematik-Mastery gut oder verändert bestehende Voraussetzungen oder Zielumfänge.

### Zweites Beispiel: Zahlverständnis in Mathematik Jahrgangsstufe 5 {#sec:sga-ud-math5 anchors="5-preliminary-comparison-number-sense-in-grade-5-mathematics"}

Der [kanonische Mathematik-Graph](repo:curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json) enthält die folgenden fünf Ziele; sie werden auch in den hessischen G9-Kompositionssichten referenziert. Diese Auswahl ist keine Zerlegung der gesamten Jahrgangsstufe. Maßgeblich sind die verfassten deutschen Zieltitel und ihre stabilen IDs.

| Vorhandenes Ziel (verfasster Titel) | Vollständig zu wahrende Bedeutung |
| --- | --- |
| Dezimalsystem als Stellenwertsystem erklären und vergleichen | Das dezimale Stellenwertsystem erklären, Zahlen in Stellenwerte zerlegen und es mit einem gegebenen anderen Zahlensystem vergleichen. |
| Natürliche Zahlen darstellen und am Zahlenstrahl verorten | Natürliche Zahlen in Ziffern und Worten darstellen und begründet auf einem skalierten Zahlenstrahl verorten. |
| Natürliche Zahlen ordnen und vergleichen | Natürliche Zahlen begründet vergleichen und ordnen sowie Relationszeichen verwenden. |
| Natürliche Zahlen runden | Auf eine vorgegebene oder sachgerecht gewählte Stelle runden und die entstehende Näherung erläutern. |
| Unbegrenztheit der natürlichen Zahlen mit dem Nachfolgerprinzip begründen | Mit dem verallgemeinerten Nachfolgerprinzip begründen, dass es keine größte natürliche Zahl gibt. |
{cols="38%,62%"}

Für den Abgleich mit dem Graphen lauten die stabilen IDs in dieser Reihenfolge `624764d6-becd-5f9b-ada3-0d4f9d143073`, `cf474eab-1379-4877-907e-58b0892ce734`, `9ef6c4fa-b97a-5d7a-86c1-96690f02d916`, `fe07241a-b779-5f35-a82d-7aa51ae74f42` und `1a25ef44-f310-4c23-9ba8-44baec60d3b0`.

Das Lernversprechen lautet: „Ich verstehe den Aufbau der natürlichen Zahlen, kann zwischen Darstellungen wechseln und Größenordnungen begründet abschätzen." Die fünf Ziele sind damit thematisch verbunden. Die vorhandenen fachlichen Pfade sind jedoch sparsam: Darstellung führt zum Ordnen; das Stellenwertsystem führt zum Runden und zur Unbegrenztheit. Darstellung und Stellenwertsystem verlangen zusätzlich den vorhandenen gemeinsamen Orientierungseinstieg, der kein fachlicher Leistungsnachweis ist. Weitere vererbte Fachvoraussetzungen erhalten die fünf Ziele dadurch nicht.

Im Kompatibilitätsvertrag 1.2 bilden diese fünf Ziele zusammen mit zwei zugehörigen Prüfungen bereits eine erste Blatteinheit. Beim Schnitt in Bausteine ist dennoch fachlich gegenzuprüfen, ob die fünf Ziele eine Idee tragen oder zwei, ob „Zahlverständnis" und das Rechnen mit natürlichen Zahlen einen gemeinsamen Ordner mit eigener Frage ergeben und ob jeder Baustein in allen 16 Bundesländern an einem Stück in den Zeitplan passt. Selbstständige Anwendungen, der tatsächliche spätere Bedarf und die Begründbarkeit der Grenze sind gegeneinander abzuwägen; die Anzahl fünf entscheidet diese Frage ebenso wenig wie das Vorliegen zweier Teilzweige.

Eine Einkaufssituation verlangt Größen zu schätzen. Ein Kind kann darin erfolgreich sein, ohne die Unbeschränktheit der natürlichen Zahlen mit dem Nachfolgerprinzip begründen zu können. Soll eine neue Abschlussfassung auch diese Begründung tragen, braucht sie eine passende Aufgabe mit einem wirksamen Bestehenskriterium. Ist die Begründung für das engere Gesamturteil entbehrlich, bleibt das Ziel für eine spätere Planung offen. Die beiden vorhandenen Prüfungen behalten ihren vereinbarten Umfang.

Die bestehende Kante vom Ziel „Multiplikation und ganzzahlige Division als Umkehroperationen nutzen" (`cafd6520-c4af-4109-9863-cc49ba6fad4d`) zum Unbegrenztheitsziel gibt Anlass zu einer fachlichen Prüfung ihrer Notwendigkeit, ist aber keine bereits beschlossene Korrektur. Das Rechenziel umfasst ausdrücklich natürliche **und ganze** Zahlen, Vorzeichen sowie die Bedingungen zulässiger Division. Sein Umfang darf für den Vergleich mit einer Einheit zu natürlichen Zahlen nicht verengt werden.

### Wie Einheitsfolge, Lernstand und Empfehlung zusammenwirken {#sec:sga-ud-validity anchors="6-consistency-with-the-recognition-model-and-the-unit-validity-rules"}

Die [Ordnungsregeln E1–E4](repo:docs/concept/skill-graph/learning-unit-progression.md) gelten im Zielmodell für die fachliche Gliederung und für jeden Landesplan gesondert. Welche Leistung eine bestandene Prüfung belegt, ergibt sich aus Aufgabe, Bewertung und geprüfter Deckung. Für jedes Land wird geprüft, ob seine Auswahl an Bausteinen vollständig ist und seine Reihenfolge aufgeht. Vorbereitungen ohne eigene Prüfung zählen dabei mit.

- **E1.** Einheiten sind geschachtelt oder haben keine Ziele gemeinsam. Jedes Ziel hat im vollständigen Plan genau einen Lernplatz.
- **E2.** Die tatsächlichen Voraussetzungen aller Ziele einschließlich der Prüfungen müssen mit der vorgesehenen Reihenfolge zusammenpassen. Verlangt die Prüfung der ersten Einheit ein Ziel aus der zweiten und folgt die zweite auf die erste, lässt sich die erste nicht am Stück bearbeiten. Eine fachübergreifende Synthese kann einen späteren Platz brauchen.
- **E3.** Für einen Bedarf zwischen zwei Kindeinheiten muss die erklärte Reihenfolge unter Geschwistern den vorbereitenden Teil vor den abhängigen stellen.
- **E4.** Was sich über andere Geschwister ergibt, braucht kein weiteres `after`.

Eine mögliche Reihenfolge lässt die persönliche Wahl unter erreichbaren Zielen offen. `after` erweitert weder den Lernumfang noch den Wissenskontext und begründet keine Anerkennung.

**Was heute gilt.** Die [Anerkennungsregeln R1–R5](repo:docs/concept/skill-graph/assessment-gated-completion.md#sec-why-graph-not-enough) erlauben unter ihren Bedingungen die Anerkennung eines eigenen gewöhnlichen Ziels vor dem Abschluss der ganzen Einheit. Die [Anerkennung eines Ziels](repo:docs/concept/skill-graph/completion-semantics-clarification-2026-11-04.md) gilt auch in anderen Fächern. Im persönlichen Umfang kann eine Arbeit außerdem entfallen, weil sie für keine offene Pflicht mehr gebraucht wird. Daraus entsteht kein neuer Einzelbeleg.

**Was eine frühere Leistung belegt.** Wer Anfangswert und Wachstumsfaktor einer Exponentialfunktion richtig deutet, hat damit noch keine Verdopplungszeit bestimmt. Bevor ähnlich benannte Ziele zusammengelegt werden, vergleichen wir die geforderten Leistungen und die damaligen Bewertungsregeln. Frühere Ergebnisse behalten ihre ursprüngliche Bedeutung. Zusätzliche Anforderungen bleiben gesondert nachzuweisen.

**Was zur Diskussion steht.** Ein [Vorschlag für die Fachrunde](repo:docs/concept/skill-graph/assessment-gated-completion.md#sec-proposal-planning-release) würde ein Gesamturteil über die Einheit von der Freigabe einzelner Ziele für die weitere Planung trennen. Neben Einzelbelegen würden nur fachlich geprüfte Freigaben eigener Inhaltsziele aus einer vollständig bestandenen Einheitenfassung zählen. Eine Kindeinheit könnte ihre Ziele schon freigeben, während die Elternroute noch offen ist.

### Kurzes Entwurfsblatt {#sec:sga-ud-sheet anchors="7-short-design-sheet"}

1. **Lernversprechen.** Welche eine Idee vermittelt der Baustein, und welche Frage weckt Interesse? Was kann die Person danach selbstständig tun?
2. **Vorwissen.** Welcher konkrete Schritt braucht welche Voraussetzung? Was wird hier erstmals erarbeitet? Ist die [Reihenfolge](repo:docs/concept/skill-graph/learning-unit-progression.md#sec-declared-unit-order) fachlich begründet und ein rein didaktisches `after` in der Qualitätskarte erklärt?
3. **Kurs.** Lassen sich Kern und zugehörige Prüfung ohne Erweiterung bewältigen? Dient ein Ziel nur der Vorbereitung, wofür wird es als Nächstes gebraucht?
4. **Lernweg.** Wie knüpft der Coach an Bekanntes an? Wo lässt die Hilfe nach? Was sehen Lernende vor einem Direktversuch über Anforderungen und bereits erbrachte Leistungen?
5. **Nachweis.** Welcher Teil der Abschlussaufgabe kehrt die Frage um, und in welchem deuten die Lernenden einen fertigen Ansatz? Welche Antwort muss bestehen? Welche zentrale Fehlvorstellung muss trotz richtiger Nebenrechnungen auffallen? Welche Ziele decken Aufgabe und Bewertung tatsächlich ab?
6. **Weiterlernen.** Wie kann die Person nach einem Fehler oder einer Pause fortfahren? An welchem neuen Fall prüfen wir mit Lernenden, ob sie die Idee übertragen können?
