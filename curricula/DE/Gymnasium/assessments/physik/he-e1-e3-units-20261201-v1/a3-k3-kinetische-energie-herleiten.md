# Abschlussaufgabe: Die Formel der kinetischen Energie herleiten

**Entwurf einer neuen Fassung von K3 für Hessen Physik E.2, Abschnitt „Energie bleibt erhalten“** (`physics-e2-energy`), überarbeitet am 1. Dezember 2026 nach der unabhängigen Prüfung des hessischen Piloten. Die veröffentlichte Prüfungsaufgabe `e0085acf-af64-5c73-8abf-85a5bbfbdaa6` (K3, Quelle `curricula/DE/Gymnasium/quality/learning-units/physics-e2-energy-derivation-20261126-v1/k3/v1/task-and-marking.md`) bleibt unverändert; ihre Ergebnisse gelten weiter. Diese Fassung hat eine eigene Kennung und soll erst bei der Integration als Abschlussaufgabe von „Formel der kinetischen Energie aus der Beschleunigungsarbeit herleiten“ (`2d3f849e-20b1-5b3e-90d0-63d98c6b2b1b`) in U9 an ihre Stelle treten. Sie stellt dieselbe Aufgabe in vier Teilen mit ganzen BE. Die Brücke von der Arbeit zur kinetischen Energie und die algebraische Herleitung tragen je drei BE, die ohne sie nicht erreichbar sind; bei zwölf BE und dem Bestehen ab zehn BE kann keine der beiden fehlen. Sie setzt `2d3f849e` voraus. Alle Formeln stehen in TeX.

## e2-kinetic-energy-derivation-closing

### Aufgabe

Ab 10 von 12 BE ist die Prüfung bestanden.

Ein Körper mit konstanter Masse $m$ wird als Massepunkt betrachtet. In einem Inertialsystem beschleunigt ihn eine konstante resultierende Kraft $F$ aus der Ruhe geradlinig. Nach der Zeit $T > 0$ hat er den Geschwindigkeitsbetrag $V > 0$ und den Weg $\Delta s$ zurückgelegt. Zeige jeden Schritt; eine Zahlenrechnung oder eine schon bekannte Energieformel ersetzt keine Herleitung.

1. Gib die Arbeit der resultierenden Kraft auf dem Weg $\Delta s$ an. Begründe, warum diese Arbeit gleich der kinetischen Energie ist, die der Körper bei $V$ hat. (2 BE)
2. Leite mit Newtons zweitem Axiom und den Bewegungsgesetzen dieser Bewegung aus der Arbeit die Formel für die kinetische Energie bei $V$ her. (4 BE)
3. Begründe den Faktor $\frac{1}{2}$ mit einem beschrifteten Zeit-Geschwindigkeits-Diagramm. Eine eindeutige Beschreibung mit Achsen, Einheiten, Verlauf, Endpunkt und Bedeutung der Fläche ist gleichwertig. (3 BE)
4. Erkläre aus deiner Herleitung, wie die kinetische Energie bei gleicher Masse vom Geschwindigkeitsbetrag abhängt, und gib an, auf das Wievielfache sie bei doppeltem Geschwindigkeitsbetrag steigt. (3 BE)

### Lösung

**Zu 1.** Die resultierende Kraft $F$ zeigt in Bewegungsrichtung, ihre Arbeit auf dem Weg $\Delta s$ ist $W = F \cdot \Delta s$. Arbeit ist Energie, die über die Systemgrenze auf den Körper übertragen wird; weil $F$ die resultierende Kraft ist, wird diese Energie ganz zu Bewegungsenergie des Körpers: $W = \Delta E_\mathrm{kin}$. Beim Start aus der Ruhe ist die kinetische Energie am Anfang null, also ist $E_\mathrm{kin}(V) = W$.

**Zu 2.** Nach Newtons zweitem Axiom gilt $F = m \cdot a$. Die Bewegung ist gleichmäßig beschleunigt und beginnt aus der Ruhe, also $V = a \cdot T$ und damit $F = \frac{m V}{T}$. Der Weg ist die Fläche unter dem Zeit-Geschwindigkeits-Graphen (Teil 3): $\Delta s = \frac{1}{2} V T$. Eingesetzt:

$$
E_\mathrm{kin}(V) = W = F \cdot \Delta s = \frac{m V}{T} \cdot \frac{V T}{2} = \frac{1}{2} m V^2
$$

Die Zeit $T$ kürzt sich heraus. Gleichwertig ist der Weg über $\Delta s = \frac{1}{2} a T^2$ und $V = a T$: $W = m a \cdot \frac{1}{2} a T^2 = \frac{1}{2} m (a T)^2 = \frac{1}{2} m V^2$.

**Zu 3.** Waagerecht steht die Zeit $t$ in $\mathrm s$, senkrecht die Geschwindigkeit $v$ in $\mathrm{m/s}$. Der Graph ist eine Gerade vom Ursprung $(0 \mid 0)$ zum Punkt $(T \mid V)$. Die Fläche unter ihm ist der Weg; sie ist ein Dreieck mit der Grundseite $T$ und der Höhe $V$, also die Hälfte des Rechtecks $T \cdot V$: $\Delta s = \frac{1}{2} V T$. Der Faktor $\frac{1}{2}$ kommt daher, dass der Körper aus der Ruhe startet und erst am Ende die Geschwindigkeit $V$ hat; im Mittel fährt er nur halb so schnell.

**Zu 4.** Bei gleicher Masse ist $E_\mathrm{kin}$ proportional zu $V^2$. In der Herleitung steckt $V$ zweimal: Bei gleicher Beschleunigungsdauer $T$ ist die Kraft $F = \frac{m V}{T}$ proportional zu $V$, und der Weg $\Delta s = \frac{1}{2} V T$ ist ebenfalls proportional zu $V$; ihr Produkt wächst deshalb mit $V^2$. Allgemein gilt $\frac{E_\mathrm{kin}(k V)}{E_\mathrm{kin}(V)} = k^2$. Bei doppeltem Geschwindigkeitsbetrag ist die kinetische Energie viermal so groß.

### Bewertung

Jedes Kriterium zählt 1 BE; eine BE gibt es nur, wenn alle genannten Bestandteile vorliegen. BE werden nur ganz vergeben. Eigene Worte statt der Fachwörter zählen, wenn eindeutig ist, was gemeint ist; gleichwertige Herleitungen und Schreibweisen zählen voll, die Geschwindigkeitsachse darf auch $u$ heißen. Die grafische Begründung bleibt auch bei einem anderen Rechenweg verlangt. Eine bekannte Endformel belegt keine Herleitung: Wer die Formel $E_\mathrm{kin} = \frac{1}{2} m V^2$ nur hinschreibt oder neben die eigene Rechnung stellt, erhält in Teil 2 das vierte Kriterium und in Teil 4 das zweite Kriterium nicht. Eine ausdrücklich beibehaltene Fehlvorstellung, etwa die Arbeit einer beliebigen Einzelkraft statt der resultierenden, eine rechteckige Wegfläche trotz Start aus der Ruhe oder eine lineare Abhängigkeit von $V$, setzt die Kriterien auf null, in denen sie steht; eine ausdrückliche Rücknahme in derselben Bearbeitung hebt sie auf. Eine falsche Einheit am Ergebnis ist ein Formfehler und kostet die BE des Kriteriums, in dem sie steht.

**Sichtbarer Rechenweg.** Ein Wert, der berechnet werden muss, zählt nur, wenn nachvollziehbar ist, wie er entsteht. Das ist der Fall, wenn die verwendete Beziehung mit eingesetzten Werten oder ein Zwischenschritt dasteht, oder wenn der Wert in einem einzigen Rechenschritt aus Werten folgt, die in der Aufgabe oder vorher in der Bearbeitung stehen, und eindeutig ist, aus welchen. Ein Ergebnis, das mehrere Rechenschritte braucht oder aus verschiedenen Werten gebildet sein kann, braucht den Ansatz; ohne ihn erhält es die BE nicht, auch wenn es stimmt. In dieser Aufgabe sind die Werte Terme: Die Herleitung zählt nur, wenn die Umformung bis zu $\frac{1}{2} m V^2$ sichtbar ist.

**Begründungen und Querverweise.** Verlangt ein Kriterium eine Begründung, muss sie bei der Frage des Kriteriums stehen oder an einer anderen Stelle, die erkennbar dieselbe Frage beantwortet; ein ausdrücklicher Verweis wie „mit dem Weg aus Teil 3“ zählt, wenn die Stelle das Verlangte enthält. Arbeit, die nur behauptet und nicht gezeigt wird, zählt nicht. Derselbe Nachweis zählt in einem Kriterium nur einmal.

**Folgefehler.** Ein Rechen- oder Umformungsfehler kostet nur die BE des Kriteriums, in dem er entsteht. Folgefehler kosten keine weiteren Punkte: Wer mit dem falschen Term folgerichtig und mit richtigem Vorgehen weiterarbeitet, erhält die folgenden BE. Ein fachlicher Fehler, etwa ein falsches Gesetz oder eine falsche Flächenbedeutung, ist kein Rechenfehler.

| Schritt | BE | Kriterium |
| --- | ---: | --- |
| 1 | 2 | 1 BE für $W = F \cdot \Delta s$ mit der resultierenden Kraft in Bewegungsrichtung. 1 BE für die Brücke zur kinetischen Energie: Die Arbeit der resultierenden Kraft ist die auf den Körper übertragene Energie, $W = \Delta E_\mathrm{kin}$, und wegen des Starts aus der Ruhe ist $E_\mathrm{kin}(V) = W$; das bloße Nennen von „Arbeit“ und „Energie“ genügt nicht. |
| 2 | 4 | 1 BE für Newtons zweites Axiom und das Bewegungsgesetz derselben Bewegung, etwa $F = m \cdot a$ und $V = a \cdot T$ oder $F = \frac{m V}{T}$. 1 BE für das Einsetzen eines passenden Weggesetzes in die Arbeit, etwa $W = \frac{m V}{T} \cdot \frac{V T}{2}$ oder $W = m a \cdot \frac{1}{2} a T^2$. 1 BE für das sichtbare Eliminieren von $a$ und $T$ bis zu $\frac{1}{2} m V^2$. 1 BE für das Ergebnis als kinetische Energie bei $V$, erreicht durch diese Kette: $E_\mathrm{kin}(V) = \frac{1}{2} m V^2$. |
| 3 | 3 | 1 BE für die Achsen mit Größen und Einheiten, Zeit $t$ in $\mathrm s$ und Geschwindigkeit in $\mathrm{m/s}$. 1 BE für die Gerade von $(0 \mid 0)$ nach $(T \mid V)$ und das Dreieck unter ihr. 1 BE für die Deutung der Dreiecksfläche als Weg $\Delta s = \frac{1}{2} V T$ und des Faktors $\frac{1}{2}$ als halbes Rechteck; $\Delta s = \frac{1}{2} V T$ ohne Bezug auf das Diagramm erhält diese BE nicht. |
| 4 | 3 | 1 BE dafür, dass $E_\mathrm{kin}$ bei gleicher Masse proportional zu $V^2$ ist. 1 BE für die Erklärung aus der Herleitung: Kraft und Weg sind bei gleicher Dauer je proportional zu $V$, oder das Verhältnis $\frac{E_\mathrm{kin}(k V)}{E_\mathrm{kin}(V)} = k^2$ aus der hergeleiteten Formel; eine Begründung mit einer nur bekannten, nicht hergeleiteten Formel erhält diese BE nicht. 1 BE für den Faktor $4$ bei doppeltem Geschwindigkeitsbetrag. |

Erreichbar sind 12 BE. Bestanden ist die Prüfung mit 10 BE.

## e2-kinetic-energy-derivation-closing-en

### English task

A total of 10 out of 12 marks is a pass.

A body of constant mass $m$ is modelled as a particle. In an inertial frame a constant net force $F$ accelerates it from rest in a straight line. After the time $T > 0$ it has the speed $V > 0$ and has travelled the distance $\Delta s$. Show every step; a numerical calculation or an already known energy formula does not replace a derivation.

1. State the work done by the net force over the distance $\Delta s$. Justify why this work equals the kinetic energy the body has at $V$. (2 marks)
2. Use Newton's second law and the equations of motion of this motion to derive from the work the formula for the kinetic energy at $V$. (4 marks)
3. Justify the factor $\frac{1}{2}$ with a labelled time-velocity graph. An unambiguous description with axes, units, line, end point and meaning of the area is equivalent. (3 marks)
4. Use your derivation to explain how the kinetic energy depends on the speed at fixed mass, and state by what factor it grows when the speed doubles. (3 marks)

### English solution

**1.** The net force $F$ points in the direction of motion; its work over the distance $\Delta s$ is $W = F \cdot \Delta s$. Work is energy transferred to the body across the system boundary; because $F$ is the net force, all of this energy becomes energy of motion of the body: $W = \Delta E_\mathrm{kin}$. Starting from rest, the kinetic energy is zero at the beginning, so $E_\mathrm{kin}(V) = W$.

**2.** Newton's second law gives $F = m \cdot a$. The motion is uniformly accelerated from rest, so $V = a \cdot T$ and hence $F = \frac{m V}{T}$. The distance is the area under the time-velocity graph (part 3): $\Delta s = \frac{1}{2} V T$. Substituting:

$$
E_\mathrm{kin}(V) = W = F \cdot \Delta s = \frac{m V}{T} \cdot \frac{V T}{2} = \frac{1}{2} m V^2
$$

The time $T$ cancels. The route via $\Delta s = \frac{1}{2} a T^2$ and $V = a T$ is equivalent: $W = m a \cdot \frac{1}{2} a T^2 = \frac{1}{2} m (a T)^2 = \frac{1}{2} m V^2$.

**3.** Time $t$ in $\mathrm s$ is on the horizontal axis, velocity $v$ in $\mathrm{m/s}$ on the vertical axis. The graph is a straight line from the origin $(0 \mid 0)$ to the point $(T \mid V)$. The area under it is the distance; it is a triangle with base $T$ and height $V$, so half of the rectangle $T \cdot V$: $\Delta s = \frac{1}{2} V T$. The factor $\frac{1}{2}$ arises because the body starts from rest and reaches the speed $V$ only at the end; on average it moves only half as fast.

**4.** At fixed mass $E_\mathrm{kin}$ is proportional to $V^2$. The derivation contains $V$ twice: for the same duration $T$ of the acceleration, the force $F = \frac{m V}{T}$ is proportional to $V$, and so is the distance $\Delta s = \frac{1}{2} V T$; their product therefore grows with $V^2$. In general $\frac{E_\mathrm{kin}(k V)}{E_\mathrm{kin}(V)} = k^2$. At double the speed the kinetic energy is four times as large.

### English scoring

Each criterion earns 1 mark; a mark is given only if all its named components are present. Only whole marks are awarded. Own words instead of technical terms count when the meaning is clear; equivalent derivations and notations count in full, and the velocity axis may also be called $u$. The graphical justification remains required with another calculation route. A known final formula does not establish a derivation: whoever only writes down the formula $E_\mathrm{kin} = \frac{1}{2} m V^2$, or places it beside the own calculation, does not earn the fourth criterion of part 2 and the second criterion of part 4. An explicitly maintained misconception, such as the work of any single force instead of the net force, a rectangular distance area despite starting from rest, or a linear dependence on $V$, sets the criteria in which it stands to zero; an explicit retraction in the same response resolves it. A wrong unit on the result is a formal slip and costs the mark of the criterion in which it stands.

**Visible working.** A value that has to be calculated counts only if it is traceable how it arises. That is the case when the relation used with the values inserted, or an intermediate step, is written down, or when the value follows in a single calculation step from values that stand in the task or earlier in the work and it is unambiguous which ones. A result that needs several calculation steps, or could be formed from different values, needs the working; without it, it does not earn the mark, even if it is correct. In this task the values are terms: the derivation counts only if the rearrangement up to $\frac{1}{2} m V^2$ is visible.

**Reasons and cross references.** If a criterion asks for a reason, it must stand at the question of the criterion or at another place that recognisably answers the same question; an explicit reference such as "with the distance from part 3" counts if that place contains what is asked. Work that is only claimed and not shown does not count. The same evidence counts only once within a criterion.

**Follow-on errors.** A calculation or rearrangement slip costs only the mark of the criterion in which it arises. Follow-on errors cost no further marks: a learner who continues consistently and with a correct method from the wrong term earns the following marks. An error of physics, such as a wrong law or a wrong meaning of an area, is not a slip.

| Step | Marks | Criterion |
| --- | ---: | --- |
| 1 | 2 | 1 mark for $W = F \cdot \Delta s$ with the net force in the direction of motion. 1 mark for the bridge to the kinetic energy: the work of the net force is the energy transferred to the body, $W = \Delta E_\mathrm{kin}$, and starting from rest $E_\mathrm{kin}(V) = W$; merely naming "work" and "energy" is not enough. |
| 2 | 4 | 1 mark for Newton's second law and the equation of motion of the same motion, such as $F = m \cdot a$ and $V = a \cdot T$ or $F = \frac{m V}{T}$. 1 mark for substituting a suitable distance law into the work, such as $W = \frac{m V}{T} \cdot \frac{V T}{2}$ or $W = m a \cdot \frac{1}{2} a T^2$. 1 mark for visibly eliminating $a$ and $T$ down to $\frac{1}{2} m V^2$. 1 mark for the result as the kinetic energy at $V$, reached through this chain: $E_\mathrm{kin}(V) = \frac{1}{2} m V^2$. |
| 3 | 3 | 1 mark for the axes with quantities and units, time $t$ in $\mathrm s$ and velocity in $\mathrm{m/s}$. 1 mark for the straight line from $(0 \mid 0)$ to $(T \mid V)$ and the triangle under it. 1 mark for interpreting the triangle's area as the distance $\Delta s = \frac{1}{2} V T$ and the factor $\frac{1}{2}$ as half of the rectangle; $\Delta s = \frac{1}{2} V T$ without reference to the graph does not earn this mark. |
| 4 | 3 | 1 mark for $E_\mathrm{kin}$ being proportional to $V^2$ at fixed mass. 1 mark for the explanation from the derivation: force and distance are each proportional to $V$ for the same duration, or the ratio $\frac{E_\mathrm{kin}(k V)}{E_\mathrm{kin}(V)} = k^2$ from the derived formula; a reason based on a formula that is only known, not derived, does not earn this mark. 1 mark for the factor $4$ when the speed doubles. |

There are 12 marks available. A total of 10 marks is a pass.
