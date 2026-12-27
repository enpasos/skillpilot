# Folgen und Reihen · Wie weit reichen immer kleinere Schritte?

Die [Prüfsummen](assessments.actual.json) verbinden die unveränderte Quelle mit dem Katalogeintrag. Nur `examData.reviewStatus` und `examData.reviewNote` ändern sich bei der Freigabe. Der [Prüfnachweis](review-bindings.actual.json) bindet beide Aufgabenblätter, Lösung, Bewertung, Vorübung und Bericht.

## e5775385 · [Wie weit führt die harmonische Reihe?](../../../assessments/mathematik/harmonic-steps-20261217-v1/author-assessment.json)

`2f4b2db0` · Bestanden ab 10 von 12 Punkten.

Am 17. Dezember 2026 erhielten zwei KI-Prüfer unabhängig voneinander jeweils nur Titel und Aufgabe, einer auf Deutsch, einer auf Englisch. Beide lösten A1, A2 und B vollständig und erreichten je 12 Punkte. Ein dritter KI-Prüfer verglich beide Bewertungsfassungen und bewertete sieben Beispielabgaben. Eine Erprobung mit einer Person steht aus.

**Rückwärtsfrage und Deutung** · A2 verlangt aus der Vorgabe „weiter als 50 Meter“ eine hinreichende Schrittzahl. Dass eine einzelne Marke erreichbar ist, lässt die allgemeine Frage in A1 offen. B verlangt, die Differenz zwischen zwei Entfernungen zu deuten und Mias Schluss zu prüfen. Der Titel nennt die Reihe. Weder Titel noch B verraten die Abschätzung für A.

**Unabhängige Rechnung** · Beide Prüfer fassten die Schritte von $k+1$ bis $2k$ zusammen. Sie bringen mindestens $k/(2k)=1/2$ Meter. Nach $2^r$ Schritten sind es mindestens $1+r/2$ Meter. Für jede Marke $M$ genügt eine positive ganze Zahl $r>2(M-1)$, obwohl die Schrittlängen gegen null gehen. Beide wählten $2^{99}$ Schritte für mindestens 50,5 Meter. Beim blauen Punkt ist der nächste Schritt $4\cdot3^{-m}$ Meter lang. Die Lücke von $6\cdot3^{-m}$ Metern bleibt positiv. Nur der rote Punkt überschreitet jede feste Marke.

Die [Vorübung mit Tönen](../../../materials/mathematik/harmonic-steps.json) übt eine wiederholbare Untergrenze mit Abschnitten von $n+1$ bis $4n$. Der Beweis in A1 sichert das Lernziel `565fcd3f`. B lässt sich direkt am Term lösen und belegt keinen eigenen Abschluss zur geometrischen Reihe.

Am 27. Dezember 2026 kamen in der Vorübung zwei Fragen hinzu: warum gleich lange Abschnitte nichts beweisen und warum die Dauern $1/k^2$ zusammen unter zwei Sekunden bleiben. Die Abschnitte von $n+1$ bis $4n$ blieben. Den Baustein schließt seitdem eine andere Aufgabe ab.

**Kleiner Fehler** · Wer die richtige Schranke $1+99/2$ einmal als 51 ausrechnet, hat die strenge Garantie dennoch hergeleitet. Der Prüfer zog die zulässigen 0,5 Punkte einmal ab. Ein geringerer Abzug ist möglich. Selbst je ein solches Versehen in allen drei Teilen lässt mindestens 10,5 Punkte.

**Fehlende Leistung** · Jeder Teil verlangt eine eigene Begründung. Fehlt eine davon, bleiben höchstens 8 Punkte. Ein gültiger Beleg zählt überall in der Abgabe. Beide Sprachfassungen führen bei den sieben Fällen zu denselben Bestehensentscheidungen.

| Beispielabgabe | A1 | A2 | B | Gesamt |
|---|---:|---:|---:|---:|
| Nur die Divergenz zitiert und den Weg für genau 99 Abschnitte belegt | 0 | 4 | 4 | 8 |
| Für $2^{98}$ Schritte nur mindestens 50 Meter gezeigt | 4 | 0 | 4 | 8 |
| Zusätzlich $1/3+1/4>1/2$ gezeigt, also mehr als 50 Meter | 4 | 4 | 4 | 12 |
| Einmal 51 statt 50,5 ausgerechnet | 4 | 3,5 | 4 | 11,5 |
| Positiven Zuwachs gedeutet und belegt, Mias Schluss ungeprüft gelassen | 4 | 4 | 0 | 8 |
| $H_N\geq\ln(N+1)>50$ für $N=\lceil e^{50}\rceil$ per Integralvergleich begründet, in B die Potenzen verglichen | 4 | 4 | 4 | 12 |
| In A1 auf den vollständigen Beweis beider Aussagen in A2 verwiesen | 4 | 4 | 4 | 12 |
