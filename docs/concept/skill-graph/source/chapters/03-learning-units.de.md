## Vom Lernziel zum Kurs: Bausteine, Ordner und Reihenfolge {#sec:learning-units}

Ein Kurs soll sich als Ganzes verstehen lassen. Eine Liste von Lernzielen leistet das noch nicht. Lernende brauchen überschaubare Abschnitte, nach denen sie etwas Neues allein können, und einen Weg, auf dem jeder Abschnitt an Bekanntes anknüpft. SkillPilot baut einen Kurs deshalb aus vier Größen auf.

:::table {#tab:course-levels caption="Vom Lernziel zum Kurs, mit Beispielen aus der Linearen Algebra." cols="22mm,X,58mm"}
| Größe | Was sie leistet | Beispiel |
| --- | --- | --- |
| Lernziel | Eine einzelne Fähigkeit, die sich für sich prüfen lässt. | „Das Spaltenbild deuten“ |
| Baustein | Eine Idee, die eine Frage beantwortet. Sie umfasst höchstens acht Lernziele und endet mit einer eigenen Abschlussaufgabe. | „Zeilenbild, Spaltenbild und Matrixform“: Warum lässt sich dasselbe Gleichungssystem als Schnitt von Geraden und als Kombination von Spalten lesen? |
| Ordner | Eine größere Frage, die erst mehrere Bausteine zusammen beantworten. Er beginnt mit einem Einstieg und endet mit einem verbindenden Baustein. | „Lineare Gleichungssysteme und die vier Unterräume“: Für welche rechten Seiten gibt es eine Lösung, und wie sehen alle Lösungen aus? |
| Kurs | Der ganze Weg mit einem gemeinsamen Einstieg. | „Lineare Algebra“ |
:::

#### Was ein Baustein ist {#sec:building-blocks}

Ein **Baustein** vermittelt eine Idee, die sich in einem Satz sagen lässt. Ein Lernziel räumt darin eine einzelne Hürde aus dem Weg oder gibt ein Werkzeug an die Hand. Wer ein Lernziel erreicht, beherrscht diesen einen Schritt. Wer den Baustein abschließt, löst eine unbekannte Aufgabe zu seiner Frage allein.

Das zeigt die **Abschlussaufgabe**. Sie prüft genau die Lernziele ihres Bausteins und deckt sie nach den Regeln R1 bis R5 ab (Abschnitt~@ref{sec:why-graph-not-enough}). Ein Teil der Aufgabe kehrt die Fragerichtung um, etwa vom Ergebnis zurück zum Ausgangspunkt. Ein anderer legt einen fertigen Ansatz vor, den die Lernenden deuten und beurteilen. So genügt es nicht, ein eingeübtes Verfahren zu wiederholen.

Ein **Thema** kehrt über die Jahre wieder und wird dabei anspruchsvoller. Bei „Daten und Zufall“ lesen Lernende zunächst Häufigkeiten aus einer Vierfeldertafel ab. Später berechnen sie daraus bedingte Wahrscheinlichkeiten. Das sind zwei Bausteine mit je einem eigenen Platz im Kurs. Das Thema verbindet sie als gemeinsames Merkmal und bildet keine Ebene im Baum.

#### Wann ein Baustein einen anderen braucht {#sec:block-dependencies}

Baustein B braucht Baustein A, wenn sich die Abschlussaufgabe von B ohne A nicht lösen lässt. Ablesen lässt sich das an den Lernzielen: Ein Lernziel aus B setzt dann ein Lernziel aus A voraus. Auf der Karte fasst ein einziger Pfeil alle solchen Voraussetzungen zusammen. Abbildung~@ref{fig:building-blocks} zeigt zwei davon. Wer ein System auf Dreiecksgestalt bringt, muss es vorher als $A\mathbf{x}=\mathbf{b}$ schreiben können. Wer seine Lösungen klassifiziert, greift auf das Spaltenbild zurück.

::figure{id="fig:building-blocks"}

Allgemeine Fähigkeiten wie Argumentieren, Darstellen und Bewerten wachsen in jedem Baustein mit. Sie begründen keinen Pfeil zwischen Bausteinen, sonst hinge bald alles mit allem zusammen. Eine bloß angenehme Reihenfolge ist ebenfalls keine Voraussetzung. Dafür gibt es `after` (Abschnitt~@ref{sec:unit-progression}).

#### Wann ein Ordner einen Grund hat {#sec:folders}

Ein **Ordner** fasst Bausteine zusammen, wenn sie gemeinsam eine größere Frage beantworten. Sein letzter Baustein verbindet die anderen: Dessen Abschlussaufgabe verlangt mehrere Ideen des Ordners zugleich. Fehlt die gemeinsame Frage oder der verbindende Baustein, stehen die Bausteine direkt eine Ebene höher.

Schulstufen, Klassen und Halbjahre ordnen nur die Zeit. Sie brauchen deshalb weder eine eigene Frage noch einen Einstieg. Einen Einstieg haben der Kurs und jeder Ordner. Ein Baustein beginnt gleich mit seinem ersten Lernziel.

#### Ein kanonischer Kurs, viele Landeskurse {#sec:canonical-course}

Jedes Schulfach wird einmal in Bausteine geschnitten. Der **kanonische Kurs** enthält alle Bausteine, die irgendein Land braucht, in einer Reihenfolge, in der man sie wirklich lernen kann. Ein Land wählt daraus aus und legt fest, wann welcher Baustein an die Reihe kommt. Wer kein Land angibt, lernt den kanonischen Kurs mit einer eigenen Zeitfolge für G9.

:::table {cols="40mm,X"}
| Abschnitt des Kurses | Gliederung in Mathematik und Physik |
| --- | --- |
| Sekundarstufe I | Ein gemeinsamer Weg für alle, ohne Kursnamen und ohne Unterscheidung zwischen Kern und Zusatz. |
| Einführungsphase | Beide Halbjahre sind gemeinsam. |
| Qualifikationsphase | Ab Q1 gilt Grundkurs oder Leistungskurs. Der Leistungskurs umfasst den Grundkurs und ergänzt eigene Bausteine. |
| Themen einzelner Länder | Erweiterungen neben dem gemeinsamen Weg, ohne festes Halbjahr. Wo ein Land sie verlangt, legt es den Zeitpunkt fest. |
| Letztes Halbjahr | Ohne neuen Stoff: Wiederholung, unbekannte Aufgaben und vollständige Abiturprüfungen. |
:::

Der Grundkurs enthält alle Anforderungen des grundlegenden Niveaus der Bildungsstandards und begründete Ergänzungen, in Mathematik zum Beispiel sowohl Matrizen als auch Vektorgeometrie. Er bleibt ohne jede Erweiterung vollständig. Als Gegenprobe lässt man im Entwurf die Erweiterung weg: Lassen sich der Kern, seine Abschlussaufgabe und seine Karten dann noch mit dem vorgesehenen Vorwissen bewältigen? Fehlt ein Schritt, gehört er in den Kern. Jede Erweiterung hat eine eigene Aufgabe und eigene Karten.

Das nötige Vorwissen kommt vor dem ersten Gebrauch, auch über Fachgrenzen hinweg. Nennt ein Land einen notwendigen Zwischenschritt in seinem Lehrplan nicht, bleibt er als Vorbereitung (`prerequisiteOnly`) ohne eigene Prüfung im Lernweg. Wie daraus ein [Lernfluss durch Mathematik und Physik](repo:docs/concept/skill-graph/learning-unit-design-and-examples.md#sec-sga-ud-foundation) entsteht, zeigt der Wurf eines Balls.

#### Bausteine, Ordner und Kurse sind Einheiten {#sec:blocks-are-units}

Die Regeln der folgenden Abschnitte sprechen von **Einheiten**. Ein Baustein ist eine Einheit ohne Untereinheiten. Ordner und Kurse sind Einheiten, die andere Einheiten enthalten. Für alle gilt dasselbe: Jedes Lernziel hat genau einen Platz, der Abschluss wird aus den Lernzielen berechnet, und die Reihenfolge darf keinen Kreis bilden. Deshalb genügt ein einziges Regelwerk, für ein Schulfach ebenso wie für einen Universitätskurs.

Für die einzelne Person kommen Auswahl und Lernstand hinzu. Vier Fragen führen vom Entwurf des Kurses zum nächsten Schritt.

:::table {cols="52mm,X"}
| Frage | Was die Antwort bestimmt |
| --- | --- |
| Welches Vorwissen brauche ich? | Der kanonische Graph verbindet über `requires` die Ziele mit ihren fachlichen Voraussetzungen, auch über Fachgrenzen hinweg. |
| Wie erschließt sich mir das Thema? | Bausteine bündeln Erkenntnisschritte. `after` beschreibt die vorgesehene Reihenfolge unter Geschwistern. |
| Was gehört zu meinem Kurs? | Die Sicht für Land, Bildungsgang und Kurs bestimmt die regulären Ziele und ihren Lernplatz. Das Personal Curriculum ergänzt die nötige Vorbereitung. |
| Was kann ich jetzt tun? | Aus Umfang, Fokus und Lernstand ergibt sich die Frontier. Im Coach-Chat wählt daraus die Person selbst oder bei aktivem AutoPilot das Backend. |
:::

Zwei verwandte Begriffe bedeuten etwas anderes. Ein **Cluster** gruppiert Ziele im Katalog und sagt für sich noch nichts über den Lernweg. Eine **Planeinheit** teilt den gemeinsamen Plan eines Landes und Dauermodells nach Stufen, Jahrgängen und Phasen ein. Derselbe Baustein kann dort je nach Land zu einer anderen Zeit anstehen. Die [Grundlage für solche Pläne](repo:contracts/curriculum-package/v1.3/README.md) ist angelegt, aktiviert ist noch keiner. Fächer dienen in der Lernkarte als Filter.

:::principle {title="Was davon heute in der App steht"}
Der Schnitt in Bausteine ist das Zielbild. Heute liest die App jeden Abschnitt einer Landessicht als Einheit und, wo keine Sicht besteht, jeden Cluster des Katalogs (Abschnitt~@ref{sec:unit-representation}). Solche Einheiten können mehr als acht Lernziele enthalten, ohne Abschlussaufgabe sein oder einen Einstieg haben, den ein Baustein nicht braucht. Die Umstellung ändert ihren Schnitt. Die Regeln zu Platz, Abschluss und Reihenfolge gelten schon jetzt, und Lernergebnisse bleiben erhalten.
:::

### Motivation und eigener fachlicher Anspruch {#sec:unit-claims}

Das **Lernversprechen** benennt, welche neue Idee eine Frage lösbar macht und was die Lernenden damit selbstständig tun können. Beim Kurs und bei jedem Ordner eröffnet genau ein eigenes **Motivationsziel** den Weg. Ein Baustein braucht keines, seine Frage steht am Anfang des ersten Lernziels. Der Coach greift das Lernversprechen aus dem Backend auf und zeigt den Nutzen an einer konkreten Situation. „Du gehst nach Nordosten. Wie weit kommst du dabei nach Osten?“ Diese Frage führt zur Projektion auf eine Richtung. Am Ende können die Lernenden diesen Anteil mit dem Skalarprodukt bestimmen und erklären.

Sobald das Personal Curriculum eingerichtet ist, muss der gesamte Lernweg im Coach-Chat möglich sein, einschließlich Einstieg, Übung, Prüfung, Pause und Wiedereinstieg. Wer das Cockpit öffnet, sieht die Einheit mit einer fachlichen Szene, der Leitfrage, den Themen und dem Lernversprechen. Auf der grafischen Lernkarte stehen der Ort in der Kopfzeile und das eigene Motivationsziel als erster Knoten im Graphen. Es trägt die Bezeichnung **Einstieg** und ist in Leserichtung mit den ersten regulären Lernschritten verbunden. Hat eine Einheit einen Einstieg, ist er der erste Schritt des geführten Lernwegs. Erst nach seinem persönlichen Abschluss oder einer für dieses Ziel gültigen Anrechnung beginnt die Person ein Fachziel, eine Übung oder die Karten. Das Öffnen einer Einheit verändert kein Ergebnis. Bei der Rückkehr genügen der gespeicherte Stand und der nächste Schritt. Abschnitt~@ref{sec:orientation} beschreibt das Abschlussangebot des Coachs.

Lernende können im Gespräch um eine kurze Wiederholung bitten. Liegen für die aktuelle Einheit passende Karten vor, kann der Coach sie auch anbieten, sobald ein Begriff erarbeitet ist. Die Person entscheidet, ob sie Karten übt oder an ihrer Frage weiterarbeitet. Nach den Karten greift der Coach die offene Frage am selben Lernziel wieder auf. Wer um eine Erklärung bittet, erhält sie im Gespräch. Die Wiederholung aktualisiert den Übungsstand der Karten. Ein ausdrücklich geforderter verifizierter Abruf hat seinen eigenen Nachweis.

Wie der Graph einen solchen Weg abbildet, zeigt eine vereinfachte Einheit mit Einstieg und zwei Inhaltszielen. In Abbildung~@ref{fig:unit-entry-paths} benötigt die Prüfung $\nd{q}$ das Inhaltsziel $\nd{b}$, dieses benötigt $\nd{a}$, und $\nd{a}$ benötigt den Einstieg $\nd{m}$. Die Pfeile zeigen vom Ziel zu seiner Voraussetzung. Wer die Einheit in der vorgesehenen Reihenfolge lernt, beginnt bei $\nd{m}$ und gelangt über $\nd{a}$ und $\nd{b}$ zur Prüfung. Ob deren Aufgaben und Bewertung tatsächlich die Anwendung von $\nd{a}$ und $\nd{b}$ belegen, klärt das fachliche Deckungsreview.

::figure{id="fig:unit-entry-paths"}

**Vorgeschlagene Kantenregel.** In einer Einheit mit Einstieg erreicht jedes eigene atomare Ziel außer den Orientierungszielen diesen Einstieg über einen Voraussetzungspfad. Das gilt auch für Übungsaufgaben, die als eigene Ziele geführt werden. Der Einstieg setzt keine Inhalte voraus. Direkte Verweise auf ihn stammen aus der zugehörigen Einheit. Ausgangspunkt sind die übrigen Voraussetzungen. Ein Werkzeug ergänzt die gewünschten Verbindungen und schreibt nur die direkten Kanten zum Einstieg, für die kein anderer Pfad besteht. So kann das erste eigene Inhaltsziel sowohl den Einstieg als auch Vorwissen aus einer Untereinheit oder einem anderen Fach benötigen. Der vollständige Graph muss azyklisch und transitiv minimal sein.

**Geführter Abstieg und Direkteinstieg.** Wer die übergeordnete Einheit beginnt und von dort geführt in ein Kind wechselt, behält die übergeordnete Einheit als Fokus, mit und ohne AutoPilot. Hat auch das Kind einen Einstieg, folgt er auf den der Elterneinheit. Beim gezielten Direkteinstieg wird das Kind zum Fokus, und sein eigener Einstieg zeigt in einem Satz den Zusammenhang mit der Elterneinheit. Zwischen den beiden Motivationszielen besteht dafür keine fachliche Voraussetzung. Reine Gliederungseinheiten zeigen ihren Ort und ihre Kinder. Prüfungen lassen sich direkt versuchen. Beim Verlassen vor Abgabe gilt für die weitere geführte Arbeit wieder der offene Einstieg der gewählten Einheit.

Aufgaben und Bewertungsraster sollen wesentliche Fehlvorstellungen sichtbar machen. Zeigt sich eine Lernlücke, übt die Person gezielt weiter. Eine gleichwertige Aufgabenvariante kann beim nächsten Versuch zeigen, ob sie das Gelernte in einer neuen Situation anwenden kann. Für Wiederholungen gilt Abschnitt~@ref{sec:exams}. Fehlt einem Inhaltsziel die fachlich belegte Deckung, besteht eine **Prüfungslücke**. Ihre Reparatur braucht geeignete Aufgaben, Lösungen und Bewertungsraster mit unabhängiger Prüfung.

### Eigene Ziele, Untereinheiten und Gesamtumfang {#sec:unit-own-children}

Zu einer Einheit $U$ gehören alle atomaren Ziele, die in ihr liegen. Sie bilden den **Gesamtumfang** $T(U)$. Die direkt untergeordneten Einheiten bilden $\Children(U)$. Jedes Atom, das in keiner dieser Untereinheiten liegt, ist ein **eigenes Ziel** von $U$. Ihre Menge ist $\Own(U)$. Die direkten Untereinheiten und die eigenen Ziele zusammen heißen **Kinder** der Einheit. Bei einem Baustein sind alle Ziele eigene Ziele. Ein Cluster, der nur gliedert, zählt bei dieser Zuordnung nicht als Einheit.

:::equation {#eq:unit-targets}
T(U) = \Own(U) \cup \bigcup_{V \in \Children(U)} T(V).
:::

Der Gesamtumfang ist nicht leer. Bei einem Ordner oder Kurs können sämtliche Ziele zu seinen Untereinheiten gehören. E1 macht die kleinste Einheit jedes enthaltenen Atoms eindeutig. Überlappende Referenzen erzeugen weder zusätzliche Ziele noch doppelte Fortschrittspunkte. Ziele und Einheiten ohne übergeordnete Einheit sind Kinder einer gedachten Wurzel. In einem vollständigen Landesplan liegt jedes Ziel unter einer der beiden Stufen; die bundesweite kanonische Gliederung ist kein Landesplan und darf Ziele neben ihren obersten Einheiten führen.

#### Woran die App eine Einheit erkennt {#sec:unit-representation}

Eine Einheit steht dort, wo der Kurs gegliedert ist. Ein eigenes Verzeichnis der Einheiten braucht es nicht. Ziele und Prüfungen behalten überall ihre kanonische Identität.

:::table {#tab:unit-representation caption="Wo Einheiten stehen und woran man sie erkennt." cols="44mm,X,38mm"}
| Gliederung | Was als Einheit zählt | Kennung |
| --- | --- | --- |
| Sicht eines Landes oder Kurses | Jeder Abschnitt, unter dem ein reguläres Ziel liegt (Abschnitt~@ref{sec:view-declared-units}). | ID des Abschnitts |
| Katalog eines Schulfachs, wenn für Land und Stufe keine Sicht besteht | Jeder Cluster, unter dem ein reguläres Ziel liegt (Abschnitt~@ref{sec:catalog-units-by-rule}). | Ziel-ID des Clusters |
| Katalog eines eigenständigen Kurses | Jeder Cluster mit einer Erklärung `learningUnit` (Abschnitt~@ref{sec:catalog-declared-units}). | Ziel-ID des Clusters |
:::

Alles Weitere ergibt sich aus der Gliederung. Der Titel des Abschnitts oder Clusters ist der Name der Einheit. Die nächste Einheit darüber ist die Elterneinheit. Atomare Ziele, die in keiner tieferen Einheit liegen, sind eigene Ziele. Der Einstieg ist das eigene Orientierungsziel als erstes Kind oder das Ziel, das ein Lernmaterial dafür bindet. Eine Einheit ohne Einstieg ist gültig. Ein Objekt `learningUnit` mit `promise`, `promiseEn` und `revision` ergänzt das Lernversprechen und die Fassung. Eine Vorbereitung steht auf der Fläche ihrer Einheit und zählt dort für Karten und Fokus, ist aber kein eigenes Ziel. Der Abschluss einer Einheit wird nie gespeichert (Abschnitt~@ref{sec:unit-completion}).

Drei ältere Facheinheiten des Gymnasiums sind noch in der früheren Form aus `programUnits` und `goalPlacements` beschrieben ([Paketvertrag 1.2](repo:contracts/curriculum-package/v1.2/README.md)). Sie tragen Deckungsreviews, die an Aufgaben, Bewertungsraster und Reviewprotokoll gebunden sind. Eine Einheit mit Prüfungen braucht solche Reviews auch in der neuen Form; ihre Bindung dort ist noch zu regeln. [Lernmaterialien](repo:contracts/unit-learning-material/v2/material.schema.json) ab Version 2 nennen den Einstieg ihrer Einheit in `unit.orientationGoalId`, Version 1 bleibt lesbar. Löst ein solcher Einstieg den gemeinsamen Einstieg eines Fachs ab, müssen die Routenprüfungen ihn vorher im jeweiligen Geltungsbereich erkennen.

#### Geschachtelte Einheiten eines Kurses {#sec:nested-course-units}

Ein Kurs, dessen eigene Daten jedes atomare Ziel genau einer Einheit zuordnen (`learningUnitCoverage: "complete"`), kann seine Einheiten in beliebiger Tiefe schachteln. Lernkarte und Lernzielbaum zeigen bei einer Elterneinheit zuerst ihren eigenen Einstieg, dann ihre Kindeinheiten in ihrer erklärten `order`, danach ihre übrigen eigenen Ziele wie verbindende Ziele, Kartenstapel und Teilprüfung. Der Fortschritt einer Elterneinheit zählt jedes Atom ihres Gesamtumfangs $T(U)$ (Gleichung~@eqref{eq:unit-targets}). Ein [Lernzielbuch](repo:docs/concept/skill-graph/learning-goal-book-and-evidence-review-pipeline.md#sec-sga-gb-bookmodel) hat eine Seite je Einheit in derselben Reihenfolge.

Zum Start bietet ein solcher Kurs nur seine obersten Einheiten an; jede Einheit bleibt als Navigationsangebot erreichbar. Ein Kurs kann selbst eine Einheit sein. Der an MIT 18.06 angelehnte Kurs Lineare Algebra ist eine Einheit, erklärt an seinem Wurzelknoten, mit dem Einstieg „Einstieg in die Lineare Algebra“. Seine Lernkarte öffnet gleich die Fläche des Kurses. Der Coach beginnt mit diesem einen Einstieg, bevor er die Auffrischung „Rechnen mit Vektoren“ und die drei Teile anbietet. Jeder Teil hat einen eigenen Einstieg, seine Bausteine haben keinen.

#### Einheiten einer Sicht {#sec:view-declared-units}

In einer Sicht ist jeder Abschnitt, unter dem ein reguläres Ziel liegt, eine Einheit. Dafür ist kein Eintrag nötig. Eine Projektion macht aus der Sicht $\Own$, $\Children$ und die Ordnung aus Abschnitt~@ref{sec:unit-progression}. Lernkarte, Lernzielbaum, Einheitenprüfer und Backend lesen dieselbe Projektion, je Sicht, je zusammengeführtem Paar von Kursprofilen und je gespeicherter Erweiterungswahl. Eine Sicht, deren Einheiten alle regulären Ziele abdecken, kommt in die Lernkarte; Mathematik und Physik haben sie in jeder Sicht.

Ab [Sichtformat 1.4](repo:contracts/composition-view/v1.4/README.md) kann eine Sicht Einheiten ausdrücklich erklären und an ihrer Wurzel die Abdeckung nennen. Für erklärte Knoten gelten vier zusätzliche Regeln:

1. Der Elternknoten eines erklärten Knotens ist erklärt, und die obersten erklärten Knoten sind Geschwister.
2. Eine Einheit hat höchstens ein eigenes Orientierungsziel, als erstes Kind. Sie braucht eines, sobald sie ein weiteres eigenes Ziel hat, unter jeder gespeicherten Erweiterungswahl.
3. Ein Ziel ist unter höchstens einem erklärten Knoten regulär.
4. Die Sichten eines Fachs und Landes haben ein Format und stimmen auf ihren gemeinsamen Knoten überein. Eine Familie, deren zusammengeführte Profile einen Teil einer regulären Einheit wählbar halten müssten, wird abgewiesen.

Regel 2 passt noch nicht zu Bausteinen, die ohne Einstieg auskommen. Sie ist vor deren Einführung anzupassen.

Ein Ziel unter zwei Einheiten ist ein Fehler. Ebenso scheitern eine ungültige Erklärung `learningUnit` und eine falsche oder in Format 1.4 fehlende Abdeckungsangabe. Alle anderen Befunde weisen keine Sicht ab. Sie werden in zwei Stufen gemessen und zeigen, wie weit ein Schnitt vom Zielbild entfernt ist:

:::table {cols="22mm,X"}
| Stufe | Befunde |
| --- | --- |
| Stufe 2 | Die Fläche lässt sich nicht ordnen (E2 bis E4). Eine Einheit hat keine Aufgabe oder mehr als acht Ziele. Eine Aufgabe liegt außerhalb jeder Einheit mit Zielen. Verwandte Sichten platzieren ein gemeinsames Ziel oder einen gemeinsamen Abschnitt verschieden. |
| Stufe 3 | Es fehlt ein Einstieg, die englische Beschriftung oder das Lernversprechen. R1 oder R3 ist nicht erfüllt. |
:::

Die Lernkarte zeichnet jede Fläche in ihrer Reihenfolge. Enthält die Ordnung einen Zyklus, bleibt es bei der bisherigen Anordnung, ebenso bei Flächen, die ein Lernplan, der Stufenplan oder ein Lernmaterial bindet. Besteht ein Abschnitt aus einem einzigen atomaren Ziel, zeigt die Karte dieses Ziel direkt. Paketformate weisen eine Sicht mit erklärten Einheiten ab, bis es eine verlustfreie Übertragung gibt.

#### Eine Aufgabe gehört zu dem, was sie prüft {#sec:task-placement}

Im Bausteinmodell liegt jede Abschlussaufgabe von Anfang an in ihrem Baustein. Viele Aufgaben des Bestands stehen dagegen in einer gemeinsamen Sammlung. Der Baum der lernenden Person ordnet sie deshalb den Einheiten zu.

Eine Aufgabe **prüft** die gewöhnlichen atomaren Ziele, die sie direkt voraussetzt und die reguläre Ziele einer Einheit sind. Ein vorausgesetzter Cluster zählt mit seinen Atomen. Orientierungsziele, Vorbereitungen, Lernkartenziele und andere Aufgaben zählen nicht. Werden Kursprofile zusammengeführt, genügt es, wenn das Ziel in einem von ihnen regulär ist.

1. Steht die Aufgabe in einem Abschnitt, der selbst ein gewöhnliches oder ein Orientierungsziel enthält, bleibt sie dort.
2. Sonst ist ihre Einheit der tiefste Abschnitt, der alle geprüften Ziele enthält. Liegt er über dem Abschnitt der Aufgabe, bleibt sie in ihrer Gruppe und schließt diese größere Einheit ab.
3. Andernfalls wandert sie ans Ende der gefundenen Einheit, mehrere Aufgaben in ihrer bisherigen Reihenfolge.
4. Einheiten, die ausdrücklich erklärt oder durch ein Lernmaterial gebunden sind, nehmen keine gewanderte Aufgabe auf. Es gilt dann der nächste gemeinsame Abschnitt darüber.
5. Prüft eine Aufgabe kein solches Ziel oder fehlt ein gemeinsamer Abschnitt, bleibt sie an ihrem Ort und wird als Befund der Stufe 2 gemeldet.

**Wann wäre eine Aufgabe zu früh?** In der Sekundarstufe I lernen Schülerinnen und Schüler, Kräfte zu beschreiben. Für die Aufgabe zur Kurvenfahrt brauchen sie außerdem die Zentripetalkraft. Im landesfreien Physikkurs lernen sie diese erst in der Sekundarstufe II. Dort bleibt deshalb auch die Aufgabe. Vor jeder Verschiebung prüft SkillPilot, ob die neue Einheit laut `after` vor dem Lernort einer direkt benötigten Vorbereitung liegt. Dabei zählen auch mittelbare Reihenfolgen auf höheren Ebenen. In diesem Fall bleibt die Aufgabe am vorgesehenen Ort.

Backend und Cockpit wenden die Regel gleich an, nach der Zusammenführung der Kursprofile, der Erweiterungswahl und jedem weiteren Projektionsschritt. Sie ändert allein den Platz der Aufgabe in diesem Baum. Voraussetzungen, Ergebnisse, Kennungen und gespeicherte Daten bleiben, wie sie sind. Ein Abschnitt, der dadurch kein Ziel mehr enthält, wird nicht gezeigt; ein Fokus darauf gilt für den nächsten Abschnitt darüber, der noch eines enthält. Verfasste Sichten, Trainer, Zielbücher und Pakete behalten die ursprüngliche Anordnung.

#### Fächer ohne eigene Sicht {#sec:catalog-units-by-rule}

Besteht für ein gewähltes Fach in Land und Stufe keine Sicht, erhält die Person den Katalog des Fachs, und dessen Cluster bilden die Einheiten. Die nötigen Voraussetzungen aus einem nicht gewählten Fach warten wie sonst unter den notwendigen Grundlagen und bekommen keine Einheiten.

Ordnet der Katalog ein Ziel oder einen Cluster mehrfach ein, behält es einen Ort: den tiefsten, wenn ein Ort unter einem anderen liegt, sonst den ersten in Katalogreihenfolge. So liegt jedes Ziel, das die Wurzel des Fachs erreicht, in genau einer Einheit. Ein Ziel, das keine Wurzel erreicht, meldet die Einheitenprüfung als Befund der Stufe 2. Die Reihenfolge einer Fläche folgt Abschnitt~@ref{sec:unit-progression}, bei Gleichstand der Katalogreihenfolge. Aufgaben werden nach derselben Regel zugeordnet wie in einer Sicht.

Fokus, Pläne und Navigation lesen den Inhalt eines Clusters in diesem Baum, nicht im `contains` des Katalogs. Eine Aufgabe, die in eine andere Einheit gewandert ist, gehört also nicht mehr zum Fokus ihres alten Clusters. Bereits erfasste Planziele bleiben erhalten. Katalog, Zielbücher und Pakete ändern sich nicht.

#### Einheiten eines eigenständigen Kurses {#sec:catalog-declared-units}

Ein Kurs wie die Lineare Algebra gliedert sich unmittelbar in seinem Katalog. Jeder Cluster, der eine Einheit ist, trägt `learningUnit` mit `promise`, `promiseEn` und `revision`. Optional nennt `after` die Geschwister, nach denen die Einheit kommt; eine leere Liste wird abgelehnt. Die Ziel-ID des Clusters ist die einzige Kennung der Einheit, für den Fokus und für den Kartenumfang. Die Reihenfolge der Geschwister folgt aus `contains` und `after`.

Drei Regeln gelten. Ein erklärter Cluster steht in höchstens einem `contains` und innerhalb einer Einheit unter einem erklärten Elterncluster. Für den Einstieg gilt dieselbe Regel wie bei erklärten Einheiten einer Sicht. Jeder Weg von einem erklärten Cluster zu einem Ziel führt zur selben besitzenden Einheit. Für diesen Kurs sind alle Einheitenregeln verbindlich, Befunde weisen ihn ab.

Früher berechnete Kennungen der Einheiten übersetzt eine feste Tabelle ohne Ablaufdatum. Gespeicherte Fokusse, Planblöcke, ausgegebene Kartenprüfungen und Sicherungen bleiben dadurch gültig. Paketformate lehnen das Feld ab, bis es eine verlustfreie Übertragung gibt ([Konzept](repo:docs/dev/course-units-on-clusters-concept-2026-12-01.md)). Geprüfte Deckung (R2) und Planungsfreigaben sind für solche Einheiten noch zu regeln.

### Abschluss ohne zusätzlich gespeicherte Unit-Mastery {#sec:unit-completion}

Die vollständige Einheit ist abgeschlossen genau dann, wenn ihre eigenen Ziele erfüllt und alle verpflichtenden Untereinheiten abgeschlossen sind:

:::equation {#eq:unit-complete}
\Complete(U) \iff \bigl(\Own(U) \subseteq \Meff\bigr) \;\land\; \bigwedge_{V \in \Children(U)} \Complete(V).
:::

Die Unterscheidung zwischen einem **benötigten Anteil** und der **ganzen Einheit** zeigt Abbildung~@ref{fig:unit-entry-paths}. Angenommen, ein Physikziel braucht aus dieser Mathematikeinheit nur $\nd{a}$. Dann gehören auch $\nd{m}$ und das externe Vorwissen $\nd{p}$ zum persönlichen Lernumfang. Sind beide und $\nd{a}$ erfüllt, ist dieser Teil der mathematischen Vorbereitung erledigt. Zur vollständigen Mathematikeinheit gehören zusätzlich $\nd{b}$ und die Prüfung $\nd{q}$.

Für ein einzelnes Ziel kann der Kurs einen regulären Nachweis vorsehen oder es ausschließlich als Vorbereitung benötigen (Abschnitt~@ref{sec:projection-roles}). Wer es für ein anderes Fach braucht, übernimmt dadurch weder die gesamte Einheit noch automatisch deren Prüfung. Der Coach kann den Zweck der Vorbereitung am nächsten fachlichen Schritt erklären.

Abbildung~@ref{fig:recursive-unit} zeigt zwei Lernstände in der Mechanik. Im ersten sind Kinematik und Dynamik abgeschlossen, die gemeinsame Syntheseprüfung ist noch offen. Im zweiten ist die Syntheseprüfung bestanden, in den Untereinheiten fehlen noch Prüfungen und Kartenabrufe. In beiden Fällen ist die Mechanikeinheit insgesamt offen. Das ergibt sich aus den Zielergebnissen.

::figure{id="fig:recursive-unit"}

#### Vorschlag für die Fachrunde: repräsentativer Einheitenabschluss {#sec:proposal-unit-completion}

**Nicht übernommener Vorschlag.** Eine erklärte fachliche Einheit kann ein begrenztes Lernversprechen auf einem benannten Niveau durch repräsentative Abschlussleistungen nachweisen. Das ist eine andere Aussage als die vollständige atomare Erfüllung nach der geltenden Gleichung~@eqref{eq:unit-complete}. Pflichtarbeit an dieser Route würde enden, ohne übersprungene Einzelaktivitäten nachträglich als durchgeführt zu verbuchen. Bestehende atomare Lernaufträge behalten ihren Umfang.

Der vorgeschlagene Vertrag bindet Identität, Lernversprechen, Niveau, Fassung $\rho$, eigene Pflichtbelege $\operatorname{OwnEvidence}(U,\rho)$ und Pflichtkinder $\Children_{\mathrm{req}}(U,\rho)$. **Nur für diesen Vorschlag** gilt:

:::equation {#eq:unit-complete-proposal}
\begin{aligned}
\Complete(U,\rho) \iff {}& \operatorname{Valid}(U,\rho)\land\operatorname{OwnEvidence}(U,\rho)\\
&\land\!\bigwedge_{V\in\Children_{\mathrm{req}}(U,\rho)}\Complete(V,\rho_V).
\end{aligned}
:::

$\operatorname{Valid}$ verlangt im Vorschlag einen ausdrücklich erklärten und fachlich freigegebenen Vertrag mit tatsächlichen Pflichten; eine leere Pflichtliste genügt nicht. $\rho_V$ bindet die Fassung des Kindes. Reine Aggregate können reale Pflichtkinder bündeln. Ohne freigegebenen Direktnachweis bleiben die vorgesehenen Einzelpflichten erforderlich. Jede eigenständige Pflichtprüfung braucht ihren eigenen gültigen Erfolg; ausdrücklich ausgewiesene Praxis- oder Abrufpflichten bleiben auf beiden Wegen bestehen. Eine eigene Durchführung ist keine pauschale Zusatzpflicht jeder Einheit. Wo aber der Anspruch eines einzelnen Atoms eine Durchführung verlangt, kann weder ein Gespräch noch die Prüfung dieses ganze Atom allein durch Auswertung bereitgestellter Daten belegen.

Im hessischen E.1-Piloten beenden die vier bestandenen Teile A–D der gewählten Fassung den Einheitenauftrag. Für die Anrechnung einzelner Ziele zählt, welche Leistung die zuständige Einheit fachlich belegt. So liegen A und D beide im Abschnitt „Freier Fall schwerer Kugeln“. Nur D kann bei passender Bindung die beschleunigte Bewegung für die Planung freigeben. Abschnitt~@ref{sec:proposal-unit-assessment} trennt diese Pilotregel vom allgemeinen Vorschlag.


### Anerkennung vor dem Gesamtabschluss {#sec:unit-early-recognition}

Ein eigenes Inhaltsziel kann schon vor dem Gesamtabschluss als selbstständig angewandt gelten, ein Motivationsziel als erledigter Einstieg. Maßgeblich ist der gültige Vertrag der zuständigen Einheit (Abschnitt~@ref{sec:assessment}). Deshalb behält ein Kind seine bereits anerkannten Ziele, wenn die Syntheseprüfung der Elterneinheit noch offen ist.

Wie eine offene Prüfung oder ein offenes Lernkartenziel die Ableitung beeinflusst, zeigt Abbildung~@ref{fig:orientation-outcome}. Die Bindung an die Vertragsrevision regelt Abschnitt~@ref{sec:global-effect}.

### `after`, atomarer Bedarf und Regeln E1 bis E4 {#sec:unit-progression}

**Was muss die Person schon können?** Für ein fachliches `requires` benennt man die konkrete Handlung am abhängigen Ziel, für die das Vorwissen gebraucht wird. Deckt ein vorhandener Pfad den Bedarf, genügt dieser. Eine Syntheseprüfung kann Inhalte ihrer Untereinheiten voraussetzen. Deren Prüfungsergebnisse gehen als eigenständige Pflichten in den Gesamtabschluss ein.

**Was soll zuerst kommen?** `U after V` ordnet im vorgesehenen Lernfluss alle Atome von U nach allen Atomen von V. Diese Reihenfolge gilt zwischen Geschwistereinheiten, auch unter der gedachten Wurzel. Liegen zwei Ziele in verschiedenen Kursmodulen, betrachtet man an ihrem kleinsten gemeinsamen Vorfahren die beiden betroffenen Kinder. Nur dort wird die nötige Geschwisterfolge erklärt, soweit sie sich noch nicht aus der Reihenfolge ergibt. Ein späterer Rückgriff auf eine vertraute Idee lässt sich im Einstieg erklären. Allein daraus entsteht keine Kante.

:::table {#tab:unit-ordering caption="Verbindliche Ordnungsregeln; jede Gliederung wird gesondert geprüft." cols="14mm,X"}
| Regel | Anforderung |
| --- | --- |
| E1 Baum | Einheiten sind ineinander geschachtelt oder ohne gemeinsame Atome; jedes enthaltene Ziel hat höchstens eine kleinste Einheit. Im vollständigen Landesplan hat jedes Ziel genau einen Lernplatz. R4 ist diese Eindeutigkeit in der Sprache des lokalen Prüfungsvertrags. |
| E2 An einem Stück lernbar | Es gibt eine Reihenfolge aller Atome, die jeden direkten und transitiven Bedarf und jedes `after` einhält und jede Einheit als zusammenhängenden Block enthält. |
| E3 Vollständig | Braucht a das Ziel b, entscheidet die kleinste Einheit, die beide enthält, beziehungsweise die gedachte Wurzel. Liegen a und b dort in zwei verschiedenen Kind-Einheiten, muss das Kind von a über die erklärte `after`-Hülle nach dem Kind von b liegen. Ist mindestens ein Kind ein eigenes Atom, ordnet der Bedarf selbst. |
| E4 Sparsam | Unter den Kindern derselben Einheit folgt kein erklärtes `after` schon aus den übrigen dort erklärten `after`. Die kanonische und die Landesgliederung werden getrennt geprüft. |
:::

Für E2 genügt es, die Kinder jeder Einheit zu betrachten, auch die Kinder der gedachten Wurzel. Kind $X$ hängt von Kind $Y$ ab, wenn $X$ ein `after` auf $Y$ trägt oder ein Atom in $X$ eines in $Y$ braucht. Dieser Graph muss auf jeder Ebene azyklisch sein; Abschnitt~@ref{sec:declared-unit-order} fasst ihn als Reihenfolge einer Fläche. Ein Beispiel zeigt, warum das eine eigene Prüfung ist. Bei $a\to b\to c$ lautet die Lernreihenfolge $c,b,a$. Gehören $a$ und $c$ zu einer Einheit und $b$ zu einer anderen, muss die Person die erste Einheit verlassen und später zu ihr zurückkehren. Dann ist der fachliche Zuschnitt zu prüfen.

Für E3 zählt der tatsächliche Bedarf der Ziele. E4 prüft die Sparsamkeit der Reihenfolge in jeder Gliederung für sich. Eine fachliche Reihenfolge kann also nötig sein, auch wenn zwei Jahrgänge im Landesplan in derselben Reihenfolge liegen. Die atomaren Voraussetzungen werden gesondert auf Minimalität geprüft (G17).

:::principle {title="Auswahl erreichbarer Ziele"}
`after` ordnet Vorschläge unter den bereits erreichbaren Zielen. Die ausdrückliche Wahl der Person und der datierte Lernplan behalten Vorrang. Fokusregeln und direkter Prüfungszugang gelten weiterhin. Damit löst B9 das frühere Zugangsprofil `GD-U14` mit `Open` und `Cleared` ab.
:::

#### Die Reihenfolge einer Fläche {#sec:declared-unit-order}

Eine **Fläche** ist eine Einheit $P$ mit ihren Kindern $N(P)=\Children(P)\cup\Own(P)$ (Abschnitt~@ref{sec:unit-own-children}); auch die Kinder der gedachten Wurzel bilden eine Fläche. $T(n)$ ist die Menge der Atome unter einem Kind $n$, mit $T(g)=\{g\}$ für ein eigenes Ziel $g$. Vier Relationen auf $N(P)$ erzeugen die Reihenfolge der Fläche:

:::equation {#eq:board-order}
\begin{aligned}
D_P &= \{(m,n)\mid m\neq n,\ \exists a\in T(n),\,b\in T(m):(a,b)\in\Rat\},\\
A_P &= \{(m,n)\mid n\ \mathrm{after}\ m\},\\
S_P &= \{o\}\times\bigl(N(P)\setminus\{o\}\bigr),\\
K_P &= \{d\in K\cap\Own(P)\mid \exists m\in N(P)\setminus\{o\}:(m,d)\in D_P\},\\
Z(P) &= \{g\in\Own(P)\setminus\{o\}\mid \nexists c\in\Children(P):(g,c)\in(A_P\cup D_P)^{+}\}\\
&\qquad\setminus K_P,\\
C_P &= \Children(P)\times Z(P),\\
{\le_P} &= (A_P\cup D_P\cup S_P\cup C_P)^{*},\\
H_P &= \{(m,n)\mid m<_P n,\ \nexists k: m<_P k<_P n\}.
\end{aligned}
:::

$D_P$ ist der **gehobene Bedarf**: Eine Anforderung zwischen Zielen zweier verschiedener Kinder zählt zwischen diesen Kindern. Ein Kartenstapel braucht die Ziele seiner Karten: Für jeden Stapel $d$ aus der Menge $K$ der Kartenstapel enthält $\Rat$ hier auch die Paare $(d,b)$, bei denen $b$ ein Ziel ist, aus dem eine Karte von $d$ stammt (Kartenfeld `originGoalIds`). $A_P$ ist die **erklärte Reihenfolge**, verfasst nur zwischen Kindeinheiten. $S_P$ stellt den eigenen Einstieg $o$ der Einheit als Regel an den Anfang, ohne Bedarf; es ist leer, wenn die Einheit nicht genau einen eigenen Einstieg hat. $Z(P)$ enthält die **Abschlussziele**: die eigenen Ziele außer dem Einstieg, denen über erklärte Reihenfolge und Bedarf keine Kindeinheit folgt. $K_P$ enthält die Kartenstapel der Fläche, denen über Bedarf ein anderer Knoten als der Einstieg vorausgeht; sie sind keine Abschlussziele, denn sie stehen schon hinter den Zielen ihrer Karten. $C_P$ stellt jede Kindeinheit vor sie, ebenfalls als Regel. $X^{*}$ ist die reflexive und transitive Hülle. $\le_P$ ist die **Reihenfolge der Fläche**. Ihr Hasse-Diagramm $H_P$ ist die **modellierte Reihenfolge**: die Paare, zwischen denen nichts liegt. Die Reihenfolge eines eigenen Ziels ist abgeleitet, und kein Feld speichert sie.

Auf einer Fläche lauten die Regeln so. E2 gilt, wenn $A_P\cup D_P\cup S_P\cup C_P$ keinen Zyklus hat; $\le_P$ ist dann eine Halbordnung. $C_P$ schließt keinen eigenen Zyklus, denn ein Ziel, das eine Kindeinheit braucht, ist kein Abschlussziel. E3 gilt, wenn Bedarf zwischen zwei Kindeinheiten allein aus der erklärten Reihenfolge folgt. E4 gilt, wenn kein Paar aus $A_P$ aus den übrigen folgt. Ein Paar, das aus einem längeren Weg folgt, wird weder erklärt noch gezeichnet: Modelliert ist genau $H_P$. Für $D_P$ genügen die direkten Anforderungen. Sind alle Flächen azyklisch, bleibt eine Kette von Anforderungen zwischen zwei Zielen aus $T(P)$ innerhalb von $T(P)$, denn ein Ziel außerhalb schlösse einen Zyklus auf der Fläche, auf der die Kette hinaus- und zurückführt. Aus $\Rat^{+}$ gehobener Bedarf liegt deshalb schon in $\le_P$.

**Beispiel zum Bedarf.** Auf der Fläche von Teil I des Kurses Lineare Algebra sei A der Baustein „Vier Arten, Matrizen zu multiplizieren“, C der Baustein „Rechengesetze und inverse Matrizen“ und B der Baustein „Elimination als $A = LU$“. C kommt nach A über einen erklärten Schritt. Das Ziel „Eliminationsschritte als Matrizen schreiben“ in B braucht „Ein Produkt spaltenweise und zeilenweise aufbauen“ aus A und „Entscheiden, ob eine quadratische Matrix invertierbar ist“ aus C. Also kommt B nach A und nach C. Weil A schon vor C liegt, folgt „B nach A“ aus dem Weg über C. Modelliert wird nur „B nach C“.

**Beispiel zum verbindenden Baustein.** Auf der Fläche von Teil II braucht das Ziel „Flächeninhalte und Volumina mit den orthogonalen Vektoren des Gram-Schmidt-Verfahrens bestimmen“ im Baustein „Teil II verbinden“ ein Ziel des Bausteins „Kofaktoren, Inverse, cramersche Regel und Volumen“. Der verbindende Baustein steht nach „Gram-Schmidt-Verfahren und $A = QR$“ und nach dem letzten Baustein „Diagonalisierung, Potenzen und Differenzengleichungen“. „Nach dem Kofaktor-Baustein“ folgt aus dem Weg über die Bausteine zu Eigenvektoren und Diagonalisierung, und vom Kofaktor-Baustein geht genau ein Pfeil aus. Der Kartenstapel eines Teils braucht die Ziele seiner Karten und folgt den letzten Bausteinen, die sie enthalten, deshalb greift die Abschlussregel in diesem Kurs bei keinem Ziel.

**Was geprüft wird.** Eine Kurseinheit kann die Geschwistereinheiten nennen, nach denen sie kommt (`after`): Einheiten mit derselben Elterneinheit oder beide auf oberster Ebene. Der Einheitenvalidator weist unbekannte, eigene, doppelte, nicht geschwisterliche, zyklische und transitiv überflüssige Einträge ab, ebenso eine `order`, die keine topologische Sortierung von `after` ist (`LU-ORDER`). Auf jeder Fläche einer Landschaft mit Lerneinheiten, auch zwischen ihren obersten Einheiten, meldet er jeden Zyklus aus erklärter Reihenfolge, gehobenem Bedarf, Einstiegsregel und Abschlussregel mit einem `requires`, das auf ihm liegt (`LU-E2`). Wo Geschwister `after` erklären, weist er außerdem Bedarf zwischen ihnen ab, der gegen die Reihenfolge läuft oder den sie nicht abdeckt (`LU-E3`). Geschwister ohne `after` werden gegen E3 noch nicht geprüft. Das Prüfmodell des Lernzielbuchs weist ein `after` ab, das keine Geschwistereinheit nennt oder der `order` widerspricht (`GBU-010`), und eine Seitenfolge, die nicht auf jeder Fläche eine lineare Erweiterung von $\le_P$ ist (`GBU-011`). Eine Funktion leitet $D_P$, $\le_P$ und $H_P$ für den Validator, das Prüfmodell und die Lernkarte ab ([Quelle](repo:app/src/utils/boardOrder.ts)). B9 gilt: `after` ändert weder Frontier noch Bewertung noch Zugang. Kompositionssichten drücken denselben Begriff als `structure.childOrder.after`-Paare direkter Gliederungskinder aus ([Schema](repo:contracts/composition-view/v1.2/composition-view.schema.json)). Der Paketvertrag 1.2 führt `after` noch nicht, daher bricht ein 1.2-Paketbau einer Landschaft mit `after` sauber ab, bis eine spätere Paketversion das Feld aufnimmt.

Ein `after` ohne Bedarf zwischen seinen beiden Einheiten braucht einen didaktischen Grund, etwa die Reihenfolge der Vorlesungen oder den Kursplan, festgehalten in einer Qualitätskarte. Der Kurs Lineare Algebra leitet seine Schritte aus den Voraussetzungen seiner Ziele ab. Nur vier Schritte tragen keinen direkten Bedarf. Sie führen in Teil I und Teil III zum verbindenden Baustein, denn ein Teil endet mit ihm. Alle 41 Flächen des Kurses sind azyklisch. Die Lernkarte zeichnet $H_P$ auf jeder Fläche, auch auf einer Stufe und auf der obersten Ebene des Gymnasiums (Abschnitt~@ref{sec:goal-tree-learner-map}). Nur Abschnitte, die ein Lernmaterial bindet, und Kurseinheiten, die ihre Ziele nicht abdecken, behalten ihre eigenen Pfeile. Die Karte liest die Ziele der Karten eines Stapels aus seiner Stapeldatei; bis diese geladen ist, schließt ein Stapel seine Fläche ab. Für das Gymnasium laufen die Prüfungen nur als Bericht (`report:board-order`).

#### Lernweise „Einheit für Einheit“. {#sec:unit-by-unit}

Für den nächsten Vorschlag betrachtet die Lernweise „Einheit für Einheit“ nur erreichbare Ziele. Drei Begriffe beschreiben, welche davon zuerst angeboten werden.

- **Erledigt** ist ein Kind, sobald alle seine atomaren Ziele im persönlichen Lernumfang $L$ effektiv beherrscht sind. Für eine Untereinheit $V$ heißt das $T(V)\cap L\subseteq\Meff$. Auch offene Prüfungen und Kartenabrufe in diesem Anteil zählen mit.
- **Begonnen** ist eine Einheit, wenn in diesem Anteil bereits mindestens ein Ziel erfüllt und mindestens eines offen ist.
- **An der Reihe** ist ein offenes Kind, sobald seine Vorgänger unter den Geschwistern erledigt sind. Welche Kinder vorausgehen, ergibt sich aus `after` und den atomaren Voraussetzungen zwischen den Kindern.

Die Auswahl startet an der gedachten Wurzel. Auf jeder Ebene betrachtet sie die Kinder, die mindestens ein erreichbares Ziel enthalten, in dieser Reihenfolge:

1. eine offene Kindeinheit, die sowohl **an der Reihe** als auch bereits **begonnen** ist (angefangene Einheit geschlossen zu Ende führen);
2. sonst ein offenes Kind (Kindeinheit oder eigenes Atom), das **an der Reihe** ist;
3. sonst eine offene **begonnene** Kindeinheit (falls früheres Überspringen einen Vorgänger offengelassen hat);
4. sonst ein beliebiges Kind mit erreichbarem Frontier-Ziel.

Liegt das Ziel in einer Untereinheit, wird dort nach derselben Regel weitergewählt, bis ein atomares Ziel erreicht ist.

Für diese Lernweise ist vorgeschlagen, beim Start der anstehenden Einheit deren eigenen Einstieg zu empfehlen. Wie der Einstieg bei engerem Fokus, bewusster Prüfungswahl oder noch fehlendem Fortschritt erfolgt, erklärt Abschnitt~@ref{sec:orientation}. Die Umsetzung der Lernweise „Einheit für Einheit“ steht aus.

Im vollständigen Landesplan folgen die beiden obersten Einheiten in der Reihenfolge Sekundarstufe I, dann Sekundarstufe II. Wird ein Atom der späteren Stufe schon in der früheren benötigt, muss der Bedarf fachlich geklärt und die Vorbereitung richtig platziert werden. Zunächst werden die übergeordneten Einheiten geordnet. Für die fachlichen Blatteinheiten ist dann in allen 16 Ländern nachzuweisen, dass jede vollständig in eine Planeinheit passt. Die Kinder einer größeren Einheit können auf mehrere Planeinheiten verteilt sein. Als Ganzes erscheint diese größere Einheit dann nur in der bundesweiten Fachansicht. Den Stand der schrittweisen Durchsetzung dokumentiert Anhang~@ref{sec:implementation}.

:::sources
[Einheiten und ihre Verdrahtung](repo:docs/concept/skill-graph/learning-unit-wiring-concept-2026-11-14.md), [Entwurf zum Motivationsziel](repo:docs/concept/skill-graph/learning-unit-motivation-concept-2026-11-17.md), [Stufenentscheidungen und Übergabe](repo:docs/dev/stage-plan-units-handover-2026-11-15.md), [Stufenplan-Grundlage](repo:contracts/curriculum-package/v1.3/README.md), [Anerkennung und globaler Abschluss](repo:docs/concept/skill-graph/assessment-gated-completion.md).
:::
