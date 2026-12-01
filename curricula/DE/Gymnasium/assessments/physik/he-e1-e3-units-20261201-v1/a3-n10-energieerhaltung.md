# Abschlussaufgabe: Mechanische Energie, Energieerhaltung und Reibungsenergie

**Entwurf N10 für Hessen Physik E.2, Abschnitt „Energie bleibt erhalten“** (`physics-e2-energy`), Slice A3 vom 1. Dezember 2026. Die Aufgabe deckt „Mechanische Energie“ (`94784e0a-7ddc-48be-91fb-dc82b78eb322`), „Energieerhaltung“ (`91c49019-ea51-4ce5-a919-c91c45b25e83`) und „Reibungsenergie“ (`253a71d2-e751-4c63-acbe-238b71463cd8`). Sie setzt „Reibungsenergie“, „Kinetische Energie“ (`7eeff2de-6015-49a6-a96e-a488d886dc9f`) und „Potenzielle Energie (Lageenergie)“ (`6affc2ea-ecd2-4fcd-8877-3ffa15b0425b`) voraus; die beiden Energieformeln liegen nicht in der Hülle der drei gedeckten Ziele. Sie beantwortet die Einstiegsfrage des Abschnitts. Alle Daten stehen in der Aufgabe.

## e2-energy-conservation-closing

### Aufgabe

Ab 17 von 20 BE ist die Prüfung bestanden.

Begründe jede Antwort und nenne bei jeder Energiebilanz das System, das du betrachtest. Ein Taschenrechner ist zulässig. Rechne mit $g = 9{,}81\,\mathrm{N/kg}$.

**Eine Fahrt mit der Achterbahn.** Ein besetzter Achterbahnwagen hat die Masse $500\,\mathrm{kg}$. Er rollt ohne Antrieb über die Strecke: vom Startpunkt S oben auf der ersten Kuppe hinab zum Talpunkt T, dann hinauf über den Hügel K und schließlich durch eine waagerechte Bremsstrecke in der Höhe von T. Lichtschranken haben auf einer Fahrt folgende Werte gemessen; die Höhen sind über dem Talpunkt T angegeben.

| Punkt | Höhe über T | gemessene Geschwindigkeit |
| --- | ---: | ---: |
| Startpunkt S | $30{,}0\,\mathrm m$ | $2{,}0\,\mathrm{m/s}$ |
| Talpunkt T | $0\,\mathrm m$ | $23{,}0\,\mathrm{m/s}$ |
| Hügel K | $18{,}0\,\mathrm m$ | $12{,}8\,\mathrm{m/s}$ |

Die Kraft der Schienen auf den Wagen steht überall senkrecht zur Fahrtrichtung, abgesehen von der Reibung.

1. Betrachte das System Erde–Wagen mit T als Bezugshöhe. Bestimme aus den Messwerten die mechanische Energie des Systems in S, in T und in K und beschreibe, wie sie sich längs der Fahrt ändert. (3 BE)
2. Ben sagt: „In S hat der Wagen die wenigste Energie, denn dort ist er am langsamsten.“ Beurteile Bens Aussage. Lege die Bezugshöhe nun in die Höhe des Hügels K. Gib die mechanische Energie in S, T und K für diese Wahl an und erkläre, warum sich die Abnahme der mechanischen Energie von S nach T dabei nicht ändert. Beschreibe, welche Energieform von S nach T und welche von T nach K abnimmt und welche jeweils zunimmt. (3 BE)
3. Ein Modell der Bahn vernachlässigt Reibung und Luftwiderstand. Formuliere den Energieerhaltungssatz mit seiner Bedingung und begründe, warum das System Erde–Wagen in diesem Modell die Bedingung erfüllt. Bestimme mit dem Modell die Geschwindigkeit in T. Begründe, warum sie nicht von der Masse des Wagens abhängt. (4 BE)
4. Bestimme mit dem Modell, wie hoch über T der Startpunkt liegen müsste, damit ein Wagen, der dort mit $2{,}0\,\mathrm{m/s}$ startet, den Hügel K mit $10{,}0\,\mathrm{m/s}$ überquert. Begründe, warum ein Wagen, der in S mit $2{,}0\,\mathrm{m/s}$ startet, im Modell keinen Punkt erreichen kann, der höher als etwa $30{,}2\,\mathrm m$ über T liegt. (3 BE)
5. Vergleiche die Messung mit dem Modell. Bestimme die Reibungsenergie auf dem Weg von S nach T und erkläre, was mit diesem Teil der Energie geschehen ist und an welchen Körpern man das bemerken könnte. Gib ein System an, für das die Energie trotz Reibung erhalten bleibt, und stelle für dieses System die Bilanz von S nach T auf. Bestimme, wie groß die Reibungsenergie auf dem Weg von T nach K höchstens sein dürfte, damit ein Wagen, der T mit $23{,}0\,\mathrm{m/s}$ durchfährt, den Hügel K noch erreicht. (4 BE)
6. In der Bremsstrecke wird der Wagen von $20{,}0\,\mathrm{m/s}$ bis zum Stillstand abgebremst. Bestimme die Reibungsenergie in der Bremsstrecke. Eine Besucherin sagt: „Die Bremse vernichtet diese Energie.“ Beurteile ihre Aussage. Auf einer anderen Fahrt wird in T wieder $23{,}0\,\mathrm{m/s}$ gemessen, in K aber $13{,}5\,\mathrm{m/s}$. Entscheide, ob diese beiden Messwerte zu einer Fahrt ohne Antrieb passen können. (3 BE)

### Lösung

**Zu 1.** Mit $E_\mathrm{kin} = \frac{1}{2} m v^2$ und $E_\mathrm{pot} = m \cdot g \cdot h$ ergibt sich:

| Punkt | $E_\mathrm{kin}$ | $E_\mathrm{pot}$ | $E_\mathrm{mech}$ |
| --- | ---: | ---: | ---: |
| S | $1{,}0\,\mathrm{kJ}$ | $147{,}2\,\mathrm{kJ}$ | $148{,}2\,\mathrm{kJ}$ |
| T | $132{,}3\,\mathrm{kJ}$ | $0$ | $132{,}3\,\mathrm{kJ}$ |
| K | $41{,}0\,\mathrm{kJ}$ | $88{,}3\,\mathrm{kJ}$ | $129{,}3\,\mathrm{kJ}$ |

Die mechanische Energie ist die Summe aus kinetischer und potenzieller Energie, $E_\mathrm{mech} = E_\mathrm{kin} + E_\mathrm{pot}$. Sie nimmt längs der Fahrt ab: von S nach T um $15{,}9\,\mathrm{kJ}$, von T nach K um $3{,}0\,\mathrm{kJ}$.

**Zu 2.** Ben irrt. In S ist die kinetische Energie zwar am kleinsten, die potenzielle Energie aber am größten. Maßgeblich ist die Summe: Die mechanische Energie ist in S mit $148{,}2\,\mathrm{kJ}$ am größten. Mit K als Bezugshöhe verringert sich jede potenzielle Energie um $m \cdot g \cdot 18{,}0\,\mathrm m \approx 88{,}3\,\mathrm{kJ}$; in T wird sie negativ. Die mechanische Energie beträgt dann in S etwa $59{,}9\,\mathrm{kJ}$, in T etwa $44{,}0\,\mathrm{kJ}$ und in K etwa $41{,}0\,\mathrm{kJ}$. Alle Werte verschieben sich um denselben Betrag, deshalb bleiben die Differenzen gleich: Von S nach T nimmt die mechanische Energie weiter um $15{,}9\,\mathrm{kJ}$ ab. Von S nach T nimmt die potenzielle Energie ab und die kinetische zu; von T nach K nimmt die kinetische Energie ab und die potenzielle zu.

**Zu 3.** Wird über die Grenze eines Systems keine Energie übertragen, so bleibt seine Gesamtenergie konstant. Im Modell gibt es keine Reibung und keinen Luftwiderstand. Die Schienen üben nur eine Kraft senkrecht zur Fahrtrichtung aus und verrichten deshalb keine Arbeit, ein Antrieb fehlt. Über die Grenze des Systems Erde–Wagen wird also keine Energie übertragen, und außer kinetischer und potenzieller Energie kommt keine Energieform vor. Die mechanische Energie bleibt konstant: $\frac{1}{2} m v_\mathrm S^2 + m \cdot g \cdot h_\mathrm S = \frac{1}{2} m v_\mathrm T^2$. Daraus folgt $v_\mathrm T^2 = v_\mathrm S^2 + 2 g h_\mathrm S = 4{,}0\,\mathrm{m^2/s^2} + 588{,}6\,\mathrm{m^2/s^2} = 592{,}6\,\mathrm{m^2/s^2}$, also $v_\mathrm T \approx 24{,}3\,\mathrm{m/s}$. Jeder Term der Bilanz enthält den Faktor $m$; teilt man durch $m$, fällt die Masse heraus. Ein leerer und ein voll besetzter Wagen sind im Modell in T gleich schnell.

**Zu 4.** Im Modell gilt $\frac{1}{2} v_\mathrm S^2 + g h_\mathrm S = \frac{1}{2} v_\mathrm K^2 + g h_\mathrm K$, also $h_\mathrm S = h_\mathrm K + \frac{v_\mathrm K^2 - v_\mathrm S^2}{2 g} = 18{,}0\,\mathrm m + \frac{100\,\mathrm{m^2/s^2} - 4{,}0\,\mathrm{m^2/s^2}}{19{,}62\,\mathrm{m/s^2}} \approx 22{,}9\,\mathrm m$. Die kinetische Energie kann nicht negativ werden. Die potenzielle Energie kann deshalb höchstens so groß werden wie die gesamte mechanische Energie, $m \cdot g \cdot h_\mathrm{max} = \frac{1}{2} m v_\mathrm S^2 + m \cdot g \cdot h_\mathrm S$, also $h_\mathrm{max} = 30{,}0\,\mathrm m + \frac{4{,}0\,\mathrm{m^2/s^2}}{19{,}62\,\mathrm{m/s^2}} \approx 30{,}2\,\mathrm m$. Ein höherer Punkt ist im Modell nicht erreichbar.

**Zu 5.** Gemessen wurde in T $23{,}0\,\mathrm{m/s}$ statt $24{,}3\,\mathrm{m/s}$. Die mechanische Energie hat von S nach T um $148{,}2\,\mathrm{kJ} - 132{,}3\,\mathrm{kJ} = 15{,}9\,\mathrm{kJ}$ abgenommen; das ist die Reibungsenergie auf diesem Weg. Durch Reibung an Rädern, Achsen und Schienen und durch den Luftwiderstand wurde dieser Teil der mechanischen Energie in innere Energie der beteiligten Körper umgewandelt. Man bemerkt es daran, dass Räder, Achsen, Schienen und die vorbeiströmende Luft ein wenig wärmer werden; ein Teil zeigt sich auch als Geräusch. Für das System aus Erde, Wagen, Schienen und umgebender Luft wird keine Energie über die Grenze übertragen, seine Gesamtenergie bleibt erhalten. Bilanz von S nach T: $E_\mathrm{mech}(\mathrm S) = E_\mathrm{mech}(\mathrm T) + E_\mathrm R$, also $148{,}2\,\mathrm{kJ} = 132{,}3\,\mathrm{kJ} + 15{,}9\,\mathrm{kJ}$; die mechanische Energie nimmt um $15{,}9\,\mathrm{kJ}$ ab, die innere Energie um denselben Betrag zu. Damit der Wagen K erreicht, muss dort noch mindestens die potenzielle Energie $88{,}3\,\mathrm{kJ}$ vorhanden sein, die kinetische Energie darf höchstens auf null sinken. Die Reibungsenergie von T nach K darf deshalb höchstens $132{,}3\,\mathrm{kJ} - 88{,}3\,\mathrm{kJ} = 44{,}0\,\mathrm{kJ}$ betragen.

**Zu 6.** In der waagerechten Bremsstrecke ändert sich die potenzielle Energie nicht. Die gesamte kinetische Energie $\frac{1}{2} \cdot 500\,\mathrm{kg} \cdot (20{,}0\,\mathrm{m/s})^2 = 100\,\mathrm{kJ}$ wird zu Reibungsenergie, also in innere Energie von Bremsen, Schienen und Luft umgewandelt. Die Besucherin irrt: Energie wird nicht vernichtet. Im System aus Erde, Wagen, Bremsen, Schienen und Luft bleibt die Gesamtenergie erhalten; nur die mechanische Energie nimmt um $100\,\mathrm{kJ}$ ab, und Bremsen und Schienen werden wärmer. Mit $13{,}5\,\mathrm{m/s}$ in K wäre $E_\mathrm{mech}(\mathrm K) = \frac{1}{2} \cdot 500\,\mathrm{kg} \cdot (13{,}5\,\mathrm{m/s})^2 + 88{,}3\,\mathrm{kJ} \approx 45{,}6\,\mathrm{kJ} + 88{,}3\,\mathrm{kJ} = 133{,}9\,\mathrm{kJ}$, mehr als die $132{,}3\,\mathrm{kJ}$ in T. Ohne Antrieb wird dem System keine Energie zugeführt, und Reibung kann die mechanische Energie nur verkleinern. Die beiden Messwerte passen nicht zu einer Fahrt ohne Antrieb; mindestens einer ist falsch.

### Bewertung

Eigene Worte statt der Fachwörter zählen, wenn eindeutig ist, was gemeint ist. Eine fehlende Einheit bei einem Zwischenergebnis und eine sinnvolle Rundung kosten nichts; Werte in $\mathrm J$ statt $\mathrm{kJ}$ sind gleichwertig. Ein Rechenfehler kostet in einem Teil höchstens 1 BE, einmal an seinem Ursprung; Schlüsse, die mit dem falschen Wert folgerichtig weitergeführt werden, kosten nichts mehr. Eine Antwort, nach der bei Reibung Energie verloren geht oder vernichtet wird, erhält im betroffenen Kriterium keine BE, auch wenn der Zahlenwert stimmt. Ein Zahlenwert der Reibungsenergie ohne die Deutung als umgewandelten Teil der mechanischen Energie erhält keine BE. Die Werte der kinetischen und der potenziellen Energie allein tragen in Teil 1 keine BE; sie werden über die mechanische Energie bewertet. Sichtbare Nachweise zählen auch dann, wenn sie unter einem anderen Teil stehen; derselbe Nachweis zählt in einem Kriterium nur einmal. BE werden nur ganz vergeben.

| Schritt | BE | Kriterium |
| --- | ---: | --- |
| 1 | 3 | 1 BE für etwa $148{,}2\,\mathrm{kJ}$ in S als Summe aus kinetischer und potenzieller Energie. 1 BE für etwa $129{,}3\,\mathrm{kJ}$ in K als Summe. 1 BE für etwa $132{,}3\,\mathrm{kJ}$ in T und die Aussage, dass die mechanische Energie von S über T nach K abnimmt. |
| 2 | 3 | 1 BE für das Urteil, dass Ben irrt, begründet damit, dass die Summe aus kinetischer und potenzieller Energie zählt und in S am größten ist. 1 BE für die drei Werte mit K als Bezugshöhe (etwa $59{,}9\,\mathrm{kJ}$, $44{,}0\,\mathrm{kJ}$, $41{,}0\,\mathrm{kJ}$) und die Erklärung, dass sich alle Werte um denselben Betrag verschieben und die Abnahme von $15{,}9\,\mathrm{kJ}$ bleibt. 1 BE für die Beschreibung der Umwandlung: von S nach T potenzielle in kinetische Energie, von T nach K kinetische in potenzielle Energie. |
| 3 | 4 | 1 BE für den Energieerhaltungssatz mit seiner Bedingung (keine Energieübertragung über die Systemgrenze). 1 BE für die Begründung, dass das System Erde–Wagen im Modell die Bedingung erfüllt: keine Reibung, kein Luftwiderstand, kein Antrieb, und die Kraft der Schienen verrichtet als Kraft senkrecht zur Bewegung keine Arbeit. 1 BE für etwa $24{,}3\,\mathrm{m/s}$ aus der Bilanz. 1 BE für die Begründung, dass die Masse in jedem Term der Bilanz steht und herausfällt. |
| 4 | 3 | 1 BE für die Bilanz zwischen Start und K mit der gesuchten Starthöhe. 1 BE für etwa $22{,}9\,\mathrm m$. 1 BE für etwa $30{,}2\,\mathrm m$, begründet damit, dass die kinetische Energie nicht negativ werden kann und die potenzielle Energie deshalb höchstens die gesamte mechanische Energie erreicht. |
| 5 | 4 | 1 BE für die Reibungsenergie von S nach T, etwa $15{,}9\,\mathrm{kJ}$, als Teil der mechanischen Energie, der in innere Energie der beteiligten Körper umgewandelt wurde. 1 BE für Körper, an denen man die Umwandlung bemerkt (Räder, Achsen, Schienen, Luft werden wärmer; gleichwertig ein Geräusch neben der Erwärmung). 1 BE für ein System mit erhaltener Gesamtenergie (Erde, Wagen, Schienen und Luft) und die Bilanz $E_\mathrm{mech}(\mathrm S) = E_\mathrm{mech}(\mathrm T) + E_\mathrm R$ mit Zahlen. 1 BE für höchstens etwa $44{,}0\,\mathrm{kJ}$, begründet damit, dass in K mindestens die potenzielle Energie vorhanden sein muss. |
| 6 | 3 | 1 BE für $100\,\mathrm{kJ}$ als Reibungsenergie, die in innere Energie von Bremsen, Schienen und Luft umgewandelt wird. 1 BE für das Urteil, dass die Energie nicht vernichtet, sondern umgewandelt wird und die Gesamtenergie eines geeignet gewählten Systems erhalten bleibt. 1 BE für die Entscheidung, dass die Messwerte nicht zusammenpassen, weil die mechanische Energie in K (etwa $133{,}9\,\mathrm{kJ}$) größer wäre als in T und ohne Antrieb nicht zunehmen kann. |

Erreichbar sind 20 BE. Bestanden ist die Prüfung mit 17 BE.

## e2-energy-conservation-closing-en

### English task

A total of 17 out of 20 marks is a pass.

Justify each answer and name the system you consider in every energy balance. A calculator is allowed. Use $g = 9.81\,\mathrm{N/kg}$.

**A roller coaster ride.** An occupied roller coaster car has a mass of $500\,\mathrm{kg}$. It rolls along the track without a drive: from the starting point S at the top of the first crest down to the lowest point T, then up over the hill K and finally through a horizontal braking section at the height of T. Light gates measured the following values on one ride; the heights are given above the lowest point T.

| Point | Height above T | Measured speed |
| --- | ---: | ---: |
| Starting point S | $30.0\,\mathrm m$ | $2.0\,\mathrm{m/s}$ |
| Lowest point T | $0\,\mathrm m$ | $23.0\,\mathrm{m/s}$ |
| Hill K | $18.0\,\mathrm m$ | $12.8\,\mathrm{m/s}$ |

Apart from friction, the force of the rails on the car is everywhere perpendicular to the direction of travel.

1. Consider the Earth–car system with T as the reference height. Use the measurements to determine the mechanical energy of the system at S, at T and at K, and describe how it changes along the ride. (3 marks)
2. Ben says: "At S the car has the least energy, because it is slowest there." Assess Ben's statement. Now put the reference height at the height of hill K. State the mechanical energy at S, T and K for this choice and explain why the decrease in mechanical energy from S to T does not change. Describe which form of energy decreases and which increases from S to T and from T to K. (3 marks)
3. A model of the track neglects friction and air resistance. State the law of conservation of energy with its condition and justify why the Earth–car system meets the condition in this model. Use the model to determine the speed at T. Explain why it does not depend on the mass of the car. (4 marks)
4. Use the model to determine how high above T the starting point would have to be for a car that starts there at $2.0\,\mathrm{m/s}$ to pass over hill K at $10.0\,\mathrm{m/s}$. Explain why, in the model, a car that starts at S at $2.0\,\mathrm{m/s}$ cannot reach any point higher than about $30.2\,\mathrm m$ above T. (3 marks)
5. Compare the measurement with the model. Determine the frictional energy on the way from S to T and explain what has happened to this part of the energy and on which bodies one could notice it. Name a system whose energy is conserved despite friction, and set up the balance from S to T for this system. Determine the largest frictional energy on the way from T to K for which a car passing T at $23.0\,\mathrm{m/s}$ still reaches hill K. (4 marks)
6. In the braking section the car is braked from $20.0\,\mathrm{m/s}$ to rest. Determine the frictional energy in the braking section. A visitor says: "The brake destroys this energy." Assess her statement. On another ride $23.0\,\mathrm{m/s}$ is measured again at T, but $13.5\,\mathrm{m/s}$ at K. Decide whether these two measurements can belong to a ride without a drive. (3 marks)

### English solution

**1.** With $E_\mathrm{kin} = \frac{1}{2} m v^2$ and $E_\mathrm{pot} = m \cdot g \cdot h$:

| Point | $E_\mathrm{kin}$ | $E_\mathrm{pot}$ | $E_\mathrm{mech}$ |
| --- | ---: | ---: | ---: |
| S | $1.0\,\mathrm{kJ}$ | $147.2\,\mathrm{kJ}$ | $148.2\,\mathrm{kJ}$ |
| T | $132.3\,\mathrm{kJ}$ | $0$ | $132.3\,\mathrm{kJ}$ |
| K | $41.0\,\mathrm{kJ}$ | $88.3\,\mathrm{kJ}$ | $129.3\,\mathrm{kJ}$ |

The mechanical energy is the sum of kinetic and potential energy, $E_\mathrm{mech} = E_\mathrm{kin} + E_\mathrm{pot}$. It decreases along the ride: by $15.9\,\mathrm{kJ}$ from S to T and by $3.0\,\mathrm{kJ}$ from T to K.

**2.** Ben is wrong. At S the kinetic energy is smallest, but the potential energy is largest. What counts is the sum: the mechanical energy is largest at S, $148.2\,\mathrm{kJ}$. With K as the reference height every potential energy decreases by $m \cdot g \cdot 18.0\,\mathrm m \approx 88.3\,\mathrm{kJ}$; at T it becomes negative. The mechanical energy is then about $59.9\,\mathrm{kJ}$ at S, about $44.0\,\mathrm{kJ}$ at T and about $41.0\,\mathrm{kJ}$ at K. All values shift by the same amount, so the differences stay the same: from S to T the mechanical energy still decreases by $15.9\,\mathrm{kJ}$. From S to T potential energy decreases and kinetic energy increases; from T to K kinetic energy decreases and potential energy increases.

**3.** If no energy is transferred across the boundary of a system, its total energy stays constant. The model has no friction and no air resistance. The rails exert only a force perpendicular to the direction of travel and therefore do no work, and there is no drive. So no energy is transferred across the boundary of the Earth–car system, and no form of energy other than kinetic and potential energy occurs. The mechanical energy stays constant: $\frac{1}{2} m v_\mathrm S^2 + m \cdot g \cdot h_\mathrm S = \frac{1}{2} m v_\mathrm T^2$. Hence $v_\mathrm T^2 = v_\mathrm S^2 + 2 g h_\mathrm S = 4.0\,\mathrm{m^2/s^2} + 588.6\,\mathrm{m^2/s^2} = 592.6\,\mathrm{m^2/s^2}$, so $v_\mathrm T \approx 24.3\,\mathrm{m/s}$. Every term of the balance contains the factor $m$; dividing by $m$ removes the mass. In the model an empty and a fully occupied car are equally fast at T.

**4.** In the model $\frac{1}{2} v_\mathrm S^2 + g h_\mathrm S = \frac{1}{2} v_\mathrm K^2 + g h_\mathrm K$, so $h_\mathrm S = h_\mathrm K + \frac{v_\mathrm K^2 - v_\mathrm S^2}{2 g} = 18.0\,\mathrm m + \frac{100\,\mathrm{m^2/s^2} - 4.0\,\mathrm{m^2/s^2}}{19.62\,\mathrm{m/s^2}} \approx 22.9\,\mathrm m$. The kinetic energy cannot become negative. The potential energy can therefore become at most as large as the whole mechanical energy, $m \cdot g \cdot h_\mathrm{max} = \frac{1}{2} m v_\mathrm S^2 + m \cdot g \cdot h_\mathrm S$, so $h_\mathrm{max} = 30.0\,\mathrm m + \frac{4.0\,\mathrm{m^2/s^2}}{19.62\,\mathrm{m/s^2}} \approx 30.2\,\mathrm m$. A higher point cannot be reached in the model.

**5.** At T, $23.0\,\mathrm{m/s}$ was measured instead of $24.3\,\mathrm{m/s}$. The mechanical energy decreased from S to T by $148.2\,\mathrm{kJ} - 132.3\,\mathrm{kJ} = 15.9\,\mathrm{kJ}$; this is the frictional energy on this way. Friction at wheels, axles and rails and air resistance converted this part of the mechanical energy into internal energy of the bodies involved. One notices it because wheels, axles, rails and the air flowing past become slightly warmer; part of it also shows as noise. For the system of Earth, car, rails and surrounding air no energy is transferred across the boundary, and its total energy is conserved. Balance from S to T: $E_\mathrm{mech}(\mathrm S) = E_\mathrm{mech}(\mathrm T) + E_\mathrm R$, so $148.2\,\mathrm{kJ} = 132.3\,\mathrm{kJ} + 15.9\,\mathrm{kJ}$; the mechanical energy decreases by $15.9\,\mathrm{kJ}$, the internal energy increases by the same amount. For the car to reach K, at least the potential energy $88.3\,\mathrm{kJ}$ must still be present there; the kinetic energy may drop at most to zero. The frictional energy from T to K may therefore be at most $132.3\,\mathrm{kJ} - 88.3\,\mathrm{kJ} = 44.0\,\mathrm{kJ}$.

**6.** In the horizontal braking section the potential energy does not change. The whole kinetic energy $\frac{1}{2} \cdot 500\,\mathrm{kg} \cdot (20.0\,\mathrm{m/s})^2 = 100\,\mathrm{kJ}$ becomes frictional energy, that is, it is converted into internal energy of brakes, rails and air. The visitor is wrong: energy is not destroyed. In the system of Earth, car, brakes, rails and air the total energy is conserved; only the mechanical energy decreases by $100\,\mathrm{kJ}$, and brakes and rails become warmer. With $13.5\,\mathrm{m/s}$ at K, $E_\mathrm{mech}(\mathrm K) = \frac{1}{2} \cdot 500\,\mathrm{kg} \cdot (13.5\,\mathrm{m/s})^2 + 88.3\,\mathrm{kJ} \approx 45.6\,\mathrm{kJ} + 88.3\,\mathrm{kJ} = 133.9\,\mathrm{kJ}$, more than the $132.3\,\mathrm{kJ}$ at T. Without a drive no energy is supplied to the system, and friction can only reduce the mechanical energy. The two measurements cannot belong to a ride without a drive; at least one of them is wrong.

### English scoring

Own words instead of technical terms count when the meaning is clear. A missing unit on an intermediate result and sensible rounding cost nothing; values in $\mathrm J$ instead of $\mathrm{kJ}$ are equivalent. A calculation slip costs at most 1 mark in a part, once at its origin; conclusions carried forward consistently from the wrong value cost nothing more. A response according to which energy is lost or destroyed by friction earns no mark in the criterion concerned, even if the number is right. A value of the frictional energy without its meaning as the converted part of the mechanical energy earns no mark. The values of kinetic and potential energy alone earn no mark in part 1; they are marked through the mechanical energy. Visible evidence counts even if it stands under another part; the same evidence counts only once within a criterion. Only whole marks are awarded.

| Step | Marks | Criterion |
| --- | ---: | --- |
| 1 | 3 | 1 mark for about $148.2\,\mathrm{kJ}$ at S as the sum of kinetic and potential energy. 1 mark for about $129.3\,\mathrm{kJ}$ at K as the sum. 1 mark for about $132.3\,\mathrm{kJ}$ at T and the statement that the mechanical energy decreases from S over T to K. |
| 2 | 3 | 1 mark for the verdict that Ben is wrong, justified by the sum of kinetic and potential energy counting and being largest at S. 1 mark for the three values with K as reference (about $59.9\,\mathrm{kJ}$, $44.0\,\mathrm{kJ}$, $41.0\,\mathrm{kJ}$) and the explanation that all values shift by the same amount and the decrease of $15.9\,\mathrm{kJ}$ remains. 1 mark for describing the conversion: potential into kinetic energy from S to T, kinetic into potential energy from T to K. |
| 3 | 4 | 1 mark for the law of conservation of energy with its condition (no energy transfer across the system boundary). 1 mark for justifying that the Earth–car system meets the condition in the model: no friction, no air resistance, no drive, and the force of the rails, perpendicular to the motion, does no work. 1 mark for about $24.3\,\mathrm{m/s}$ from the balance. 1 mark for the reason that the mass stands in every term of the balance and cancels. |
| 4 | 3 | 1 mark for the balance between start and K with the unknown starting height. 1 mark for about $22.9\,\mathrm m$. 1 mark for about $30.2\,\mathrm m$, justified by the kinetic energy not becoming negative, so that the potential energy reaches at most the whole mechanical energy. |
| 5 | 4 | 1 mark for the frictional energy from S to T, about $15.9\,\mathrm{kJ}$, as the part of the mechanical energy converted into internal energy of the bodies involved. 1 mark for bodies on which the conversion is noticed (wheels, axles, rails, air become warmer; equivalently noise beside the warming). 1 mark for a system with conserved total energy (Earth, car, rails and air) and the balance $E_\mathrm{mech}(\mathrm S) = E_\mathrm{mech}(\mathrm T) + E_\mathrm R$ with numbers. 1 mark for at most about $44.0\,\mathrm{kJ}$, justified by at least the potential energy having to be present at K. |
| 6 | 3 | 1 mark for $100\,\mathrm{kJ}$ as frictional energy converted into internal energy of brakes, rails and air. 1 mark for the verdict that the energy is not destroyed but converted, and that the total energy of a suitably chosen system is conserved. 1 mark for deciding that the measurements do not fit, because the mechanical energy at K (about $133.9\,\mathrm{kJ}$) would be larger than at T and cannot increase without a drive. |

There are 20 marks available. A total of 17 marks is a pass.
