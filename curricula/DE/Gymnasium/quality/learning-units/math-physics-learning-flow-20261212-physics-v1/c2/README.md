# C2 · Erst die Einheit, dann die Waage

**Entscheidung vom 12. Dezember 2026.** In sechs Physiksichten rückt „SI-Einheiten in physikalischen Beispielen nutzen“ direkt vor „Masse von Körpern messen und vergleichen“. Beide Ziele bleiben in „Weitere Grundlagen“. Die Reihenfolge empfiehlt einen Einstieg. Wer die bisherigen Voraussetzungen erfüllt, kann weiterhin direkt mit der Waage beginnen.

| Land | Jahrgang | Geänderte Sichten | Bezug zum Lehrplan |
| --- | --- | --- | --- |
| Mecklenburg-Vorpommern | 7 | GK und LK stufenübergreifend, Sek I | [Rahmenplan Physik, S. 17](../../../../input/MV/Physik_Gymnasium_7_10_2022.pdf#page=21), „Materie – Dichte“. Lernende untersuchen Masse und Volumen verschiedener Körper desselben Stoffes. |
| Sachsen-Anhalt | 6 | GK und LK stufenübergreifend, Sek I | [Fachlehrplan Physik, S. 28](../../../../input/ST/FLP_Physik_Gym_01082022_swd.pdf#page=28), „Eigenschaften und Bewegung von Körpern und Teilchen“. Lernende rechnen Einheiten um, wählen geeignete Messverfahren und bestimmen Dichten aus vorgegebenen oder gemessenen Größen. |

Die Lehrpläne begründen den Bezug zwischen Messung und Einheit. Die konkrete Anordnung in den beiden Gruppen ist eine didaktische Entscheidung von SkillPilot.

## Warum bleibt die Waage ohne zusätzliche Voraussetzung zugänglich?

[Anhang C, Nr. 2](https://github.com/enpasos/skillpilot/blob/ab0440ba2c0263612b077db51e518724b5b82c88/docs/dev/canonical-math-physics-learning-flow-dossier-2026-12-11.md#L397) schlägt das ganze SI-Ziel `3ed3279e` als Voraussetzung für `af0e2efb` vor. Wer eine geeignete Waage auswählt, den Nullpunkt prüft und 78,0 g mit 64,0 g vergleicht, kann diese Messung fachgerecht ausführen. Die Funktion des internationalen Einheitensystems zu erläutern ist eine weitere Leistung. Für die Messung genügt der sichere Umgang mit der passenden Einheit.

**Gegenprobe.** Bei geforderten Zehntelgramm eignet sich für eine Probe von rund 80 g die Waage bis 200 g mit 0,1-g-Schritten. Bei 350 g scheidet sie aus. Die Waage bis 5 kg mit 1-g-Schritten bleibt zu grob. Wer nur das größere Gerät wählt, übersieht die zweite Bedingung.

Im Textweg der [Katalogaufgabe `d304cfd0`](../../../../canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json) sind die Anzeigen vorgegeben. Ohne den ersten Schritt bleiben für Volumen und Dichten 17 von 22 Punkten bei Bestehen ab 13. Ein Bestehen belegt damit weder die selbständige Gerätewahl noch die praktische Handhabung. Diese Bewertungsfrage bleibt offen.

## Geprüfte Wirkung

Auch die [fachübergreifende Mathematikprüfung](../../../../../../../app/scripts/config/math-foreign-acquisition-demand-v2.json) liest die 90 Physiksichten. Im Vergleich ändern sich ausschließlich die Prüfsummen der sechs umgeordneten Dateien. Die 1.336 dokumentierten Bedarfe in den 100 Mathematiksichten bleiben erhalten.

In **50 von 90** Physiksichten kommen beide Ziele regulär vor. Vorher standen die Einheiten sechsmal später, danach keinmal. Der [Generator](../../../../../../../scripts/generate_laender_physics_stage_views.py) wendet die lokale Anordnung nach der Wiederherstellung der früheren Reihenfolge durch W1 an. Der [Nachfolgebeleg](reference-place-successor.actual.json) hält den Weg zurück zu den sechs ursprünglichen Dateien auf `ca3badd058` fest. Die vorhandenen Belege bis einschließlich Bell bleiben unverändert.

Der Vergleich umfasst **128 Konfigurationen** einschließlich 36 zusammengeführter GK/LK-Profile, einer zusätzlichen Hamburger GK-Lesart und des Fachkatalogs. Nur sechs Zielreihenfolgen ändern sich. Lernorte, Einstiege, Ziele, Vorbereitungen, `after` und der Einheitenbericht bleiben gleich. Es entsteht keine weitere rückwärts angezeigte direkte Voraussetzung. G17 meldet keine Verstöße. Die in W(g) gesicherten Ziel-IDs aller atomaren Physikziele stimmen mit dem Ausgangsstand überein. Beide Projektionen verwenden denselben aktuellen Katalog. Änderungen an Aufgabentexten und Bewertung werden separat geprüft.

Der Vergleich der Ansichten belegt die Kursstruktur. Vier zusätzliche [Chat-Tests](../../math-physics-learning-flow-20261212-phase1-v1/README.md#was-im-backend-geprüft-wurde) prüfen Mecklenburg-Vorpommern und Sachsen-Anhalt in der Sekundarstufe I mit gespeichertem GK und AutoPilot an und aus. Mit dem vorgegebenen Vorwissen sind beide regulären Ziele gleichzeitig wählbar. Die Reihenfolge in der Karte erzwingt keine neue Voraussetzung. Eine zweite Sitzung übernimmt das aktive Ziel und den bisherigen Stand. Nach dem simulierten Erfolg ist nur das bearbeitete Ziel zusätzlich bestanden. Das andere kann im Chat beginnen. Eine Erprobung mit Lernenden steht aus.

## Nachprüfung

Nach der Umordnung wurden alle 38 Vorschläge aus [Anhang C](../../math-physics-learning-flow-20261212-phase1-v1/annex-c/README.md) nochmals geprüft. Gegenüber dem erhaltenen Stand ändert sich genau ein Befund. Die Liste der sechs späteren Platzierungen bei C2 ist jetzt leer. Die Zahl der gemeinsamen Angebote bleibt 50.

Mit installierten App-Abhängigkeiten im Repository-Stamm ausführen. Der [Vergleich](check.mts) rekonstruiert den früheren Stand durch genau eine Rückverschiebung je Datei. Die [nativen Tests](../../../../../../../scripts/test_generate_laender_physics_stage_views.py) prüfen die gesamte Kette der Belege, die Rollen und die erneute Anwendung der Anordnung.

```sh
app/node_modules/.bin/tsx curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261212-physics-v1/c2/check.mts
python3 -B -m unittest discover -s scripts -p test_generate_laender_physics_stage_views.py
python3 -B scripts/generate_laender_physics_stage_views.py --check
```
