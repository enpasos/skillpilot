# SkillPilot Whitepaper (DE)
**Version:** 1.1.0 · **Projekt:** SkillPilot · *Ein Teil der Illustrationen ist KI-generiert.*

---

**Wissen, das trägt. Lernziel für Lernziel.**

Wer lernt, hat immer einen nächsten Schritt. SkillPilot macht ihn sichtbar: auf einer Lernkarte, in der jedes Lernziel auf den nötigen Grundlagen aufbaut, und mit einem KI-Coach, der im Gespräch dorthin begleitet.

Für das Gymnasium in allen 16 Bundesländern sind Mathematik, Physik, Chemie, Biologie, Wirtschaftswissenschaften sowie Politik und Wirtschaft ausgebaut. Zwei Kurse führen über die Schule hinaus.

![Eine Lernende arbeitet mit dem Coach am Handy; ein Haus aus aufeinander aufbauenden Lernzielbausteinen veranschaulicht tragfähigen Fortschritt in Mathematik und Physik](learning-house.webp)

Wie bei einem soliden Haus: Jeder verstandene Baustein trägt das Weitere. Der Coach begleitet – die Lernerfolge erarbeitest du selbst.

## Zusammenfassung

**Anspruchsvolle Bildung und individuelle Unterstützung gehören zusammen.** SkillPilot macht aus bestehenden Lehrplänen eine persönliche Lernlandkarte. Sie verbindet drei Fragen: Was soll ich lernen, welche Grundlagen brauche ich dafür und welcher Schritt ist jetzt erreichbar? Der Anspruch bleibt, die Unterstützung richtet sich nach dem dokumentierten Lernstand.

Grundlage sind die **geltenden Curricula**, etwa staatliche Lehrpläne, Modulhandbücher oder Sprachstandards. Der daraus abgeleitete **Skill-Graph** verbindet konkrete Lernziele mit ihren Voraussetzungen. In der Weboberfläche wählen Lernende daraus den zu ihrem Bildungskontext und ihren Fächern passenden Umfang. Bereits heute reichen die Verbindungen über Fachgrenzen hinweg: Physikziele bauen auf passenden mathematischen Grundlagen auf (Abschnitt 3.1).

**Der Coach begleitet die Arbeit am nächsten Ziel; SkillPilot hält den Fortschritt fest.** Die KI erklärt, gibt Hinweise und bespricht eigene Lösungsversuche. SkillPilot verwaltet den Lernstand und bestimmt die erreichbaren nächsten Ziele. Ein **Lernplan** ergänzt diesen Weg um das Tages- oder Wochenpensum. Er zeigt Rückstand oder Vorarbeit für jedes Fach getrennt, damit aus dem Lehrplan ein überschaubarer Lernalltag wird (Abschnitte 3.2–3.4).

**Ein Kurs besteht aus Bausteinen.** Jeder Baustein vermittelt eine Idee und endet mit einer eigenen Abschlussaufgabe. Jedes der sechs Gymnasialfächer hat drei gemeinsame Kurse, die an kein Bundesland gebunden sind: bis Klasse 10, Grundkurs und Leistungskurs. Sie sind vollständig aus Bausteinen aufgebaut und haben alle maschinellen Prüfstufen bis M9 erreicht. Ob sie sich bei echten Lernenden bewähren, zeigt erst die Erprobung mit Menschen; sie wird getrennt ausgewiesen (Abschnitt 5.1).

**Zusätzliche Materialien** wie Erklärungen, Simulationen, Übungen und Ideen-Comics lassen sich zu den Lernzielen dazuwählen. Der Lernweg funktioniert auch ohne sie (Abschnitt 5.2).

Zum Ausprobieren führt der [5-Minuten-Quickstart](https://skillpilot.com/quickstart/de). Die Zugänge mit Claude und ChatGPT und ihre Voraussetzungen beschreibt Abschnitt 6.

---

## 1. Die Herausforderung: Vom gemeinsamen Lehrplan zum individuellen Lernweg

Bildung folgt Curricula, die staatlich vorgegeben oder durch **Akkreditierung** definiert sind. In der Praxis klafft jedoch eine Lücke zwischen Curriculum und Lernrealität:

- Lernende starten **nicht am selben Punkt** (Vorwissen, Tempo, Lücken).
- Lehrende müssen trotzdem **viele Personen parallel** steuern – oft in großen Kohorten.
- Lernziele liegen meist **als Text** vor, aber nicht als **navigierbare Struktur** mit Abhängigkeiten und sinnvollen nächsten Schritten.

Das führt zu Überforderung bei einigen, Langeweile bei anderen – und zu hohem Aufwand, Lernstände und nächste Schritte sauber zu erfassen.

**Ein gemeinsamer Lehrplan. Dein eigener Lernweg.**

![Die Leitidee von SkillPilot: ein gemeinsamer Lehrplan, individuelle Lernwege](comic-curriculum.de.webp)

Die Ziele bleiben anspruchsvoll; die Unterstützung passt sich dem Ausgangspunkt an.

**Bei Schwierigkeiten ist der Leitgedanke nicht, die Anforderungen vorschnell zu senken, sondern die Unterstützung zu verbessern.** SkillPilot verbindet den gemeinsamen Lehrplan mit dem individuellen Lernstand: Statt „Analysis fällt noch schwer“ wird erkennbar, welche konkreten Fähigkeiten dokumentiert sind, welche Grundlagen fehlen und welcher Schritt als Nächstes möglich ist. Lehrkräfte behalten die Verantwortung für Unterricht und Bewertung.

---

## 2. Die Arbeitsteilung: KI erklärt, SkillPilot führt den Lernstand

**Der KI-Lerncoach begleitet den Dialog; SkillPilot verwaltet den Lernweg.** Beide übernehmen unterschiedliche Aufgaben und greifen dabei auf dieselben Lernziele zurück.

Sprachbasierte KI kann Begriffe erklären, Aufgaben formulieren, Lösungswege besprechen und auf Fragen in natürlicher Sprache eingehen. Im Lerndialog macht sie unterschiedliche Zugänge zu einem Thema möglich und passt Erklärungen an die Antworten der lernenden Person an.

Für verlässliche Lernführung braucht es daneben eine eindeutige Grundlage: Welche Ziele gehören zum Curriculum, welche Voraussetzungen sind erfüllt und welcher Fortschritt ist gespeichert? SkillPilot verwaltet diese Informationen und Regeln im Backend.

Über definierte Werkzeuge greift der Lerncoach auf diese **verbindlichen Backendregeln** zu. SkillPilot berechnet erreichbare Lernziele und den Planstand, prüft zulässige Zustandsänderungen und speichert bestätigten Fortschritt. Die fachliche Beurteilung im Dialog bleibt eine KI-Leistung und kann Fehler enthalten; die technische Zustandsprüfung ist kein unabhängiger Beweis für die Richtigkeit einer Lösung.

**Gemeinsame Vorarbeit, individuelle Lernbegleitung:** Die Skill-Landschaft wird vor ihrer Nutzung aufgebaut, nach festgelegten Qualitätsverfahren geprüft und fortlaufend gepflegt (Abschnitt 5.1). Besonders leistungsfähige KI-Systeme können bei der anspruchsvollen Erschließung der Lehrpläne helfen. Diese wiederverwendbare Arbeit kommt allen Lernenden zugute. Die KI für den späteren Lerndialog muss dafür nicht dieselbe sein; sie muss die fachlichen, didaktischen und technischen Anforderungen der Lernbegleitung erfüllen.

Die **Plugin- und Adapterarchitektur entkoppelt den fachlichen Kern vom konkreten KI-Anbieter**. Die Provideradapter stellen die Werkzeuge über das **Model Context Protocol (MCP)** bereit. Eine neue KI-Anbindung muss unter anderem Coach-Anweisungen laden, Werkzeuge zuverlässig aufrufen, Authentisierung und Lernsession sicher handhaben sowie die benötigten Bilder und Karteikarten darstellen können. MCP standardisiert den Werkzeugzugriff, garantiert diese Fähigkeiten aber nicht. Verbindliche Entscheidungen über Lernzustand, Berechtigungen und Navigation bleiben im gemeinsamen SkillPilot-Kern; jede konkrete Anbindung wird gesondert geprüft.

**Ziel ist die Wahlfreiheit unter geeigneten KI-Umgebungen.** Perspektivisch kann dazu auch eine lokal auf dem eigenen Gerät betriebene KI gehören, sofern die erforderlichen Fähigkeiten und eine geprüfte Anbindung vorhanden sind. Die heutigen Zugänge mit Claude und ChatGPT sind konkrete Einstiege, keine dauerhafte Festlegung der Architektur auf bestimmte Anbieter. Eine bereits verfügbare lokale Lerncoach-Anbindung wird damit nicht behauptet.

---

## 3. Das Produkt: Wie SkillPilot funktioniert

Im Lernalltag greifen vier Schritte ineinander: **ein erreichbares Ziel auswählen, daran arbeiten, Fortschritt festhalten und das weitere Lernen planen.** Die folgenden Abschnitte gehen diesen Weg vom persönlichen Curriculum bis zum Tages- oder Wochenpensum durch.

### 3.1 Vom Curriculum zum nächsten Lernziel

Der offizielle Lehrplan bestimmt die Anforderungen. SkillPilot übersetzt sie in konkrete Lernziele und ihre Voraussetzungen. Aus dieser Lernlandkarte, dem gewählten persönlichen Umfang und dem gespeicherten Lernstand ergibt sich, welche Ziele als Nächstes erreichbar sind.

![Das Physik-Cockpit mit 216 von 418 erreichten Lernzielen. Links steht die Gliederung, die Sekundarstufe I ist fast vollständig grün. Der markierte Einstieg zeigt rechts einen blauen Wagen neben einem Maßband und die Schaltfläche „Lernen starten“.](current-cockpit.de.webp)

*Beispieldaten: 216 von 418 Lernzielen in Physik sind schon erreicht. Die Oberstufe beginnt mit der Frage, wie weit der Wagen gefahren sein kann, obwohl er wieder an derselben Marke steht.*

#### Vom Lehrplan zur Lernlandkarte

Lehrpläne, Modulhandbücher und Standards liefern die verbindlichen Anforderungen. Die daraus abgeleiteten Lernziele bleiben ihren Quellen, Abschnitten und Versionen zugeordnet. Der **Skill-Graph** macht diese Anforderungen bearbeitbar:

- **Lernziele und Themen:** Einzelne, überprüfbare Fähigkeiten bilden die atomaren Ziele. Cluster bündeln sie zu größeren Themen oder Modulen.
- **Voraussetzungen (`requires`):** Ein Ziel verweist auf die Grundlagen, die es benötigt.
- **Zusammensetzung (`contains`):** Ein Thema verweist auf die Lernziele, die zu ihm gehören.

So entstehen mehrere mögliche Lernwege statt einer einzigen starren Reihenfolge. Formale Prüfungen sichern die Struktur ab, etwa gegen Zirkelbezüge. Die inhaltliche Qualitätssicherung prüft darüber hinaus, ob die Ziele fachlich richtig und ihre Voraussetzungen didaktisch sinnvoll sind (Abschnitt 5.1). Die [Graph-Definition](https://enpasos.github.io/skillpilot/concept/skill-graph/graph-definition.de/) erläutert das formale Modell; Änderungen werden versioniert und geprüft (Abschnitt 6).

Ein Kurs besteht aus **Bausteinen**. Ein Baustein ist eine Lerneinheit, die eine Idee vermittelt, höchstens acht Lernziele umfasst und mit einer eigenen Abschlussaufgabe endet. Bausteine mit einer gemeinsamen größeren Frage bilden einen Ordner. An seinem Ende steht eine Aufgabe, die sie miteinander verbindet. Schulstufen, Klassen und Halbjahre ordnen nur die Zeit.

Die **Lernkarte** zeigt den Kurs Einheit für Einheit, vom Fach über Schulstufe, Jahrgang und Themenbereich bis zum einzelnen Ziel. Am Anfang eines Fachs und mancher Themen steht ein Einstieg: Er zeigt, worum es geht und wozu es gut ist. Darauf folgen die Lernziele und die Aufgaben, in denen das Gelernte selbstständig angewendet wird. Die Pfeile führen von der Vorbereitung zur Anwendung. Über „Lernkarte erkunden“ auf der [Startseite](https://skillpilot.com) lässt sich die Karte auch ohne Anmeldung ansehen.

![Lernkarte des Ordners „Eine Fahrt aus Messdaten vorhersagen“: ein Einstieg, drei Bausteine und eine verbindende Prüfung, mit Pfeilen verbunden. Der Einstieg ist abgehakt, im ersten Baustein ist eines von drei Zielen geschafft.](learning-map-unit.de.webp)

*Der Ordner „Eine Fahrt aus Messdaten vorhersagen“ auf der Lernkarte, mit Beispieldaten einige Lernschritte nach dem Cockpit oben: Der Einstieg ist geschafft, der erste Baustein ist begonnen. Am Ende steht eine Aufgabe, die die Bausteine verbindet.*

Jedes der sechs ausgebauten Fächer ist einmal als gemeinsamer Kurs in Bausteine geschnitten. Wer nach dem Lehrplan eines Bundeslands lernt, bekommt die Lernziele, die dieser Lehrplan verlangt, in dessen zeitlicher Ordnung, zum Beispiel für G8 oder G9 (Abschnitt 5.1). Ob für ein einzelnes Ziel noch eine Grundlage fehlt, ergibt sich immer aus seinen fachlichen Voraussetzungen.

#### Fachübergreifende Voraussetzungen: Mathematik und Physik

**Die Lernlandkarte verbindet bereits Mathematik und Physik durch konkrete `requires`-Verknüpfungen.** So setzt das Physikziel „Gleichförmige Bewegung und Geschwindigkeit“ neben „Bewegungen messen und im t-s-Diagramm darstellen“ auch das Mathematikziel „Lineare Funktionen beschreiben“ voraus. Wer ein Ziel auf der Lernkarte auswählt, sieht am Rand, was es aus anderen Einheiten braucht und wo es später gebraucht wird.

![Lernkarte des Bausteins „Gleichförmige Fahrt im Zeit-Ort-Diagramm“ mit dem ausgewählten Ziel „Gleichförmige Bewegung und Geschwindigkeit“. Links steht unter „Braucht aus anderen Einheiten“ das Ziel „Lineare Funktionen beschreiben“, rechts stehen unter „Wird gebraucht in anderen Einheiten“ spätere Bausteine.](learning-map-connections.de.webp)

*Der erste Baustein von innen: zwei Lernziele und die Abschlussaufgabe „Die Marke am Papierband“. Links steht die Voraussetzung aus der Mathematik, rechts stehen Bausteine, die das ausgewählte Ziel später brauchen. „Ganzer Weg hierher“ zeigt alle Lernziele, die zu ihm führen.*

Die mathematischen Grundlagen behalten ihre eigenen Lernziel-IDs und den bereits gespeicherten Lernstand. SkillPilot kann diesen Stand dadurch auch beim Lernen in Physik berücksichtigen. Die persönliche Auswahl umfasst auch die dafür notwendigen Voraussetzungen. Eine mathematische Grundlage kann so zum Lernen in Physik gehören, ohne dass zugleich das gesamte Mathematikcurriculum ausgewählt wird.

#### Vier Ebenen der Personalisierung

Aus der gemeinsamen Lernlandkarte wird ein persönlicher Lernweg. SkillPilot unterscheidet dabei den dauerhaften Umfang, den aktuellen Arbeitsschritt und den bereits erreichten Fortschritt:

1. **Basis-Curriculum (Level 1):** Das gewählte Grundcurriculum, etwa „Gymnasium (DE)“, stellt die verfügbaren Lernziele bereit.
2. **Persönliches Curriculum (Level 2):** Bundesland, Schulstufe, Fächer und gegebenenfalls Dauer- und Kursmodell bestimmen den persönlichen Lernumfang. Wer „Alle Bundesländer“ wählt, lernt mit dem gemeinsamen Kurs. Diese Auswahl wird in der SkillPilot-Weboberfläche festgelegt, nicht im Coach-Chat.
3. **Lernfokus und aktives Ziel (Level 3):** Ein vorübergehend gewählter Ausschnitt und genau ein aktuelles Lernziel steuern die laufende Arbeit. Der Coach nutzt dafür die vom Backend angebotenen Optionen. Eine Fokusausweitung benötigt Zustimmung; innerhalb einer bestätigten Plan- oder Autopilotführung kann das nächste zulässige Ziel automatisch gewählt werden.
4. **Lernstand / Mastery (Level 4):** Fortschritt wird an stabilen Lernziel-IDs gespeichert und bleibt bei einem Wechsel von Ansicht oder Fokus erhalten.

Eine fachlich definierte **Kompositionssicht** ordnet die gemeinsamen Ziele für den gewählten Bildungskontext an. Aus den ausgewählten Fachzielen und ihren notwendigen Voraussetzungen entsteht der persönliche Lernumfang. Auch eine noch offene Sek-I-Grundlage für ein Sek-II-Ziel oder eine mathematische Grundlage für Physik braucht darin einen erreichbaren Lernplatz und zählt zu Fortschritt und Abschluss. Die fachliche Rolle `prerequisiteOnly` kennzeichnet ihren Vorbereitungsbedarf; sie erklärt die Grundlage nicht für beherrscht und nimmt sie nicht aus dem Lernumfang.

Bereits erreichte Grundlagen bleiben als erfüllt enthalten. Ein Stufenwechsel, ein neuer Fokus oder eine fachübergreifende Verknüpfung erzeugt keinen neuen Kompetenznachweis. Unabhängige weitere Themen eines anderen Fachs kommen durch eine solche Voraussetzung nicht automatisch hinzu.

#### Frontier: Welche Ziele jetzt erreichbar sind

Das Backend berechnet aus Umfang, aktuellem Fokus und Lernstand die **Frontier**: noch offene Ziele, deren wirksame Voraussetzungen im gewählten Modus erfüllt sind. Der normale Modus betrachtet die Voraussetzungen innerhalb des Fokus; der optionale **Strict Mode** prüft sie global. Ein engerer Fokus verändert weder den dauerhaften persönlichen Umfang noch bereits gespeicherte Ergebnisse.

Diese Auswahl gibt dem Coach den Rahmen für reguläre Lernempfehlungen. Sie beschreibt den dokumentierten Stand und ist keine psychologische Diagnose des individuellen Lernpotenzials. Für angebotene Prüfungen gibt es daneben einen direkten Zugang (Abschnitt 3.3).

### 3.2 Im Dialog lernen und Fortschritt festhalten

**Selbst denken. Hilfe bekommen. Selbst erklären.**

![Eine Schülerin entwickelt ihre Lösung: zuerst die Ausgangsskizze, dann ein eigener Ansatz mit einem Hinweis des Coaches, schließlich die Erklärung für eine Mitschülerin](learning-moment.webp)

Der Aha-Moment gehört der lernenden Person.

Der **SkillPilot-Lerncoach** begleitet die Arbeit am gewählten Ziel. Er kann einen neuen Begriff erklären, an einem Beispiel zeigen, auf eine Frage eingehen oder eine passende Übung anbieten. Dabei erhält er den aktuellen Lernumfang, die Frontier und die erlaubten Übergänge vom Backend. Lernende können um eine erste Erklärung bitten, nachfragen oder einen eigenen Fall besprechen. Die **eigene Denkarbeit bleibt bei ihnen**: etwa eine Idee in eigenen Worten erklären, eine Skizze entwickeln oder eine Aufgabe mit Papier und Stift lösen und die Rückmeldung besprechen. Die KI soll notwendige Anstrengung wirksam unterstützen, nicht ersetzen.

#### Verstehen sichtbar machen

Bei einem neuen Begriff kann der Coach an das anknüpfen, was die lernende Person schon weiß. Beim Thema Momentangeschwindigkeit könnte er fragen, was ein Fahrradtacho während der Fahrt anzeigt. Wer noch keine Vorstellung hat, bekommt eine Erklärung an diesem Beispiel. Anschließend kann die Person in eigenen Worten beschreiben, wie sich die Tachoanzeige vom Durchschnitt über die ganze Fahrt unterscheidet. Eine Skizze, eine Rückfrage oder eine weitere Aufgabe kann zeigen, was noch unklar ist. Diese Form der **Feynman-Technik** gibt dem Coach Hinweise für die nächste Erklärung. In einer angekündigten Prüfung zählt die selbstständige Leistung nach den Kriterien der Aufgabe.

#### Mastery: Erreichten Fortschritt festhalten

Eine bearbeitete Aufgabe liefert Hinweise darauf, ob ein Lernziel verstanden wurde. Bei gewöhnlichen Lernzielen trifft der Coach anhand der geltenden Evidenzregeln eine Abschlussentscheidung; SkillPilot prüft und speichert die zulässige Zustandsänderung. Das Cockpit zeigt den gespeicherten Stand, der bei der Auswahl weiterer Lernziele berücksichtigt wird.

Dieser Lernzustand heißt **Mastery**. Pro Lernziel gibt es genau eine Ergebnisentscheidung: geschafft oder noch nicht geschafft. Das gilt auch für Prüfungslernziele; ein bestandenes Ziel braucht keinen weiteren Qualifikationsnachweis. Prozentangaben für größere Themen fassen die geschafften Einzelziele gewichtet zusammen und sind keine Teilnoten einzelner Ziele. Orientierung und Memorieren haben eigene Abschlussregeln (Abschnitt 3.3).

Der gespeicherte Lernzustand bleibt von vollständigen Dialogen und zusätzlichen Artefakten getrennt. Eine bestandene Abschlussaufgabe oder Prüfung kann die Lernziele, die sie abdeckt, als erledigt anrechnen. Diese Anrechnung ist keine zusätzlich beobachtete Einzelleistung und schreibt keinen eigenen Mastery-Erfolg. Ein reguläres Lernziel, das weder eine Prüfung noch ein Kartenstapel abdeckt, muss selbst geschafft werden. Institutionen können außerhalb des Lernzielzustands eigene Nachweise verlangen; daraus entsteht in SkillPilot kein zweiter Ergebnisstatus pro Lernziel.

#### Kurze Wege für Feedback

Eine Erklärung passt nicht, eine Aufgabe ist unklar oder der Coach verhält sich anders als erwartet? **Bei unterstützten fachlichen Lernzielen lässt sich direkt im Cockpit Feedback geben; das aktuelle Ziel ist dort bereits zugeordnet.** Die Rückmeldung wird bei der nächsten Überarbeitung kritisch geprüft und für passende Korrekturen berücksichtigt. So gelangen Erfahrungen aus dem Lernen unmittelbar an die Stelle, an der Inhalte und Lernbegleitung verbessert werden. Dafür muss niemand Curriculum Champion sein. Bitte das konkrete Problem beschreiben, ohne private Angaben oder den vollständigen Lernchat mitzuschicken.

#### Lerngeschwindigkeit (Learning Velocity)

Learning Velocity zeigt, wie viele **atomare Ziele** pro Woche neu als gemeistert gelten. Das ist ein Verlaufsindikator, kein Intelligenzmaß und keine feste Eigenschaft eines Kindes; Lernziele können zudem unterschiedlich aufwendig sein. Wenn nach einer längeren Anlaufphase neue Fähigkeiten sichtbar werden, können weitere Schritte freigeschaltet werden. **Der dokumentierte Lernstand bestimmt den nächsten Schritt – er ist kein Urteil über das Potenzial eines Kindes.** Eine frühere Geschwindigkeit begrenzt das weitere Lernen nicht.

### 3.3 Verstehen, Memorieren und selbstständig Anwenden

Der Weg zum Lernziel hängt davon ab, was gelernt werden soll. SkillPilot verbindet dafür unterschiedliche Lernformen:

- **Verstehen:** Der Coach erklärt Konzepte, begleitet eigene Lösungsversuche und fragt nach Begründungen.
- **Sich merken:** Vokabeln, Notation oder ausgewählte Formeln werden bei Bedarf gezielt wiederholt.
- **Selbstständig Anwenden:** Übungs- und Prüfungsaufgaben verlangen eine eigenständige Bearbeitung, etwa auf Papier mit anschließendem Foto-Upload. Der Coach bespricht und bewertet Lösungen nach den jeweiligen Aufgabenvorgaben.

Ein **Baustein** verbindet diese Lernformen, wie die Lernkarte in Abschnitt 3.1 zeigt: Die Lernziele werden im Gespräch mit dem Coach erarbeitet, und die Abschlussaufgabe verlangt die selbstständige Anwendung. Karteikarten zu einem Lernziel kommen hinzu, sobald dieses Ziel geschafft ist. Die Voraussetzungen und der aktuelle Lernstand bestimmen den nächsten zulässigen Schritt; es gibt keinen starren Ablauf.

**Orientierung** steht am Anfang eines Fachs und mancher Themen. Ein Einstieg zeigt, worum es in diesem Teil des Lehrplans geht und wozu er gut ist, und er soll neugierig machen. Im Cockpit in Abschnitt 3.1 fragt er, wie weit ein Wagen gefahren sein kann, der wieder an derselben Marke steht. Ein Einstieg prüft kein Fachwissen und legt keine Richtung fest: Die Themenbereiche, die er nennt, werden alle gelernt. Der vorhandene Mastery-Zustand bedeutet bei diesem Zieltyp abgeschlossene Orientierung, keine fachliche Beherrschung; ein zusätzlicher Abschlussmarker wird nicht gespeichert.

Für notwendige Merkinhalte ergänzt **Spaced Repetition** die Arbeit mit Erklärungen und Aufgaben: Das Karteikartensystem (SRS) plant, wann Karten wiederholt werden, während der Skill-Graph die nächsten Lernziele bestimmt. Gewöhnliches Karteikartenüben verändert nur den Wiederholungsplan. Die Beherrschung eines Memorierziels wird aus dem serverseitigen Kartenstatus und dem gesonderten **Verified Recall**, einem Abruf ohne Hilfen, abgeleitet. Diese Trennung bleibt auch im Cockpit sichtbar.

**Übungs- und Prüfungsaufgaben** führen zur eigenständigen Anwendung. Jeder Baustein endet mit einer Aufgabe zu genau seinen Lernzielen. In der Sek II kommen Klausur- und Abituraufgaben und am Ende vollständige Abiturprüfungen hinzu. Ihr Prüfstand gehört zur jeweiligen Curriculum-QS. Weitere Aufgabenformate, etwa für Programmieren, Schreiben oder Sprechen, bleiben ausbaubar.

Wer das Thema bereits kennt, kann am Prüfungsziel der Einheit eine angebotene Prüfung direkt beginnen. Ein Ergebnis wird erst durch die gezeigte Leistung belegt. Was eine bestandene Prüfung belegt, bestimmen die tatsächlich geforderte Leistung und ihr Bewertungsmaßstab. Eine schriftliche Auswertung belegt beispielsweise keinen selbst durchgeführten Versuch.

### 3.4 Vom Lehrplan zum Lernalltag: Lernplan und geführter Coach

**Dein Fortschritt bleibt zusammen.**

![Die Lernende spricht mit dem Coach am Handy; SkillPilot verbindet Lernzielbausteine, gespeicherten Fortschritt und Planung](learning-core.webp)

Der Coach erklärt im Gespräch; SkillPilot hält Curriculum, bestätigten Lernfortschritt und Planung zusammen. Gespeichert wird der Lernzustand, nicht das Gespräch.

Ein navigierbarer Lehrplan beantwortet noch nicht die Alltagsfrage: **„Was muss ich heute oder diese Woche lernen, und wie weit bin ich schon?“** Ein Lernplan verbindet erreichten Lernstand, noch offene Ziele und verbleibende Zeit. Er macht Abweichungen vom vorgesehenen Tempo sichtbar und bietet Anlass, mehr Lernzeit, zusätzliche Unterstützung oder einen anderen Rhythmus zu vereinbaren. Individuelles Lernen bedeutet damit nicht Lernen ohne zeitliche Verbindlichkeit. **Der Plan leitet, aber er darf Lernen nicht verhindern.**

#### Die Lehrkraft plant den Rahmen

Das **Persönliche Curriculum** bestimmt, welche Kompetenzen zum gewählten Bildungskontext gehören. Der **Lernplan** legt fest, welche Themen oder Lernzielgruppen in welchen Zeiträumen bearbeitet werden sollen. Er ergänzt den Skill-Graphen, ersetzt aber weder seine Lernziele noch deren Voraussetzungen. Soll der gesamte Lehrplan durchlaufen werden, muss die Planung dessen vorgesehenen Umfang abdecken; ein abgeschlossener Teilplan ist nicht automatisch ein abgeschlossener Lehrplan. Statt eines Zeitplans genügt auch ein **Lernfokus**: frei gewählte Lernziele eines Fachs, auf die sich jemand eine Zeit lang konzentriert, etwa vor einer Klausur.

Unter **„Kurse planen“** legt eine Lehrkraft ihre Kurse an. Für alle, die sie einträgt, entstehen fertige SkillPilot-IDs. Sie sind schon für diesen Kurs eingerichtet und lassen sich auf einer Seite zum Austeilen drucken. Zu jedem Kurs gehören drei Bereiche: die Lernenden mit ihrem Fortschritt, die Planung und die Lernziele. Kurse, Namen und Pläne bleiben im Browser der Lehrkraft. Eine SkillPilot-ID öffnet den ganzen Lernstand; eine Lehrkraft nutzt sie deshalb nur, wenn die Lernenden einverstanden sind, bei Minderjährigen auch ihre Eltern.

In der Planung werden Lernabschnitte, Zeiträume, Puffer und Termine vorbereitet. Fachpläne, etwa für Mathematik und Physik, gelten **gemeinsam**, werden aber **je Fach** ausgewertet: Jedes Fach hat sein eigenes Tages- oder Wochenziel, und Vorarbeit in einem Fach gleicht keinen Rückstand in einem anderen aus. Der Wechsel des aktuellen Fachs schaltet keinen anderen Fachplan ab und schreibt keine Reihenfolge „erst Mathe vollständig, dann Physik“ vor. Mehrere Pläne desselben Fachs werden zusammengeführt; überschneidende Abschnitte zählen dasselbe Lernziel nicht doppelt. Die zeitliche Auflösung wählt die lernende Person in der Lernkonfiguration des persönlichen Curriculums im Cockpit.

Begleitet die Lehrkraft jemanden mit einer eigenen SkillPilot-ID, kann sie ihre Planung für diese Person übernehmen. Eine **Vorschau** zeigt vorher das Tages- oder Wochenziel je Fach und einen Ausblick auf die nächsten sieben Kalendertage; im Wochenmodus werden die Angaben nach Kalenderwochen zusammengefasst. Sie verwendet dieselbe Berechnung wie Cockpit und Chat. Grundlage der Terminverteilung ist eine Werktagsplanung von Montag bis Freitag. Lernzielzahlen bezeichnen den Umfang des Pensums, keine Lernminuten. Die Lehrkraft prüft Umfang und Belastung und passt bei Bedarf die Planung an.

Entwürfe bleiben zunächst auf dem Planungsgerät. Erst die ausdrückliche Bestätigung macht sie bei der lernenden Person wirksam; spätere Entwurfsänderungen wirken nicht ungeprüft in laufendes Lernen hinein. **Unterrichtsabdeckung ist nicht Mastery:** Die Dokumentation „im Unterricht behandelt“ bescheinigt noch keine individuelle Beherrschung.

#### Tages- und Wochenauflösung

Lernende wählen zwischen **1 Tag** und **1 Woche**. Diese Einstellung gilt gemeinsam für Cockpit, Chat, lernendenbezogene Planung und die Auswahl des nächsten Planziels:

- **Tagesauflösung:** Das Pensum bezieht sich auf den aktuellen Kalendertag.
- **Wochenauflösung:** Das Pensum umfasst die laufende Kalenderwoche von Montag bis Sonntag. Lernende können es zu Wochenbeginn, am Wochenende oder verteilt erfüllen. Vergangene Tage innerhalb derselben Woche erzeugen keinen zusätzlichen Rückstand.

Die Auswahl wird für die SkillPilot-ID gespeichert; ohne eigene Auswahl gilt die Wochenauflösung. Ein Wechsel verändert den zeitlichen Bezug der Auswertung, während Plantermine und erreichter Lernfortschritt erhalten bleiben.

#### Planstand im Cockpit: Pensum, Lernplan und Plansaldo

Im Plan-Modus zeigt das Cockpit für jedes Fach **zwei Scheiben mit Nadeln**. Sie verbinden drei unterschiedliche Aussagen: das aktuelle Pensum, den Fortschritt im Lernplan und den Vorsprung oder Rückstand gegenüber dem Plan.

![Planstand im Cockpit in der Wochenansicht: Mathematik 2 von 4 diese Woche, Lernplan 83 von 108, 2 im Rückstand; Physik 2 von 2 diese Woche, Lernplan 46 von 55, 1 vorgearbeitet](learning-plan-cockpit.de.png "width=360")

*Wochenansicht mit Beispieldaten: In Mathematik ist die Hälfte des Wochenpensums geschafft, dazu kommen zwei Lernziele Rückstand. In Physik ist das Pensum erfüllt und ein Lernziel vorgearbeitet. Mathematik ist das aktuelle Fach.*

- **Aktuelles Pensum – „Heute“ oder „Diese Woche“:** Die linke Scheibe zeigt den erfüllten Anteil als „x von y“. Bereits geleistete Vorarbeit wird angerechnet; die Anzeige zählt deshalb nicht nur neu abgeschlossene Ziele dieser Periode.
- **Fortschritt im Lernplan – „Lernplan: x von y“:** Die Zahl über der rechten Scheibe zählt die erreichten Lernziele dieses Plans. Bei einem Lernfokus steht dort „Lernfokus: x von y“. Darunter nennt das Cockpit den Lernstand im gesamten Fach, auch mit den Abschlüssen vor Beginn des Plans. Jedes Ziel zählt einmal.
- **Plansaldo – Rückstand, im Plan oder vorgearbeitet:** Die rechte Nadel und der Text darunter zeigen den Stand gegenüber dem Fachplan. Vorarbeit wird innerhalb desselben Fachs berücksichtigt.

**Ein erfülltes Tages- oder Wochenpensum kann mit älterem Rückstand zusammenfallen.** Umgekehrt erzeugt ein aktuell noch offenes Pensum allein keinen zusätzlichen Rückstand. Die Fachbilanzen bleiben getrennt. Das aktive Lernziel, angebotene Fachwechsel und aufklappbare **„Plandetails“** ergänzen die Übersicht. Cockpit und Coach verwenden dieselben von SkillPilot berechneten Werte.

#### Gelernt wird im Chat

Bei aktivem Planmodus und gültiger Lernsession hält SkillPilot die Organisation im Hintergrund:

1. **Orientieren:** Der Coach übernimmt den von SkillPilot formulierten Planstand wörtlich: je Fach das Tages- oder Wochenziel und gegebenenfalls Rückstand oder Vorarbeit. Das Cockpit zeigt den Plansaldo in kurzer Form an der Scheibe; der Coach rechnet nicht selbst. Das aktive Lernziel kündigt er getrennt davon einmal zu Beginn der Lernaufgabe an.
2. **Automatisch anknüpfen:** Ein gültiges laufendes Ziel wird fortgesetzt; andernfalls wird bei noch offenem Tages- oder Wochenpensum ein fälliges, nach den Voraussetzungen lernbares Ziel gewählt, sofern eines verfügbar ist. Die gemeinsame Aktivierung kann dieses erste Ziel bereits auswählen. Es ist kein zusätzlicher Klick auf „Weiterlernen“ oder eine manuelle Zielsuche nötig.
3. **Lernen und Fortschritt prüfen:** Der Coach erklärt, stellt Aufgaben und begleitet die Bearbeitung. Erst nach den geltenden Evidenzregeln gespeicherter Fortschritt verändert den Lernstand und damit den Planstand. Danach führt der plan-geführte Ablauf zum nächsten zulässigen Schritt.
4. **Fach wechseln oder abschließen:** Ein Wunsch wie „Jetzt Physik“ wechselt innerhalb der verfügbaren Fachoptionen; die übrigen Anforderungen bleiben bestehen. Sind die Periodenziele erreicht, würdigt der Coach das und startet kein weiteres Ziel von sich aus. Ein erreichtes Tages- oder Wochenziel heißt nicht, dass kein Rückstand mehr besteht: Dann lädt der Coach ohne Druck zum Aufholen ein. Weiterlernen bleibt auf Wunsch jederzeit möglich; künftige Ziele werden nicht automatisch zu zusätzlicher Pflicht für die laufende Periode. Nicht auswertbare Pläne nennt der Planstand ausdrücklich, statt sie als erledigt darzustellen.

Eine reine Statusfrage startet keine neue Aufgabe; eine gewünschte Pause bleibt eine Pause. Sind offene Ziele wegen Voraussetzungen oder ungültiger Planung nicht erreichbar, meldet der Coach die Blockade statt ein erfülltes Tages- oder Wochenpensum oder eine Ersatzpflicht zu erfinden. Planungskorrekturen bleiben auf der Planungsseite. Nach Ablauf der Lernsession ist weiterhin ein neuer Start über SkillPilot erforderlich; die Chatführung verlängert die Session nicht.

#### Beispiel: Mathematik und Physik in einer Woche

Die **Beispieldaten** aus dem Bild oben: In Mathematik sind bis zum Ende dieser Woche 87 Planziele vorgesehen und 83 erreicht, in Physik 45 vorgesehen und 46 erreicht. Für den **Plansaldo** zählen auch Planziele, die erst später vorgesehen sind, aber keine Ziele, die schon bei Planerstellung beherrscht wurden. Der Lernstand im gesamten Fach schließt diese früheren Abschlüsse dagegen ein.

| Fach | Wochenpensum | Zusätzlicher Planstand |
| --- | --- | --- |
| Mathematik | 2 von 4 | 2 Lernziele im Rückstand |
| Physik | 2 von 2 | 1 Lernziel vorgearbeitet |

Die zwei diese Woche noch offenen Mathe-Ziele und der zusätzliche Rückstand werden getrennt ausgewiesen. Physik-Vorarbeit gleicht den Mathe-Rückstand **nicht** aus. „Vorgearbeitet“ beschreibt den Umfang des Fortschritts, nicht die Beherrschung aller früher eingeplanten Inhalte; offene frühere Ziele bleiben für die Zielauswahl bestehen.

Auf Tagesbasis wird dieselbe Regel für das Soll bis heute, das Tagespensum und die Abschlüsse dieses Tages angewendet; die Zahlen können deshalb anders ausfallen. Das aktive Ziel nennt der Coach unabhängig vom Planstand: **„Dein aktives Lernziel: …“**. Ein erfülltes Tages- oder Wochenpensum verhindert das Weiterlernen nicht.

Damit wird der Lehrplan zu einem begleiteten Lernweg: **Die Lehrkraft verantwortet Umfang und Zeitrahmen, SkillPilot berechnet die nächsten zulässigen Schritte, der Coach führt den Dialog und die Lernenden konzentrieren sich auf das Lernen.**

---

## 4. Vertrauen: Lerndaten schützen und Nachweise einordnen

Wer seinen Lernweg einem digitalen System anvertraut, sollte wissen, welche Daten wohin gelangen — und was die gespeicherten Nachweise tatsächlich aussagen.

### 4.1 Welche Daten wohin gelangen

Die im Lernablauf verwendeten Daten haben unterschiedliche Aufgaben und Schutzbedarfe. SkillPilot trennt die **dauerhafte pseudonyme Identität**, die **kurzlebige Lernsession**, die **Autorisierung der KI-Anbindung** und den **verbindlichen Lernzustand**. Der Chatdienst erhält den benötigten Lernkontext, nicht die dauerhafte SkillPilot-ID.

#### Pseudonym statt Identität

Lernstände werden unter einer dauerhaften **pseudonymen SkillPilot-ID** geführt. Dafür ist bei SkillPilot keine Registrierung mit Name oder E-Mail-Adresse erforderlich. Die ID ist zugleich ein geheimer Zugriffsschlüssel zum Lernprofil: Sie sollte als geschützte ID-Datei gesichert werden und gehört weder in Chats noch in öffentliche Rückmeldungen. Die Coach-Anbindung übermittelt sie nicht an den KI-Anbieter. Für den Chatdienst wird dessen eigenes Konto benötigt; seine Zugangsbedingungen gelten zusätzlich.

#### Eine eigene Session für den Lernchat

Beim Start des **SkillPilot-Lerncoachs** aus der SkillPilot-Weboberfläche wird eine neue zufällige `learningSessionId` mit einer absoluten Gültigkeit von 24 Stunden erzeugt. Sie verbindet den vorbereiteten Chat mit dem bestätigten Lernkontext, ohne die dauerhafte SkillPilot-ID offenzulegen. Die lernende Person muss keinen technischen Wert kopieren oder verwalten. Die Gültigkeit wird weder durch Nutzung noch durch eine OAuth-Aktualisierung verlängert. Die Session übernimmt die im bestätigten Kontext festgelegte Kommunikationssprache Deutsch oder Englisch. OAuth autorisiert die jeweilige Anbindung; die Lernsession bestimmt den Lernkontext.

Lernendenbezogene Zugriffe **über die Coach-Anbindung** erfordern sowohl die zugelassene und authentisierte Integration als auch eine gültige Lernsession. Die App-Autorisierung allein eröffnet keinen Lernstand; eine Lernsession allein berechtigt die App nicht zum Zugriff. Die SkillPilot-Weboberfläche besitzt davon getrennte Zugriffswege für Konfiguration, Navigation und Datenverwaltung.

#### Dialoginhalt ist entkoppelt

Der Lerncoach-Dialog bleibt beim jeweiligen KI-Anbieter. Antworten, Lösungswege und freie Bewertungsbegründungen werden über die Coach-Werkzeuge nicht an das SkillPilot-Backend übertragen. Für den Lernfortschritt verarbeitet SkillPilot strukturierte Abschlussentscheidungen und gegebenenfalls autorisierte Punktzahlen aus Prüfungen.

Umgekehrt erhält der Anbieter den benötigten Lernkontext, etwa das aktuelle Ziel, relevante Lernstände und Toolergebnisse. **Die Trennung der ID bedeutet nicht, dass keine Lerndaten zum KI-Anbieter gelangen.** Chat und Kontextverarbeitung unterliegen seinen Bedingungen. Ausdrücklich eingereichtes Lernziel-Feedback ist ein eigener Vorgang und kein automatischer Chat-Import.

**Empfehlung für Bildungsinstitutionen:** Klare Guidelines, welche Daten im Lerncoach-Chat nicht hineingehören (sensibles Privates) und wie Lernende sicher unterstützt werden.

#### Zuordnung in der Institution (lokal)

Die Zuordnung „Wer ist welches Pseudonym?“ liegt bei der Institution/Lehrkraft und wird **lokal** gespeichert (z.B. in geschützter Ablage) – nicht zentral.

#### Getrennte Zugänge für die KI-Anbieter

Claude und ChatGPT haben getrennte Adapter mit eigenen Authentisierungs- und Sessiongrenzen. Der jeweilige Anbieter verantwortet den Chatbetrieb und die Verarbeitung des Dialogs. Der gemeinsame SkillPilot-Kern bleibt für Curriculum, Lernstand und Lernregeln zuständig.

Die technische Anbindung allein belegt keine datenschutzrechtliche oder institutionelle Eignung. Jede Anbindung wird gesondert auf die Anforderungen an Werkzeugzugriff, Datenschutz, Sessiontrennung und zuverlässige Lernführung geprüft.

### 4.2 Lernstände sichern: Integrität und Herkunftshinweise

Lernende können ihr Profil einschließlich Lernstand und Lernplanung exportieren. Der Server schützt den Export mit **HMAC-SHA256** gegen Veränderungen und prüft diesen Schutz beim Import. Das ist ein serverseitig prüfbarer Integritätsschutz, keine mit einem öffentlichen Schlüssel unabhängig prüfbare Signatur.

Beim Import können vorhandene Quellenprofile und Übernahmezeitpunkte als **Hinweise auf die Herkunft** weitergeführt werden. Diese Informationen sind keine lückenlose Historie sämtlicher Bewertungen oder Zustandsänderungen und enthalten nicht die zugrunde liegenden Lerndialoge.

**Ein unveränderter Export beweist nicht, dass jede gespeicherte Bewertung fachlich richtig ist.** Er unterstützt Sicherung, Übernahme und Nachvollziehbarkeit; institutionelle Anerkennung benötigt eigene Regeln und gegebenenfalls zusätzliche Nachweise.

---

## 5. Die Grundlage: geprüfte Lernziele und passende Materialien

Geschützte Daten und nachvollziehbarer Fortschritt sind eine Seite des Vertrauens. Ebenso entscheidend ist die Qualität der Ziele, auf denen der Lernweg aufbaut. Dieser Abschnitt zeigt den erreichten Prüfstand, die Rolle menschlicher Erprobung und die Auswahl zusätzlicher Materialien.

### 5.1 Aktueller Schwerpunkt: Gymnasium Deutschland

Der aktuelle Entwicklungs- und Inhaltsschwerpunkt von SkillPilot liegt auf dem **Gymnasium in Deutschland – für alle 16 Bundesländer**. Der gemeinsame Einstieg „Gymnasium (DE)“ erschließt fachliche Skill-Graphen über länderspezifische Zuordnungen und Ansichten. Gemeinsame Kompetenzen werden dabei fachlich gebündelt; Unterschiede der Landeslehrpläne, Schulstufen und Kursprofile bleiben berücksichtigt. Gemeinsame Lernziele werden dadurch einmal gepflegt statt für jedes Bundesland erneut; fachliche Verbesserungen können allen darauf aufbauenden Ländersichten zugutekommen.

**Sechs Fächer sind vollständig ausgebaut: Mathematik, Physik, Chemie, Biologie, Wirtschaftswissenschaften sowie Politik und Wirtschaft.** Jedes ist als gemeinsames Fachcurriculum mit Zuordnungen zu den Bundesländern angelegt und hat drei gemeinsame Kurse, die an kein Bundesland gebunden sind: bis Klasse 10, Grundkurs und Leistungskurs. Alle drei haben in jedem dieser Fächer M9 erreicht, die höchste Stufe der maschinellen Qualitätssicherung. Weitere Gymnasialfächer haben unterschiedliche Ausbaustände und werden schrittweise weiterentwickelt.

**Jedes Bundesland hat eigene Ansichten mit den Lernzielen seines Lehrplans.** In Biologie, Wirtschaftswissenschaften sowie Politik und Wirtschaft bestehen sie schon überwiegend aus den Bausteinen der gemeinsamen Kurse. In Mathematik, Physik und Chemie folgt dieser Schritt noch. M9 gilt deshalb für die gemeinsamen Kurse und nicht von selbst für die Ansicht eines Bundeslands.

Umfang und Qualität werden je Fach, Jahrgangsstufe und Bundesland ausgewiesen. Den aktuellen Stand des Bereichs, den du wählst, zeigen das [Curriculum-Verzeichnis](https://skillpilot.com/curricula) und der generierte Qualitätsstatus.

Die maschinenlesbaren Reifegrade reichen von **M0 bis M9**. M0 bis M7 prüfen die Teile eines Fachs: Quellen, Lernwege, Lernziele, Aufgaben und Karteikarten. M8 und M9 prüfen das Ganze. Ein Reifegrad gilt immer nur für den exakt benannten Umfang und Inhaltsstand.

**M7 schließt die Prüfung der einzelnen Lernziele ab.** Zusätzlich zum weiterhin erfüllten M6 muss jedes aktuelle fachliche Einzelziel (`curricularAtomic`) alle fünf Prüfgates erfüllen:

- **D – Beschreibungen:** Zwei unabhängige Reviews mit geklärten Entscheidungen.
- **P – Verständnisprofile:** Geprüfte Anforderungen daran, woran Verständnis eines Ziels erkennbar ist. Dies ist Curriculum-QS, keine nachträgliche Prüfung einzelner Chatantworten.
- **A – Atomizität:** Eine fachlich begründete Abgrenzung als einzelnes Lernziel.
- **M – Memory:** Eine begründete Entscheidung, ob und welche Merkinhalte nötig sind.
- **V – Visualisierungen:** Eine fachliche KI-Bildprüfung am aktuellen Bild mit gültigen Inhaltsbindungen oder eine ausdrücklich zulässige fachliche Ausnahme.

Maßgeblich ist die **Schnittmenge aller fünf Gates für die aktuelle Zielmenge**, zusammen mit den bestandenen technischen Prüfungen des Fachcurriculums und ohne offene M7-Blocker. Nachweise sind an den geprüften Inhalt und Kontext gebunden; Änderungen können eine gezielte Nachprüfung erforderlich machen.

**M8 „Die Karte steht“** bekommt ein Kurs, der vollständig in Bausteine mit je einer Idee und eigener Abschlussaufgabe geschnitten ist, dessen Reihenfolge aufgeht und den eine unabhängige Prüfung von Anfang bis Ende gelesen hat.

**M9 „Das Lernen trägt“** bekommt zuerst der einzelne Baustein. Dafür ist gezeigt:

- Der Weg führt vom vorhandenen Wissen bis zur selbstständigen Anwendung.
- Wer eine unverzichtbare Leistung auslässt, besteht die Abschlussaufgabe nicht.
- Ihr Niveau ist mit echten, veröffentlichten Aufgaben verglichen, in der Oberstufe mit Abituraufgaben.
- Der Baustein ist im Chat durchgespielt, mit und ohne AutoPilot.
- Abgenommen hat ihn eine Prüfung, die am Bau nicht beteiligt war.

Ein Kurs erreicht M9, wenn er M8 hat, das für alle seine Bausteine gilt und auch der Weg durch den ganzen Kurs durchgespielt ist. Den aktuellen Stand jedes Kurses zeigt der [Qualitätsbericht](https://enpasos.github.io/skillpilot/qa-ci/status/curriculum-quality-status.de/), die verbindlichen Regeln erläutert das [Qualitäts- und Erprobungskonzept](https://enpasos.github.io/skillpilot/concept/curriculum-quality-and-human-trial/).

**Auch M9 ist eine maschinelle Prüfung, keine menschliche Freigabe.** Beim Durchspielen übernimmt ein KI-Modell die Rolle der Lernenden. Die Stufe steht weder für garantierte Fehlerfreiheit noch für nachgewiesene Unterrichtswirksamkeit.

**Wie sich die geprüften Ziele beim tatsächlichen Lernen bewähren, wird separat erprobt.** Dafür bringen **Curriculum Champions** ihre fachliche Erfahrung ein:

- Champions übernehmen Verantwortung für ein Curriculum oder einen **klaren Themen-Scope**.
- Sie **lernen Ziele selbst durch** und melden Fehler oder Unklarheiten direkt am betreffenden Lernziel, sofern ein Feedbackeinstieg verfügbar ist.
- Größere, übergreifende oder technische Themen sowie Rückmeldungen zu weiteren Curricula werden auf GitHub gebündelt.
- Die Champion-Rolle ist freiwillig. Öffentliches Lernziel-Feedback ist auch ohne Champion-Registrierung und GitHub-Konto möglich.
- Champion-Profile zeigen Lernfortschritt und verfügbare Qualitätsstände, keine Rangliste nach Feedbackmenge oder Issues/PRs.

**Menschliche Erprobung ist ein eigenes Merkmal und kein Reifegrad.** Sie kann ab dem Kern-QS-Stand M5 beginnen und muss nicht auf M7 warten. Vorhandener Lernfortschritt einer aktiven Champion-Rolle im zugeordneten Umfang oder ein ausdrücklich bestätigter Beginn zählt als „Menschliche QS läuft“, sofern die Erprobung nicht pausiert ist; das Registrierungsdatum ist dafür unerheblich. „Menschlich erprobt“ setzt dagegen einen belegten vollständigen Durchlauf, keine offenen blockierenden Befunde und eine ausdrückliche Abschlussbestätigung voraus. Ein Reifegrad allein erfüllt diese Bedingungen nicht.

Der QS-Prozess bezieht sich nicht nur auf Curricula: Der SkillPilot KI-Lerncoach wird im laufenden Betrieb kontinuierlich qualifiziert, damit die Nutzung über reale Curricula hinweg zuverlässig und didaktisch sinnvoll bleibt.

> Eine verständlichere Lernroute kann mit deiner Rückmeldung beginnen. Wähle einen überschaubaren Themenbereich, bearbeite die Ziele selbst und melde, wo Fragen offenbleiben. **[Werde Curriculum Champion](https://skillpilot.com/curricula)** und bring deine fachliche Erfahrung in die gemeinsame Weiterentwicklung ein.

### 5.2 Ein Lernziel, verschiedene Zugänge: passende Materialien finden

Ein klar beschriebenes Lernziel lässt offen, welche Erklärung oder Übung einer Person besonders hilft. Deshalb lassen sich in SkillPilot zusätzliche Materialien dazuwählen.

**Ein Lernziel. Verschiedene Wege zum Verstehen.**

![Eine Lernende wählt zwischen Erklärung, Übung und Buch; alle Zugänge unterstützen denselben Lernzielbaustein](learning-materials.webp)

**Externe Lernmaterialien werden an das Curriculum angebunden, nicht in das Curriculum eingebaut.** Eine separate Zuordnungsebene verbindet Erklärungen, Aufgaben, Simulationen und Comics mit passenden Lernzielen. Die Materialien bleiben an ihren bisherigen Veröffentlichungsorten. Die gemeinsame Kompetenzstruktur bleibt unabhängig von einzelnen Anbietern und Angeboten.

**Lernende wählen in SkillPilot, welche Materialpakete sie nutzen möchten.** Am passenden Lernziel erscheinen dann die Links dazu. Zur Wahl stehen zum Beispiel [Physik Libre](https://physikbuch.schule/), Simulationen von PhET und Angebote von LEIFIphysik. Jedes Paket passt zu bestimmten Lernzielen, keines deckt ein ganzes Fach ab. Die Zuordnung stammt von SkillPilot und bedeutet keine Partnerschaft mit den Anbietern.

**Ideen-Comics und Lernzielbücher stehen allen ohne Anmeldung offen.** Ein [Ideen-Comic](https://skillpilot.com/comics) erklärt eine Grundidee in vier Bildern und bringt ein Unterrichtsblatt zum Ausdrucken mit. Im Cockpit steht er direkt bei seinem Lernziel, auch ohne Auswahl. Ein [Lernzielbuch](https://skillpilot.com/lernzielbuch) versammelt die Lernziele eines Fachs oder Kurses, zum Lesen im Browser und als PDF. Beide stehen als offene Bildungsressourcen unter CC BY 4.0.

Materialauswahl und Anbieterwechsel verändern weder die curricularen Lernziele noch bereits gespeicherte Lernstände. Die Anbindung ist optional; das Öffnen eines Materials ersetzt keinen Kompetenznachweis. Freie und kostenpflichtige Angebote nutzen denselben Architekturrahmen. Die Auswahl eines Angebots begründet weder zusätzliche Nutzungsrechte noch einen automatischen Inhaltszugriff durch die KI.

**SkillPilot soll bestehende Bildungsangebote nicht vereinnahmen, sondern ihre gezielte Nutzung unterstützen.** OER-Initiativen, Verlage, Bildungsportale und andere fachkundige Beteiligte sollen ihre Materialien mit passenden Lernzielen verknüpfen können, ohne selbst ein vollständiges System zur Lernstandsführung bereitzustellen. Offene Bildungsangebote zugänglich zu machen und Menschen beim tatsächlichen Aufbau von Fähigkeiten zu begleiten, gehören dabei zusammen.

Als Nächstes sollen Lehrkräfte Materialien auch passend zu ihrem Unterricht zusammenstellen können. Zuordnungen und Austauschformate entwickeln wir an realen Angeboten weiter, gemeinsam mit denjenigen, die Materialien erstellen und einsetzen.

*Vertiefung: [Architekturrahmen für die Contentanbindung](https://github.com/enpasos/skillpilot/blob/main/docs/concept/skill-graph/content-integration.md).*

### 5.3 Über die Schule hinaus

Zwei Kurse zeigen, dass der Ansatz über die Schule hinaus trägt. Beide gibt es auf Deutsch und Englisch, und beide haben M9 erreicht:

- **Lineare Algebra** ist ein Universitätskurs, angelehnt an MIT 18.06 ([MIT OpenCourseWare](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/)), ohne Verbindung zum MIT. Seine Texte sind eigenständig formuliert und verweisen auf die Vorlesungen, ohne deren Material zu übernehmen.
- **Das Plancksche Strahlungsgesetz** ist ein Bonuskurs nach der Schulphysik. Er führt vom Boltzmann-Faktor bis zum Strahlungsgesetz.

Das Repository enthält außerdem Inhalte für weitere Schulformen, andere Hochschulcurricula und Sprachlernen nach CEFR. Sie zeigen die Übertragbarkeit des Ansatzes, stehen derzeit aber nicht im Zentrum der Entwicklung.

Für die Hochschule setzt Bologna/EHEA den Rahmen für **Outcomes, Transparenz, Anerkennung und Qualität**. SkillPilot kann diese Ziele unterstützen – ersetzt aber keine institutionellen Entscheidungen.

- **Learning Outcomes / Kompetenzen:** Beitrag: Outcomes als Skill-Graph navigierbar machen; Fortschritt sichtbar. Dafür nötig: saubere Modellierung, Quellenbezug, Versionierung.
- **Credits/Workload (ECTS-Logik):** Beitrag: Pfade/Prereqs und Workload-Transparenz unterstützen. Grenze: **Keine Credit-Vergabe**; Regeln bleiben institutionell.
- **Anerkennung/Mobilität:** Integritätsgeschützte Exporte unterstützen die Übernahme dokumentierter Lernstände. Sie sind keine öffentlich verifizierbaren Leistungszertifikate; Anerkennung bleibt ein institutioneller Prozess mit eigenen Nachweisen (Abschnitt 4.2).
- **Qualitätssicherung:** Beitrag: Signale über Hürden/Pfade für Lehrentwicklung. Dafür nötig: QA-Prozesse und transparente KI-Regeln.

## 6. Gemeinsam entwickeln und erproben

**Gemeinsam wird es besser. Mach mit.**

![Curriculum Champion Comic](../comic3/champion.de.jpg)

Selbst ausprobieren, Stolperstellen finden, gemeinsam verbessern: Feedback im Cockpit wird dem Lernziel zugeordnet und bei der nächsten Überarbeitung geprüft. Lernende und Curriculum Champions bringen die Lernlandkarte so in die Praxis.

**Eine Idee aus der offenen Bildungsbewegung.** Die Grundidee von SkillPilot wurde bereits 2013 auf der OER-Konferenz in Berlin unter dem Leitgedanken „Bildung in einer Landschaft aus Fähigkeiten“ vorgestellt und diskutiert. Im Mittelpunkt standen schon damals individuelle Ziele, der eigene Wissensstand und aufeinander aufbauende Fähigkeiten. Der heutige Ansatz greift diese Idee mit den Möglichkeiten moderner KI neu auf: eine gemeinsam nutzbare Wissensgrundlage mit individueller Lernbegleitung verbinden. Die [Präsentation von 2013](https://de.slideshare.net/slideshow/oer-2013-skillpilot/26948355) dokumentiert den damaligen Ansatz.

Offen ist nicht nur die Software: Sie und die technische Infrastruktur stehen unter **[Apache 2.0](https://github.com/enpasos/skillpilot/blob/main/LICENSE)**. Unsere eigenen Skill-Landschaften, Aufgaben, Karteikarten, kuratierten Linkbeschreibungen, didaktischen Medien und dieses Whitepaper veröffentlichen wir unter **[CC BY 4.0](https://github.com/enpasos/skillpilot/blob/main/LICENSES/CC-BY-4.0.txt)**, soweit entsprechende Rechte bestehen und wir sie einräumen können. Drittinhalte und private Nutzerdaten gehören nicht zu diesen Freigaben; die [Abgrenzung des Lizenzumfangs](https://github.com/enpasos/skillpilot/blob/main/LICENSING.md) erläutert die Einzelheiten. Ziel ist eine offen überprüfbare und gemeinsam weiterentwickelbare Bildungsinfrastruktur, auf der Schulen, Fachleute und öffentliche Institutionen aufbauen können.

- Institutionen behalten **Souveränität** über Curricula und Inhalte.
- Geprüfte Visualisierungen, Aufgaben und Memory-Decks können bereits direkt an Lernziele gebunden werden; weitere Content-Formate bleiben ausbaubar.
- Offene Schnittstellen ermöglichen Beiträge und Integration.

Änderungen an Curricula und Software werden über **GitHub und Pull Requests** versioniert und geprüft. Die in Abschnitt 5.1 beschriebenen Qualitätsnachweise und Praxisrückmeldungen geben dafür die Grundlage; zusätzliche institutionelle Fachreviews können darauf aufbauen.

Gute individuelle Lernbegleitung soll nicht davon abhängen, wie viel Unterstützung Eltern selbst leisten oder privat finanzieren können.

**Langfristiges Ziel ist eine altersgerechte, für Schülerinnen und Schüler kostenlose Lernbegleitung einschließlich der dafür benötigten KI.** Dafür müssen geeignete Zugänge und eine tragfähige Finanzierung entstehen, die nicht auf Zahlungen der Familien angewiesen ist. Dieses Ziel ist noch nicht mit dem heutigen Erprobungszugang erreicht. Kostenpflichtige Zusatzmaterialien können eine freiwillige Wahl bleiben, dürfen aber nicht Voraussetzung eines kostenlos nutzbaren Lernwegs sein.

**Der nächste Schritt ist die praktische Erprobung gemeinsam mit Lernenden, Lehrenden und Bildungspartnern.** Sie kann mit den heutigen Zugängen beginnen und gemeinsam mit OER-Initiativen, außerschulischen Bildungsangeboten und Lernbegleitern weiterentwickelt werden. Forschungspartner können die Untersuchung der pädagogischen Wirkung unterstützen; Unternehmen und Stiftungen können als Entwicklungs- oder Finanzierungspartner beitragen. Diese Möglichkeiten setzen keine bereits vereinbarten Partnerschaften voraus.

Ein schulisch verantworteter Einsatz bleibt ein wichtiges Anwendungsfeld und benötigt dafür geeignete, insbesondere auch altersgerechte Zugänge. Über die unterschiedlichen Lernkontexte hinweg ist zu prüfen, ob SkillPilot Verständnis, selbstständiges Problemlösen und nachhaltiges Lernen verbessert und bislang unterschätzte Lernende wirksam unterstützt. Technische Funktionsfähigkeit, erste Nutzungserfahrungen und abgeschlossene Curriculum-QS nehmen diesen Wirksamkeitsnachweis nicht vorweg.

### Jetzt mitmachen: Beta mit Claude oder ChatGPT

**SkillPilot ist kostenlos und in der Beta. Zum Lernen brauchst du ein eigenes Konto beim KI-Anbieter.**

- **Claude:** mit dem Abo Claude Pro, ab 18 Jahren. Die Altersgrenze ergibt sich aus den [Voraussetzungen für persönliche Claude-Konten](https://support.claude.com/en/articles/8114491-get-started-with-claude). Das Abo schließt du bei Anthropic ab.
- **ChatGPT Desktop (Beta):** in der App für Windows, ab 13 Jahren und unter 18 mit Zustimmung deiner Eltern. In manchen Ländern gilt ein höheres Mindestalter. Dein Konto muss dort einen Marketplace hinzufügen können.

Welche Zugänge es gerade gibt, auch für ChatGPT im Browser oder am Handy, steht immer aktuell in den [häufigen Fragen](https://skillpilot.com/faq).

**Mit Claude lernst du auch am Handy – einschließlich Voice Mode.** Löse eine Aufgabe selbst mit Papier und Stift, fotografiere deinen Lösungsweg mit der Handykamera und besprich ihn im Chat mit dem Coach. Tippen, sprechen und eigene Arbeit zeigen ergänzen sich dabei.

Die Einrichtung zeigt der [5-Minuten-Quickstart](https://skillpilot.com/quickstart/de). Auf skillpilot.com wählst du dein persönliches Curriculum, siehst deinen Fortschritt und startest das Lernen. **[Jetzt ausprobieren](https://skillpilot.com/quickstart/de)** und den Beta-Test mitgestalten.

**SkillPilot ist nicht auf eine bestimmte KI festgelegt.** Plugins und eigene Provideradapter verbinden den unabhängigen fachlichen Kern mit dem jeweiligen KI-Chat. Einrichtung und Updates erklärt die [Plugin-Anleitung](https://skillpilot.com/plugins). Weitere Anbindungen setzen geeignete Schnittstellen und zuverlässig unterstützte Funktionen beim jeweiligen Anbieter voraus.

**Initiator:** Träger ist die **enpasos GmbH**. Wir laden Partner ein, SkillPilot gemeinsam weiterzuentwickeln – fachlich, didaktisch und technisch.

**Mehr Transparenz:** [GitHub](https://github.com/enpasos/skillpilot) · [Dokumentation](https://enpasos.github.io/skillpilot/) · [Graph-Definition](https://enpasos.github.io/skillpilot/concept/skill-graph/graph-definition.de/)

---
