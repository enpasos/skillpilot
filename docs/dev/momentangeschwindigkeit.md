# Was zeigt der Tacho jetzt?

**Weg A · S1.06 · Gymnasium · 16. Dezember 2026**

Ein Wagen legt in drei Sekunden neun Meter nach vorn zurück. Kann der Tacho nach einer Sekunde 2 m/s gezeigt haben?

**Ja.** Die 3 m/s beschreiben das ganze Intervall. Der Wagen kann anfangs langsamer sein und später schneller fahren. Ein zweiter Wagen mit konstant 3 m/s erreicht denselben Endpunkt zur selben Zeit. Aus den beiden Endpunkten allein lässt sich die Anzeige nach einer Sekunde also nicht bestimmen.

## Was alle können sollen

Im Grundkurs wie im Leistungskurs und im Fachkurs ohne Landeswahl unterscheiden Lernende einen Zeitpunkt von einem Zeitintervall. Sie schätzen die Geschwindigkeit im Augenblick aus enger benachbarten Messungen und nennen die Grenzen der Schätzung. Beim Rückwärtsfahren wechselt das Vorzeichen der gerichteten Geschwindigkeit. Die Tachoanzeige bleibt ein Betrag.

In der [Übung](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/materials/physics/motion-tangent.json) fährt der erste Wagen zwischen 0,9 und 1,0 Sekunden 19 cm und zwischen 1,0 und 1,1 Sekunden 21 cm. Das ergibt 1,9 und 2,1 m/s. Die Schätzung von 2 m/s ist plausibel. Wer sagt „Es müssen genau 2 m/s sein, weil das der Mittelwert ist“, hat die richtige Zahl, muss aber den Unterschied noch erklären. Erst die vorgegebene Tangente liefert im Modell den genauen Wert.

**Von der Messung zur Tangente.** Wir halten den Punkt nach einer Sekunde fest. Über die erste Sekunde ergibt sich 1 m/s, über die beiden folgenden Sekunden 4 m/s. In den kurzen Abschnitten liegen die Werte schon dicht beieinander. Auf der glatten Modellkurve rückt ein zweiter Punkt von links oder rechts immer näher an den festen Punkt heran. Dabei nähert sich die Verbindungsgerade der Tangente. Auf ihr kann man ablesen, wo der Wagen wäre, wenn er ab diesem Augenblick gleichförmig weiterführe. Dafür genügt das Steigungsdreieck.

**Beim nächsten Gebrauch** erklärt die Person zum Beispiel, welche Geschwindigkeit ein Teilchen beim Verlassen eines elektrischen Feldes hat und warum die mittlere Geschwindigkeit im Feld eine andere sein kann. Eine passende Erklärung darf vom Versuch, vom Graphen oder vom Bewegungsgesetz ausgehen. Wo ein Verfahren selbst verlangt wird, prüfen wir auch dieses.

## Was heute belegt ist

Sowohl beim direkten Einstieg in die Oberstufe als auch im Gesamtkurs liegt der Vergleich (`bf8517a9`) vor der gleichmäßig beschleunigten Bewegung (`e4b38061`). Das prüfen wir in 34 Oberstufenansichten und 38 stufenübergreifenden Ansichten. Die Lernenden finden die Übung in allen 51 Oberstufenangeboten und allen 57 Gesamtkursen jeweils einmal, einschließlich der gemeinsamen Wahl von GK und LK und des Fachkurses ohne Landeswahl.

In sechs Ländern und im landesfreien Kurs gibt es die Tachoaufgabe `235a6d5f` zusätzlich als eigene Prüfung. In den übrigen zehn Ländern dient das Ziel bisher als Vorbereitung. In Bayern steht es bei direktem Einstieg in die Oberstufe in Klasse 11, in Berlin unter den Grundlagen der Qualifikationsphase. Die Übung ist freiwillig. Diese Rollen beschreiben den heutigen Katalog. Sie entscheiden weder über den gemeinsamen Kern noch belegen sie, was jemand gelernt hat.

**Wo der Einstieg früher gelingen könnte.** Teil 3 der Videoaufgabe `fbaeed34` fragt, warum die aus zwei Bildern berechnete Geschwindigkeit den Wert in der Intervallmitte nur annähert. Das Ziel `d61ea362` und die Aufgabe sind in Bayern und im Kurs ohne Landeswahl in der Sekundarstufe I sichtbar. In den Dateien für Berlin und Brandenburg stehen beide zwar als Ziele, die Beschränkung auf Bayern im Fachkatalog blendet sie auf der Lernkarte jedoch aus. Für den frühen Einstieg dort genügt eine kurze Messfolge. Die gesamte Videoaufgabe mit zwei echten Aufnahmen wäre eine zusätzliche Anforderung.

**Offen** bleibt, ob Lernende den Vergleich selbstständig auf eine neue Situation übertragen. In Sachsen-Anhalt ersetzt das Arbeiten mit einer vorgegebenen Tangente keine eigene Messreihe.

## Wie sich das Verständnis beim nächsten Schritt zeigt

Teil B des Beschleunigungsprotokolls (`a8dc0290`) eignet sich für eine Gegenprobe. Der Wagen fährt zunächst mit 6 m/s und bremst gleichmäßig mit 2 m/s² bis zum Stillstand. Wieder legt er neun Meter in drei Sekunden zurück.

> Was zeigt der Tacho eine Sekunde nach Bremsbeginn? Vergleiche mit dem Durchschnittstempo der gesamten Bremsung. Begründe beide Werte.

Nach einer Sekunde ist das Tempo von 6 auf 4 m/s gesunken. Über die ganzen drei Sekunden sind es im Mittel 3 m/s. Das lässt sich mit dem Bremsweg oder der gleichmäßigen Abnahme im Diagramm begründen. Die beiden Zahlen allein reichen nicht. Wer nur den Stillstand am Ende erkennt, kann die Frage nach der ersten Sekunde noch nicht beantworten.

**Vorschlag für `S1.07`.** In Berlin, Brandenburg, Bremen, Hamburg, Niedersachsen, Nordrhein-Westfalen, Rheinland-Pfalz und Thüringen ist das Protokoll `a8dc0290` in beiden Kursen vorgesehen. Es verlangt den ausdrücklichen Vergleich bisher nicht. Die Gegenprobe kann dort in die bestehende Anwendung eingehen. Sie darf beim Bestehen nicht umgehbar sein. In Bayern und Baden-Württemberg gehört auch die Beschleunigung zur Vorbereitung.

**Wo die Idee wiederkehrt.** Die Aufgabe `d044ffb0` zum elektrischen Feld liegt in allen 20 einzelnen Oberstufenkursen dieser zehn Länder. In Teil B kehrt ein Teilchen seine Bewegung entlang der x-Achse um und fliegt dabei weiter nach oben. Am Umkehrpunkt ist seine x-Geschwindigkeit null. Im Zeitabschnitt vom Eintritt bis dorthin ist sie im Mittel positiv. Die y-Geschwindigkeit bleibt positiv. Das Teilchen bewegt sich also auch im Augenblick der Umkehr weiter. Eine Skizze mit Pfeilen genügt zur Erklärung.

**Gegenprobe.** Heute sind alle zwölf Punkte erreichbar, ohne den Mittelwert zu erwähnen. Beim Bau von `S3.10` prüfen wir deshalb folgende Ergänzung in Teil B.

> Das Teilchen kehrt noch im Feld in x-Richtung um. Vergleiche seine mittlere x-Geschwindigkeit vom Eintritt bis zur Umkehr mit seiner x-Geschwindigkeit im Augenblick der Umkehr. Steht das Teilchen dann still? Begründe.

Vorher sollen Lernende das Zusammenspiel der Richtungen verstehen. Am höchsten Punkt eines schrägen Wurfs bewegt sich der Ball zum Beispiel waagerecht weiter. In der Feldaufgabe wechselt die andere Komponente ihr Vorzeichen. Wird der begründete Vergleich im zweiten Bewertungsschritt ausdrücklich verlangt, bleiben ohne ihn höchstens 4 + 1 + 4 = 9 der nötigen 10 Punkte. Eine schlüssige Skizze zählt ebenso wie eine Erklärung in Worten. Der Vorschlag ist noch offen. Er prüft das Verständnis, eine Messreihe verlangt er nicht.

## Wie wir die Angebote zählen

Die Kurswahl für Physik liefert 127 Kombinationen. Die Wagenfahrt wird in 51 Oberstufenangeboten, 57 stufenübergreifenden Angeboten und sieben eigenständigen Angeboten der Sekundarstufe I benötigt. Für die übrigen zwölf Auswahlen der Sekundarstufe I prüfen wir beim jeweiligen Einstieg, ob der Lernweg dort schon beginnen muss.

Diese 115 Auswahlen nutzen 111 verschiedene Projektionen. In Baden-Württemberg teilen sich G8 und G9 vier davon. Der Katalog und drei hessische Varianten ohne Wahl von G8 oder G9 bleiben zusätzliche Prüffälle. Sie zählen im Dashboard nicht als eigene Kursangebote. Eine fachliche Idee zählt einmal, wenn ein tatsächlich wählbares Angebot mit passender Aufgabe, Übung, Karte und vollständiger Prüfung des Lernwegs vorliegt.

### Was die gemeinsame Übung bei ihrer Einführung verändert hat

Wer den Wagen an einer anderen Stelle im Kurs kennenlernt, findet jetzt die passende [Übung aus der gemeinsamen Einheit](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/materials/physics/motion-cart.json) beim jeweiligen Lernziel. Eine vor Ort angepasste Übung geht vor. So bleibt etwa beim frühen Einstieg die Messung mit Pause und Umkehr erhalten.

| Übung | Bereits am Lernort | Neu aus der gemeinsamen Einheit | Insgesamt |
| --- | ---: | ---: | ---: |
| Die Fahrt selbst messen | 37 | 78 | 115 |
| Die Messwerte auf Gleichförmigkeit prüfen | 45 | 69 | 114 |
| Nach der Umkehr Strecke und Ortsänderung unterscheiden | 36 | 78 | 114 |

Die Zahlen beziehen sich auf [die Einführung der gemeinsamen Übung](https://github.com/enpasos/skillpilot/pull/525). Sie stammen aus dem Vergleich der Übungsauswahl auf der Lernkarte in beiden Sprachen. Im Saarland enthält die eigenständige Sekundarstufe I nur die Messung. Die übrigen Schritte folgen später. Für sieben Auswahlen sind alle drei Übungen Vorbereitung. Die Zuordnung verändert weder Lernstände noch Prüfungen. Der Durchgang im Coach-Chat bleibt ein eigener Nachweis.

## Zwei Einstiege

In Brandenburg, Bremen, Niedersachsen und Nordrhein-Westfalen führt die Wagenfahrt bei beiden Einstiegen durch denselben Abschnitt. Wer ab Klasse 5 lernt, findet ihn zum selben Zeitpunkt wie jemand, der erst in der Oberstufe einsteigt. In Brandenburg beginnt er bei den Grundlagen der Qualifikationsphase, in den drei anderen Ländern in der Einführungsphase.

Der Wagen fährt in drei Sekunden von der Markierung 80 cm zur Markierung 20 cm zurück. Das Durchschnittstempo ist 20 cm/s. Die gerichtete mittlere Geschwindigkeit beträgt −20 cm/s, wenn die positive Achse zu den größeren Markierungen zeigt. Der Vergleich sagt noch nichts darüber aus, wie schnell der Wagen in einem bestimmten Augenblick war.

Die [Messung](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/materials/physics/motion-cart.json), die Prüfung der Gleichförmigkeit und die Fahrt mit Umkehr nutzen vier Karten und drei Aufgaben. Bremen, Niedersachsen und Nordrhein-Westfalen ergänzen die Vorhersage, Bremen zusätzlich die Grenzgeraden. Jeder Zusatz hat eine Aufgabe und eine Karte. Die Tachoübung folgt in allen vier Ländern als Vorbereitung auf die Beschleunigung.

Je Land vergleichen wir beide Einstiege im GK, im LK und bei gemeinsamer Wahl. Die fachliche Prüfung gilt für den gemeinsamen Abschnitt. Für jede der sechs Auswahlen prüfen wir die tatsächlichen Lernorte und den automatisierten Ablauf im Coach mit und ohne AutoPilot. Die Tests setzen das Vorwissen außerhalb des Abschnitts voraus und simulieren Antworten und Bewertungen. Sie enden beim Einstieg in die Beschleunigung.

## Vom Wagen zur Beschleunigung

Beim Rückwärtsfahren ist die mittlere Geschwindigkeit des Wagens −2 m/s. Kann auf dem Tacho in einem bestimmten Moment 4 m/s stehen? Ja. Das Minuszeichen beschreibt die Richtung. Der Tacho zeigt den Betrag der augenblicklichen Geschwindigkeit an. Wenn der Wagen in diesem Moment schneller rückwärts fährt als im Mittel, passen die Angaben zusammen.

Alle beginnen mit derselben Messung, prüfen die Gleichförmigkeit und unterscheiden nach der Umkehr Strecke und Ortsänderung. Der Vergleich von Zeitpunkt und Zeitspanne gehört in jedem Kurs dazu. Was zum Bestehen nötig ist, sieht man an der Aufgabe, die danach folgt.

| Wo die Fahrt beginnt | Was Lernende selbstständig zeigen müssen | Weitere Angebote |
| --- | --- | ---: |
| Mecklenburg-Vorpommern und Schleswig-Holstein bei beiden Einstiegen, Saarland und Sachsen beim Einstieg in die Oberstufe | Bei einer [neuen Fahrt](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/quality/learning-units/applications/upper_tacho.md) die Anzeige aus der Tangente bestimmen und den Unterschied zum Mittelwert erklären. | 18 |
| Ohne Landeswahl bei beiden Einstiegen | Mit der Aufgabe „Wie schnell steigt die Tiefensonde?“ den Baustein „Durchschnitts- und Momentangeschwindigkeit“ abschließen. Auch hier trennt die Lösung den Mittelwert vom Wert in einem Augenblick. | 6 |
| Hamburg, Rheinland-Pfalz und Thüringen bei beiden Einstiegen | Die [Aufgabe zur Umkehr](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/quality/learning-units/applications/upper_acceleration.md) verlangt Strecke und Ortsänderung. Die anschließende Tachoübung bereitet die Beschleunigung vor. Ob der Vergleich beim Bremsen gelingt, bleibt offen. | 18 |

Die Fahrt ist jetzt bei der Bewegung zu finden. Wer direkt in die Oberstufe einsteigt, musste sie zuvor etwa in Sachsen unter Induktion suchen. Ohne Landeswahl beginnt die Fahrt jetzt auch im Gesamtkurs in der Einführungsphase vor der Kreisbewegung. Die ursprüngliche Abituraufgabe bleibt im Prüfungsteil.

Wer nur die Oberstufe wählt, braucht die Skalen schon für das erste Diagramm. In zwölf Mathematikansichten steht das Achsenlesen deshalb am selben Lernort wie im Gesamtkurs. Das verschiebt keine Prüfung in einen früheren Jahrgang. Für jede Kombination aus Mathematik und Physik prüfen wir, wann und wo das Vorwissen erreichbar ist.

Die automatisierten Coach-Durchläufe für diese Oberstufenaufgaben starten mit dem Vorwissen aus den anderen Einheiten. Nach der Fahrt ist die Beschleunigung erreichbar. Ohne AutoPilot wählt die Person sie selbst. Mit AutoPilot kann der Coach ein anderes freies Ziel beginnen. Das belegt den Übergang im System. Die Erprobung mit einer erwachsenen Person steht aus.

## Was an der Wagenfahrt gleich bleibt

Ein Wagen legt in den ersten zwei Sekunden 2 m zurück und in den nächsten zwei Sekunden 6 m. Für die Abschnitte ergibt das 1 m/s und 3 m/s im Mittel. Die beiden Werte genügen, um gleichförmige Bewegung auszuschließen. Sie verraten weder die Tachoanzeige beim Übergang noch, ob der Wagen gleichmäßig beschleunigt hat.

In Bayern messen Lernende die Fahrt in Klasse 8. In Baden-Württemberg vergleichen sie in 7/8 den Platz, den ein Wagen bis zum Stillstand braucht. Den Augenblick der Umkehr erklären sie später am Diagramm, in Bayern in Klasse 10 und in der gemeinsamen baden-württembergischen Sicht in 9/10. Für den neuen G9-Verlauf mit Kinematik in Klasse 11 steht die Umstellung noch aus. In Berlin liegt der Vergleich im Katalog in der Qualifikationsphase. Die vier Karten und drei Prüfungen zu Messung, Gleichförmigkeit und Umkehr bleiben dieselben wie in Hamburg. Eine eigene Prüfung zur Tangente gehört hier nicht dazu.

Wer aus einer Formel den Ort des Wagens nach drei Sekunden vorhersagt, muss die Zeit in einen Term einsetzen können. Für das erste Diagramm genügen Steigung und Fläche. Die [beiden Aufgaben zur Beschleunigung](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261216-acceleration-v1/README.md) trennen diese Leistungen. In der Mathematik bleibt der Funktionsbegriff mit eigenen Lernzielen erhalten.

Die 18 zusätzlichen Angebote verteilen sich auf Berlin mit sechs, Bayern mit vier und Baden-Württemberg mit acht. In Baden-Württemberg wählen Lernende G8 oder G9 und gelangen inhaltlich zur gleichen Wagenfahrt. Die Chatproben beginnen mit Vorwissen aus anderen Einheiten.

## Was der Tacho beim Umkehren verrät

Bei der Umkehr zeigt der Tacho kurz null an. Darf man daraus schließen, dass auch die Beschleunigung null ist? Auf der [Rampe](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/quality/learning-units/applications/upper_ramp.md) beschreiben Lernende, wie Geschwindigkeit und Beschleunigung zusammenhängen. Sie prüfen dabei eine falsche Vermutung zum Ort des Wagens.

Im Sek-I-Ausschnitt für Rheinland-Pfalz und in den Oberstufenausschnitten für Bayern und Baden-Württemberg dient die Wagenfahrt als Vorbereitung. In diesen sieben Angeboten führt sie später zur Beurteilung einer Verkehrssituation oder zur Bewegung eines Teilchens im elektrischen Feld. Beim direkten Einstieg in die Oberstufe stehen die Skalen der Diagramme in Mathematik dort, wo sie auch der vollständige Kurs einführt. In Rheinland-Pfalz enthält die Physiksicht das nötige Vorwissen bei beiden Schulzeitmodellen. Die Übungen führen zu keiner zusätzlichen Pflichtprüfung. Die automatisierten Chatproben setzen das übrige Wissen für den zweiten Besuch voraus.

## Was zwei Messpunkte verraten

Auf zwei Fotos zeigt der Wagen dieselbe Position. Hat er sich zwischen den Fotos bewegt? Schon wer eine Skala lesen kann, findet mehrere mögliche Fahrten. Die [Übungen zum ersten Diagramm](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/quality/learning-units/applications/first_diagram.md) führen zum eigenen Versuch in Klasse 6 in Sachsen und Sachsen-Anhalt oder in Klasse 7 im Saarland. Dort genügt ein grafischer Vergleich des Tempos.

Die automatisierten Tests der Chatwerkzeuge beginnen hier mit leerem Lernkonto. Der Coach bietet die fehlenden Grundlagen an. Das Kind kann sie hinzunehmen und danach wieder allein die Fahrt auswählen.

Beim [zweiten Besuch](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/quality/learning-units/applications/upper_two_visits.md) zählt die Messung weiter. Im Gesamtkurs trifft das Kind den Wagen in Sachsen und Sachsen-Anhalt in Klasse 9 wieder, im Saarland in der Einführungsphase. Die Steigung einer Ursprungsgeraden kennt es inzwischen. Nun soll es aus zwei Messpunkten ermitteln, wo der Wagen beim Start der Uhr war. Auf der Rückfahrt stellt sich eine weitere Frage. Wenn der Wagen wieder am Ausgangsort ankommt, ist die mittlere gerichtete Geschwindigkeit null. Wie schnell er bei seiner Rückkehr gerade fährt, lässt sich daraus noch nicht ablesen.

## Achsenlesen

Wer in Niedersachsen oder Nordrhein-Westfalen beide Fächer wählt, braucht für das erste Weg-Zeit-Diagramm in 5/6 das Lesen der Achsen. In Sachsen gehört es zum Versuch in Klasse 6. Der Pfeil zwischen den Fächern zeigte zwar nach vorn, führte aber zum Mathematikstoff aus Klasse 7 oder 7/8. Die Lernenden lesen die Achsen deshalb jetzt schon am Koordinatensystem in Klasse 5 in Niedersachsen und Sachsen sowie in 5/6 in Nordrhein-Westfalen. Die Steigung kann später folgen.

Das Lesen von Diagrammen passt bereits zu 5/6. In Niedersachsen zeigen das die [Mathematikvorgaben, S. 21 und 32](https://cuvo.nibis.de/index.php?p=download&upload=63#page=32). In Nordrhein-Westfalen lesen Lernende zum Beispiel schon in der Erprobungsstufe Temperaturdaten ab ([Physik, S. 23](https://lehrplannavigator.nrw.de/system/files/media/document/file/g9_ph_klp_3411_2019_06_23.pdf#page=23)). In Sachsen findet die [Geschwindigkeitsmessung in Klasse 6, Lernbereich 2, S. 9](https://www.schulportal.sachsen.de/lplandb/lehrplan/file/125/vo3eXMDs8Ua4hqbRxPxG#page=21) statt. Im [Mathematiklehrplan](https://www.schulportal.sachsen.de/lplandb/lehrplan/file/121/galmOUYkLcTVJh8Sk6g9#page=20) wird bereits in Klasse 5 mit dem Koordinatensystem gearbeitet.

In Niedersachsen und NRW ist die erste Platzierung in der Stromlehre eine Entscheidung von SkillPilot. Die eigentliche Bewegungslehre folgt in [Niedersachsen, S. 36](https://cuvo.nibis.de/index.php?p=download&upload=18#page=36) in 7/8 und in [Nordrhein-Westfalen, S. 36–37](https://lehrplannavigator.nrw.de/system/files/media/document/file/g9_ph_klp_3411_2019_06_23.pdf#page=36) nach der Erprobungsstufe.

**Von der Messung zur Vorhersage in Sachsen.** Wenn der Wagen beim Start schon zwei Meter vor der Nullmarke ist und in jeder Sekunde drei Meter weiterfährt, wo ist er nach vier Sekunden? Wer die Zeit in das Weg-Zeit-Gesetz einsetzt, erhält 14 Meter. Der [sächsische Mathematiklehrplan, Klasse 8, Lernbereich 3, S. 21](https://www.schulportal.sachsen.de/lplandb/lehrplan/file/121/galmOUYkLcTVJh8Sk6g9#page=33) verbindet den Funktionsbegriff ausdrücklich mit dem Weg-Zeit-Gesetz. In Klasse 9 braucht die Physik diese Idee erneut, wenn sich die Geschwindigkeit ändert.

In der gemeinsamen Lernkarte hatte der reguläre Mathematikstoff in 11/12 Vorrang vor der Vorbereitung in Physik. Wir verankern daher den Einstieg, den Funktionsbegriff und das Berechnen von Funktionswerten in Klasse 8 bei den linearen Funktionen. In allen vier Kombinationen aus Grund- und Leistungskurs führt der Pfeil von dort zur Beschleunigung in Klasse 9. Wer nur Physik wählt, erhält die Vorbereitung weiterhin dort. Prüfungsumfang und bestehende Abschnittskennungen bleiben erhalten.

Wie in [Sachsen-Anhalt](https://github.com/enpasos/skillpilot/blob/main/curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261214-st-motion-v1/README.md) bleibt die Aufgabe zu Wasserstand und Budget in der Zuordnung bei 7 bzw. 7/8. Auf der Lernkarte erscheint sie beim Achsenlesen. Das Bestehen der Aufgabe ist keine Voraussetzung für die Fahrt. Die Fahrt verlangt die Fähigkeit, eine Skala zu lesen. Für die Mathematikaufgabe genügt das Halbieren von Skalenabschnitten. Zwischen 200 und 300 Euro liegt die Mitte bei 250 Euro. Eine Rechnung mit Dezimalzahlen ist dafür entbehrlich.

## Woran wir die Leistung erkennen

Die Fundstellen nennen unterschiedliche Leistungen. Wenn der Text eine Anwendung fordert, ist der Rückschluss auf das nötige Vorwissen unsere fachliche Entscheidung. Die Verfahren der einzelnen Kurse bleiben erhalten. Die [KMK-Bildungsstandards Physik, Abschnitt 2.6.1, S. 21](https://www.kmk.org/fileadmin/Dateien/veroeffentlichungen_beschluesse/2020/2020_06_18-BildungsstandardsAHR_Physik.pdf#page=21) unterscheiden für Bewegungen im Feld qualitative Bahnformen auf beiden Niveaus und zusätzliche quantitative Betrachtungen auf erhöhtem Niveau.

| Land | Amtliche Stelle und Anforderung | Rolle des Lernziels in beiden Kursen |
| --- | --- | --- |
| Baden-Württemberg | [Bildungsplan Physik V3.0, 3.4.3, 3.5.3 und 3.6.3, jeweils Nr. 2](https://www.bildungsplaene-bw.de/%2CLde/DE_BW_BILDUNGSPLAENE_GEN2X_BPBW_ALLG_GYM_PH%28V3.0%29) · Geschwindigkeit bei Schwingungen als Ableitung der Auslenkung | Vorbereitung ohne eigene Prüfung |
| Bayern | LehrplanPLUS [Ph10.3](https://www.lehrplanplus.bayern.de/fachlehrplan/gymnasium/10/physik) und Ph12.1 [gA](https://www.lehrplanplus.bayern.de/fachlehrplan/gymnasium/12/physik/grundlegend) und [eA](https://www.lehrplanplus.bayern.de/fachlehrplan/gymnasium/12/physik/erhoeht) · Bewegungsdiagramme und Teilchen im elektrischen Längsfeld | Vorbereitung ohne eigene Prüfung |
| Berlin und Brandenburg | [Rahmenlehrplan Physik 1–10, 3.7](https://bildungsserver.berlin-brandenburg.de/rlp-online/c-faecher/physik/themen-und-inhalte) · beide Geschwindigkeiten ausdrücklich in 9/10. [Oberstufe 3.2.2, S. 29–30](https://bildungsserver.berlin-brandenburg.de/fileadmin/bbb/unterricht/rahmenlehrplaene/gymnasiale_oberstufe/curricula/2022/Teil_C_RLP_GOST_2022_Physik.pdf#page=29) · Bewegung im Längsfeld | Vorbereitung ohne eigene Prüfung |
| Bremen | [Bildungsplan Physik GyO 2026, E1, S. 14–16, 20 und 22](https://www.lis.bremen.de/sixcms/media.php/13/GyO_Physik_2026.pdf#page=15) · mittlere Geschwindigkeit, beschleunigte Bewegung und Längsfeld. Geltungsbeginn der Fassung für den konkreten Jahrgang noch zu prüfen. | Vorbereitung ohne eigene Prüfung |
| Hamburg | [Bildungsplan Gymnasium Sek I, S. 20](https://www.hamburg.de/resource/blob/123488/8c3d4d03adf8ddad189172bef45ab665/physik-gym-seki-data.pdf#page=20) und [Studienstufe 1.2, S. 24](https://www.hamburg.de/resource/blob/123094/2691efabaaf2679cd7dd970a95a3c748/physik-gyo-2022-data.pdf#page=24) · Geschwindigkeitsdiagramme, Teilchengeschwindigkeit im Längsfeld | Vorbereitung ohne eigene Prüfung |
| Hessen | [KCGO Physik 2024, E.1, S. 30](https://kultus.hessen.de/sites/kultus.hessen.de/files/2024-11/kerncurriculum_gymnasiale_oberstufe-physik.pdf#page=30) · Vergleich beider Geschwindigkeiten vor der Kursteilung | Eigene Prüfung |
| Mecklenburg-Vorpommern | Rahmenpläne 2022, Erprobungsfassungen [Klasse 10, S. 39](https://www.bildung-mv.de/export/sites/bildungsserver/.galleries/dokumente/unterricht/rahmenplaene/RP_PHYS_Gym_Ges_7_10.pdf#page=43) und [Qualifikationsphase, S. 25](https://www.bildung-mv.de/export/sites/bildungsserver/.galleries/dokumente/unterricht/rahmenplaene/RP_PHYS_SEK2_Erprobungsfassung.pdf#page=29) · Näherung aus kurzen Intervallen und Geschwindigkeit im Längsfeld | Eigene Prüfung |
| Niedersachsen | [Kerncurriculum Physik 2022, 3.2 und 3.3, S. 28 und 34](https://cuvo.nibis.de/index.php?p=download&upload=363#page=28) · Messdaten bei Fall und Wurf, Geschwindigkeit aus der Energiebilanz im elektrischen Feld | Vorbereitung ohne eigene Prüfung |
| Nordrhein-Westfalen | [Kernlehrplan Physik 2022, S. 26–27 und 36](https://lehrplannavigator.nrw.de/system/files/media/document/file/gost_klp_ph_2022_06_07.pdf#page=26) · Geschwindigkeit und Beschleunigung bestimmen, Geschwindigkeit bei Schwingungen im GK | Vorbereitung ohne eigene Prüfung |
| Rheinland-Pfalz | Lehrplan Physik MSS 2022, Pflichtbaustein Kinematik [4.3](https://bildung.rlp.de/fileadmin/user_upload/rfb.bildung.rlp.de/Physik/Material/Physik_SekII.pdf#page=24) und [5.3](https://bildung.rlp.de/fileadmin/user_upload/rfb.bildung.rlp.de/Physik/Material/Physik_SekII.pdf#page=51) · gleichmäßig beschleunigte Bewegung | Vorbereitung ohne eigene Prüfung |
| Saarland | [Lehrplan Einführungsphase 2023, S. 8–9 und 15](https://www.saarland.de/SharedDocs/Downloads/DE/mbk/Lehrpl%C3%A4ne/Lehrplaene_GOS_ab_2019_2020/Physik/LP_Ph_EP_GOS_2023.pdf?__blob=publicationFile&v=1#page=8) · Zeitraum und Zeitpunkt, kurze Messintervalle, eigener Versuch | Eigene Prüfung |
| Sachsen | [Lehrplan Physik, Klasse 9 LB 3, Klasse 11 GK LB 4 und LK LB 3](https://www.schulportal.sachsen.de/lplandb/lehrplan/523) · Augenblicksgeschwindigkeit und Durchschnitt unterscheiden, im LK ableiten | Eigene Prüfung |
| Sachsen-Anhalt | [Fachlehrplan Physik 2022, S. 29, 55 und 80](https://lisa.sachsen-anhalt.de/fileadmin/Bibliothek/Politik_und_Verwaltung/MK/LISA/Unterricht/Lehrplaene/Gym/Anpassung_2022/FLP_Physik_Gym_01082022_swd.pdf#page=55) · Unterschied früh einführen, Messreihen zu Momentangrößen auf beiden Niveaus | Eigene Prüfung |
| Schleswig-Holstein | [Fachanforderungen Physik, III 2.3.1, S. 61](https://fachportal.lernnetz.de/sh/fachanforderungen.html?cid=29747&file=files%2FFachanforderungen+und+Leitf%C3%A4den%2FSekundarstufe%2FFachanforderungen+Physik+Sekundarstufe+%282026%29.pdf#page=61) · beide Geschwindigkeiten, Differenzial- und Integralrechnung | Eigene Prüfung |
| Thüringen | [Lehrplan Physik Qualifikationsphase 2024, 4.1a, S. 15–16](https://www.schulportal-thueringen.de/tip/resources/medien/63792?dateiname=LP_GY_OSt_Physik_final_2024-10-28.pdf#page=15) · Geschwindigkeit geladener Teilchen parallel zum elektrischen Feld | Vorbereitung ohne eigene Prüfung |

Für Hessen und Thüringen wurden die amtlichen PDF-Kopien im Projekt herangezogen, weil der direkte Zugriff über das Suchwerkzeug scheiterte. Für Bremen ließ sich die PDF direkt beim Landesinstitut öffnen.
