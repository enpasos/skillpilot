# S1.07 · Gelingt die Übergabe? · Fachprüfung vom 16. Dezember 2026

**Der Entwurf ist fachlich schlüssig und mit den Übungen lösbar.** In dieser unabhängigen KI-Prüfung habe ich zuerst beide Sprachfassungen ohne Musterlösung und Raster bearbeitet, dann JSON, Beleg und Übungen geprüft. Der lokale Stand bleibt `draft`. Kursausspielung, Coach-Chat, Erprobung mit einer Person und Freigabe sind hier nicht geprüft.

## Eigene Lösung

**A.** Für die Filmzeit t von 1 bis 5 gilt τ = t − 1 (alle Maßzahlen in SI-Einheiten). Die blaue Gerade steigt um 4 m/s in 4 s. Damit gilt v_B = −1 + τ und v_G = 2. Die vorzeichenrichtige Fläche ist bei linearer Änderung die Dauer mal dem Mittel der Randgeschwindigkeiten. So folgen x_B = −2 − τ + τ²/2 und x_G = −6,5 + 2τ. Bei τ = 0 erhält man beide Startmarken und Startgeschwindigkeiten. Nur bei τ = 3 haben beide +2 m/s. Beide Orte ergeben −0,5 m. Die Übergabe gelingt genau bei **4 s Filmzeit**. Alternativ hat x_B − x_G = (τ − 3)²/2 nur eine Nullstelle. Auch dann sind beide Geschwindigkeiten zu prüfen.

**B. Rückwärtsfrage.** Bei 3 s Filmzeit gilt τ = 2. Blau fährt mit +1 m/s durch −2 m. Gelb muss mit +1 m/s fahren und bei **1 s Filmzeit an −4 m** stehen. Nach 2 s erreicht Gelb −4 m + 2 m = −2 m mit derselben Geschwindigkeit.

**C. Deutung.** Die Steigung der Verbindungsgeraden ist die mittlere gerichtete Geschwindigkeit von −1 m/s. Auf der Geraden gilt dieser Wert auch bei 8 s. Als zweite Fahrt dient eine immer steiler fallende Ortsparabel ab 9 m bei 2 s. Die Geschwindigkeit fällt in 6 s linear von 0 auf −2 m/s. Die Dreiecksfläche ergibt −6 m, also endet die Fahrt ebenfalls bei 3 m. Mias Wert ist möglich, aber nicht festgelegt. Die Musterlösung mit Endgeschwindigkeit null ist ebenso gültig.

## Vorbereitung und Bewertung

`motion-acceleration.json` übt gerichtete Flächen, Umkehr und Mittelwert. `motion-laws.json` übt den Uhrenwechsel, beide Gesetze, Rückrechnung und Fahrten mit nur einer übereinstimmenden Größe. Neu ist die gleichzeitige Abstimmung. C lässt sich mit Ortsänderung und Zeitspanne am Graphen erklären. Eine Tangentenkonstruktion oder Integralrechnung ist entbehrlich. Der Beleg nennt allein das Ziel `262f807a` für die Bewegungsgesetze als abgedeckt.

Die Kriterien 1–3 verlangen beide begründeten Geschwindigkeitsgesetze samt Zeitbezug, beide hergeleiteten Ortsgesetze samt Startmarken sowie beide Bedingungen und Eindeutigkeit. Kriterium 4 verlangt beide Einstellungen und die Prüfung in B, Kriterium 5 die graphische Deutung und zwei passende Fahrten mit verschiedenen Endgeschwindigkeiten in C. Fehlt ein Kern, bleiben höchstens 16 von 20 BE. Von 243 Kombinationen mit je 0, 3 oder 4 BE erreichen 26 mindestens 17 BE, alle mit fünf Kernen. Dazu sind mindestens zwei Ergänzungen nötig.

Ein einzelner Rechenfehler wie −0,6 m für Blau mit folgerichtig abgelehnter Übergabe kostet bei sonst vollständiger Lösung höchstens 0,5 BE, ohne zweiten Abzug. Wer allein aus gleichen Geschwindigkeiten auf die Übergabe schließt, verliert dagegen Kriterium 3. Alternative Zeitursprünge, Flächenwege und eindeutige Wortbeschreibungen zählen.

DE und EN stellen dieselben Anforderungen. Beide Aufgabentexte stimmen mit dem JSON überein. B nennt einen neuen Zielzeitpunkt. C verwendet eine andere Fahrt und verrät weder das Verfahren noch das Ergebnis von A oder B.

## Votum nach der Korrektur

**Ich empfehle die korrigierte Fassung zur fachlichen Übernahme.** Gegenüber `../uebergabe-3/` änderte sich nur die Zeitangabe zum Anfangsort in beiden Musterlösungen von B. Sie ordnen die Marke −4 m jetzt ausdrücklich der Filmzeit 1 s zu und erfüllen damit auch die Ergänzung in Kriterium 4. JSON und Markdown stimmen überein. Aufgabentexte und Bewertung blieben unverändert. Dieses Votum gilt für den folgenden unveröffentlichten Stand.

## Nachprüfung der Übungen zu `e4b38061`

In beiden Dateien haben sich gegenüber den Vorfassungen in `../probe/DE/Gymnasium/materials/physics/` ausschließlich die deutschen und englischen `evidenceCriteria` dieses Ziels geändert. Ich habe sie jeweils zusammen mit dem Aufgabentext geprüft. **Auch vor dem ersten Lösungsversuch nehmen die Kriterien keine Ergebnisse vorweg.** Bei der Rampe benennt „angezeigter Betrag“ die Tachoanzeige. Fahrtrichtung, Umkehrzeit, Ort, Strecke und Bewertung von Mias Aussage bleiben offen. Beim Wurf bleiben das Verhalten der Beschleunigung an der Umkehr und die benötigten Angaben für die zweite Geschwindigkeit zu bestimmen. In beiden Übungen ist die Rechteckfläche selbst zu deuten.

Die Vorbereitung bleibt in beiden Sprachfassungen vollständig. Die Rampe übt gerichtete Flächen und Mittelwerte. Die hessische Übung verbindet die Steigungen der Graphen mit dem Zeitursprung und trennt beim Wurf Ortsänderung und Strecke. Zusammen mit `motion-laws.json` trägt jede Variante die Herleitung in A, die Rückrechnung in B und den Vergleich von mittlerer und momentaner Geschwindigkeit in C. Im hessischen `guidedStudyOrder` steht `e4b38061` unmittelbar vor `262f807a`.

## Geprüfter Stand (SHA-256)

```text
70f68a4c47a216c034e0b0320ca3d7e63a3064790d6278f07227620dcd879b7e  handover-de.md
3bc1d61597cb74c6b0a2ef35f5ef2df4d575b43f5cc8c9a1a1f1ce96ab43cf68  handover-en.md
5a5b7a76d4513b90f2b6e58a1b65995e97a436127d89de1f0139e9fcb7cd14fb  handover.json
cf4f6fe43fa202069a0542c4b3fb0aa374440d856892e28392d29389ff02ab9e  handover.md
564fc83cc5d03b395b0be8007c5f5b72b409f2ff40430a157ddbf55837022294  ../motion-laws.json
6f5affebe06d5efe7da0918ba17cbb095718d7cbe5a2dfa11763dd626451b19d  ../motion-acceleration.json
0d89acc513819073f0e87ac985c90d688dfd378b86b0c17a453a815316b2595a  ../he-e1-accelerated-and-free-fall.json
```

## Nachprüfung der drei Einzelbilder

Die unabhängige KI-Prüfung der deutschen und englischen Ergänzung zu `motion-laws.json` bestätigt den zusätzlichen Rechenschritt für die Videokarte 004. Aus den Orten −2 m, +2 m und −2 m folgen die mittleren Geschwindigkeiten +2 m/s und −2 m/s. Die beiden Zeitmitten liegen 2 s auseinander. Damit erhält man −2 m/s². Erst die Gerade im Geschwindigkeitsdiagramm begründet, warum die Schätzung hier exakt ist. Das gilt auch beim Einstieg in die Oberstufe ohne den früheren Versuch in Bayern.

Der Zusatz übt die Zeitzuordnung. In der Abschlussaufgabe müssen die Lernenden weiterhin selbst zwei Fahrten aufeinander abstimmen und in C zwei passende Gegenbeispiele angeben. Der Aufgabentext, die Bewertung und der oben dokumentierte frühere Prüfstand bleiben erhalten.

```text
011ae54a37c954e6e2402e9428aebab2bf4e1dff3ec885a2b8c001d7f365278b  ../motion-laws.json
```
