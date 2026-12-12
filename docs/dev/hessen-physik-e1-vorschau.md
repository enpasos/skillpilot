# Hessische E.1-Prüfungen lokal ansehen

**Was ändert sich nach vier bestandenen Prüfungen?** Im [hessischen E.1-Piloten](../concept/skill-graph/assessment-gated-completion.de.md#sec-unit-assessment-example) ist damit der ausdrücklich gewählte Einheitenauftrag erfüllt. Ein zusätzlich vereinbarter Einzelauftrag bleibt fällig. Am schnellsten zeigt das der Vergleich von **Einheitenauftrag mit A bis D** und **A bis D und zusätzlicher Einzelauftrag** in [G8](http://localhost:5177/auftraege/G8) oder [G9](http://localhost:5177/auftraege/G9).

Die Vorschau macht den bestehenden Piloten im Cockpit sichtbar. Wer nach der Einrichtung des persönlichen Curriculums im Coach-Chat lernt, soll den gesamten Lernweg dort durchlaufen können. Die dafür geplanten Erprobungen beschreibt [Phase 0 des Dossiers zum Lernfluss](canonical-math-physics-learning-flow-dossier-2026-12-11.md#phase-0).

Die Links setzen eine [lokal gestartete Vorschau](#start-aus-einem-frischen-checkout) voraus. Für Hessen Sek II richtet das Skript G8 und G9 im Grundkurs ein (Port 5177). Die LK-Links verwenden den [zweiten Start mit `--physics-course LK`](#grundkurs--und-leistungskursprofil-vergleichen) auf Port 5201. Der Mathematikvergleich bleibt im Grundkurs. Das Skript setzt `skillpilot.completion.unit-assessment-pilot-enabled=true` für diese Instanz. Alle Testprofile liegen in einer H2-Datenbank im Arbeitsspeicher und verfallen beim Beenden.

## Die Reihenfolge beim waagerechten Wurf ansehen

Im Cockpit Pflichtteil B öffnen und **Lernkarte** wählen. Im Abschnitt „Zwei Bewegungen zugleich“ bei „Waagerechter Wurf analysieren“ die beiden Aufgaben vergleichen. „Wo trifft die waagerecht gestartete Kugel auf?“ ist Pflichtteil B. Die weitere Aufgabe zum waagerechten Wurf ist freiwillig und erhält einen eigenen Nachweis. [G8 im Grundkurs](http://localhost:5177/nativ/G8/B) · [G9 im Grundkurs](http://localhost:5177/nativ/G9/B) · [G8 im Leistungskurs](http://localhost:5201/nativ/G8/B) · [G9 im Leistungskurs](http://localhost:5201/nativ/G9/B)

Im regulären Lernweg kann der Coach zunächst die nötigen Grundlagen für den Wurf anbieten. Wer ausdrücklich die Einheitenprüfung wählt, kann mit einem der vier Teile A–D beginnen.

## Die optionale Simulation zum freien Fall ausprobieren

Wenn der optionale Materialkatalog verfügbar ist, im Cockpit das Zahnrad öffnen und unter **Zusätzliche Lernmaterialien** **Physik mit SimuFísica** auswählen. **Materialauswahl speichern** und mit **Fertig** zurückkehren. In „Freier Fall schwerer Kugeln“ das Ziel „Freier Fall experimentell untersuchen“ öffnen und den Link zur Simulation prüfen. Über das Zahnrad lässt sich das Paket wieder abwählen. Die mitgelieferten Messwerte stehen auch ohne das Paket zur Verfügung. [G8 im Grundkurs](http://localhost:5177/nativ/G8/E1/freier-fall) · [G9 im Leistungskurs](http://localhost:5201/nativ/G9/E1/freier-fall)

## Den geführten Einstieg ansehen

Im Profil ohne Nachweise „E.1 Bewegungen und ihre Beschreibung“ öffnen. Ein Ball rollt vom Tisch. Wo landet er? Das Bild an der Tischkante und die Leitfrage verbinden die vier Themenbereiche. Jeder Abschnitt hat einen eigenen Einstieg. Das Interesse der Person eröffnet das Gespräch und legt keinen Lernweg fest. Das bloße Öffnen ändert den Lernstand nicht. Nach einem kurzen Rückblick kann die Person den Einstieg im Chat ausdrücklich abschließen. [E.1 im G8-Grundkurs](http://localhost:5177/nativ/G8/E1) · [Untereinheit direkt im G8-Grundkurs](http://localhost:5177/nativ/G8/E1/freier-fall) · [E.1 im G9-Leistungskurs](http://localhost:5201/nativ/G9/E1) · [Untereinheit direkt im G9-Leistungskurs](http://localhost:5201/nativ/G9/E1/freier-fall)

In „Freier Fall schwerer Kugeln“ führt der Einstieg „Einen fallenden Ball entdecken“ zur Frage, wie lange der Ball für den Fall braucht. Dazu passen das Messprotokoll, das Beschleunigungsmodell und die experimentelle Bestimmung von *g*. Auf derselben Karte stehen das Beschleunigungsprotokoll D und die Wagenprüfung A. **Direkt zur Prüfung** öffnet die Prüfungswahl.

| Freier Fall direkt im Cockpit | Grundkurs | Leistungskurs |
| --- | --- | --- |
| G8 | [G8 · GK](http://localhost:5177/nativ/G8/E1/freier-fall) | [G8 · LK](http://localhost:5201/nativ/G8/E1/freier-fall) |
| G9 | [G9 · GK](http://localhost:5177/nativ/G9/E1/freier-fall) | [G9 · LK](http://localhost:5201/nativ/G9/E1/freier-fall) |

Für den Vergleich stellt das Vorschauprogramm je Bildungsgang drei getrennte Profile bereit. `/nativ/G8/E1` zeigt den offenen Einstieg. In `/vergleich/G8/elterneinstieg` ist der E.1-Einstieg bestätigt und der Auftakt zum freien Fall noch offen. In `/vergleich/G8/einstiege` sind diese beiden Einstiege bestätigt. Für G9 entsprechend `G9` einsetzen. Die Bestätigungen stammen aus dem lokalen Coach-Handler mit simuliertem Lernendengespräch.

## Start aus einem frischen Checkout

Vorausgesetzt werden Python 3, Git, das in `.java-version` und `.corretto-version` festgelegte Amazon-Corretto-JDK sowie Node gemäß `.nvmrc`. `JAVA_HOME` zeigt auf die JDK-Installation. Die Befehle laufen im Wurzelverzeichnis.

```sh
npm ci --prefix app
python3 scripts/preview_hessen_physics_e1.py
```

Der Gradle-Wrapper übersetzt die Backendklassen aus diesem Checkout. Gradle und npm laden beim ersten Start gegebenenfalls ihre Abhängigkeiten. Die lokale API und Vite lauschen auf den Loopback-Ports 8084 und 5177. Auf der Konsole erscheinen die Einstiege, sobald beide Dienste bereit sind.

| Lehrplan | Einheit | Wagen | Waagerechter Wurf | Senkrechter Wurf | Beschleunigungsprotokoll |
| --- | --- | --- | --- | --- | --- |
| Hessen G8 · GK | [E.1](http://localhost:5177/nativ/G8/E1) | [A](http://localhost:5177/nativ/G8/A) | [B](http://localhost:5177/nativ/G8/B) | [C](http://localhost:5177/nativ/G8/C) | [D](http://localhost:5177/nativ/G8/D) |
| Hessen G9 · GK | [E.1](http://localhost:5177/nativ/G9/E1) | [A](http://localhost:5177/nativ/G9/A) | [B](http://localhost:5177/nativ/G9/B) | [C](http://localhost:5177/nativ/G9/C) | [D](http://localhost:5177/nativ/G9/D) |

Für Englisch `?lang=en` anhängen. Die lokale API akzeptiert Zugriffe von `localhost` und `127.0.0.1` auf dem gewählten Vorschauport. Die Links öffnen jeweils das Ziel im selben Zuschauerprofil eines Bildungsgangs. Für die Ballfrage über **E.1** die **Lernkarte** und dann **Einheit öffnen** wählen. Die Bestehensgrenzen liegen bei 14 von 17 Punkten für A, 15 von 18 für B und jeweils 17 von 20 für C und D. Der Einheitenauftrag zählt für jeden Teil einen Erfolg mit passender Aufgaben- und Rasterfassung.

Für einen unabhängigen Erststart von A oder B etwa `/testlauf/G8/A` oder `/testlauf/G8/B` öffnen und **Prüfung direkt versuchen** wählen. Jeder dieser Wege hat ein eigenes Versuchsprofil. Die lokale API kann die Übergabe zum gewählten Coach starten. Der automatisierte Browsercheck fängt die anschließende externe Navigation ab. Nach Änderungen an den ausgecheckten Aufgaben den Prozess mit Strg+C beenden und neu starten, damit das Backend die neue Katalogfassung lädt.

Die Zuschauerprofile beginnen ohne Prüfungsbelege. Für die fachliche Durchsicht vom Einstiegsproblem über eine Übung bis zur Prüfung verfolgen, welche Vorhersage die Person jeweils selbst treffen soll. Über **Lernkarten zu E.1 üben** lässt sich auch der Kartenstapel prüfen.

## Welche Leistungen deckt E.1 ab?

Das hessische Kerncurriculum nennt E.1 als verbindliches Themenfeld der Einführungsphase. Die folgende Tabelle führt die 13 Haupt- und Unterpunkte auf Seite 30 zu den Lernzielen im verlinkten Quellenabgleich. Die Bezeichnungen entsprechen dessen damaligem Stand. Bei den Punkten 5, 6, 7, 8 und 13 weist der fachliche Abgleich Teilzuordnungen aus. Die Zuordnung bezeichnet den Ort einer Kompetenz im Lehrplan. Ob ein Lernender sie gezeigt hat, ergibt sich aus seinem jeweiligen Nachweis. [Kerncurriculum Physik 2024, S. 30](https://github.com/enpasos/skillpilot/blob/98b61309acc16c32a00f1bf05151163c2f2ef617/curricula/DE/Gymnasium/input/HE/upper-secondary/kernkurriculum_gymnasiale_oberstufe-physik.pdf#page=30) · [Extrahierte Quellenstellen](https://github.com/enpasos/skillpilot/blob/98b61309acc16c32a00f1bf05151163c2f2ef617/curricula/DE/Gymnasium/input/HE/upper-secondary/source-extraction/DE_HE_PHYSIK_SEKII_KC2024.source-extraction.json) · [Einzelzuordnungen zu den Lernzielen](https://github.com/enpasos/skillpilot/blob/98b61309acc16c32a00f1bf05151163c2f2ef617/curricula/DE/Gymnasium/mapping/DE-HE/upper-secondary/hessen_physics_upper_secondary_source_extraction_to_canonical_physics.review.json)

| Punkte auf S. 30 in Quellenreihenfolge | Physikalische Leistung | Zugeordnete Lernziele |
| --- | --- | --- |
| 1–2 | Bewegungen anhand von Orts-, Geschwindigkeits- und Beschleunigungsdiagrammen über der Zeit untersuchen | Bewegungen mit Diagrammen untersuchen |
| 3–5 | Gleichförmige Bewegung beschreiben, Geschwindigkeit definieren und ihren Betrag selbst messen | Gleichförmige Bewegung und Geschwindigkeit. Zum Versuch gehört auch die Zuordnung zu „Bewegungen mit Videoanalyse untersuchen“. |
| 6–8 | Bei gleichmäßiger Beschleunigung aus der Ruhe und mit Anfangsort null den Bewegungsverlauf erklären, Beschleunigung definieren, Durchschnitts- und Momentangeschwindigkeit vergleichen | Gleichmäßig beschleunigte Bewegung und Beschleunigung · Durchschnitts- und Momentangeschwindigkeit unterscheiden |
| 9 | Beim freien Fall eigene Daten erheben, grafisch auswerten, die Fallbeschleunigung bestimmen, eine Abweichung vom Literaturwert diskutieren und das Zeit-Ort-Gesetz aus dem Modell gewinnen | Freier Fall experimentell untersuchen |
| 10–12 | Begründen, wann ein Körper als Massepunkt behandelt und Reibung vernachlässigt werden kann | Modellierung und Idealisierung von Bewegungen |
| 13 | Orts- und Geschwindigkeitsgesetze aus Diagrammen gewinnen und ihren Zusammenhang erklären | Bewegungen mit Diagrammen untersuchen · Gleichförmige Bewegung und Geschwindigkeit · Gleichmäßig beschleunigte Bewegung und Beschleunigung |

Der Einheitenauftrag A–D verbindet Modellwahl, Rechnung, Vorhersage und Begründung. Aufgabe B verwendet den waagerechten Wurf als Anwendung. Ihr Bezug zu E.1 ist der freie Fall aus der Ruhe in vertikaler Richtung. Der waagerechte Wurf ist im Kerncurriculum eigens in E.3 verortet. Die eigene Geschwindigkeitsmessung und die Datenerhebung zum freien Fall bleiben auch bei 4/4 individuell offen, solange dafür kein eigener Nachweis vorliegt. In den vorbereiteten Abschlussprofilen lässt sich das an „Freier Fall experimentell untersuchen“ nachvollziehen. [Fachentscheid zur Zuordnung von A und B](https://github.com/enpasos/skillpilot/blob/98b61309acc16c32a00f1bf05151163c2f2ef617/curricula/DE/Gymnasium/quality/release-model/physics-he-e1-assessment-placement-review-2026-11-20.md) · [Fachentscheid zu C und D](https://github.com/enpasos/skillpilot/blob/98b61309acc16c32a00f1bf05151163c2f2ef617/curricula/DE/Gymnasium/quality/learning-units/physics-constant-acceleration-2026-11-20-v3.md) · [Abschlussprofil G8](http://localhost:5177/auftraege/G8/ABCD) · [Abschlussprofil G9](http://localhost:5177/auftraege/G9/ABCD)

## Experimentelles Lernen im Coach

Im normalen Einzelzielplan führt der Coach durch die experimentellen Lernziele. Für die fachliche Durchsicht kann man im Cockpit die jeweilige Zielkarte öffnen und die Aufgabe aufklappen. Die folgenden Vergleichsprofile haben bereits A–D im ausdrücklich gewählten Einheitenauftrag bestanden. Im geöffneten **Lernplan** bietet **Freiwillig weiterlernen** die individuelle Bearbeitung an.

| Bildungsgang | Grundkurs | Leistungskurs |
| --- | --- | --- |
| G8 | [G8 im GK](http://localhost:5177/auftraege/G8/ABCD) | [G8 im LK](http://localhost:5201/auftraege/G8/ABCD) |
| G9 | [G9 im GK](http://localhost:5177/auftraege/G9/ABCD) | [G9 im LK](http://localhost:5201/auftraege/G9/ABCD) |

- **Gleichförmige Bewegung und Geschwindigkeit.** Bei „Wie schnell bewegt sich dein Wagen?“ selbst messen, aus dem Zeit-Ort-Diagramm die Geschwindigkeit bestimmen und die Vorhersage mit der Messung an einer weiteren Marke vergleichen.
- **Fallhöhe und Fallzeit in einem Messprotokoll festhalten.** Beim ersten Versuch ordnet die Person Höhen und Zeiten einem gemeinsamen Bezugsereignis zu, benennt Datenquelle und Zeitbasis und führt ein nachvollziehbares Protokoll. Dazu eignet sich der eigene Versuch oder die mitgelieferte Messreihe.
- **Freier Fall experimentell untersuchen.** Bei „Welche Fallbeschleunigung ergibt der Versuch?“ eine sichere eigene Videoaufnahme oder die fünf mitgelieferten Höhen und Zeiten aus einem dokumentierten Versuch in Prag auswerten. Zu den Ergebnissen gehören ein Diagramm, eine eigene Bestimmung von *g*, eine Vorhersage für einen zurückgehaltenen Messpunkt und der Vergleich unter Berücksichtigung von Auflösung und Modellgrenzen. Die Person kann ihre Auswertung vollständig im Chat vorlegen.

Der Coach beurteilt die vorgelegte Einzelleistung. Bei bereitgestellten Daten bleibt die Herkunft erkennbar. Die Prüfungsteile A–D bleiben von der Wahl des Versuchswegs und vom Öffnen der Materialien unberührt. [Fachreview zu den Messdaten und beiden Auswertungswegen](https://github.com/enpasos/skillpilot/blob/10f9d21bac0fc925960d28f28269f313c84076dc/curricula/DE/Gymnasium/quality/learning-units/physics-he-e1-free-fall-2026-11-23/fachreview.md)

## Bestehensbelege, Lernplan und Lernfront vergleichen

| Bildungsgang | Vergleich der drei Ausgangszustände | C und D bestanden | A, B, C und D bestanden |
| --- | --- | --- | --- |
| G8 | [Lernplan und Lernfront](http://localhost:5177/vergleich/G8) | [Cockpit mit zwei Belegen](http://localhost:5177/vergleich/G8/CD) | [Cockpit mit vier Belegen](http://localhost:5177/vergleich/G8/ABCD) |
| G9 | [Lernplan und Lernfront](http://localhost:5177/vergleich/G9) | [Cockpit mit zwei Belegen](http://localhost:5177/vergleich/G9/CD) | [Cockpit mit vier Belegen](http://localhost:5177/vergleich/G9/ABCD) |

Alle drei Profile wählen E.1 als Abschnitt im Einzelzielplan. Die Vergleichsseite zeigt die Zahl der Planpositionen beim Start. Für die Prüfungsbelege meldet das Skript lokal einen simulierten Coach an und reicht über den Claude-MCP-Handler vorgegebene Punkte genau an der jeweiligen Bestehensgrenze ein. Das Backend bewertet und speichert die Belege. Dabei beurteilt kein externer Coach echte Lernendenantworten.

| Ausgangsprofil | Bestandene Pflichtteile | Für den Plan angerechnete Fachziele | Fachziele ohne eigenen Nachweis im E.1-Vertrag |
| --- | --- | --- | --- |
| Ohne Prüfungsbeleg | 0 von 4 | 0 | 12 |
| C und D | 2 von 4 | 1 | 12 |
| A bis D | 4 von 4 | 1 | 12 |

**Was belegen die vier Prüfungen für einzelne Fachziele?** Für „Gleichmäßig beschleunigte Bewegung und Beschleunigung“ gibt es genau eine Anrechnung im Lernplan. Dafür muss der Beleg für D an die [Planungsfreigabe vom 24. November](../concept/skill-graph/assessment-gated-completion.de.md#tab-unit-assessment-release) gebunden sein. Ein älterer Beleg mit passender Aufgaben- und Rasterfassung kann für den Abschluss zählen, auch wenn ihm diese Freigabe fehlt. Mit A–D allein erhält die Person für keines der zwölf Fachziele einen Einzelnachweis. Zum regulären Lernweg gehören weitere Ziele wie das Messprotokoll.

Die Vergleichsseite zeigt auch, welche Nachfolgeziele bei gezieltem Fokus im Standardmodus und im strikten Modus angeboten werden. Die Vorschau stellt danach die ursprüngliche Präferenz wieder her. Die Seite hält den Stand beim Start fest. In den verlinkten Cockpits kann man weiterlernen.

### Grundkurs- und Leistungskursprofil vergleichen

Das hessische Kerncurriculum führt E.1 als gemeinsames Themenfeld der Einführungsphase. Die fachspezifischen Anforderungen der Grund- und Leistungskurse differenziert es für die Qualifikationsphase. Für den E.1-Auftrag gelten im GK- und LK-Profil dieselben Aufgaben und Raster für A–D. [Hessisches Kerncurriculum Physik 2024, S. 25–26 und 30](https://github.com/enpasos/skillpilot/blob/d5c45c3830b374500fbfffb35e52dcc3797ccb55/curricula/DE/Gymnasium/input/HE/upper-secondary/kernkurriculum_gymnasiale_oberstufe-physik.pdf#page=25)

Im Profil **Einheitenauftrag mit C und D** prüfen, dass A und B offen sind. In beiden Kursprofilen bleiben die zusätzliche Prüfung zum waagerechten Wurf und die Aufgabe mit zwei eigenen Fallmessreihen freiwillig. Eine gesondert beauftragte Zusatzprüfung zählt für sich. [LK mit C und D in G8](http://localhost:5201/auftraege/G8/CD) · [LK mit C und D in G9](http://localhost:5201/auftraege/G9/CD)

Der Einleitungstext auf der lokalen LK-Vergleichsseite nennt noch die zurückgezogene Prüfung „Mehrphasenbewegung und Modellprüfung“. Für die Auswahl unter **Direkt zur Prüfung** gilt das aktuelle Angebot des Backends. [E.1-Prüfungsabschnitt im G8-LK](http://localhost:5201/vergleich/G8/CD) · [E.1-Prüfungsabschnitt im G9-LK](http://localhost:5201/vergleich/G9/CD)

Für einen eigenen parallelen LK-Vergleich zwei freie Ports wählen.

```sh
python3 scripts/preview_hessen_physics_e1.py --physics-course LK --ui-port 5201 --api-port 8211
```

### Einheitenauftrag und Häkchen auf der Lernkarte

Die vier weiteren Profile je Bildungsgang zeigen einen ausdrücklich gewählten Einheitenauftrag. Im offenen Profil steht die Wahl des ersten Prüfungsteils an. Im Profil mit C und D fehlen A und B. Mit allen vier Erfolgen ist der Auftrag erfüllt. Das gemischte Profil enthält zusätzlich einen eigenen Auftrag zu den Weg-Zeit-Diagrammen. Dieser bleibt nach dem Einheitenabschluss offen. [Aufträge in G8](http://localhost:5177/auftraege/G8) · [Aufträge in G9](http://localhost:5177/auftraege/G9)

In der Lernkarte die Abschnitte mit den bestandenen Prüfungen öffnen. Das grüne Häkchen steht für den eigenen Nachweis am jeweiligen Prüfungsziel. In „Freier Fall schwerer Kugeln“ das graue Häkchen am Beschleunigungsziel mit dem grünen an D vergleichen. Wer das Fachziel anschließend selbst nachweist, erhält dort ebenfalls das grüne Häkchen. [Vier Belege in G8](http://localhost:5177/auftraege/G8/ABCD) · [Vier Belege in G9](http://localhost:5177/auftraege/G9/ABCD)

### Einen gespeicherten Auftrag pausieren

Bei eingeschaltetem **Nach Plan lernen** im Cockpit den **Lernplan** öffnen. Unter **Gespeicherte Einheitenaufträge verwalten** beim E.1-Auftrag **Einheitenauftrag pausieren** wählen. Die Pause löst die Bindung an diesen Auftrag. Physik bleibt im Coach wählbar. Ein gewöhnliches „weiter“ kann im gewählten Fach auch zu einer benötigten mathematischen Grundlage führen. Ein eigenständiger Fachwechsel zu Mathematik setzt voraus, dass Mathematik im persönlichen Curriculum gewählt wurde. Bei zwei bestandenen Teilen bleiben C und D erhalten. Nach vier bestandenen Teilen lassen sich Fachziele ohne eigenen Nachweis freiwillig weiterbearbeiten. Im gemischten Profil bleibt der gesondert gewählte Auftrag zu den Weg-Zeit-Diagrammen fällig. **Einheitenauftrag wieder aktivieren** nimmt denselben E.1-Auftrag mit seinen Belegen wieder auf. Auch nach einer Abwahl von Physik ist der gespeicherte Auftrag im Lernplan pausierbar. Zur Reaktivierung muss seine Fassung im persönlichen Curriculum wieder verfügbar sein. [G8 mit vier Belegen](http://localhost:5177/auftraege/G8/ABCD) · [G9 mit vier Belegen](http://localhost:5177/auftraege/G9/ABCD)

### Einen Prüfungsversuch vor der Abgabe verlassen

1. Das Cockpit mit den beiden bestandenen Teilen öffnen und **Direkt zur Prüfung** wählen. In der **Einheitenprüfung** sind zwei von vier Teilen bestanden. Bei „Wann überquert der Wagen die rote Linie?“ (A) **Direkt versuchen** wählen. Falls auf der Startseite **Weiter zu Schritt 2: Curriculum wählen** erscheint, diesen Schritt öffnen. Dann **Schritt 2: Mit Claude starten** anklicken. [G8 mit C und D](http://localhost:5177/auftraege/G8/CD) · [G9 mit C und D](http://localhost:5177/auftraege/G9/CD)
2. Vor der Abgabe denselben Cockpit-Link erneut öffnen. Bei der laufenden Prüfung **Zur normalen Lernansicht** wählen und mit **Prüfung beenden und wechseln** bestätigen.
3. Über **Direkt zur Prüfung** die **Einheitenprüfung** wieder öffnen. A und B zeigen **Offen**, C und D jeweils **Beleg vorhanden**. Der Auftrag steht weiter bei zwei von vier bestandenen Teilen.

### Ein angerechnetes Fachziel freiwillig erarbeiten

Im Profil mit vier Belegen auf der Lernkarte „Freier Fall schwerer Kugeln“ öffnen. Das angerechnete Ziel „Gleichmäßig beschleunigte Bewegung und Beschleunigung“ auswählen. Die Zielkarte zeigt noch offene Voraussetzungen. Bei offenem Einstieg führt der Einzelweg zunächst zur Orientierung. Im strikten Modus kann anschließend eine noch offene Grundlage anstehen. Der Start allein ändert den Lernstand nicht.

Nach A–D kann die Person auch direkt im Coach-Chat um eine eigene Untersuchung des freien Falls bitten. Der Coach kann die angebotene Einzelbearbeitung nach Bestätigung des Abschlussvertrags starten. Ein ausdrücklicher Wechsel zu einem anderen gewählten Fach ist auch bei einem offenen E.1-Auftrag möglich.

## Den Elternpfad in Baum und Karte prüfen

Im Baum und auf der Lernkarte prüfen, ob die Ziele unter denselben vier Abschnitten von „E.1 Bewegungen und ihre Beschreibung“ stehen. Für den Abschluss zählen alle vier Pflichtteile gemeinsam. [E.1 in G8 öffnen](http://localhost:5177/nativ/G8/E1) · [E.1 in G9 öffnen](http://localhost:5177/nativ/G9/E1)

| Abschnitt | Was lässt sich vergleichen? |
| --- | --- |
| Gleichförmige Bewegung | „Gleichförmige Bewegung und Geschwindigkeit“ und die Vorbereitung mit Weg-Zeit-Diagrammen. Hier liegt kein Pflichtteil. |
| Freier Fall schwerer Kugeln | Beschleunigungsziel, Beschleunigungsprotokoll D und Wagenprüfung A |
| Kugel und Feder, Luft und Vakuum | Senkrechter Wurf C |
| Zwei Bewegungen zugleich | Waagerechter Wurf B und die freiwillige Zusatzprüfung zum Wurf |

## Zwei Karten vergleichen

Von der Wurfprüfung B aus die **Lernkarte** öffnen. Über E.1 in „Freier Fall schwerer Kugeln“ wechseln. Auf dem Smartphone dort in **In dieser Ebene suchen** „Wagen“ eingeben, den Treffer wählen und die Wagenprüfung A öffnen. **Diese Ebene einpassen** zeigt die gesamte Tafel. Am Rechner und auf dem Smartphone prüfen, ob sich die Aufgabentitel lesen und die Ziele auswählen lassen. [Wurf in G8/GK](http://localhost:5177/nativ/G8/B) · [Wurf in G9/GK](http://localhost:5177/nativ/G9/B) · [Wurf in G8/LK](http://localhost:5201/nativ/G8/B) · [Wurf in G9/LK](http://localhost:5201/nativ/G9/B)

Der Mathematikvergleich öffnet „Intervalladditivität und Linearität von Integralen nutzen“ im hessischen G9-Grundkurs. Auf der größeren Tafel die Lesbarkeit vor und nach **Diese Ebene einpassen** vergleichen. Die früheren Windows-Edge-Bilder stammen aus einer separaten lokalen Vorschau. [Mathematik-Kartenvergleich öffnen](http://localhost:5177/vergleich/mathematik) · [Frühere Windows-Edge-Bilder zum Wechsel von der Wurf- zur Wagenaufgabe](http://localhost:5225/)

## Browserprüfung

```sh
cd app
npx playwright install chromium
cd ..
python3 scripts/preview_hessen_physics_e1.py --check
```

Auf einem neuen Linux-System installiert `npx playwright install --with-deps chromium` bei Bedarf auch die Systembibliotheken. Der Browserlauf prüft unter anderem die deutschen und englischen Aufgabenstellungen, Erststarts, Karten und Vergleichsprofile in G8 und G9. **Bekannte Abweichung am 11. Dezember 2026.** Der Browsercheck in `app/scripts/checkHesseE1Preview.mjs` erwartet die Wagenprüfung A an mehreren Stellen noch unter „Gleichförmige Bewegung“. Beim Prüfen des Kartenwechsels die aktuelle Zuordnung zu „Freier Fall schwerer Kugeln“ beachten.

Die synthetischen Testpunkte prüfen den technischen Ablauf. Für die Bewertung echter Lernendenantworten und die Erprobung im Coach-Chat braucht es eigene Nachweise. Die unabhängigen Fachentscheide dokumentieren die jeweils geprüften Fassungen für [Wagen und waagerechten Wurf](https://github.com/enpasos/skillpilot/blob/bea9d4329942a183424d2ff5615f10cdda7bdd8e/curricula/DE/Gymnasium/quality/release-model/physics-he-e1-partial-credit-review-2026-11-20.md) sowie für [senkrechten Wurf und Beschleunigungsprotokoll](../concept/skill-graph/examples/hessen-physik-e1/entwuerfe-kindeinheit/unabhaengiges-fachreview.md).

Die Vorschau verwendet nur die angegebenen Ports. Für einen unabhängigen zweiten Lauf während einer geöffneten Vorschau kann man die Ports 5187 und 8094 verwenden.

```sh
python3 scripts/preview_hessen_physics_e1.py --check --ui-port 5187 --api-port 8094
```
