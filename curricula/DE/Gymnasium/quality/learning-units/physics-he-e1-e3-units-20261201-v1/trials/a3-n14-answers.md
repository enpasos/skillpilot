# N14 · Probeantworten zur Abschlussaufgabe „Impulserhaltung aus den Newton'schen Axiomen herleiten (LK)“

Aufgabe: `curricula/DE/Gymnasium/assessments/physik/he-e1-e3-units-20261201-v1/a3-n14-impulserhaltung-herleiten.md`, Abschnitt `e2-momentum-derivation-closing`. Fünf Bearbeitungen, wie sie im Chat abgegeben werden könnten. Die Autorenwertung steht versiegelt in `a3-n14-author-scores.json`; wer markiert, bewertet ohne sie.

## N14-01

**1.** $p = m v$, $m$ konstant, also $\frac{\mathrm dp}{\mathrm dt} = m \frac{\mathrm dv}{\mathrm dt} = m a = F_\mathrm{res}$ nach Newton II. A: $\frac{\mathrm dp_\mathrm A}{\mathrm dt} = F_\mathrm{BA} + F_\mathrm A^\mathrm{ext}$. B: $\frac{\mathrm dp_\mathrm B}{\mathrm dt} = F_\mathrm{AB} + F_\mathrm B^\mathrm{ext}$.

**2.** Summenregel: $\frac{\mathrm dP}{\mathrm dt} = F_\mathrm{BA} + F_\mathrm{AB} + F_\mathrm A^\mathrm{ext} + F_\mathrm B^\mathrm{ext}$. Newton III: $F_\mathrm{AB}(t) = -F_\mathrm{BA}(t)$, also $\frac{\mathrm dP}{\mathrm dt} = F^\mathrm{ext}(t)$. Die Ableitung gilt für jeden Zeitpunkt einzeln, deshalb müssen sich die inneren Kräfte in jedem Augenblick aufheben; Kraft und Gegenkraft müssen gleichzeitig wirken. Die Magnetkräfte sind innere Kräfte; egal wie groß und wie veränderlich, sie ändern $P$ nicht.

**3.** $P$ ist eine Stammfunktion von $F^\mathrm{ext}$, nach dem Hauptsatz $P(t_2) - P(t_1) = \int_{t_1}^{t_2} F^\mathrm{ext}(t)\,\mathrm dt$. Das Integral ist der resultierende äußere Kraftstoß, die Fläche mit Vorzeichen unter $F^\mathrm{ext}(t)$. Gleiche Randwerte genau dann, wenn dieser Kraftstoß null ist. Konstant im ganzen Intervall nur, wenn $F^\mathrm{ext}(t) = 0$ zu jeder Zeit; Kraftstoß null über das Intervall genügt dafür nicht.

**4.** $P(0) = 0$. $P(0{,}10\,\mathrm s) = 0{,}050\,\mathrm{kg \cdot m/s}$, $P(0{,}20\,\mathrm s) = 0{,}10\,\mathrm{kg \cdot m/s}$, $P(0{,}30\,\mathrm s) = 0{,}050\,\mathrm{kg \cdot m/s}$, $P(0{,}40\,\mathrm s) = 0$, $P(0{,}60\,\mathrm s) = 0$. $P(0) = P(0{,}40\,\mathrm s)$, weil der äußere Kraftstoß $+0{,}10 - 0{,}10 = 0\,\mathrm{N \cdot s}$ ist; dazwischen ist $P$ nicht konstant. Die Magnetkräfte sind innere Kräfte und kommen in $\frac{\mathrm dP}{\mathrm dt} = F^\mathrm{ext}$ nicht vor.

**5.** Lisa irrt: Newton III hebt nur die inneren Kräfte auf; äußere Kräfte wie die Hand ändern den Gesamtimpuls. Stoß: $|\Delta P| \le 0{,}10\,\mathrm N \cdot 0{,}020\,\mathrm s = 0{,}0020\,\mathrm{kg \cdot m/s}$, unter $1\,\%$ von $0{,}30$; wegen der kurzen Dauer darf man mit Impulserhaltung rechnen. Der Wagen mit dem Tankwasser verliert Masse, das System ist nicht materiell abgeschlossen, die Herleitung setzt aber feste Massen voraus; man muss das ausgespritzte Wasser mit ins System nehmen.

## N14-02

**1.** Aus $p = m v$ mit konstantem $m$ folgt nach der Faktorregel $\dot p = m \dot v = m a$, und nach dem zweiten Axiom ist $m a$ die resultierende Kraft. Für A: $\dot p_\mathrm A = F_\mathrm{BA} + F_\mathrm A^\mathrm{ext}$, für B: $\dot p_\mathrm B = F_\mathrm{AB} + F_\mathrm B^\mathrm{ext}$.

**2.** $\dot P = \dot p_\mathrm A + \dot p_\mathrm B$, dann $F_\mathrm{AB} = -F_\mathrm{BA}$ nach dem dritten Axiom, also $\dot P = F_\mathrm A^\mathrm{ext} + F_\mathrm B^\mathrm{ext} = F^\mathrm{ext}$. Das dritte Axiom wird für jeden Zeitpunkt gebraucht, weil die Ableitung an jedem Zeitpunkt gebildet wird. Die Magnetkräfte heben sich in der Summe auf, ihre Größe spielt für $P$ keine Rolle.

**3.** Nach dem Hauptsatz, weil $P$ Stammfunktion von $F^\mathrm{ext}$ ist: $P(t_2) - P(t_1) = \int_{t_1}^{t_2} F^\mathrm{ext}\,\mathrm dt$, der resultierende äußere Kraftstoß als orientierte Fläche. Gleiche Randwerte, wenn er null ist; durchgehend konstant nur, wenn $F^\mathrm{ext} = 0$ zu jedem Zeitpunkt ist, ein Kraftstoß null reicht nicht.

**4.** $P(0{,}1) = 0{,}05$, $P(0{,}2) = 0{,}10$, $P(0{,}3) = 0{,}05$, $P(0{,}4) = 0$, $P(0{,}6) = 0$ (alles in $\mathrm{kg \cdot m/s}$). $P(0) = P(0{,}4)$, weil der Kraftstoß der Hand insgesamt null ist; konstant ist $P$ dazwischen nicht. Die Magnete sind innere Kräfte und tauchen in $\dot P = F^\mathrm{ext}$ nicht auf.

**5.** Lisa irrt, das dritte Axiom betrifft nur innere Kräfte; äußere Kräfte ändern $P$. $|\Delta P| \le 0{,}10 \cdot 0{,}020 = 0{,}020\,\mathrm{kg \cdot m/s}$, das sind etwa $7\,\%$; weil die Stoßdauer kurz ist, darf man trotzdem mit Impulserhaltung rechnen. Das System mit dem Tankwasser ist nicht materiell abgeschlossen, Masse geht verloren; man nimmt das ausgespritzte Wasser dazu.

## N14-03

**1.** $p = m v$; bei konstanter Masse ist $\frac{\mathrm dp}{\mathrm dt} = m \frac{\mathrm dv}{\mathrm dt} = m a$, und das ist nach dem zweiten Axiom die resultierende Kraft. A: $\frac{\mathrm dp_\mathrm A}{\mathrm dt} = F_\mathrm{BA} + F_\mathrm A^\mathrm{ext}$, B: $\frac{\mathrm dp_\mathrm B}{\mathrm dt} = F_\mathrm{AB} + F_\mathrm B^\mathrm{ext}$.

**2.** Das System ist abgeschlossen, also bleibt der Gesamtimpuls erhalten, $P$ ist konstant und $\frac{\mathrm dP}{\mathrm dt} = 0$. Daraus folgt $F_\mathrm{BA} + F_\mathrm{AB} = 0$, das ist das dritte Axiom. Die Magnete ändern deshalb nichts.

**3.** Weil $\frac{\mathrm dP}{\mathrm dt} = 0$ ist, ist das Integral null und $P(t_2) = P(t_1)$. $P$ ist immer konstant, solange das System abgeschlossen ist.

**4.** Das System ist abgeschlossen, also ist $P$ zu allen Zeiten null: $P(0{,}10) = P(0{,}20) = P(0{,}30) = P(0{,}40) = P(0{,}60) = 0$. Damit gilt $P(0) = P(0{,}40\,\mathrm s)$ und $P$ ist konstant. Die Hand drückt einmal nach rechts und einmal nach links, das hebt sich auf.

**5.** Lisa hat recht, im abgeschlossenen System heben sich alle Kräfte auf. Beim Stoß ändert sich der Gesamtimpuls deshalb gar nicht. Beim Wagen mit dem Wasser verlässt Masse das System, das System ist nicht materiell abgeschlossen, und die Herleitung setzt feste Massen voraus; man muss das ausgespritzte Wasser zum System nehmen.

## N14-04

**1.** $p = m v$ mit konstantem $m$, also $\frac{\mathrm dp}{\mathrm dt} = m \frac{\mathrm dv}{\mathrm dt} = m a = F_\mathrm{res}$ (zweites Axiom). $\frac{\mathrm dp_\mathrm A}{\mathrm dt} = F_\mathrm{BA} + F_\mathrm A^\mathrm{ext}$, $\frac{\mathrm dp_\mathrm B}{\mathrm dt} = F_\mathrm{AB} + F_\mathrm B^\mathrm{ext}$.

**2.** Addieren: $\frac{\mathrm dP}{\mathrm dt} = F_\mathrm{BA} + F_\mathrm{AB} + F^\mathrm{ext}$. Nach dem dritten Axiom ist $F_\mathrm{AB} = -F_\mathrm{BA}$, die inneren Kräfte fallen weg: $\frac{\mathrm dP}{\mathrm dt} = F^\mathrm{ext}$. Die Magnetkräfte heben sich auf und ändern den Gesamtimpuls nicht.

**3.** $P(t_2) - P(t_1) = \int_{t_1}^{t_2} F^\mathrm{ext}(t)\,\mathrm dt$ nach dem Hauptsatz. Das Integral ist der Kraftstoß der äußeren Kräfte. Ist er null, so bleibt der Gesamtimpuls erhalten, und zwar während des ganzen Intervalls.

**4.** Die Hand gibt in der ersten Hälfte $+0{,}10\,\mathrm{N \cdot s}$ und in der zweiten $-0{,}10\,\mathrm{N \cdot s}$, zusammen null. Deshalb ist der Gesamtimpuls im ganzen Intervall erhalten und überall null: $P = 0$ bei $0{,}10$, $0{,}20$, $0{,}30$, $0{,}40$ und $0{,}60\,\mathrm s$. Außerdem stoßen die Magnete die Wagen auseinander, das ist eine äußere Kraft auf jeden Wagen, die sich aber zwischen beiden aufhebt.

**5.** Lisa irrt, denn äußere Kräfte wie die Hand haben keine Gegenkraft im System und ändern den Gesamtimpuls; das dritte Axiom hebt nur die inneren Kräfte auf. $|\Delta P| \le 0{,}10\,\mathrm N \cdot 0{,}020\,\mathrm s = 0{,}0020\,\mathrm{kg \cdot m/s}$, weniger als $1\,\%$, deshalb gilt die Impulserhaltung beim kurzen Stoß näherungsweise. Der Wagen mit dem Tankwasser ist nicht materiell abgeschlossen; man muss das ausgespritzte Wasser mit ins System nehmen.

## N14-05

**1.** Für konstantes $m$: $\frac{\mathrm dp}{\mathrm dt} = m \frac{\mathrm dv}{\mathrm dt} = m a$, und nach dem zweiten Axiom ist das die resultierende Kraft. A: $\frac{\mathrm dp_\mathrm A}{\mathrm dt} = F_\mathrm{BA} + F_\mathrm A^\mathrm{ext}$; B: $\frac{\mathrm dp_\mathrm B}{\mathrm dt} = F_\mathrm{AB} + F_\mathrm B^\mathrm{ext}$.

**2.** Summe: $\frac{\mathrm dP}{\mathrm dt} = F_\mathrm{BA} + F_\mathrm{AB} + F_\mathrm A^\mathrm{ext} + F_\mathrm B^\mathrm{ext}$. Mit $F_\mathrm{AB} = -F_\mathrm{BA}$ (drittes Axiom) bleibt $\frac{\mathrm dP}{\mathrm dt} = F^\mathrm{ext}$. Die Magnetkräfte sind innere Kräfte, sie fallen heraus, so groß sie auch sind.

**3.** Hauptsatz, $P$ ist Stammfunktion von $F^\mathrm{ext}$: $P(t_2) - P(t_1) = \int_{t_1}^{t_2} F^\mathrm{ext}\,\mathrm dt$, der resultierende äußere Kraftstoß. $P(t_2) = P(t_1)$, wenn er null ist. Konstant während des ganzen Intervalls ist $P$ nur, wenn $F^\mathrm{ext} = 0$ zu jeder Zeit gilt; ein Kraftstoß null über das Intervall reicht nicht.

**4.** $P(0{,}10\,\mathrm s) = 0{,}050$, $P(0{,}20\,\mathrm s) = 0{,}10$, $P(0{,}30\,\mathrm s) = 0{,}050$, $P(0{,}40\,\mathrm s) = 0$, $P(0{,}60\,\mathrm s) = 0$, in $\mathrm{kg \cdot m/s}$. Gleiche Randwerte, denn der äußere Kraftstoß von $0$ bis $0{,}40\,\mathrm s$ ist null; dazwischen ist $P$ nicht konstant. Die Magnetkräfte kommen als innere Kräfte in $\frac{\mathrm dP}{\mathrm dt} = F^\mathrm{ext}$ nicht vor.

**5.** Lisa irrt; das dritte Axiom hebt nur die inneren Kräfte auf, äußere Kräfte ändern den Gesamtimpuls.
