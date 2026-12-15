# Wann brauchen Lernende die Wagenfahrt?

Die drei gemeinsamen Aufgaben sichern Vorwissen für die Oberstufe. Die Prüfung zur Momentangeschwindigkeit ist ein eigener Schritt in Sachsen-Anhalt. Ein Kurseintrag allein würde noch keine entsprechende Vorgabe des Landes belegen.

## Was belegen die Länder?

**Brandenburg, Beginn der Qualifikationsphase.** Der [Rahmenlehrplan Physik](https://bildungsserver.berlin-brandenburg.de/fileadmin/bbb/unterricht/rahmenlehrplaene/gymnasiale_oberstufe/curricula/2022/Teil_C_RLP_GOST_2022_Physik.pdf) regelt die Einführungsphase für andere Schulformen. Dort werden mindestens drei von fünf Themen gewählt. Würfe sind eine Option, die Experimente Empfehlungen (S. 2, 17–18). Am Gymnasium passt der Wagen an den Beginn von Q1. Beide Kurse vertiefen Messunsicherheiten und untersuchen Bewegung im Gravitationsfeld. Im elektrischen Querfeld überlagern sich gleichförmige und beschleunigte Bewegung. Der GK beschreibt die Bahn qualitativ, der LK zusätzlich mathematisch (S. 23–24, 29–30). Die Tangente bereitet die Beschleunigung vor. S. 16 begründet keine separate Prüfung.

**Sachsen-Anhalt, Wiederaufnahme in Jahrgang 10.** Der [Fachlehrplan Physik](https://lisa.sachsen-anhalt.de/fileadmin/Bibliothek/Politik_und_Verwaltung/MK/LISA/Unterricht/Lehrplaene/Gym/Anpassung_2022/FLP_Physik_Gym_01082022_swd.pdf) verlangt in Klasse 6 Geschwindigkeitsmessung, Gleichförmigkeit und Zeit-Ort-Diagramme (S. 28–29), in Klasse 9 Flächendeutung und Bewegungsdiagramme (S. 45–46). In Klasse 10 bereitet die gleichförmige Fahrt auf Bahngeschwindigkeiten von Satelliten vor (S. 50). Die Umkehr und die Tangente führen über die Beschleunigung zu den Bewegungsgesetzen. Die vertiefte Mechanik mit Anfangsbedingungen, Diagrammauswertung und verbindlichen Messreihen zu Momentangrößen gehört in beiden Kursen zu 11/12 (S. 54–55, 79–80). Beide Kurse können die Steigung einer vorgegebenen Tangente mit der Sekantensteigung vergleichen. Das ersetzt keine Messreihe. Infinitesimalrechnung verlangt hier nur das erhöhte Niveau.

## Woher kommt das mathematische Vorwissen?

- **Brandenburg.** Rahmenlehrplan Mathematik 1–10, Fassung 23.11.2023, S. 20, 41, 46–47, 52, 59, 62. Auf Niveau D werden bereits Skalen, Diagramme, erster Quadrant und Rechteckflächen behandelt. E ergänzt rationale Zahlen, vier Quadranten und Dreiecke, F die Steigung linearer Funktionen. D dient als Orientierung bis Ende 6, E/F gehören am Gymnasium zu 7/8.
- **Sachsen-Anhalt.** Fachlehrplan Mathematik vom 01.07.2019, PDF-S. 16, 26, 32–35, 38, 41, 47. Diagramme, erster Quadrant, gebrochene Zahlen sowie Rechteck- und Dreiecksflächen gehören zu 5/6. Rechnen mit Vorzeichen, vier Quadranten und lineare Funktionen folgen in 7/8.

Für die Wagenfahrt bis zur Tachoanzeige sind im reinen Physikkurs 39 mathematische Einzelziele als Vorbereitung erreichbar. Mit der anschließenden Beschleunigung sind es 46. Mit beiden Fächern hat ein reguläres Mathematikziel Vorrang vor der Vorbereitung. Dadurch stand das Achsenlesen (`80c232f1`) in Brandenburg in Q1 und in Sachsen-Anhalt in 11/12. Es wird bereits für das Weg-Zeit-Diagramm (`ae67bcf1`) und die Änderung je Zeit (`13b338eb`) gebraucht. Wir verwenden die vorhandenen Lernorte der Gesamtansicht in Klasse 7 bzw. 5/6.

Für die anschließende Beschleunigung (`e4b38061`) muss man einen Zeitpunkt einsetzen können. In Sachsen-Anhalt liegen deshalb der allgemeine Mathematikeinstieg (`71cec9fb`), der Funktionsbegriff (`09f47964`) und das Berechnen von Funktionswerten (`c65ecabf`) in 7/8 vor der Anwendung in 10. In Brandenburg genügt der bestehende Platz vor Q1. Die spätere Anwendung und die ursprünglichen Quellzuordnungen bleiben erhalten.

## Prüfspur

Pfade ab `curricula/DE/Gymnasium`. Seiten nach den lokalen Originalen in `input/BB/upper-secondary` und `input/ST`. Die Nummern bezeichnen Quellziele aus `source-extraction` und den zugehörigen Physikdateien `*.review.json` unter `mapping/DE-BB` und `mapping/DE-ST`.

- BB Sek II 041/042 führen von den Würfen zu `262f807a`, 102/103/109 zur Teilchenbewegung `47f76c5c`. Das Kurskürzel der Würfe begründet keine Pflicht in der Einführungsphase am Gymnasium.
- ST Sek I 048/049/055–057/064/068 betreffen die frühe Bewegung, 268/280 die Flächen und Diagramme. Sek II 015/282 führen zu `262f807a`, 019/287 belegen die Messreihen. Beide Oberstufen-Zuordnungen führen zu übergeordneten Anwendungen. Direkte Verweise auf die vier Einzelziele fehlen.
- Die Kursrollen stammen aus `checkViewLearningUnits` mit `composition-views/physik/de-{bb,st}-sekii-{gk,lk}.view.json` und dem kanonischen Katalog. Jede Aufgabe deckt laut `examData.coveredGoalIds` genau ihr Ziel. Aufgaben und Lösungen stehen unter `assessments/physik/motion-graphs-20261213-v1`.
