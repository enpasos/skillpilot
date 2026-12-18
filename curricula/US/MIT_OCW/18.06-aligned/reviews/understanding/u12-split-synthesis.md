# U12 · Positive Definitheit prüfen und positiv definite Matrizen bauen

Das frühere Lernziel `567c2eec` verband zwei Leistungen: die positive Definitheit einer gegebenen Matrix entscheiden und sie für eine konstruierte Matrix begründen. Seit dem 18. Dezember 2026 sind das zwei Lernziele. `567c2eec` prüft, `0f09b12e` baut. Beide gehören zur Abschlussaufgabe `77427ccb`, die auch `3a806116` prüft. Ihre Aufgabe und ihre Wertung bleiben unverändert.

| Lernziel | Selbstständige Leistung in den beiden Transferfällen |
|---|---|
| Positive Definitheit prüfen (`567c2eec`) | Aus dem kleinsten Wert einer Form auf der Geraden $y=1$ zwei unbekannte Koeffizienten bestimmen und allgemein begründen, warum dieser Wert über die Definitheit entscheidet. Für den semidefiniten Grenzfall alle Vektoren mit Energie $0$ angeben, für den indefiniten Fall zwei Vektoren mit Werten verschiedener Vorzeichen. Eine dreidimensionale Familie über Hauptminoren oder die Diagonaleinträge nach der Elimination einordnen, als gewichtete Summe von Quadraten schreiben und eine Matrix mit positiver Determinante durch einen Vektor widerlegen. |
| Positiv definite Matrizen bauen (`0f09b12e`) | Für eine Familie $A(t)$ begründen, wann $A(t)^{\mathrm T}A(t)$ positiv definit ist, im Ausnahmefall den Kernvektor finden und entscheiden, welche zusätzliche Messzeile den Kern erfasst. Summen, eine Differenz und die Inverse einer positiv definiten Matrix über $\mathbf{x}^{\mathrm T}M\mathbf{x}$ entscheiden, mit einem Vektor $\mathbf{x}\ne\mathbf{0}$ für jeden Ausfall und dem Beweis über $\mathbf{y}=S^{-1}\mathbf{x}$ für die Inverse. |

[Lesung A](u12-split-review-a.md) · [Lesung B](u12-split-review-b.md) · [Korrekturlesung](u12-split-correction-reading.md) · [Abschließende Lesung der Pivotstellen](cards-and-pivots-correction-reading.md)

## Was die Lesungen fanden und wie es gelöst wurde

Beide Lesungen bestätigten die Aufteilung nicht und fanden dieselben Lücken. Die Korrekturlesung bestätigte `0f09b12e` in Beschreibung, Atomarität und Transferfällen.

- **Widerlegen.** Ein Vektor $\mathbf{x}\ne\mathbf{0}$ mit $\mathbf{x}^{\mathrm T}A\mathbf{x}\le 0$ widerlegt die positive Definitheit. Für positiv semidefinit, aber nicht positiv definit muss zusätzlich $\mathbf{x}^{\mathrm T}A\mathbf{x}\ge0$ für jeden Vektor gezeigt werden, für indefinit braucht es zwei Vektoren mit Werten verschiedener Vorzeichen.
- **Gewichte und Pivots.** Die quadratische Ergänzung liefert eine gewichtete Summe von Quadraten. Ein Gewicht $0$ ist kein Pivot. An dieser Stelle fehlt der Pivot. Das gilt im Lernziel, im Kriterium mit den führenden Hauptminoren, im Erwartungshorizont des dreidimensionalen Falls und auf der Karte `dcb4ddbc`.
- **Vorwissen.** Der Hinweis auf die Hesse-Matrix entfiel. Die gestapelte Matrix wird im Lernziel selbst erklärt, und der Begriff „negativ definit“ wird dort definiert, wo er steht.
- **Summen und Inverse.** Die Summenregel gilt für positiv semidefinite Summanden. Die Inverse wird über $\mathbf{x}^{\mathrm T}S^{-1}\mathbf{x}=\mathbf{y}^{\mathrm T}S\mathbf{y}$ begründet.
- **Transferfälle.** Ein neuer Fall verlangt den Schluss von gemessenen Werten zurück auf die Form, ein zweiter Fall eine Familie mit Grenzfall.

Die Korrekturlesung fand bei `567c2eec` noch drei Fehler: das Kriterium mit den Hauptminoren am singulären Rand, die Zählung der Pivots im Erwartungshorizont und den nicht erklärten Begriff „negativ definit“. Diese Stellen gehören zum ersten Befund der Lesung der Karten, nach dem ein Gewicht $0$ kein Pivot ist. Die Korrekturlesung der Karten las sie deshalb mit und bestätigte alle drei für beide Sprachen (Abschnitt „Correction item 7“). Ihr Gesamtergebnis „not confirmed“ betrifft die Wertung der Aufgabe `fe8293ee` in U3.

## Was eine bestandene Prüfung verlangt

Aufgabe und Wertung von `77427ccb` blieben unverändert. Die Musterlösung nennt am Parameterrand jetzt Diagonaleinträge $1$, $6$ und $0$ und einen fehlenden dritten Pivot. Ohne konkrete gewichtete Zerlegung von $K_2$ oder ohne die Unterscheidung der Nullmengen bleiben höchstens 16,75 von 20 Punkten. Dasselbe gilt ohne konkrete Begründung, dass die beiden Gram-Matrizen keinen gemeinsamen Kern haben. Damit trägt jedes der beiden Lernziele eine Leistung, die für das Bestehen nötig ist. Die Frage zur verschobenen Inversen ist eine Stichprobe mit 0,25 Punkten. Wer sie auslässt, kann 19,75 Punkte erreichen. Belege für die Inverse liefert deshalb die einzelne Antwort. [Bewertung der Aufgaben](../scoring/findings-fix-2026-12-18-correction-reading.md)

## Bilder

`0f09b12e` hat ein eigenes Bild: die Summe zweier Normquadrate als Ellipse, mit den beiden Geraden, auf denen je ein Summand verschwindet. Die erste Bildlesung gab es frei und machte drei Vorschläge zur Klarheit. Die Korrekturlesung gab die überarbeitete Fassung in beiden Sprachen frei. [Bildlesungen](u12-split-visuals.md). `567c2eec` behält sein geprüftes Bild.
