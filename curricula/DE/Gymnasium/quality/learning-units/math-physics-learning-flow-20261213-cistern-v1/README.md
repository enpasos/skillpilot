# Wann ist die Zisterne am vollsten?

Wer nur zu den vollen Stunden nachsieht, kommt mit 32 m³ aus. Zwischen der dritten und der vierten Stunde steigt der Vorrat zunächst weiter. Erst nach 3,5 Stunden erreicht er seinen Höchststand von 32,5 m³. Die [Aufgabe zur Zisterne](../../../assessments/mathematik/cistern-20261213-v1/author-assessment.json) verlangt, diesen Unterschied mit den beiden Raten zu erklären und über die Kapazität zu entscheiden.

## Was zum Bestandskern gehört

Der [Mathematikkatalog](../../../canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json) trennt zwei selbständige Aufgaben in der Aufgabensammlung `c25158fc`. Ein Kurs kann die Mittelwertrechnung auslassen und die Bestandsrechnung dennoch prüfen.

| Leistung | Voraussetzung und eigener Nachweis |
| --- | --- |
| **Bestand und Gesamtänderung** in Grundkurs und Leistungskurs aller Länder | Die Zisterne `9cad015d` prüft die Rekonstruktion aus Anfangsbestand und Raten `ece68088` sowie die Bilanz und den Endbestand `23c8b5f9`. Das Bestimmen von Schnittpunkten `0b23413e` bereitet die Aufgabe vor und erhält hier keine eigene Prüfungsdeckung. |
| **Mittelwert einer Funktion** in Baden-Württemberg, Bremen, Hessen, Schleswig-Holstein und im Saarland | Die Beckenaufgabe `0f18f4e2` verwendet zusätzlich `c1c80b80`. Die Zisterne setzt weder diese Aufgabe noch den Mittelwert voraus. |

Die Becheraufgabe `6420e4be` bleibt mit ihren bisherigen Zuordnungen erhalten. Dort erreichen schon Volumen und mittlere Querschnittsfläche die Schwelle von 10/20. Ein Anfangsvorrat oder die Bilanz zweier zeitabhängiger Raten kommt dabei nicht vor. Ein alter Erfolg am Becher belegt daher die neue Leistung fachlich nicht. Die Umstellung seiner weiteren Zielbezüge und die Folgen für gespeicherte Ergebnisse sind gesondert zu prüfen.

## Lernorte

In Bayern bauen die beiden Bestandsziele über Jahrgangsstufen hinweg aufeinander auf. Erst im [Abschnitt „Bestände und Mittelwerte“ in Jahrgang 13](../../../composition-views/mathematik/de-by-sekii-gk.view.json) steht die neue Aufgabe nach `ece68088`. In [Nordrhein-Westfalen](../../../composition-views/mathematik/de-nw-sekii-gk.view.json) folgt sie im Abschnitt „Anwendungen der Integralrechnung“ auf `23c8b5f9`. Die übrigen Ansichten mit Oberstufe verwenden die bestehende Aufgabensammlung oder deren erzeugte Einträge. Der [Katalogvergleich](view-catalog-delta.actual.json) hält den früheren Inhalt und das Gewicht der Sammlung für die Wiederholung der früheren Layoutentscheidungen fest.

Der [bayerische Eintrag für den Analysis-Stapel](../../../../../../app/scripts/config/math-extremum-placements.json) folgt in allen vier Ansichten mit Oberstufe der Ableitungsregel `858113c5` in Jahrgang 11. Die beiden Bestandskarten `math_analysis_c20` und `math_analysis_c21` im [deutschen](../../../memory-decks/de_gymnasium_math_flashcards_analysis_core.de.json) und [englischen](../../../memory-decks/de_gymnasium_math_flashcards_analysis_core.en.json) Stapel beziehen sich einzeln auf `ece68088` und `23c8b5f9`. Der Lernort des Stapels sagt für sich genommen noch nichts über die Freigabe einer Karte aus.

Die lokale Kontrolle umfasst 100 Mathematikansichten und 143 Kurskonfigurationen. In 80 Einzelansichten mit Oberstufe steht die Aufgabe einmal nach allen drei Voraussetzungen. In weiteren 40 Kombinationen liefert die Zusammenführung von Grundkurs und Leistungskurs mit `CourseProfileCompositionViewMerger.mergeViews` denselben Befund. In Bayern zählt die getrennte Auswertung beider Kursabschnitte vor dieser Zusammenführung zwei Zuordnungen. Die 23 Konfigurationen der Sekundarstufe I behalten ihre bisherigen Lernziele. In zwölf erzeugten Auszügen steht ein technischer Verweis mit `prerequisiteOnly`. Kein Ziel des Auszugs benötigt die Aufgabe.

## Wie die Leistung geprüft wird

Die [fachliche Zweitprüfung](review.de.md) bezieht sich auf den unveränderten Autorenstand mit beiden Sprachfassungen. Sein Entwurfsstatus dokumentiert den Stand vor der Prüfung. Die fachliche Freigabe steht am Katalogeintrag. Die [acht Bewertungsfälle](cases.json) decken alle fünf Auslassungen bei sonst voller Leistung, eine zweite unvollständige Bilanz, die getrennte Rechnung mit beiden Raten und einen weitergetragenen Rechenfehler ab. Der Test vergleicht die geprüften Texte und Punkte mit dem Katalog und prüft die Summen und die Schwelle von 17/20. Die Zuordnung von Antworten zu Punkten ist Teil der fachlichen Prüfung. Die [Kursprobe](../applications/9cad015d-6dad-5658-bf0e-84529d49dab4.md) verfolgt die Voraussetzungen bis zur Lernkarte in sechs einzelnen Oberstufenkursen.

Die beiden Prüfungen lassen sich im Verzeichnis `app` wiederholen.

```bash
npm run test:math-checkpoint-exams
npm run check:math-duration-composition-views
```

## Welche Leistungen aus dem Abitur vergleichbar sind

Im NRW-Haupttermin 2020, Teil B1 CAS d, gibt die Aufgabe die Differenz der Raten vor. Der [Grundkurs](https://media.frag-den-staat.de/files/docs/46/b7/dd/46b7dd41eaa9489ab737d9b7185b9dff/m_20_c_g_ht_gg.pdf#page=12) deutet gerichtete Raten, begründet das Ende der Zunahme und bilanziert die Änderung. Der [Leistungskurs](https://media.frag-den-staat.de/files/docs/23/63/bd/2363bdd93c2c4953a5d4403bd034dd6b/ml-lk-oh.pdf#page=12) unterscheidet den größten Bestand vom höchsten Punkt der Differenzfunktion und deutet beide Koordinaten.

Bei der Zisterne müssen die Lernenden die Raten selbst verknüpfen. Die linearen Abschnitte erleichtern die Rechnung. Das Ändern der Anfangsmenge in E lässt beide Raten gleich. Die Parameterarbeit am Abfluss aus dem Leistungskurs bleibt offen. Der Vergleich gilt für diese Teilleistungen. Er belegt weder eine gleichwertige Abiturprüfung unter denselben Zeit-, Wahl- und Hilfsmittelbedingungen noch eine Erprobung mit Lernenden.
