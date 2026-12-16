# Welche Strecke belegt ein Foto?

Ein Wagen ist nach zwei und nach acht Sekunden an der 30-cm-Marke. Nach fünf Sekunden war er bei 12 cm. Seine mittlere Geschwindigkeit über die sechs Sekunden ist null. Zwischen der zweiten und der fünften Sekunde betrug sie −6 cm/s. Über beide Intervalle hat er mindestens 36 cm zurückgelegt. Er könnte die Marke beim letzten Foto gerade durchfahren oder dort schon warten.

## Was ein älteres Konto sieht

Wer vor der Kurswahl beide Schulstufen und Physik ohne Kursfilter gespeichert hat, kann nach der Migration im Fachkatalog lernen. Dieser Fall hat keinen eigenen Platz in der Auswahl der 115 Angebote. Er vereint die [vier Leistungen der Fahrt](../math-physics-learning-flow-20261214-upper-motion-v1/assessment.md), die [beiden Prüfungen zur Genauigkeit](../math-physics-learning-flow-20261215-measurement-uncertainty-v1/assessment.md) und die [Kameraaufgabe](upper_camera.md). Die Reihenfolge im Inhaltsverzeichnis reicht als Nachweis dafür nicht aus.

| Lernort | Woran sich das Können zeigt |
|---|---|
| Methoden | Die [Änderung pro Zeitspanne](../../../materials/physics/motion-reading.json) hat ein Vorzeichen. Zwei Fotos am selben Ort beweisen keinen Stillstand. Vor der Vorhersage kommen Streuung, Versatz, Ablesegrenzen und Rundung. |
| Eine Fahrt messen | Wer selbst messen will, legt den Nullpunkt und die Richtung fest, liest Zeiten und Orte ab und prüft die Genauigkeit. |
| Geradlinige Bewegung | Eine konstante Geschwindigkeit von −17 cm/s passt zu 78, 61, 27 und 10 cm im vorgesehenen Zeittakt. Beim Schlitten ergibt die Umkehr nach 8 s bei 11 m einen Endort von 5 m und eine Strecke von 22 m. In der Tachoaufgabe stehen −2 m/s im Mittel einer momentanen Geschwindigkeit von −4 m/s gegenüber. Der Tacho zeigt 4 m/s. |
| Messung und Vorhersage | Eine zurückgehaltene Messung prüft die Prognose. Für die Anzeige müssen die Grenzgeraden alle Messintervalle treffen. Die inneren Punkte begrenzen die obere Geschwindigkeit auf 4,5 cm/s, die untere liegt bei 4,25 cm/s. |

## Zählt ein anderer Lösungsweg bei der Kameraaufgabe?

Ja. Auf dem ersten Durchgang genügen die äußeren Ablesegrenzen für eine vorsichtige Schätzung. Die Lernenden bearbeiten die Kameraaufgabe schon vor der Einheit zu Grenzgeraden. Wer sie später mit allen fünf Ablesebereichen erneut löst, kann die [Ankunft](../../../materials/physics/he-e1-motion-practice.json) enger eingrenzen. Die langsamste passende Gerade verbindet 41 cm nach 1,00 s mit 111 cm nach 1,90 s. Die schnellste verbindet 60 cm nach 1,25 s mit 113 cm nach 1,90 s. Beide treffen alle fünf Bereiche. Die obere Grenze nur aus den beiden äußeren Messpunkten würde bei 1,25 s knapp 59,56 cm liefern, zu wenig für die zweite Aufnahme.

| Gerade | Geschwindigkeit | Ankunft an der 120-cm-Marke |
|---|---:|---:|
| Schnellste | 53 cm / 0,65 s | 1,90 s + 7 cm · 0,65 s / 53 cm ≈ 1,985849 s |
| Langsamste | 70 cm / 0,90 s | 1,90 s + 9 cm · 0,90 s / 70 cm ≈ 2,015714 s |

Auch der begründete konservative Bereich zählt. Ohne Modellvergleich, quantifizierten Einfluss der Ablesegrenzen oder eine treffende Einordnung der Kontrollmessung bleiben jeweils höchstens 13 der nötigen 14 Punkte. Das Bestehen belegt weder eine eigene Messung noch eine vollständige Fehleranalyse. Die Kameraaufgabe bleibt eine Anwendung ohne Gutschrift für die sechs einzelnen Lernziele.

## Was im Chat gelingt

Der [automatisierte Test](../../../../../../backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/ClaudeV1MotionCatalogIntegrationTest.java) verwendet ein migriertes Konto mit beiden Schulstufen und vorhandenem Vorwissen außerhalb der geprüften Schritte. Die Person wählt die Methode, die Kameraaufgabe und am Ende die Beschleunigung ausdrücklich. Bei der Änderung pro Zeitspanne unterbricht sie und findet die Übung im nächsten Gespräch wieder. Nach dem ersten Messnachweis und der Kameraaufgabe bleiben die fünf weiteren Prüfungen offen.

In [beiden Durchläufen](chat-catalog.json) prüft der Coach neun Karten, zwei zur Messunsicherheit und sieben zur Fahrt. Mit AutoPilot kann eine Prüfung vor dem Kartencheck beginnen. Dann folgt der Check, sobald der Coach ihn wieder anbietet. Öffnet sich der zugehörige Stapel, wird die Karte dort geprüft. In beiden Fällen zählt das Ergebnis einmal.

Der Test führt die Werkzeuge des Coachs aus. Er simuliert Antworten und Punkte. Er zeigt weder eine selbst gewählte Reihenfolge des Coachs noch eine echte Messung. Die Erprobung mit einer erwachsenen Person steht aus.
