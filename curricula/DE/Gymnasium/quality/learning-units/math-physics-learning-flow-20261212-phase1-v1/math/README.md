# D9 · Was eine Tangentensteigung bedeutet

**Der grafische Einstieg wird eigenständig erreichbar.** Wer mittlere Änderungsraten deuten kann (`ae20183e`), kann am Graphen erklären, wie daraus eine momentane Rate wird (`2143e9e8`). Das numerische Verfahren (`b42bdfcc`) baut auf derselben Grundlage auf. Die Person kann mit beiden Zugängen beginnen. Eine einmalige Messung über ein kurzes Intervall ist noch eine mittlere Rate.

## Woran sich das Verständnis zeigt

In [A1](../../math-physics-learning-flow-20261211-v1/fall-a.md) ist der Wasserstand nach drei Minuten 4 cm. In der nächsten Minute steigt er im Mittel um 3 cm pro Minute. Für die Rate genau bei Minute drei bleibt der Punkt $P(3\mid4)$ fest. Links nähern sich die beobachteten Steigungen von 1 über 1,5 an 1,9 an, rechts von 3 über 2,5 an 2,1. Das legt rund 2 cm pro Minute nahe. Für einen **exakten** Wert reichen endlich viele Messungen nicht.

Ein häufiger Fehler besteht darin, einfach irgendein Intervall zu verkürzen. Bei $f(x)=|x|$ hat die Sekante durch die Punkte zu $-h$ und $h$ stets die Steigung null. Hält man den Ursprung fest, haben die Sekanten von links die Steigung $-1$ und von rechts $1$. Am Knick gibt es keine gemeinsame Tangentensteigung. Das Beispiel prüft die Grenze der Argumentation. Die eigentliche Aufgabe verlangt einen glatten Graphen.

Für den Transfer dient eine abgerundete Kuppe. Die lernende Person soll ohne eingezeichnete Geraden begründen, warum die Steigungen von links positiv und von rechts negativ sind und wie sie sich trotzdem derselben Zahl nähern. Wer nur aus dem folgenden Beispiel ableitet, dass die Steigungen immer kleiner werden, scheitert an der rechten Seite der Kuppe.

## Was die Prüfung am ersten Entwurf geändert hat

Die erste unabhängige Lesung bemängelte den fehlenden festen Bezugspunkt. In der bisherigen Zeichnung lag ein Endpunkt der Geraden unter dem Graphen. Damit zeigte die Gerade eine andere mittlere Rate als die des markierten Intervalls. Die neue Erklärung nennt beide Punkte. Die [berechnete Zeichnung](../../../goal-visualization-review/math-tangent-slope-20261212-renderer-v1/drawings.py) zeigt dreimal denselben Maßstab.

![Zwei Sekanten mit festem P und näher rückendem Q. Im dritten Bild liegt die Tangente an P.](../../../goal-visualization-review/math-tangent-slope-20261212-renderer-v1/svg/2143e9e8.svg)

Für die Kontrolle gilt $f(t)=1+t^2/4$. Am festen Punkt mit $t=1$ ergibt der zweite Punkt bei $t=3{,}5$ die Sekantensteigung $1{,}125$, bei $t=2$ die Steigung $0{,}75$. Die Tangente hat die Steigung $0{,}5$. Diese Rechnung gehört zur Bildprüfung. Lernende müssen die Steigungen hier grafisch deuten.

## Was sich im Kurs ändert

Der [Katalogvergleich](catalog-delta.actual.json) hält den früheren und den neuen Wortlaut, das Bild und die Voraussetzung fest. Der [Vergleich der Alternativen](../annex-d/README.md) ergibt genau einen kleineren Wissenskontext. Die numerische Methode entfällt als Pflicht vor `2143e9e8`. Die übrigen 31 Voraussetzungen bleiben. Keine Prüfung verliert dadurch Vorwissen.

In Bayern rückt `2143e9e8` in der Reihenfolge vor `b1dcc191` und `858113c5`. Das betrifft beide Kurse in der stufenübergreifenden Sicht und in der Sekundarstufe II sowie drei Vorbereitungen im Sek-I-Auszug. In den übrigen 95 Mathematiksichten bleiben die Reihenfolgen gleich.

`b1dcc191` und `7e613c02` setzen das numerische Verfahren weiterhin voraus. Damit ist der erste Schritt von Fall A geöffnet. Die Folgeschritte erfordern eine eigene Prüfung. Auch `7156558c` bleibt getrennt. Dessen Prüfung `bc53c4e9` verlangt zusätzlich die Vereinfachung eines Differenzenquotienten. In den Sek-II-Grundkursen von Hessen und Bayern erscheinen beide Ziele regulär. In Berlin erscheint dort nur `2143e9e8`, in der stufenübergreifenden Grundkurssicht kommt `7156558c` als Vorbereitung hinzu.

## Belege

- Das [hessische Kerncurriculum ab Seite 32](../../../../input/HE/upper-secondary/kerncurriculum_gymnasiale_oberstufe-mathematik.pdf#page=32) nennt in E.2 mittlere und lokale Rate sowie den propädeutischen Grenzwert. Die Entscheidung für zwei Einstiege folgt aus der Gegenprobe an der Aufgabe.
- [Zwei unabhängige Lesungen der überarbeiteten Sprachfassungen](../../../goal-description-review/mathematik/rollout-v1/2026-12-12/math-tangent-slope-20261212/dual-summary.json) sowie [Bildprüfung](../../../goal-visualization-review/math-tangent-slope-20261212-renderer-v1/manifest.json) und [Prüfung der Lernzielgrenze und des Kartenbedarfs](../../../goal-evidence/2026-12-12/math-tangent-slope-20261212-AM/independent-review.actual.json).
- Das [Verständnisprofil](../../../goal-evidence/2026-12-12/math-tangent-slope-20261212/current.review.jsonl) umfasst Wasserstand und Höhenprofil. Eine menschliche Prüfung bleibt offen. Alle genannten fachlichen Gegenproben sind KI-Prüfungen. Eine Erprobung mit Lernenden und ein Nachweis der Lernwirkung stehen aus.
