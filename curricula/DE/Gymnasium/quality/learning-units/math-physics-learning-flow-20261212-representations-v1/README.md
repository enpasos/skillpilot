# Modelle vergleichen in Jahrgang 8 und 10

Beim Kostenvergleich im Kletterpark wechselt die Darstellung zwischen Term, Tabelle und Graph. Beim Vergleich einer Sensorauswahl mit einer Simulation muss klar sein, wie viele Auswahlen möglich sind. In beiden Fällen stand eine nötige Vorbereitung im späteren Prüfungsabschnitt. Die [Aufgabenplatzierung](../../../../../../app/src/utils/taskUnitPlacement.ts) ordnet die Aufgabe bereits dem Abschnitt ihrer regulären fachlichen Ziele zu. Die bestehende Vorbereitung zieht dorthin mit um. Ihre Rolle bleibt `prerequisiteOnly`.

## Zwei Aufgaben, zwei Lernorte

**Jahrgang 8.** Für acht Personen kosten die Angebote 88 und 82 Euro, für zwölf Personen 112 und 118 Euro. Bei zehn Personen stimmen beide Kosten mit 100 Euro überein. Wer nur vier Zahlen in eine Tabelle schreibt, hat noch nicht erklärt, wie der niedrigere Grundpreis des zweiten Angebots mit seiner steileren Geraden zusammenhängt. Deshalb steht der Darstellungswechsel `f9d284a3` vor dem Eintrag für lineare Funktionswerte `e09072f9` oder vor dem Teilbaum, der ihn enthält. Die Aufgabe `4553367f` behält ihre drei Voraussetzungen. Der Funktionsbegriff `e02c58a2` ist vorher verfügbar.

Das betrifft je GK, LK und Sekundarstufe I in Berlin, Brandenburg und Bremen sowie die bundesweite Sekundarstufe I. In sieben Sichten bündelt ein Teilbaum die linearen Rechenverfahren. Die drei übrigen Sichten führen die Funktionswerte einzeln.

**Jahrgang 10.** Aus acht Sensoren entstehen 28 ungeordnete Paare. Bei drei defekten Sensoren sind drei Paare vollständig defekt. Die Wahrscheinlichkeit 3/28 liegt nahe bei den 1.060 Treffern aus 10.000 Simulationen. Wer stattdessen (3/8)² rechnet, behandelt die Auswahl wie eine Ziehung mit Zurücklegen. Die Zählverfahren `3d8f5e4c` stehen deshalb vor der Simulation `e55edcb9`. Die Laplace-Grundlage `5ab17678` liegt bereits davor. Aufgabe `e5055665` verlangt weiterhin sowohl Zählen als auch eine Deutung der Näherung.

Das betrifft je GK, LK und Sekundarstufe I in Berlin, Brandenburg, Niedersachsen und den bundesweiten Sichten. In Mecklenburg-Vorpommern ist das Zählverfahren selbst reguläres Ziel. Dort wäre der hier geprüfte Platzwechsel sachlich falsch.

## Reichweite und Grenzen

Die zehn Plätze in Jahrgang 8 und zwölf Plätze in Jahrgang 10 liegen in **15 verschiedenen Ansichten**. Sieben davon enthalten beide Änderungen. Die Vorbereitung steht jeweils hinter ihrem eigenen gesicherten Vorwissen. Der Katalog, die Prüfungen, ihre Bewertung und die Rollen bleiben unverändert. Ob die bisherigen Punkteraster einen Nachweis aller angerechneten Fähigkeiten sichern, ist eine gesonderte Frage. In Jahrgang 8 können etwa schon die beiden Kostenfunktionen und die vier Tabellenwerte die vier nötigen Punkte ergeben, obwohl Schnittpunkt und Graphenvergleich fehlen.

**Gegenprobe in Jahrgang 9.** Eine Vorverlegung rationaler Exponenten `88abc886` direkt hinter die Kubikwurzeln würde in zwölf Sichten Rückpfeile beseitigen. Dabei kämen in zehn Sichten das Multiplizieren und Dividieren von Wurzeltermen und das Vereinfachen ihrer Potenzen zu spät, in zwei Sichten die Potenzgesetze für ganzzahlige Exponenten. Diese Variante bleibt verworfen. Ein Rückpfeil allein entscheidet nicht über einen Lernort.

## Was sich auf den Lernkarten ändert

Der [Vergleich der 350 Kurskonfigurationen](boards.actual.json) umfasst 35.831 Teilansichten einschließlich der verschachtelten Einheiten. Die Zahl der Rückpfeile sinkt von 821 auf 763. Die 374 Diagnosehinweise bleiben unverändert. In jeder Konfiguration prüft der [Vergleich](../math-physics-learning-flow-20261212-phase1-v1/compare-boards.mts) die vollständige Ausgabe einschließlich der verbliebenen Pfeile und ihrer Belege. Entfallen darf nur ein Pfeil, der genau eine der beiden geprüften Beziehungen ausdrückt.

**Kontrolle der Zählung in Bayern.** Der [vorige Vergleich](../math-physics-learning-flow-20261212-tables-v1/boards.actual.json) hat bei bayerischen Mathematiksichten den Kurs ein zweites Mal gefiltert. Das Backend übernimmt dort die Auswahl der Sicht. Mit derselben Regel wie im Backend zählen wir in 19 bayerischen Kurskombinationen 2.422 statt 2.416 Teilansichten. In zwei Grundkurssichten und ihren vier Kombinationen mit Physik kommt jeweils ein Abschnitt hinzu. Die 43 Rückpfeile und 35 weiteren Hinweise in Bayern bleiben gleich. Die 58 entfallenen Rückpfeile in der Tabelle gehen vollständig auf die geänderten Lernorte zurück.

| Vorbereitung | Einzelfächer | Kombinationen mit Physik | Entfallene Rückpfeile |
| --- | ---: | ---: | ---: |
| Darstellungswechsel vor dem Kostenvergleich | 10 | 16 | 26 |
| Zählen vor der Simulation | 12 | 20 | 32 |

Sieben Einzelsichten und elf Kombinationen enthalten beide Änderungen. Insgesamt ändern sich 40 Konfigurationen. Die bisherige Reihenfolge bleibt in den übrigen 310 erhalten.

## Amtliche Anhaltspunkte

Die Seiten beziehen sich auf die archivierten Originale unter `curricula/DE/Gymnasium/input/`. Sie belegen die fachlichen Zusammenhänge. Die Wahl des konkreten Lernorts ist redaktionell.

- Berlin und Brandenburg, `BE/lower-secondary/Teil_C_Mathematik_2015_10_13_Ma_14.08.2023_Berlin_23_11.pdf` und die bytegleiche Datei unter `BB/lower-secondary/`, S. 33 und 59. Die Lernenden wechseln zwischen Darstellungen linearer Funktionen und vergleichen lineare Zusammenhänge im Kontext. S. 65 verbindet kombinatorische Überlegungen mit Wahrscheinlichkeiten und Simulationen.
- Bremen, `HB/06-12-06_mathe_gy.pdf`, S. 10. Der Abschnitt 7/8 nennt Wertetabellen, Graphen und Terme für Funktionen.
- Niedersachsen, `NI/lower-secondary/ma_gym_si_kc_druck.pdf`, S. 50. Der Lernbereich zu ein- und mehrstufigen Zufallsversuchen behandelt den Unterschied zwischen Ziehen mit und ohne Zurücklegen und den Einsatz von Simulationen.

## Nachprüfung

Auf dem Stand dieser Ortsänderung mit verfügbaren Git-Objekten von `c5277b0aff` und installierten App-Abhängigkeiten im Projektstamm ausführen.

```sh
app/node_modules/.bin/tsx curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261212-representations-v1/check.mts
app/node_modules/.bin/tsx curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261212-phase1-v1/compare-boards.mts --representations
python3 -B scripts/normalize_mathematics_stage_views.py --from-authority --check
npm --prefix app run check:math-duration-composition-views
```

Der [Vergleich](check.mts) rekonstruiert alle 100 Mathematiksichten aus dem [Tabellenstand](../math-physics-learning-flow-20261212-tables-v1/README.md). Nur die 22 einzeln bezeichneten Vorbereitungseinträge dürfen ihren Ort wechseln. Der native Wissensindex prüft zusätzlich in jeder beteiligten Sicht die 28 beziehungsweise 34 gesicherten fachlichen Ziele vor der Vorbereitung. Die Reihenfolge in den Daten ist eine technische Gegenprobe. Die tatsächliche Arbeit mit Lernenden bleibt gesondert zu prüfen.
